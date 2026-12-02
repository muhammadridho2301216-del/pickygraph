import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';
import { buildDynamicQris } from '../../../../lib/qris';

// Harga paket TETAP (tidak diubah): medium Rp25.000, premium Rp50.000.
// Pembayaran kini QRIS dinamis (pola bot jualan RFX): string QRIS merchant
// dibuat per-order dengan nominal + kode unik 2 digit agar admin bisa
// mencocokkan mutasi secara manual. Pakasir tidak lagi ditawarkan.
const PACKAGE_PRICES: Record<string, number> = {
  medium: 25000,
  premium: 50000
};

export async function POST(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();

    const { package: pkg, method } = await req.json();

    if (!pkg) {
      return NextResponse.json({ error: 'Paket wajib diisi.' }, { status: 400 });
    }
    if (!PACKAGE_PRICES[pkg]) {
      return NextResponse.json({ error: 'Paket tidak valid.' }, { status: 400 });
    }
    if (method && method !== 'qris') {
      return NextResponse.json(
        { error: 'Metode pembayaran tidak tersedia. Saat ini hanya QRIS.' },
        { status: 400 }
      );
    }

    const baseAmount = PACKAGE_PRICES[pkg];

    // Kode unik 2 digit (11–99) yang belum dipakai pembayaran QRIS aktif lain,
    // supaya nominal transfer unik dan mudah dicocokkan admin di mutasi.
    let uniqueCode = 0;
    let totalAmount = 0;
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = 11 + Math.floor(Math.random() * 89);
      const total = baseAmount + candidate;
      const clash = await client.execute({
        sql: "SELECT id FROM pg_payments WHERE amount = ? AND status IN ('pending', 'verifying') LIMIT 1",
        args: [total]
      });
      if (clash.rows.length === 0) {
        uniqueCode = candidate;
        totalAmount = total;
        break;
      }
    }
    if (!uniqueCode) {
      return NextResponse.json(
        { error: 'Sedang ramai. Silakan coba lagi dalam beberapa menit.' },
        { status: 503 }
      );
    }

    const qrisString = buildDynamicQris(totalAmount);
    if (!qrisString) {
      return NextResponse.json(
        { error: 'Pembayaran QRIS belum dikonfigurasi.' },
        { status: 500 }
      );
    }

    const orderId =
      'PG-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
    const payId = 'pay-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);

    await client.execute({
      sql: "INSERT INTO pg_payments (id, user_id, package, amount, proof_url, status, created_at, order_id, payment_method) VALUES (?, ?, ?, ?, '', 'pending', datetime('now'), ?, 'qris')",
      args: [payId, userId, pkg, totalAmount, orderId]
    });

    return NextResponse.json({
      message: 'Transaksi berhasil dibuat.',
      payment: {
        id: payId,
        order_id: orderId,
        amount: totalAmount,
        base_amount: baseAmount,
        unique_code: uniqueCode,
        method: 'qris',
        package: pkg,
        qris_string: qrisString
      }
    });
  } catch (e: any) {
    console.error('[Upgrade Error]', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
