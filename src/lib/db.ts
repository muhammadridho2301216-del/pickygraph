import { createClient } from '@libsql/client/web';

export function getDbClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url || !authToken) {
    throw new Error(
      'Database belum dikonfigurasi: TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN wajib diset di environment.'
    );
  }

  return createClient({ url, authToken });
}

// ---------------------------------------------------------------------------
// Migrasi skema ringan (idempoten, dijalankan sekali per proses):
// kolom trial_used_at di pg_users untuk aktivasi free trial sekali per akun.
// Error "duplicate column" diabaikan — artinya kolom sudah ada.
// ---------------------------------------------------------------------------
let schemaPromise: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      try {
        const client = getDbClient();
        await client.execute('ALTER TABLE pg_users ADD COLUMN trial_used_at TEXT');
      } catch (e: any) {
        const msg = String(e?.message || '');
        if (!/duplicate column|already exists/i.test(msg)) {
          console.error('ensureSchema: migrasi trial_used_at gagal:', msg);
          schemaPromise = null; // boleh dicoba lagi pada request berikutnya
        }
      }
    })();
  }
  return schemaPromise;
}
