import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { email, code, new_password } = await req.json();
    if (!email || !code || !new_password) {
      return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 });
    }

    const client = getDbClient();
    const existing = await client.execute({
      sql: 'SELECT id, verification_code FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    if (existing.rows.length === 0 || existing.rows[0].verification_code !== code) {
      return NextResponse.json({ error: 'Kode OTP salah atau tidak valid.' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(new_password, salt);

    await client.execute({
      sql: "UPDATE pg_users SET password = ?, verification_code = NULL WHERE email = ?",
      args: [password_hash, email]
    });

    return NextResponse.json({ message: 'Kata sandi berhasil diperbarui.' });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
