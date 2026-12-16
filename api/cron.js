import { bearerOk } from './_auth.js';
import { backup, sweep } from './_store.js';

/* daily: copy everything first, then empty old trash */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!bearerOk(req)) return res.status(401).json({ error: 'Not allowed' });
  try {
    const b = await backup(), s = await sweep(b);
    const out = { models: b.items.length, copied: b.copied, backupFiles: b.have.size, ...s };
    console.log('backup done', JSON.stringify(out));
    return res.status(200).json(out);
  } catch (e) { console.error('backup failed', e); return res.status(500).json({ error: 'Backup failed' }); }
}
