import { endSession, ipOf, passwordOk, sameOrigin, session, startSession } from './_auth.js';
import { audit } from './_store.js';

/* slows guessing on top of the firewall limit; per server instance */
const fails = new Map();
const WINDOW = 10 * 60e3, MAX = 5;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') { const exp = session(req); return res.status(200).json({ admin: !!exp, exp }); }
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Request refused' });

  if (req.method === 'POST') {
    const ip = ipOf(req), now = Date.now(), f = (fails.get(ip) || []).filter(t => t > now - WINDOW);
    if (f.length >= MAX) return res.status(429).json({ error: 'Too many wrong passwords. Wait 10 minutes.' });
    if (!passwordOk(req.body && req.body.password)) {
      f.push(now);
      if (fails.size > 5000) fails.clear();
      fails.set(ip, f);
      console.warn('admin sign-in failed', ip);
      return res.status(401).json({ error: 'Wrong password. Try again.' });
    }
    fails.delete(ip);
    const exp = startSession(res);
    await audit(req, 'sign-in');
    return res.status(200).json({ admin: true, exp });
  }
  if (req.method === 'DELETE') { endSession(res); return res.status(200).json({ admin: false }); }
  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
