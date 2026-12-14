import { timingSafeEqual } from 'node:crypto';
export function isAdmin(key) {
  const real = process.env.ADMIN_KEY || '';
  if (!real || typeof key !== 'string') return false;
  const a = Buffer.from(key), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}
