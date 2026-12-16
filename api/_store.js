import { randomBytes } from 'node:crypto';
import { del, get, head, list, put } from '@vercel/blob';
import { ipOf } from './_auth.js';

export const META = 'lib/meta/';
export const FILES = 'lib/files/';
export const TRASH_DAYS = 30;
const DAY = 86400e3;
const backupToken = () => process.env.BACKUP_READ_WRITE_TOKEN;

export const cleanId = s => String(s || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
export const idOf = pathname => pathname.slice(META.length).split('.')[0];
export const expired = item => !!item.del && item.del + TRASH_DAYS * DAY < Date.now();

export async function listAll(prefix, token) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000, token });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

/* every metadata version has its own path, so a path never changes content and can be remembered */
const seen = new Map();
async function readMeta(b) {
  if (seen.has(b.url)) return seen.get(b.url);
  const r = await fetch(b.url);
  if (!r.ok) throw new Error('Could not read a library entry');
  const item = await r.json();
  if (seen.size > 5000) seen.clear();
  seen.set(b.url, item);
  return item;
}
/* throws instead of returning a partial list: cleaning up from a partial list would delete live files */
export async function allItems() {
  const newest = new Map();
  for (const b of await listAll(META)) {
    const id = idOf(b.pathname), o = newest.get(id);
    if (!o || b.pathname > o.pathname) newest.set(id, b);
  }
  return Promise.all([...newest.values()].map(readMeta));
}
export async function versions(id) {
  if (!id) return [];
  return (await list({ prefix: META + id + '.', limit: 100 })).blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1));
}
export async function current(id) {
  const olds = await versions(id);
  return olds.length ? { olds, item: await readMeta(olds[0]) } : null;
}
export async function writeItem(item, olds = []) {
  await put(`${META}${item.id}.${Date.now().toString(36)}.json`, JSON.stringify(item), { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  if (olds.length) await del(olds.map(o => o.url));
}

/* the file must exist in this site's own store, under this model's own folder */
export async function ownFile(url, id, kind) {
  if (typeof url !== 'string' || url.length > 600 || !/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/lib\/files\/[^?#]+$/i.test(url)) return null;
  const h = await head(url).catch(() => null);
  return h && h.url === url && h.size > 0 && h.pathname.startsWith(`${FILES}${id}/${kind}`) ? h : null;
}
const MAGIC = {
  glb: [0x67, 0x6c, 0x54, 0x46], '3mf': [0x50, 0x4b], usdz: [0x50, 0x4b],
  '3ds': [0x4d, 0x4d], '3dm': [0x33, 0x44], png: [0x89, 0x50, 0x4e, 0x47],
};
export async function looksLike(url, ext) {
  const want = MAGIC[ext];
  if (!want) return true;
  const r = await fetch(url, { headers: { range: 'bytes=0-15' } });
  if (!r.ok) return false;
  const reader = r.body.getReader(), { value } = await reader.read();
  reader.cancel().catch(() => {});
  return !!value && want.every((v, i) => value[i] === v);
}

/* ---- activity log, kept in the private backup store ---- */
export async function audit(req, act, item) {
  const now = new Date();
  const e = { at: now.getTime(), act, id: (item && item.id) || '', name: (item && item.name) || '', ip: ipOf(req), country: String(req.headers['x-vercel-ip-country'] || '').slice(0, 4) };
  try {
    await put(`log/${now.toISOString().slice(0, 10)}/${e.at}-${randomBytes(4).toString('hex')}.json`, JSON.stringify(e), { access: 'private', addRandomSuffix: false, contentType: 'application/json', token: backupToken() });
  } catch (err) { console.error('audit failed', act, e.id, err && err.message); }
}
const logSeen = new Map();
async function readPrivate(b) {
  if (logSeen.has(b.url)) return logSeen.get(b.url);
  const r = await get(b.url, { access: 'private', token: backupToken() });
  if (!r || !r.stream) return null;
  const v = await new Response(r.stream).json();
  if (logSeen.size > 2000) logSeen.clear();
  logSeen.set(b.url, v);
  return v;
}
export async function recentLog(n = 60) {
  const all = (await listAll('log/', backupToken())).sort((a, b) => (a.pathname < b.pathname ? 1 : -1)).slice(0, n);
  return (await Promise.all(all.map(b => readPrivate(b).catch(() => null)))).filter(Boolean);
}

/* ---- daily copy to the private store; nothing here ever deletes from it ---- */
export async function backup() {
  const token = backupToken();
  if (!token) throw new Error('Backup store is not connected');
  const items = await allItems();
  const have = new Map((await listAll(FILES, token)).map(b => [b.pathname, b.size]));
  let copied = 0;
  for (const f of await listAll(FILES)) {
    if (have.get(f.pathname) === f.size) continue;
    const r = await fetch(f.url);
    if (!r.ok) throw new Error('Could not read ' + f.pathname);
    await put(f.pathname, r.body, { access: 'private', addRandomSuffix: false, allowOverwrite: true, multipart: f.size > 8e6, contentType: 'application/octet-stream', token });
    have.set(f.pathname, f.size);
    copied++;
  }
  const day = new Date().toISOString().slice(0, 10);
  await put(`snapshots/${day}.json`, JSON.stringify({ at: Date.now(), items }), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', token });
  return { items, have, copied };
}

/* removes trash older than 30 days and uploads no model uses; only files that already have a backup copy */
export async function sweep({ items, have }) {
  let purged = 0;
  const live = new Set(), keep = it => { live.add(it.file); if (it.thumb) live.add(it.thumb); };
  for (const it of items) {
    if (!expired(it)) { keep(it); continue; }
    const cur = await current(it.id);
    if (cur && !expired(cur.item)) { keep(cur.item); continue; }
    if (cur) await del(cur.olds.map(o => o.url));
    purged++;
  }
  const old = Date.now() - DAY;
  const gone = (await listAll(FILES)).filter(f => !live.has(f.url) && new Date(f.uploadedAt).getTime() < old && have.get(f.pathname) === f.size).map(f => f.url);
  for (let i = 0; i < gone.length; i += 100) await del(gone.slice(i, i + 100));
  return { purged, files: gone.length };
}
