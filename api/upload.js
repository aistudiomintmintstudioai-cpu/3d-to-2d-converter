import { handleUpload } from '@vercel/blob/client';
import { sameOrigin, session } from './_auth.js';

const PATH = /^lib\/files\/[a-z0-9]{6,40}\/(model\.(glb|gltf|obj|stl|fbx|dae|3dm|3mf|3ds|ply|usdz)|thumb\.png)$/;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Request refused' });
  if (!session(req)) return res.status(401).json({ error: 'Please sign in again' });
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async pathname => {
        if (!PATH.test(pathname)) throw new Error('This file type cannot be saved');
        const img = pathname.endsWith('/thumb.png');
        return { allowedContentTypes: [img ? 'image/png' : 'application/octet-stream'], maximumSizeInBytes: (img ? 5 : 200) * 1024 * 1024, addRandomSuffix: true, validUntil: Date.now() + 30 * 60e3 };
      },
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: (e && e.message) || 'Upload refused' });
  }
}
