import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();
    if (!email || !code) return NextResponse.json({ error: 'Email dan kode diperlukan' }, { status: 400 });

    const client = getDbClient();
    const userRes = await client.execute({
      sql: 'SELECT id, verification_code FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    if (userRes.rows.length === 0) return NextResponse.json({ error: 'Pengguna tidak ditemukan' }, { status: 404 });
    const user = userRes.rows[0];

    if (user.verification_code !== code) {
      return NextResponse.json({ error: 'Kode verifikasi salah' }, { status: 400 });
    }

    await client.execute({
      sql: 'UPDATE pg_users SET is_verified = 1, verification_code = NULL WHERE id = ?',
      args: [user.id]
    });

    return NextResponse.json({ message: 'Email berhasil diverifikasi' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
