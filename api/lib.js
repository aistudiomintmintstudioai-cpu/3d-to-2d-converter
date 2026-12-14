import { list, put, del } from '@vercel/blob';
import { isAdmin } from './_auth.js';

const META = 'lib/meta/';
const isBlobUrl = u => typeof u === 'string' && /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/lib\/files\//i.test(u);
const cleanId = s => String(s || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);

async function allMeta() {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix: META, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}
const readJson = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const admin = isAdmin(req.headers['x-admin-key']);
  try {
    if (req.method === 'GET') {
      const items = (await Promise.all((await allMeta()).map(b => readJson(b.url)))).filter(Boolean);
      items.sort((a, b) => (b.at || 0) - (a.at || 0));
      return res.status(200).json({ items, admin });
    }
    if (!admin) return res.status(401).json({ error: 'Wrong admin password' });

    if (req.method === 'POST') {
      const b = req.body || {};
      const id = cleanId(b.id);
      if (!id || !isBlobUrl(b.file) || (b.thumb && !isBlobUrl(b.thumb))) return res.status(400).json({ error: 'Bad request' });
      const m = b.meta || {};
      const item = {
        id, file: b.file, thumb: b.thumb || null,
        name: String(m.name || 'Model').slice(0, 120), cat: String(m.cat || 'Other').slice(0, 60),
        ext: String(m.ext || 'glb').slice(0, 8), dims: String(m.dims || '').slice(0, 60),
        unit: String(m.unit || 'm').slice(0, 8), up: m.up === 'z' ? 'z' : 'y',
        size: Number(m.size) || 0, at: Date.now(),
      };
      await put(META + id + '.json', JSON.stringify(item), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
      return res.status(200).json({ item });
    }

    if (req.method === 'DELETE') {
      const id = cleanId(req.query.id);
      const r = await list({ prefix: META + id + '.json', limit: 1 });
      const meta = r.blobs[0];
      if (!id || !meta) return res.status(404).json({ error: 'Not found' });
      const item = await readJson(meta.url);
      const urls = [meta.url];
      if (item) for (const u of [item.file, item.thumb]) if (isBlobUrl(u)) urls.push(u);
      await del(urls);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: e && e.message || 'Server error' });
  }
}
