import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

// Status pembayaran QRIS dibaca dari database saja.
// Alur: pending -> verifying (user menekan "Saya Sudah Bayar")
//        -> completed / rejected (verifikasi manual oleh admin, pola bot jualan).
export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const url = new URL(req.url);
    const orderId = url.searchParams.get('order_id');

    if (!orderId) {
      return NextResponse.json({ error: 'order_id is required' }, { status: 400 });
    }

    const client = getDbClient();
    const payRes = await client.execute({
      sql: 'SELECT * FROM pg_payments WHERE order_id = ? AND user_id = ? LIMIT 1',
      args: [orderId, decoded.userId]
    });

    if (payRes.rows.length === 0) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    const payment = payRes.rows[0];
    return NextResponse.json({ status: payment.status, payment });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
