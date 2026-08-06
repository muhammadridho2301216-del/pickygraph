const { createClient } = require('@libsql/client');

async function testDb() {
  const url = "libsql://rfxwedding-ridhofbry.aws-ap-south-1.turso.io";
  const authToken = "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3ODA4Mjk1MzIsImlkIjoiMDE5ZTkxOGQtYjcwMS03YjVhLWFhZGQtM2ZkYzBhMTVlZWU3IiwicmlkIjoiOWJlOGZjM2EtOWUyOS00NTc2LWFkMTMtZWI2OTJkNDhjNzNmIn0.z99eDb8_ZMEH6T3hf4fk92-rvqK25inh6ToCAFfxTitzuzCM00nNSDgT5Wnh5cTle3weq0CVX70W6vp_bIUJBg";

  const client = createClient({ url, authToken });

  try {
    const res = await client.execute(`SELECT slug, updated_at FROM pg_blogs WHERE status = 'published'`);
    console.log("Success:", res.rows);
  } catch (e) {
    console.error("Error:", e);
  }
}

testDb();
