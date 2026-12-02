import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  // Endpoint cron WAJIB dilindungi CRON_SECRET: header `Authorization: Bearer <secret>`
  // (dikirim otomatis oleh Vercel Cron) atau query `?secret=<secret>`.
  // Bila CRON_SECRET belum diset di environment, endpoint selalu menolak.
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');
  const querySecret = new URL(req.url).searchParams.get('secret');

  const authorized =
    !!secret && (authHeader === `Bearer ${secret}` || querySecret === secret);

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  console.log('Cron job berhasil dipanggil pada:', new Date().toISOString());

  // Di sini Anda bisa menambahkan logika yang ingin dijalankan secara rutin.
  // Misalnya: Mengecek invoice expired, menghapus data sampah, mengirim email rekapan harian, dsb.

  return NextResponse.json({
    success: true,
    message: 'Cron job berhasil dipanggil',
    timestamp: new Date().toISOString()
  });
}
