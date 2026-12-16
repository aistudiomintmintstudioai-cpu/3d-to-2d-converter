import { session } from './_auth.js';
import { recentLog } from './_store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Method not allowed' }); }
  if (!session(req)) return res.status(401).json({ error: 'Please sign in again' });
  try { return res.status(200).json({ log: await recentLog() }); } catch (e) { console.error(e); return res.status(500).json({ error: 'Could not read the activity log' }); }
}
