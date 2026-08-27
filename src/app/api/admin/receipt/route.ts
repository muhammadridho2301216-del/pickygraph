import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const client = getDbClient();

    // Verify admin
    const userRes = await client.execute({
      sql: 'SELECT email FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });
    if (userRes.rows.length === 0) throw new Error('User not found');
    const email = userRes.rows[0].email as string;
    const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
    if (!adminEmails.includes(email)) throw new Error('Not an admin');

    const url = new URL(req.url);
    const paymentId = url.searchParams.get('id');

    if (!paymentId) {
      return NextResponse.json({ error: 'Payment ID is required' }, { status: 400 });
    }

    const result = await client.execute({
      sql: `SELECT p.*, u.email, u.full_name, u.studio_name, u.phone_number 
            FROM pg_payments p 
            JOIN pg_users u ON p.user_id = u.id 
            WHERE p.id = ? 
            LIMIT 1`,
      args: [paymentId]
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    return NextResponse.json({ receipt: result.rows[0] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
