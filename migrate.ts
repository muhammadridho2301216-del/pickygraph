import { createClient } from '@libsql/client';

const client = createClient({
  url: 'libsql://rfxwedding-ridhofbry.aws-ap-south-1.turso.io',
  authToken: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3ODA4Mjk1MzIsImlkIjoiMDE5ZTkxOGQtYjcwMS03YjVhLWFhZGQtM2ZkYzBhMTVlZWU3IiwicmlkIjoiOWJlOGZjM2EtOWUyOS00NTc2LWFkMTMtZWI2OTJkNDhjNzNmIn0.z99eDb8_ZMEH6T3hf4fk92-rvqK25inh6ToCAFfxTitzuzCM00nNSDgT5Wnh5cTle3weq0CVX70W6vp_bIUJBg'
});

async function run() {
  try {
    await client.execute(`ALTER TABLE pg_users ADD COLUMN phone_number TEXT DEFAULT ''`);
    console.log('Added phone_number');
  } catch (e: any) {
    console.log('phone_number probably exists:', e.message);
  }
  
  try {
    await client.execute(`ALTER TABLE pg_users ADD COLUMN name_last_updated DATETIME`);
    console.log('Added name_last_updated');
  } catch (e: any) {
    console.log('name_last_updated probably exists:', e.message);
  }
}

run();
