import { getDbClient } from '../_lib/db.js';

const client = getDbClient();

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await client.execute(`
      SELECT id, title, slug, cover_image, created_at 
      FROM pg_blogs 
      WHERE status = 'published' 
      ORDER BY created_at DESC
    `);

    return res.status(200).json({ blogs: result.rows });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
