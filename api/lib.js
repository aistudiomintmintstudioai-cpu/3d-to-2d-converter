import { sameOrigin, session } from './_auth.js';
import { allItems, audit, cleanId, current, expired, looksLike, ownFile, TRASH_DAYS, versions, writeItem } from './_store.js';

const EXTS = ['glb', 'gltf', 'obj', 'stl', 'fbx', 'dae', '3dm', '3mf', '3ds', 'ply', 'usdz'];
const UNITS = ['mm', 'cm', 'm', 'in'];
const str = (v, n, d = '') => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '') || d;

/* visitors share one short-lived copy, so odd query strings cannot force storage reads */
let memo = null, memoAt = 0;
async function items(fresh) {
  if (!fresh && memo && Date.now() - memoAt < 30e3) return memo;
  memo = (await allItems()).sort((a, b) => (b.at || 0) - (a.at || 0));
  memoAt = Date.now();
  return memo;
}

export default async function handler(req, res) {
  const admin = !!session(req);
  try {
    if (req.method === 'GET') {
      const q = req.query || {};
      if (q.trash) {
        res.setHeader('Cache-Control', 'no-store');
        if (!admin) return res.status(401).json({ error: 'Please sign in again' });
        return res.status(200).json({ days: TRASH_DAYS, items: (await items(true)).filter(i => i.del && !expired(i)).sort((a, b) => b.del - a.del) });
      }
      const fresh = admin && !!q.t, list = (await items(fresh)).filter(i => !i.del);
      res.setHeader('Cache-Control', fresh ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
      return res.status(200).json({ items: list });
    }
    res.setHeader('Cache-Control', 'no-store');
    if (!['POST', 'PATCH', 'DELETE'].includes(req.method)) { res.setHeader('Allow', 'GET, POST, PATCH, DELETE'); return res.status(405).json({ error: 'Method not allowed' }); }
    if (!sameOrigin(req)) return res.status(403).json({ error: 'Request refused' });
    if (!admin) return res.status(401).json({ error: 'Please sign in again' });
    const b = req.body && typeof req.body === 'object' ? req.body : {};

    if (req.method === 'POST') {
      const id = cleanId(b.id), m = b.meta && typeof b.meta === 'object' ? b.meta : {}, ext = str(m.ext, 8).toLowerCase();
      if (id.length < 6 || id !== b.id || !EXTS.includes(ext)) return res.status(400).json({ error: 'Not a supported model' });
      if ((await versions(id)).length) return res.status(409).json({ error: 'This model is already saved' });
      const file = await ownFile(b.file, id, 'model'), thumb = b.thumb ? await ownFile(b.thumb, id, 'thumb') : null;
      if (!file || (b.thumb && !thumb)) return res.status(400).json({ error: 'The uploaded file was not found' });
      if (!(await looksLike(file.url, ext)) || (thumb && !(await looksLike(thumb.url, 'png')))) return res.status(400).json({ error: 'The file content does not match its type' });
      const item = {
        id, file: file.url, thumb: thumb ? thumb.url : null,
        name: str(m.name, 120, 'Model'), cat: str(m.cat, 60, 'Other'), ext, dims: str(m.dims, 60),
        unit: UNITS.includes(m.unit) ? m.unit : 'm', up: m.up === 'z' ? 'z' : 'y', size: file.size, at: Date.now(),
      };
      await writeItem(item);
      memo = null;
      await audit(req, 'add', item);
      return res.status(200).json({ item });
    }

    const id = cleanId(req.method === 'DELETE' ? req.query.id : b.id), cur = await current(id);
    if (!cur || expired(cur.item)) return res.status(404).json({ error: 'Model not found' });

    if (req.method === 'DELETE') {
      if (!cur.item.del) await writeItem({ ...cur.item, del: Date.now() }, cur.olds);
      memo = null;
      await audit(req, 'delete', cur.item);
      return res.status(200).json({ ok: true, days: TRASH_DAYS });
    }
    if (b.restore) {
      const { del: _gone, ...item } = cur.item;
      await writeItem(item, cur.olds);
      memo = null;
      await audit(req, 'restore', item);
      return res.status(200).json({ item });
    }
    if (cur.item.del) return res.status(409).json({ error: 'Restore this model before editing it' });
    let thumb = cur.item.thumb;
    if (b.thumb) {
      const t = await ownFile(b.thumb, id, 'thumb');
      if (!t || !(await looksLike(t.url, 'png'))) return res.status(400).json({ error: 'Bad preview image' });
      thumb = t.url;
    }
    const item = { ...cur.item, name: str(b.name, 120, cur.item.name), cat: str(b.cat, 60, cur.item.cat), thumb };
    await writeItem(item, cur.olds);
    memo = null;
    await audit(req, 'edit', item);
    return res.status(200).json({ item });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'The library is not responding. Try again.' });
  }
}
