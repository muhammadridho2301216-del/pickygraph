import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '.env.local') });

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error("TURSO_DATABASE_URL or TURSO_AUTH_TOKEN not found in env");
  process.exit(1);
}

const client = createClient({ url, authToken });

async function migrate() {
  try {
    console.log("Adding client_phone to pg_projects...");
    await client.execute('ALTER TABLE pg_projects ADD COLUMN client_phone VARCHAR(50);').catch((e) => console.log('Column client_phone might already exist:', e.message));
    
    console.log("Adding revision_count to pg_projects...");
    await client.execute('ALTER TABLE pg_projects ADD COLUMN revision_count INTEGER DEFAULT 0;').catch((e) => console.log('Column revision_count might already exist:', e.message));
    
    console.log("Adding is_verified to pg_users...");
    await client.execute('ALTER TABLE pg_users ADD COLUMN is_verified BOOLEAN DEFAULT 0;').catch((e) => console.log('Column is_verified might already exist:', e.message));
    
    console.log("Adding verification_code to pg_users...");
    await client.execute('ALTER TABLE pg_users ADD COLUMN verification_code VARCHAR(10);').catch((e) => console.log('Column verification_code might already exist:', e.message));

    console.log("Adding client_password to pg_projects...");
    await client.execute('ALTER TABLE pg_projects ADD COLUMN client_password TEXT DEFAULT \'\';').catch((e) => console.log('Column client_password might already exist:', e.message));

    console.log("Creating pg_payments table...");
    await client.execute(`
      CREATE TABLE IF NOT EXISTS pg_payments (
        id VARCHAR(50) PRIMARY KEY,
        user_id VARCHAR(50) NOT NULL,
        package VARCHAR(20) NOT NULL,
        amount INTEGER NOT NULL,
        proof_url TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `).catch(e => console.log(e.message));

    console.log("Creating pg_docs table...");
    await client.execute(`
      CREATE TABLE IF NOT EXISTS pg_docs (
        id VARCHAR(50) PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT,
        youtube_link TEXT,
        cover_url TEXT,
        content TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `).catch(e => console.log(e.message));

    console.log("Creating pg_blogs table...");
    await client.execute(`
      CREATE TABLE IF NOT EXISTS pg_blogs (
        id VARCHAR(50) PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT,
        cover_url TEXT,
        content TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `).catch(e => console.log(e.message));

    console.log("Migration successful!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

migrate();
