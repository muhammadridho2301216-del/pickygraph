import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

// User menyatakan sudah membayar QRIS: pending -> verifying.
// Paket TIDAK aktif di sini; aktivasi hanya lewat verifikasi admin.
export async function POST(req: Request) {
  try {
    const decoded = verifyToken(req);
    const { order_id: orderId } = await req.json();

    if (!orderId) {
      return NextResponse.json({ error: 'order_id wajib diisi.' }, { status: 400 });
    }

    const client = getDbClient();
    const res = await client.execute({
      sql: "UPDATE pg_payments SET status = 'verifying' WHERE order_id = ? AND user_id = ? AND status = 'pending'",
      args: [orderId, decoded.userId]
    });

    if (res.rowsAffected === 0) {
      return NextResponse.json(
        { error: 'Pembayaran tidak ditemukan atau statusnya sudah berubah.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Terima kasih. Pembayaran Anda sedang diverifikasi admin.',
      status: 'verifying'
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
