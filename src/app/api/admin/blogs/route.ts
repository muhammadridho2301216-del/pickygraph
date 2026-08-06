import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

async function verifyAdmin(req: Request) {
  const decoded = verifyToken(req);
  const client = getDbClient();
  const res = await client.execute({
    sql: 'SELECT email FROM pg_users WHERE id = ? LIMIT 1',
    args: [decoded.userId]
  });
  if (res.rows.length === 0) throw new Error('User not found');
  
  const email = res.rows[0].email as string;
  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
  if (!adminEmails.includes(email)) throw new Error('Not an admin');
  
  return client;
}

export async function GET(req: Request) {
  try {
    const client = await verifyAdmin(req);
    const result = await client.execute('SELECT * FROM pg_blogs ORDER BY created_at DESC');
    return NextResponse.json({ blogs: result.rows });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const client = await verifyAdmin(req);
    const { title, subtitle, cover_url, content } = await req.json();
    
    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    const id = 'blg-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    
    await client.execute({
      sql: 'INSERT INTO pg_blogs (id, title, subtitle, cover_url, content, slug, status, updated_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime("now"), datetime("now"))',
      args: [id, title, subtitle || '', cover_url || '', content || '', slug, 'published']
    });

    return NextResponse.json({ message: 'Blog created', id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const client = await verifyAdmin(req);
    const { id, title, subtitle, cover_url, content } = await req.json();
    
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    
    await client.execute({
      sql: 'UPDATE pg_blogs SET title = ?, subtitle = ?, cover_url = ?, content = ?, slug = ?, updated_at = datetime("now") WHERE id = ?',
      args: [title, subtitle || '', cover_url || '', content || '', slug, id]
    });

    return NextResponse.json({ message: 'Blog updated' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const client = await verifyAdmin(req);
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    await client.execute({
      sql: 'DELETE FROM pg_blogs WHERE id = ?',
      args: [id]
    });

    return NextResponse.json({ message: 'Blog deleted' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
