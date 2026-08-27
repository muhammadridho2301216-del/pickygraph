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
  
  return { userId: decoded.userId, client };
}

export async function GET(req: Request) {
  try {
    const { client } = await verifyAdmin(req);
    
    const result = await client.execute({
      sql: `SELECT p.*, u.email, u.full_name, u.phone_number 
            FROM pg_payments p 
            JOIN pg_users u ON p.user_id = u.id 
            ORDER BY p.created_at DESC`
    });
    
    return NextResponse.json({ payments: result.rows });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
