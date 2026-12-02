// ---------------------------------------------------------------------------
// Transport email aplikasi.
//
// Utama: Resend API via HTTPS (api.resend.com) bila RESEND_API_KEY terisi.
// Port SMTP keluar (587/465) diblokir di level jaringan VPS Civo, jadi SMTP
// tidak bisa dipakai dari server produksi — konfigurasi SMTP dipertahankan
// hanya sebagai fallback untuk lingkungan lain.
//
// Alamat pengirim: env MAIL_FROM. Default Favora.pics <noreply@favora.pics>
// (domain favora.pics harus terverifikasi dulu di Resend; selama belum,
// MAIL_FROM diisi alamat pada domain yang sudah terverifikasi).
// ---------------------------------------------------------------------------

export interface MailInput {
  to: string;
  subject: string;
  html: string;
}

export function mailFrom(): string {
  return process.env.MAIL_FROM || 'Favora.pics <noreply@favora.pics>';
}

async function sendViaResend({ to, subject, html }: MailInput): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'User-Agent': 'curl/8.5.0'
    },
    body: JSON.stringify({ from: mailFrom(), to, subject, html })
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Resend API ${res.status}: ${body.slice(0, 300)}`);
  }
}

async function sendViaSmtp({ to, subject, html }: MailInput): Promise<void> {
  const nodemailer = require('nodemailer');
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: {
      user: process.env.SMTP_USER || 'test',
      pass: process.env.SMTP_PASS || 'test'
    }
  });
  await transporter.sendMail({ from: mailFrom(), to, subject, html });
}

/**
 * Kirim email. Melempar error bila transport aktif gagal,
 * agar pemanggil bisa membatalkan proses (mis. registrasi).
 */
export async function sendMail(input: MailInput): Promise<void> {
  if (process.env.RESEND_API_KEY) {
    await sendViaResend(input);
    return;
  }
  if (process.env.SMTP_HOST) {
    await sendViaSmtp(input);
    return;
  }
  console.log(`[DEV ONLY] Email untuk ${input.to} — subjek: ${input.subject} (tidak dikirim, transport belum dikonfigurasi)`);
}
