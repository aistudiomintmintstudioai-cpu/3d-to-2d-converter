import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const COOKIE = '__Host-m3d_admin';
export const SESSION_SECONDS = 48 * 3600;

const sha = s => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
/* changing either ADMIN_KEY or SESSION_SECRET signs everybody out */
const ready = () => !!process.env.ADMIN_KEY && !!process.env.SESSION_SECRET;
const sign = body => createHmac('sha256', sha(process.env.SESSION_SECRET + '\n' + process.env.ADMIN_KEY)).update(body).digest('base64url');

export const passwordOk = p => ready() && typeof p === 'string' && p.length > 0 && p.length <= 200 && same(p, process.env.ADMIN_KEY);

export function startSession(res) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const body = exp + '.' + randomBytes(12).toString('base64url');
  res.setHeader('Set-Cookie', `${COOKIE}=${body}.${sign(body)}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`);
  return exp;
}
export const endSession = res => res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`);

/* returns the expiry time (seconds) of a valid admin session, or 0 */
export function session(req) {
  if (!ready()) return 0;
  const raw = String(req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (!raw) return 0;
  const [exp, nonce, sig, extra] = raw.slice(COOKIE.length + 1).split('.');
  if (!exp || !nonce || !sig || extra !== undefined || !/^\d+$/.test(exp)) return 0;
  if (!same(sig, sign(exp + '.' + nonce))) return 0;
  return Number(exp) > Date.now() / 1000 ? Number(exp) : 0;
}

/* writes must come from this site's own pages */
export function sameOrigin(req) {
  try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
}
export const ipOf = req => String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim().slice(0, 60) || 'unknown';

export function bearerOk(req) {
  const s = process.env.CRON_SECRET;
  return !!s && same(req.headers.authorization || '', 'Bearer ' + s);
}
