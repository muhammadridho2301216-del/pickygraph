import { createClient } from '@libsql/client/web';

const client = createClient({
  url: process.env.VITE_TURSO_DATABASE_URL || process.env.TURSO_DATABASE_URL,
  authToken: process.env.VITE_TURSO_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN,
});

export default async function handler(req, res) {
  // Setup CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PUT,DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'GET') {
    try {
      const { slug } = req.query;
      if (!slug) return res.status(400).json({ error: 'Slug required' });

      const result = await client.execute({
        sql: 'SELECT id, title, client_name, drive_folder_id, slug, status, selection_limit FROM pg_projects WHERE slug = ? LIMIT 1',
        args: [slug]
      });

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const project = result.rows[0];

      // Fetch selections if exists
      const selectionsResult = await client.execute({
        sql: 'SELECT photo_url, print_size FROM pg_selections WHERE project_id = ?',
        args: [project.id]
      });

      return res.status(200).json({
        project,
        selections: selectionsResult.rows
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: e.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { projectId, selections, status } = req.body;
      if (!projectId) return res.status(400).json({ error: 'Project ID required' });

      // Begin a transaction essentially by running sequentially (since Turso HTTP supports sequential execution)
      await client.execute({
        sql: 'DELETE FROM pg_selections WHERE project_id = ?',
        args: [projectId]
      });

      if (selections && selections.length > 0) {
        // Prepare batch insert
        for (const sel of selections) {
          const id = 'pgs-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
          await client.execute({
            sql: 'INSERT INTO pg_selections (id, project_id, photo_url, print_size, created_at) VALUES (?, ?, ?, ?, datetime("now"))',
            args: [id, projectId, sel.photo_url, sel.print_size || null]
          });
        }
      }

      if (status) {
        await client.execute({
          sql: 'UPDATE pg_projects SET status = ? WHERE id = ?',
          args: [status, projectId]
        });
      }

      return res.status(200).json({ message: 'Success' });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: e.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
