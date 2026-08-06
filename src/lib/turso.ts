/**
 * Turso Database Client
 * Koneksi ke Turso LibSQL database untuk Wedding SaaS Builder
 */

// Client DB Proxy to Serverless
// VITE_TURSO_AUTH_TOKEN is completely removed from frontend memory

/**
 * Execute a single SQL statement with params via Vercel Serverless API
 */
export async function dbExecute(sql: string, args: any = {}) {
  // Convert undefined values to null to prevent JSON.stringify from dropping keys
  const safeArgs = Array.isArray(args) 
    ? args.map(v => v === undefined ? null : v)
    : Object.fromEntries(
        Object.entries(args).map(([k, v]) => [k, v === undefined ? null : v])
      );

  const response = await fetch('https://undangankita.rfx.web.id/api/db', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql, args: safeArgs })
  });
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Database query failed');
  }
  
  const data = await response.json();
  
  // Convert array of arrays to array of objects if needed
  if (data && data.columns && data.rows && Array.isArray(data.rows[0])) {
    const mappedRows = data.rows.map((row: any[]) => {
      const obj: any = {};
      data.columns.forEach((col: string, i: number) => {
        obj[col] = row[i];
      });
      return obj;
    });
    return { ...data, rows: mappedRows };
  }
  
  return data;
}

/**
 * Execute a batch of SQL statements via API
 */
export async function dbBatch(statements: { sql: string; args?: Record<string, any> }[]) {
  // For basic proxy, we'll execute sequentially if batch isn't supported by our simple proxy
  // Alternatively, enhance api/db.js to support batch. For now, we simulate batch.
  const results = [];
  for (const stmt of statements) {
    results.push(await dbExecute(stmt.sql, stmt.args));
  }
  return results;
}

/**
 * Helper: generate unique ID
 */
export function genId(prefix: string = '') {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}-${timestamp}${random}` : `${timestamp}${random}`;
}
