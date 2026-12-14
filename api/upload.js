import { handleUpload } from '@vercel/blob/client';
import { isAdmin } from './_auth.js';

export default async function handler(req, res) {
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!isAdmin(clientPayload)) throw new Error('Wrong admin password');
        if (!/^lib\/files\/[a-z0-9]+\/(model\.[a-z0-9]{1,8}|thumb\.png)$/i.test(pathname)) throw new Error('Bad file path');
        return { maximumSizeInBytes: 200 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: e && e.message || 'Upload refused' });
  }
}
