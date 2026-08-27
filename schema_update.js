import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '.env') });

const client = createClient({
  url: process.env.VITE_TURSO_DATABASE_URL || process.env.TURSO_DATABASE_URL,
  authToken: process.env.VITE_TURSO_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN,
});

async function main() {
  console.log("Adding unlimited_until to pg_users...");
  try {
    await client.execute("ALTER TABLE pg_users ADD COLUMN unlimited_until TEXT;");
    console.log("Success.");
  } catch (e) {
    console.log("Might already exist: " + e.message);
  }

  console.log("Creating pg_blogs table...");
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS pg_blogs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        content TEXT NOT NULL,
        cover_image TEXT,
        status TEXT DEFAULT 'published',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);
    console.log("Success.");
  } catch (e) {
    console.log("Error creating table: " + e.message);
  }
}

main().catch(console.error);
