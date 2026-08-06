import { getDbClient } from '../_lib/db.js';
import { verifyToken } from '../_lib/auth.js';

const client = getDbClient();

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  let decoded;
  try {
    decoded = verifyToken(req);
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }

  const userId = decoded.userId;

  try {
    if (req.method === 'GET') {
      const { id } = req.query;
      
      if (id) {
        // Fetch specific project
        const projRes = await client.execute({
          sql: 'SELECT * FROM pg_projects WHERE id = ? AND user_id = ? LIMIT 1',
          args: [id, userId]
        });
        if (projRes.rows.length === 0) return res.status(404).json({ error: 'Project not found' });
        
        // Fetch selections
        const selRes = await client.execute({
          sql: 'SELECT photo_url FROM pg_selections WHERE project_id = ? ORDER BY id ASC',
          args: [id]
        });
        
        return res.status(200).json({ 
          project: projRes.rows[0], 
          selections: selRes.rows.map(r => r.photo_url) 
        });
      }

      // Fetch all projects
      const result = await client.execute({
        sql: 'SELECT * FROM pg_projects WHERE user_id = ? ORDER BY created_at DESC',
        args: [userId]
      });
      return res.status(200).json({ projects: result.rows });
    }

    if (req.method === 'POST') {
      // 1. Check Limits
      const userRes = await client.execute({
        sql: 'SELECT project_limit, unlimited_until FROM pg_users WHERE id = ? LIMIT 1',
        args: [userId]
      });
      const user = userRes.rows[0];
      
      let isUnlimited = false;
      if (user.unlimited_until && new Date(user.unlimited_until) > new Date()) {
        isUnlimited = true;
      }

      if (!isUnlimited) {
        const countRes = await client.execute({
          sql: 'SELECT COUNT(*) as count FROM pg_projects WHERE user_id = ?',
          args: [userId]
        });
        if (countRes.rows[0].count >= user.project_limit) {
          return res.status(403).json({ 
            error: 'PROJECT_LIMIT_REACHED', 
            message: `Limit project Anda (${user.project_limit}) sudah habis. Silakan upgrade ke Unlimited via Saweria.` 
          });
        }
      }

      // 2. Create Project
      const { title, client_name, drive_folder_id, slug, selection_limit } = req.body;
      if (!title || !slug || !drive_folder_id) {
        return res.status(400).json({ error: 'Title, Slug, and Drive Folder ID are required' });
      }

      // Check slug uniqueness
      const slugRes = await client.execute({
        sql: 'SELECT id FROM pg_projects WHERE slug = ? LIMIT 1',
        args: [slug]
      });
      if (slugRes.rows.length > 0) return res.status(400).json({ error: 'Slug sudah dipakai' });

      const id = 'pg-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
      await client.execute({
        sql: "INSERT INTO pg_projects (id, user_id, title, client_name, drive_folder_id, slug, selection_limit, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', datetime('now'))",
        args: [id, userId, title, client_name || '', drive_folder_id, slug, selection_limit || 50]
      });

      return res.status(200).json({ message: 'Project created', id });
    }

    if (req.method === 'PUT') {
      const { id, title, client_name, drive_folder_id, slug, selection_limit } = req.body;
      
      // Verify ownership
      const ownRes = await client.execute({
        sql: 'SELECT id FROM pg_projects WHERE id = ? AND user_id = ?',
        args: [id, userId]
      });
      if (ownRes.rows.length === 0) return res.status(403).json({ error: 'Not authorized' });

      await client.execute({
        sql: "UPDATE pg_projects SET title = ?, client_name = ?, drive_folder_id = ?, slug = ?, selection_limit = ?, updated_at = datetime('now') WHERE id = ?",
        args: [title, client_name, drive_folder_id, slug, selection_limit, id]
      });

      return res.status(200).json({ message: 'Project updated' });
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      
      // Verify ownership
      const ownRes = await client.execute({
        sql: 'SELECT id FROM pg_projects WHERE id = ? AND user_id = ?',
        args: [id, userId]
      });
      if (ownRes.rows.length === 0) return res.status(403).json({ error: 'Not authorized' });

      await client.execute({
        sql: 'DELETE FROM pg_selections WHERE project_id = ?',
        args: [id]
      });
      await client.execute({
        sql: 'DELETE FROM pg_projects WHERE id = ?',
        args: [id]
      });

      return res.status(200).json({ message: 'Project deleted' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
