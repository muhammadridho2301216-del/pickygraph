import { createClient } from '@libsql/client';
import dotenv from 'dotenv';

dotenv.config();

const url = process.env.TURSO_DATABASE_URL || '';
const authToken = process.env.TURSO_AUTH_TOKEN || '';

const client = createClient({ url, authToken });

async function main() {
  try {
    console.log('Adding custom_logo_size column to pg_users table...');
    await client.execute({
      sql: 'ALTER TABLE pg_users ADD COLUMN custom_logo_size INTEGER DEFAULT 60'
    });
    console.log('Success: custom_logo_size column added!');
  } catch (e: any) {
    if (e.message?.includes('duplicate column name')) {
      console.log('Column custom_logo_size already exists!');
    } else {
      console.error('Error adding column:', e);
    }
  }
}

main();
