export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const body = await req.json();
    const { sql, args } = body;

    // VERY Basic Security Guardrail (Prevents DROP, ALTER, TRUNCATE)
    const upperSql = sql.toUpperCase();
    if (upperSql.includes('DROP ') || upperSql.includes('ALTER ') || upperSql.includes('TRUNCATE ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized SQL operation' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const url = process.env.TURSO_DATABASE_URL || process.env.VITE_TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN || process.env.VITE_TURSO_AUTH_TOKEN;

    if (!url || !authToken) {
      return new Response(JSON.stringify({ error: 'Database not configured on server' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Import @libsql/client dynamically for edge runtime compatibility
    const { createClient } = await import('@libsql/client/web');
    
    const client = createClient({ url, authToken });
    const result = await client.execute({ sql, args: args || [] });
    
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
