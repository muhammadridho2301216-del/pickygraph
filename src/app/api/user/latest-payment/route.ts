import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const client = getDbClient();

    const result = await client.execute({
      sql: `SELECT * FROM pg_payments WHERE user_id = ? AND status = 'completed' ORDER BY created_at DESC LIMIT 1`,
      args: [decoded.userId]
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ payment: null });
    }

    return NextResponse.json({ payment: result.rows[0] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
