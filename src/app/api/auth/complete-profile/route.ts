import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { full_name, studio_name, phone_number, tempToken } = await req.json();

    if (!tempToken) {
      return NextResponse.json({ error: 'Session expired. Please login again.' }, { status: 401 });
    }

    let decoded: any;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET || 'rfx-super-secret-key-2024');
    } catch (e) {
      return NextResponse.json({ error: 'Invalid or expired session token.' }, { status: 401 });
    }

    const { email } = decoded;
    if (!email) {
      return NextResponse.json({ error: 'Invalid session data.' }, { status: 400 });
    }

    if (!full_name || !phone_number) {
      return NextResponse.json({ error: 'Nama Lengkap dan No. WhatsApp wajib diisi.' }, { status: 400 });
    }

    const dbClient = getDbClient();
    
    // Double check if user somehow already exists
    const existing = await dbClient.execute({
      sql: 'SELECT id FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    let userId = '';

    if (existing.rows.length > 0) {
      userId = existing.rows[0].id as string;
    } else {
      // Create new user
      const salt = await bcrypt.genSalt(10);
      const randomPass = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-10);
      const password_hash = await bcrypt.hash(randomPass, salt);

      userId = 'user-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
      
      await dbClient.execute({
        sql: "INSERT INTO pg_users (id, email, password, full_name, studio_name, phone_number, project_limit, created_at, is_verified) VALUES (?, ?, ?, ?, ?, ?, 2, datetime('now'), 1)",
        args: [userId, email, password_hash, full_name, studio_name || '', phone_number]
      });
    }

    // Generate real session JWT
    const token = jwt.sign(
      { userId, email },
      process.env.JWT_SECRET || 'rfx-super-secret-key-2024',
      { expiresIn: '7d' }
    );

    return NextResponse.json({ message: 'Profile completed successfully', token });
  } catch (e: any) {
    console.error("Complete Profile Error:", e);
    return NextResponse.json({ error: 'Gagal menyelesaikan profil.' }, { status: 500 });
  }
}
