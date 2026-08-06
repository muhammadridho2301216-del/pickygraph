import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();

    const projectsRes = await client.execute({
      sql: 'SELECT COUNT(id) as count FROM pg_projects WHERE user_id = ?',
      args: [userId]
    });
    const totalProjects = Number(projectsRes.rows[0].count);

    const clientsRes = await client.execute({
      sql: 'SELECT COUNT(DISTINCT client_name) as count FROM pg_projects WHERE user_id = ?',
      args: [userId]
    });
    const totalClients = Number(clientsRes.rows[0].count);

    const photosRes = await client.execute({
      sql: 'SELECT COUNT(s.id) as count FROM pg_selections s JOIN pg_projects p ON s.project_id = p.id WHERE p.user_id = ?',
      args: [userId]
    });
    const totalPhotos = Number(photosRes.rows[0].count);

    return NextResponse.json({
      total_projects: totalProjects,
      total_clients: totalClients,
      total_photos: totalPhotos
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
