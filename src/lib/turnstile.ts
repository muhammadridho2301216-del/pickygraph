/**
 * Verifikasi token Cloudflare Turnstile di server (siteverify).
 * Bila TURNSTILE_SECRET_KEY belum diset, verifikasi dilewati (mengembalikan true)
 * agar perilaku konsisten dengan pola captcha sebelumnya.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  remoteIp?: string | null
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set('remoteip', remoteIp);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body
    });
    const data = await res.json();
    return !!data.success;
  } catch (err) {
    console.error('Turnstile siteverify error:', err);
    return false;
  }
}
