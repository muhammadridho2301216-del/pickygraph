import { NextResponse } from 'next/server';
import { getDbClient } from '../../../lib/db';

export async function GET() {
  try {
    const client = getDbClient();
    const result = await client.execute(`
      SELECT id, title, slug, cover_url AS cover_image, created_at 
      FROM pg_blogs 
      WHERE status = 'published' 
      ORDER BY created_at DESC
    `);

    return NextResponse.json({ blogs: result.rows });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
