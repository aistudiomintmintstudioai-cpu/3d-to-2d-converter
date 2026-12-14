import { list, put, del } from '@vercel/blob';
import { isAdmin } from './_auth.js';

const META = 'lib/meta/';
const FILES = 'lib/files/';
const isBlobUrl = u => typeof u === 'string' && /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/lib\/files\//i.test(u);
const cleanId = s => String(s || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
const idOf = pathname => pathname.slice(META.length).split('.')[0];
const str = (v, n, d = '') => String(v == null ? d : v).slice(0, n);

async function listAll(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}
const readJson = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
const metaFor = async id => (await list({ prefix: META + id + '.', limit: 10 })).blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));
const writeMeta = item => put(`${META}${item.id}.${Date.now().toString(36)}.json`, JSON.stringify(item), { access: 'public', addRandomSuffix: false, contentType: 'application/json' });

export default async function handler(req, res) {
  const admin = isAdmin(req.headers['x-admin-key']);
  try {
    if (req.method === 'GET') {
      if (req.query.me) { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json({ admin }); }
      const metas = await listAll(META), newest = new Map();
      for (const b of metas) { const id = idOf(b.pathname), o = newest.get(id); if (!o || b.pathname > o.pathname) newest.set(id, b); }
      const items = (await Promise.all([...newest.values()].map(b => readJson(b.url)))).filter(Boolean);
      items.sort((a, b) => (b.at || 0) - (a.at || 0));
      res.setHeader('Cache-Control', req.query.t ? 'no-store' : 'public, s-maxage=20, stale-while-revalidate=600');
      return res.status(200).json({ items });
    }
    res.setHeader('Cache-Control', 'no-store');
    if (!admin) return res.status(401).json({ error: 'Wrong admin password' });
    const b = req.body || {};

    if (req.method === 'POST' && Array.isArray(b.cleanup)) {
      const urls = b.cleanup.filter(isBlobUrl).slice(0, 10);
      if (urls.length) await del(urls);
      return res.status(200).json({ ok: true, removed: urls.length });
    }
    if (req.method === 'POST' && b.gc) {
      const refs = new Set(), metas = await listAll(META);
      for (const m of await Promise.all(metas.map(x => readJson(x.url)))) if (m) { refs.add(m.file); if (m.thumb) refs.add(m.thumb); }
      const old = Date.now() - 3600e3, orphans = (await listAll(FILES)).filter(f => !refs.has(f.url) && new Date(f.uploadedAt).getTime() < old).map(f => f.url);
      for (let i = 0; i < orphans.length; i += 100) await del(orphans.slice(i, i + 100));
      return res.status(200).json({ ok: true, removed: orphans.length });
    }
    if (req.method === 'POST') {
      const id = cleanId(b.id), m = b.meta || {};
      if (!id || !isBlobUrl(b.file) || (b.thumb && !isBlobUrl(b.thumb))) return res.status(400).json({ error: 'Bad request' });
      const item = {
        id, file: b.file, thumb: b.thumb || null,
        name: str(m.name, 120, 'Model'), cat: str(m.cat, 60, 'Other'), ext: str(m.ext, 8, 'glb'), dims: str(m.dims, 60),
        unit: str(m.unit, 8, 'm'), up: m.up === 'z' ? 'z' : 'y', size: Number(m.size) || 0, at: Date.now(),
      };
      await writeMeta(item);
      return res.status(200).json({ item });
    }
    if (req.method === 'PATCH') {
      const id = cleanId(b.id), olds = await metaFor(id);
      if (!id || !olds.length) return res.status(404).json({ error: 'Not found' });
      const cur = await readJson(olds[0].url);
      if (!cur) return res.status(500).json({ error: 'Could not read the model entry' });
      if (b.thumb && !isBlobUrl(b.thumb)) return res.status(400).json({ error: 'Bad thumbnail' });
      const item = { ...cur, name: b.name != null ? str(b.name, 120, cur.name) : cur.name, cat: b.cat != null ? str(b.cat, 60, cur.cat) : cur.cat, thumb: b.thumb || cur.thumb };
      await writeMeta(item);
      const gone = olds.map(o => o.url);
      if (b.thumb && isBlobUrl(cur.thumb) && cur.thumb !== b.thumb) gone.push(cur.thumb);
      await del(gone);
      return res.status(200).json({ item });
    }
    if (req.method === 'DELETE') {
      const id = cleanId(req.query.id), olds = await metaFor(id);
      if (!id || !olds.length) return res.status(404).json({ error: 'Not found' });
      const cur = await readJson(olds[0].url), urls = olds.map(o => o.url);
      if (cur) for (const u of [cur.file, cur.thumb]) if (isBlobUrl(u)) urls.push(u);
      await del(urls);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: (e && e.message) || 'Server error' });
  }
}
