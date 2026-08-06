const { createClient } = require('@libsql/client');

async function fixDb() {
  const url = process.env.TURSO_DATABASE_URL || "libsql://rfxwedding-ridhofbry.aws-ap-south-1.turso.io";
  const authToken = process.env.TURSO_AUTH_TOKEN || "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3ODA4Mjk1MzIsImlkIjoiMDE5ZTkxOGQtYjcwMS03YjVhLWFhZGQtM2ZkYzBhMTVlZWU3IiwicmlkIjoiOWJlOGZjM2EtOWUyOS00NTc2LWFkMTMtZWI2OTJkNDhjNzNmIn0.z99eDb8_ZMEH6T3hf4fk92-rvqK25inh6ToCAFfxTitzuzCM00nNSDgT5Wnh5cTle3weq0CVX70W6vp_bIUJBg";

  const client = createClient({ url, authToken });

  const statements = [
    "ALTER TABLE pg_blogs ADD COLUMN subtitle TEXT;",
    "ALTER TABLE pg_blogs ADD COLUMN slug TEXT;",
    "ALTER TABLE pg_blogs ADD COLUMN status TEXT DEFAULT 'published';",
    "ALTER TABLE pg_blogs ADD COLUMN updated_at TEXT;"
  ];

  for (const sql of statements) {
    try {
      await client.execute(sql);
      console.log(`Executed: ${sql}`);
    } catch (e) {
      console.log(`Failed (might already exist): ${sql} - ${e.message}`);
    }
  }
}

fixDb();
