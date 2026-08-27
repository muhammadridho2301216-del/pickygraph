import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: 'Slug parameter is required' }, { status: 400 });
    }

    const client = getDbClient();
    
    // 1. Ambil Project Data
    const prjRes = await client.execute({
      sql: `
        SELECT p.*, u.custom_logo, u.custom_domain, u.custom_logo_size 
        FROM pg_projects p 
        LEFT JOIN pg_users u ON p.user_id = u.id 
        WHERE p.slug = ? LIMIT 1
      `,
      args: [slug]
    });
    
    if (!prjRes.rows || prjRes.rows.length === 0) {
      return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });
    }
    const project = prjRes.rows[0];

    // 2. Ambil Selections
    const selRes = await client.execute({
      sql: 'SELECT photo_id, print_size FROM pg_selections WHERE project_id = ?',
      args: [project.id]
    });

    return NextResponse.json({
      project,
      selections: selRes.rows || []
    });
  } catch (err: any) {
    console.error('API Gallery GET Error:', err);
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan internal server' }, { status: 500 });
  }
}

