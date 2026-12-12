import { getDatabase } from '../../lib/database.js';
import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { id } = req.query || {};
  if (!id) return res.status(400).json({ error: 'Media ID is required' });

  // Clean id (strip .webp, .jpg etc if present)
  const cleanId = id.replace(/\.[^.]+$/, '');
  const localDiskFile = path.resolve(
    process.cwd(),
    'public',
    'blog-media',
    `${cleanId}.webp`
  );

  if (fs.existsSync(localDiskFile)) {
    const fileBuf = fs.readFileSync(localDiskFile);
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.status(200).send(fileBuf);
  }

  try {
    const sql = getDatabase();
    const [row] = await sql`
      SELECT id, filename, mime_type, data FROM blog_media WHERE id = ${cleanId} LIMIT 1;
    `;

    if (!row) {
      return res.status(404).json({ error: 'Media not found' });
    }

    try {
      fs.writeFileSync(localDiskFile, row.data);
    } catch {}

    res.setHeader('Content-Type', row.mime_type || 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.status(200).send(row.data);
  } catch (err) {
    console.error('Error serving media:', err);
    return res.status(500).json({ error: 'Failed to retrieve media' });
  }
}
