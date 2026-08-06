import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const url = new URL(req.url);
    const paymentId = url.searchParams.get('id');

    if (!paymentId) {
      return NextResponse.json({ error: 'Payment ID is required' }, { status: 400 });
    }

    const client = getDbClient();

    const result = await client.execute({
      sql: `SELECT p.*, u.email, u.full_name, u.studio_name, u.phone_number 
            FROM pg_payments p 
            JOIN pg_users u ON p.user_id = u.id 
            WHERE p.id = ? AND p.user_id = ? 
            LIMIT 1`,
      args: [paymentId, decoded.userId]
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ invoice: result.rows[0] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
