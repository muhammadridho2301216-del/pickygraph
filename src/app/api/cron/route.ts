import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  // Opsional: Anda dapat mengamankan cron job ini dengan mengecek Authorization header.
  // Vercel akan mengirimkan header `Authorization: Bearer CRON_SECRET` jika disetting di dashboard.
  // const authHeader = req.headers.get('authorization');
  // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  //   return new Response('Unauthorized', { status: 401 });
  // }

  console.log('Cron job Vercel berhasil mengetuk pintu API pada:', new Date().toISOString());
  
  // Di sini Anda bisa menambahkan logika yang ingin dijalankan secara rutin.
  // Misalnya: Mengecek invoice expired, menghapus data sampah, mengirim email rekapan harian, dsb.

  return NextResponse.json({ 
    success: true, 
    message: 'Cron job berhasil dipanggil',
    timestamp: new Date().toISOString()
  });
}
