import { getDbClient } from '../_lib/db.js';

const client = getDbClient();

const SAWERIA_STREAM_KEY = process.env.SAWERIA_STREAM_KEY || ''; // Optional: untuk validasi signature kalau ada

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = req.body;
    
    // Webhook Saweria akan mengirim donator_email, amount_raw, dll.
    const { amount_raw, donator_email, type } = payload;

    // Filter event type (kalau saweria support webhook type, pastikan itu donation)
    // Minimal 25000
    if (amount_raw >= 25000 && donator_email) {
      
      // Cek apakah email terdaftar di Pickygraph
      const userRes = await client.execute({
        sql: 'SELECT id, unlimited_until FROM pg_users WHERE email = ? LIMIT 1',
        args: [donator_email]
      });

      if (userRes.rows.length > 0) {
        const user = userRes.rows[0];
        
        // Kalkulasi waktu: tambah 2 bulan (60 hari)
        let currentValid = new Date();
        if (user.unlimited_until) {
          const existingDate = new Date(user.unlimited_until);
          if (existingDate > currentValid) {
            currentValid = existingDate; // Extend dari expiry date jika masih aktif
          }
        }
        
        currentValid.setMonth(currentValid.getMonth() + 2);
        const newExpiry = currentValid.toISOString();

        // Update database
        await client.execute({
          sql: 'UPDATE pg_users SET unlimited_until = ? WHERE id = ?',
          args: [newExpiry, user.id]
        });
        
        console.log(`[Saweria Webhook] Upgraded user ${donator_email} to unlimited until ${newExpiry}`);
      } else {
        console.log(`[Saweria Webhook] User with email ${donator_email} not found. Ignore.`);
      }
    }

    // Selalu respon 200 OK agar Saweria tidak retry berkali-kali
    return res.status(200).json({ received: true });
  } catch (e) {
    console.error('[Saweria Webhook Error]', e);
    // Return 200 to prevent retries on error that won't resolve
    return res.status(200).json({ error: e.message });
  }
}
