import { getDbClient } from '../_lib/db.js';
import { verifyToken } from '../_lib/auth.js';

const client = getDbClient();

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const decoded = verifyToken(req);
    
    // Fetch latest user data
    const userRes = await client.execute({
      sql: 'SELECT id, email, full_name, studio_name, project_limit, unlimited_until FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });

    if (userRes.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    const user = userRes.rows[0];

    // Count projects
    const projRes = await client.execute({
      sql: 'SELECT COUNT(*) as count FROM pg_projects WHERE user_id = ?',
      args: [decoded.userId]
    });

    const projectCount = projRes.rows[0].count;

    // Check if unlimited is still valid
    let isUnlimited = false;
    if (user.unlimited_until) {
      const validUntil = new Date(user.unlimited_until);
      if (validUntil > new Date()) {
        isUnlimited = true;
      }
    }

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        studioName: user.studio_name,
        projectLimit: user.project_limit, // Usually 2
        unlimitedUntil: user.unlimited_until,
        isUnlimited
      },
      stats: {
        projectCount
      }
    });

  } catch (e) {
    return res.status(401).json({ error: e.message });
  }
}
