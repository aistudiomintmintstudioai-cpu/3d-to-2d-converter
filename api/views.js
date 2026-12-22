/* Sketch & render online: one picture of the product in, one picture back (the front from a sketch, or the same
   product seen from another side), through Vercel AI Gateway. Admin only: every picture costs money. */
import { sameOrigin, session } from './_auth.js';

const MODEL = process.env.VIEWS_MODEL || 'google/gemini-nano-banana-3';
const KEEP = 'Keep the same design, proportions, materials, colours, stitching, cushions and legs as in the picture. One product only, centred, whole product visible, plain white background, soft contact shadow, realistic furniture catalogue photo. No text, no dimensions, no people, no other objects.';
const VIEW = {
  sketch: 'Turn this line sketch of a piece of furniture into a realistic product photo seen from the same viewpoint. Follow the outline, proportions and parts of the sketch exactly; do not leave any sketch lines visible.',
  over: 'This is a product photo with changes drawn on it as black lines. Apply those changes to the product, remove the drawn lines, and leave everything else as it is.',
  left: 'Show this exact same product in a straight side view (orthographic profile) from its left end: the camera looks at the side of the arm, the backrest is at the left of the picture and the front of the seat at the right. Front and back legs are separate legs.',
  right: 'Show this exact same product in a straight side view (orthographic profile) from its right end: the camera looks at the side of the arm, the front of the seat is at the left of the picture and the backrest at the right. Front and back legs are separate legs.',
  top: 'Show this exact same product in a plan view, seen straight down from above (orthographic): the backrest runs along the top of the picture and the front edge of the seat along the bottom. The legs are hidden under the product.',
  back: 'Show this exact same product in a straight view from behind (orthographic): the outside of the backrest faces the camera.',
};
const recent = [];

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ admin: !!session(req) });
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Request refused' });
  if (!session(req)) return res.status(401).json({ error: 'Sign in as admin to render online.', code: 'signin' });
  const { image, view } = req.body || {}, text = String((req.body && req.body.prompt) || '').replace(/\s+/g, ' ').slice(0, 400);
  if (!Object.hasOwn(VIEW, view)) return res.status(400).json({ error: 'Unknown view' });
  if (typeof image !== 'string' || image.length > 4e6 || !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(image)) return res.status(400).json({ error: 'The picture could not be read' });
  /* a stuck page must not spend without end; per server instance */
  const now = Date.now();
  while (recent.length && recent[0] < now - 3600e3) recent.shift();
  if (recent.length >= 120) return res.status(429).json({ error: 'Too many renders in the last hour. Try again later.' });
  recent.push(now);

  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  try {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/images/edits', {
      method: 'POST', signal: AbortSignal.timeout(110e3),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt: [VIEW[view], text && 'The product: ' + text + '.', KEEP].filter(Boolean).join(' '), images: [{ image_url: image }] }),
    });
    const j = await r.json().catch(() => ({}));
    const b64 = j.data && j.data[0] && j.data[0].b64_json;
    if (!r.ok || !b64) {
      const type = (j.error && j.error.type) || '';
      console.error('views', view, r.status, type, j.error && j.error.message);
      if (type === 'customer_verification_required') return res.status(402).json({ error: 'Online rendering is waiting for a card on the Vercel account.', code: 'card' });
      if (r.status === 402) return res.status(402).json({ error: 'The Vercel AI credit is used up.', code: 'card' });
      if (r.status === 429) return res.status(429).json({ error: 'The image AI is busy. Wait a minute and try again.' });
      return res.status(502).json({ error: 'The image AI did not return a picture. Try again.' });
    }
    const out = Buffer.from(b64, 'base64');
    res.setHeader('Content-Type', out[0] === 0x89 ? 'image/png' : out[0] === 0xff ? 'image/jpeg' : 'image/webp');
    return res.status(200).send(out);
  } catch (e) {
    console.error('views', view, e && e.message);
    return res.status(504).json({ error: 'The image AI took too long. Try again.' });
  }
}
