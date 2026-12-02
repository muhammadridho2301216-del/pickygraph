import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { galleryCookieName, verifyGalleryUnlock } from '../../../../lib/gallery-auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: 'Slug parameter is required' }, { status: 400 });
    }

    const client = getDbClient();

    // 1. Ambil Project Data — kolom EKSPLISIT: client_password TIDAK PERNAH dikirim ke klien.
    //    Sebagai gantinya kirim has_password (boolean) + unlocked (status cookie unlock).
    const prjRes = await client.execute({
      sql: `
        SELECT p.id, p.title, p.client_name, p.drive_folder_id, p.slug, p.status,
               p.selection_limit, p.revision_count, p.created_at,
               CASE WHEN p.client_password IS NOT NULL AND p.client_password <> '' THEN 1 ELSE 0 END AS has_password,
               u.custom_logo, u.custom_domain, u.custom_logo_size
        FROM pg_projects p
        LEFT JOIN pg_users u ON p.user_id = u.id
        WHERE p.slug = ? LIMIT 1
      `,
      args: [slug]
    });

    if (!prjRes.rows || prjRes.rows.length === 0) {
      return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });
    }
    const row: any = prjRes.rows[0];
    const hasPassword = Number(row.has_password) === 1;
    const unlocked =
      !hasPassword ||
      verifyGalleryUnlock(req.cookies.get(galleryCookieName(slug))?.value, slug, String(row.id));

    const project = { ...row, has_password: hasPassword, unlocked };

    // 2. Ambil Selections
    const selRes = await client.execute({
      sql: 'SELECT photo_id, print_size FROM pg_selections WHERE project_id = ?',
      args: [project.id]
    });

    return NextResponse.json({
      project,
      selections: selRes.rows || []
    });
  } catch (err: any) {
    console.error('API Gallery GET Error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan internal server' }, { status: 500 });
  }
}
