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
