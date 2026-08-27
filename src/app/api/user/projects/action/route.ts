import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../../lib/db';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { projectId, action } = await req.json();
    if (!projectId || !action) return NextResponse.json({ error: 'Bad Request' }, { status: 400 });

    const client = getDbClient();
    
    // Check if project belongs to user
    const prjRes = await client.execute({
      sql: 'SELECT id, status FROM pg_projects WHERE id = ?',
      args: [projectId]
    });

    if (prjRes.rows.length === 0) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    let newStatus = '';
    
    if (action === 'complete') {
      newStatus = 'completed';
    } else if (action === 'approve_revise') {
      newStatus = 'pending';
    } else if (action === 'reject_revise') {
      newStatus = 'completed';
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await client.execute({
      sql: 'UPDATE pg_projects SET status = ? WHERE id = ?',
      args: [newStatus, projectId]
    });

    return NextResponse.json({ message: 'Success', status: newStatus });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
