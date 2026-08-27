import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';

export async function POST(req: Request) {
  try {
    const { action, email, captchaToken } = await req.json();
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    if (action === 'request_otp') {
      if (!captchaToken) {
        return NextResponse.json({ error: 'Captcha is required' }, { status: 400 });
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
    }

    const client = getDbClient();
    const existing = await client.execute({
      sql: 'SELECT id, full_name FROM pg_users WHERE email = ? LIMIT 1',
      args: [email]
    });

    // To prevent email enumeration, we always return success even if not found
    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'If your email is registered, an OTP has been sent.' });
    }

    const user = existing.rows[0];
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await client.execute({
      sql: 'UPDATE pg_users SET verification_code = ? WHERE id = ?',
      args: [verificationCode, user.id]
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
          subject: 'Pemulihan Kata Sandi Favora.pics',
          html: `
            <div style="font-family: Arial, sans-serif; background-color: #f0f9ff; padding: 40px 20px; color: #0f172a;">
              <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid rgba(28, 136, 168, 0.15);">
                <div style="text-align: center; padding: 30px 20px; background-color: #040b10;">
                  <div style="font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #0c1a24; font-family: Arial, Helvetica, sans-serif;">favora<span style="font-size: 14px; font-weight: 600; color: #1585a7;">.pics</span></div>
                </div>
                <div style="padding: 40px 30px;">
                  <h2 style="margin-top: 0; font-size: 22px; color: #0f172a;">Pemulihan Kata Sandi</h2>
                  <p style="font-size: 15px; line-height: 1.6; color: #475569;">Halo <strong>${user.full_name}</strong>,</p>
                  <p style="font-size: 15px; line-height: 1.6; color: #475569;">Kami menerima permintaan untuk mengatur ulang kata sandi akun Favora.pics Anda. Gunakan kode OTP berikut untuk melanjutkan proses:</p>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <span style="display: inline-block; background-color: #e0f2fe; color: #1c88a8; font-size: 32px; font-weight: 800; letter-spacing: 8px; padding: 15px 30px; border-radius: 12px; border: 2px dashed #2CB0D4;">
                      ${verificationCode}
                    </span>
                  </div>

                  <p style="font-size: 13px; line-height: 1.5; color: #94a3b8; text-align: center;">Jika Anda tidak meminta pemulihan ini, abaikan email ini. Kode bersifat rahasia.</p>
                </div>
                <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
                  <p style="margin: 0; font-size: 12px; color: #94a3b8;">&copy; ${new Date().getFullYear()} Favora.pics. Hak Cipta Dilindungi.</p>
                </div>
              </div>
            </div>
          `
        });
      } else {
        console.log(`[DEV ONLY] Reset Password OTP for ${email} is: ${verificationCode}`);
      }
    } catch (e: any) {
      console.log('Failed to send email', e);
      return NextResponse.json({ error: 'Gagal mengirim email OTP.' }, { status: 500 });
    }

    return NextResponse.json({ message: 'If your email is registered, an OTP has been sent.' });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
