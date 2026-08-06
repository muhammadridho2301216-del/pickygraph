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
    const { slug } = req.query;
    if (!slug) return res.status(400).json({ error: 'Slug is required' });

    const result = await client.execute({
      sql: `SELECT id, title, slug, content, cover_image, created_at, updated_at 
            FROM pg_blogs 
            WHERE slug = ? AND status = 'published' LIMIT 1`,
      args: [slug]
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    return res.status(200).json({ blog: result.rows[0] });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
