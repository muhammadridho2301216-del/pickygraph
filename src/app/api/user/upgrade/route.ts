import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

const PAKASIR_BASE = 'https://app.pakasir.com/api';

export async function POST(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();

    const { package: pkg, method } = await req.json();

    if (!pkg || !method) {
      return NextResponse.json({ error: 'Paket dan metode pembayaran wajib diisi.' }, { status: 400 });
    }

    const validPackages = ['medium', 'premium'];
    const validMethods = ['qris', 'bni_va', 'bri_va', 'cimb_niaga_va', 'permata_va'];

    if (!validPackages.includes(pkg)) {
      return NextResponse.json({ error: 'Paket tidak valid.' }, { status: 400 });
    }
    if (!validMethods.includes(method)) {
      return NextResponse.json({ error: 'Metode pembayaran tidak valid.' }, { status: 400 });
    }

    const amount = pkg === 'medium' ? 25000 : 50000;
    const orderId = 'PG-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();

    // Create transaction via Pakasir
    const pakasirSlug = process.env.PAKASIR_PROJECT_SLUG;
    const pakasirKey = process.env.PAKASIR_API_KEY;

    if (!pakasirSlug || !pakasirKey) {
      return NextResponse.json({ error: 'Payment gateway belum dikonfigurasi.' }, { status: 500 });
    }

    const pakasirRes = await fetch(`${PAKASIR_BASE}/transactioncreate/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project: pakasirSlug,
        order_id: orderId,
        amount,
        api_key: pakasirKey
      })
    });

    const pakasirData = await pakasirRes.json();

    if (!pakasirRes.ok) {
      console.error('[Pakasir Error]', pakasirData);
      return NextResponse.json({ error: 'Gagal membuat transaksi pembayaran.' }, { status: 502 });
    }

    // Save to database
    const payId = 'pay-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    await client.execute({
      sql: "INSERT INTO pg_payments (id, user_id, package, amount, proof_url, status, created_at, order_id, payment_method) VALUES (?, ?, ?, ?, '', 'pending', datetime('now'), ?, ?)",
      args: [payId, userId, pkg, amount, orderId, method]
    });

    return NextResponse.json({
      message: 'Transaksi berhasil dibuat.',
      payment: {
        id: payId,
        order_id: orderId,
        amount,
        method,
        package: pkg,
        pakasir_data: pakasirData
      }
    });
  } catch (e: any) {
    console.error('[Upgrade Error]', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
