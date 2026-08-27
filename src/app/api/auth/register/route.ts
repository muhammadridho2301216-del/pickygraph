import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { full_name, email, password, studio_name, phone_number, captchaToken } = await req.json();
    if (!full_name || !email || !password || !captchaToken) {
      return NextResponse.json({ error: 'Semua kolom wajib dan captcha harus diisi' }, { status: 400 });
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
    const existing = await client.execute({
      sql: 'SELECT id FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const id = 'user-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    await client.execute({
      sql: "INSERT INTO pg_users (id, email, password, full_name, studio_name, phone_number, project_limit, created_at, is_verified, verification_code) VALUES (?, ?, ?, ?, ?, ?, 2, datetime('now'), 0, ?)",
      args: [id, email, password_hash, full_name, studio_name || '', phone_number || '', verificationCode]
    });

    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.example.com',
      port: Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: process.env.SMTP_USER || 'test',
        pass: process.env.SMTP_PASS || 'test'
      }
    });

    try {
      if (process.env.SMTP_HOST) {
        await transporter.sendMail({
          from: `"Favora.pics" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
          to: email,
          subject: 'Kode Verifikasi Favora.pics',
          html: `
            <div style="font-family: Arial, sans-serif; background-color: #f0f9ff; padding: 40px 20px; color: #0f172a;">
              <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid rgba(28, 136, 168, 0.15);">
                <div style="text-align: center; padding: 30px 20px; background-color: #040b10;">
                  <div style="font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #0c1a24; font-family: Arial, Helvetica, sans-serif;">favora<span style="font-size: 14px; font-weight: 600; color: #1585a7;">.pics</span></div>
                </div>
                <div style="padding: 40px 30px;">
                  <h2 style="margin-top: 0; font-size: 22px; color: #0f172a;">Verifikasi Email Anda</h2>
                  <p style="font-size: 15px; line-height: 1.6; color: #475569;">Halo <strong>${full_name}</strong>,</p>
                  <p style="font-size: 15px; line-height: 1.6; color: #475569;">Terima kasih telah bergabung dengan Favora.pics! Untuk mulai menggunakan layanan kami, silakan verifikasi email Anda menggunakan kode OTP berikut:</p>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <span style="display: inline-block; background-color: #e0f2fe; color: #1c88a8; font-size: 32px; font-weight: 800; letter-spacing: 8px; padding: 15px 30px; border-radius: 12px; border: 2px dashed #2CB0D4;">
                      ${verificationCode}
                    </span>
                  </div>

                  <p style="font-size: 13px; line-height: 1.5; color: #94a3b8; text-align: center;">Jangan berikan kode ini kepada siapapun.</p>
                </div>
                <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
                  <p style="margin: 0; font-size: 12px; color: #94a3b8;">&copy; ${new Date().getFullYear()} Favora.pics. Hak Cipta Dilindungi.</p>
                </div>
              </div>
            </div>
          `
        });
      } else {
        console.log(`[DEV ONLY] OTP for ${email} is: ${verificationCode}`);
      }
    } catch (e: any) {
      console.log('Failed to send email', e);
      await client.execute({ sql: 'DELETE FROM pg_users WHERE id = ?', args: [id] });
      return NextResponse.json({ error: 'Gagal mengirim email OTP. Silakan pastikan password Brevo benar, atau coba gunakan Port 2525. (Error: ' + e.message + ')' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Registration successful', userId: id, requiresVerification: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
