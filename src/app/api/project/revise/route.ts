import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';

export async function POST(req: Request) {
  try {
    const { projectId } = await req.json();
    if (!projectId) return NextResponse.json({ error: 'Project ID required' }, { status: 400 });

    const client = getDbClient();
    
    // Fetch current project
    const prjRes = await client.execute({
      sql: 'SELECT id, status, revision_count FROM pg_projects WHERE id = ? LIMIT 1',
      args: [projectId]
    });

    if (prjRes.rows.length === 0) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    const prj = prjRes.rows[0];

    const currentCount = (prj.revision_count as number) || 0;
    let newStatus = 'pending';
    let message = 'Revisi diizinkan. Silakan ubah pilihan Anda.';

    // If first revision (count = 0), auto approve. Else, request approval.
    if (currentCount > 0) {
      newStatus = 'revision_requested';
      message = 'Permintaan revisi dikirim. Menunggu persetujuan fotografer.';
    }

    await client.execute({
      sql: 'UPDATE pg_projects SET status = ?, revision_count = ? WHERE id = ?',
      args: [newStatus, currentCount + 1, projectId]
    });

    return NextResponse.json({ message, status: newStatus, revision_count: currentCount + 1 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
