import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

const isAdmin = async (userId: string) => {
  const client = getDbClient();
  const res = await client.execute({ sql: 'SELECT email FROM pg_users WHERE id = ? LIMIT 1', args: [userId] });
  if (!res.rows || res.rows.length === 0) return false;
  const user = res.rows[0];
  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
  return adminEmails.includes(user.email as string);
};

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    if (!(await isAdmin(decoded.userId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const client = getDbClient();
    const res = await client.execute(`
      SELECT id, email, full_name, project_limit, created_at 
      FROM pg_users 
      ORDER BY created_at DESC
    `);
    
    return NextResponse.json({ users: res.rows || [] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const decoded = verifyToken(req);
    if (!(await isAdmin(decoded.userId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id, action } = await req.json();
    const client = getDbClient();

    if (action === 'upgrade_enterprise') {
      await client.execute({
        sql: 'UPDATE pg_users SET project_limit = 999999, unlimited_until = ? WHERE id = ?',
        args: ['2099-12-31T23:59:59Z', id]
      });
      return NextResponse.json({ message: 'User upgraded to Enterprise' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const decoded = verifyToken(req);
    if (!(await isAdmin(decoded.userId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    const client = getDbClient();

    // Ensure we don't delete other admins accidentally
    const targetRes = await client.execute({ sql: 'SELECT email FROM pg_users WHERE id = ? LIMIT 1', args: [id] });
    if (!targetRes.rows || targetRes.rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
    if (adminEmails.includes(targetRes.rows[0].email as string)) {
      return NextResponse.json({ error: 'Cannot delete an admin' }, { status: 403 });
    }

    // Delete user and associated projects + selections
    const tx = await client.transaction('write');
    try {
      await tx.execute({ sql: 'DELETE FROM pg_selections WHERE project_id IN (SELECT id FROM pg_projects WHERE user_id = ?)', args: [id] });
      await tx.execute({ sql: 'DELETE FROM pg_projects WHERE user_id = ?', args: [id] });
      await tx.execute({ sql: 'DELETE FROM pg_users WHERE id = ?', args: [id] });
      await tx.commit();
    } catch (txErr: any) {
      await tx.rollback();
      throw txErr;
    }

    return NextResponse.json({ message: 'User and all associated data deleted successfully' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
