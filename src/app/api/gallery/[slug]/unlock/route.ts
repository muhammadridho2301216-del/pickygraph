import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '../../../../../lib/db';
import { galleryCookieName, signGalleryUnlock } from '../../../../../lib/gallery-auth';

/**
 * Verifikasi password galeri DI SERVER.
 * Bila cocok: set cookie httpOnly bertanda tangan (12 jam) sebagai bukti unlock,
 * yang kemudian diperiksa oleh endpoint submit.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: 'Slug parameter is required' }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const password = typeof body.password === 'string' ? body.password : '';

    const client = getDbClient();
    const prjRes = await client.execute({
      sql: 'SELECT id, client_password FROM pg_projects WHERE slug = ? LIMIT 1',
      args: [slug]
    });

    if (!prjRes.rows || prjRes.rows.length === 0) {
      return NextResponse.json({ error: 'Project tidak ditemukan.' }, { status: 404 });
    }

    const project = prjRes.rows[0];
    const storedPassword = (project.client_password as string) || '';

    // Proyek tanpa password: langsung terbuka, tidak perlu cookie
    if (!storedPassword) {
      return NextResponse.json({ unlocked: true });
    }

    if (password !== storedPassword) {
      return NextResponse.json({ error: 'Password salah. Silakan coba lagi.' }, { status: 401 });
    }

    const response = NextResponse.json({ unlocked: true });
    response.cookies.set(galleryCookieName(slug), signGalleryUnlock(slug, String(project.id)), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: `/api/gallery/${slug}`,
      maxAge: 12 * 60 * 60 // 12 jam
    });
    return response;
  } catch (err: any) {
    console.error('API Gallery Unlock Error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan internal server' }, { status: 500 });
  }
}
