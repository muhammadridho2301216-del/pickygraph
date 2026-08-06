import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get('slug');
    if (!slug) return NextResponse.json({ error: 'Slug is required' }, { status: 400 });

    const client = getDbClient();
    const result = await client.execute({
      sql: `SELECT id, title, slug, content, cover_url AS cover_image, created_at, updated_at 
            FROM pg_blogs 
            WHERE slug = ? AND status = 'published' LIMIT 1`,
      args: [slug]
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    return NextResponse.json({ blog: result.rows[0] });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
