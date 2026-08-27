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
    const result = await client.execute('SELECT * FROM pg_docs ORDER BY created_at DESC');
    return NextResponse.json({ docs: result.rows });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const client = await verifyAdmin(req);
    const { title, subtitle, youtube_link, cover_url, content } = await req.json();
    
    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    const id = 'doc-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    await client.execute({
      sql: 'INSERT INTO pg_docs (id, title, subtitle, youtube_link, cover_url, content, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime("now"))',
      args: [id, title, subtitle || '', youtube_link || '', cover_url || '', content || '']
    });

    return NextResponse.json({ message: 'Document created', id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const client = await verifyAdmin(req);
    const { id, title, subtitle, youtube_link, cover_url, content } = await req.json();
    
    await client.execute({
      sql: 'UPDATE pg_docs SET title = ?, subtitle = ?, youtube_link = ?, cover_url = ?, content = ? WHERE id = ?',
      args: [title, subtitle || '', youtube_link || '', cover_url || '', content || '', id]
    });

    return NextResponse.json({ message: 'Document updated' });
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
      sql: 'DELETE FROM pg_docs WHERE id = ?',
      args: [id]
    });

    return NextResponse.json({ message: 'Document deleted' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
