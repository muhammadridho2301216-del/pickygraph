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

// Verifikasi manual pembayaran QRIS oleh admin (pola bot jualan):
// approve -> paket aktif (limit sesuai paket, masa aktif +2 bulan dari sekarang,
// sama seperti perhitungan penyelesaian pembayaran yang lama), status completed.
// reject  -> status rejected, paket tidak berubah.
export async function POST(req: Request) {
  try {
    const { client } = await verifyAdmin(req);
    const { payment_id: paymentId, action } = await req.json();

    if (!paymentId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'payment_id dan action (approve/reject) wajib diisi.' }, { status: 400 });
    }

    const payRes = await client.execute({
      sql: 'SELECT * FROM pg_payments WHERE id = ? LIMIT 1',
      args: [paymentId]
    });
    if (payRes.rows.length === 0) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }
    const payment = payRes.rows[0];

    if (!['pending', 'verifying'].includes(payment.status as string)) {
      return NextResponse.json(
        { error: `Pembayaran dengan status '${payment.status}' tidak bisa diverifikasi lagi.` },
        { status: 400 }
      );
    }

    if (action === 'reject') {
      await client.execute({
        sql: "UPDATE pg_payments SET status = 'rejected' WHERE id = ?",
        args: [paymentId]
      });
      return NextResponse.json({ message: 'Pembayaran ditolak.', status: 'rejected' });
    }

    let projectLimit = 2;
    if (payment.package === 'medium') projectLimit = 10;
    else if (payment.package === 'premium') projectLimit = 20;

    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() + 2);
    const newExpiry = baseDate.toISOString();

    await client.execute({
      sql: 'UPDATE pg_users SET project_limit = ?, unlimited_until = ? WHERE id = ?',
      args: [projectLimit, newExpiry, payment.user_id]
    });

    await client.execute({
      sql: "UPDATE pg_payments SET status = 'completed', completed_at = ? WHERE id = ?",
      args: [new Date().toISOString(), paymentId]
    });

    return NextResponse.json({
      message: 'Pembayaran terverifikasi. Paket user telah diaktifkan.',
      status: 'completed',
      projectLimit,
      unlimitedUntil: newExpiry
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
