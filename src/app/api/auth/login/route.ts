import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'rfx-super-secret-key-2024';

export async function POST(req: Request) {
  try {
    const { email, password, captchaToken } = await req.json();
    if (!email || !password || !captchaToken) {
      return NextResponse.json({ error: 'Email, password, and captcha are required' }, { status: 400 });
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (secretKey) {
      const verifyRes = await fetch(`https://www.google.com/recaptcha/api/siteverify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `secret=${secretKey}&response=${captchaToken}`
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        return NextResponse.json({ error: 'Verifikasi reCAPTCHA gagal. Anda terdeteksi sebagai bot.' }, { status: 403 });
      }
    }

    const client = getDbClient();
    const userRes = await client.execute({
      sql: 'SELECT id, email, password, full_name, unlimited_until, project_limit, is_verified, custom_logo, custom_domain FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const user = userRes.rows[0];

    if (!user.is_verified) {
      return NextResponse.json({ error: 'USER_NOT_VERIFIED', message: 'Email belum diverifikasi. Silakan cek email Anda untuk OTP.' }, { status: 403 });
    }

    const isMatch = await bcrypt.compare(password, user.password as string);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
    const isAdmin = adminEmails.includes(user.email as string);

    return NextResponse.json({ 
      message: 'Login successful', 
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        unlimitedUntil: isAdmin ? '2099-12-31T23:59:59Z' : user.unlimited_until,
        projectLimit: isAdmin ? 999999 : user.project_limit,
        isEnterprise: isAdmin || (user.project_limit as number) >= 999999,
        customLogo: user.custom_logo || null,
        customDomain: user.custom_domain || null,
        customLogoSize: user.custom_logo_size || 60
      }
    });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
