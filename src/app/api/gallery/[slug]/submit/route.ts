import { NextRequest, NextResponse } from 'next/server';
import { getDbClient } from '../../../../../lib/db';
import { genId } from '../../../../../lib/id';
import { galleryCookieName, verifyGalleryUnlock } from '../../../../../lib/gallery-auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: 'Slug parameter is required' }, { status: 400 });
    }

    const body = await req.json();
    const { selections, projectId, clientName } = body;

    if (!projectId || !selections || !Array.isArray(selections)) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 });
    }

    const client = getDbClient();

    // Verifikasi Project
    const prjRes = await client.execute({
      sql: 'SELECT id, status, client_password FROM pg_projects WHERE slug = ? AND id = ? LIMIT 1',
      args: [slug, projectId]
    });

    if (prjRes.rows.length === 0) {
      return NextResponse.json({ error: 'Project tidak valid' }, { status: 404 });
    }

    // Proyek berpassword: submit WAJIB membawa cookie unlock yang valid
    // (bukti password sudah diverifikasi di server lewat endpoint unlock)
    const storedPassword = (prjRes.rows[0].client_password as string) || '';
    if (storedPassword) {
      const unlockToken = req.cookies.get(galleryCookieName(slug))?.value;
      if (!verifyGalleryUnlock(unlockToken, slug, String(projectId))) {
        return NextResponse.json(
          { error: 'Galeri terkunci. Masukkan password galeri terlebih dahulu.' },
          { status: 401 }
        );
      }
    }

    if (prjRes.rows[0].status === 'completed' || prjRes.rows[0].status === 'submitted') {
      return NextResponse.json({ error: 'Project ini sudah disubmit sebelumnya' }, { status: 400 });
    }

    // Gunakan Transaction
    const tx = await client.transaction('write');
    try {
      // 1. Delete old selections
      await tx.execute({
        sql: 'DELETE FROM pg_selections WHERE project_id = ?',
        args: [projectId]
      });

      // 2. Insert new selections
      for (const photo of selections) {
        await tx.execute({
          sql: "INSERT INTO pg_selections (id, project_id, photo_id, photo_url, print_size, created_at) VALUES (?, ?, ?, ?, ?, datetime('now'))",
          args: [genId('pgs'), projectId, photo.id, photo.originalUrl, photo.printSize]
        });
      }

      // 3. Update project status
      await tx.execute({
        sql: "UPDATE pg_projects SET status = 'submitted' WHERE id = ?",
        args: [projectId]
      });

      await tx.commit();
    } catch (txErr: any) {
      await tx.rollback();
      throw new Error('Gagal menyimpan data ke database: ' + txErr.message);
    }

    // Notify Admin via Expo Push API
    try {
      const tokenRes = await client.execute({
        sql: "SELECT value FROM admin_settings WHERE key = 'push_token'"
      });
      
      if (tokenRes.rows && tokenRes.rows.length > 0) {
        const pushToken = tokenRes.rows[0].value;
        if (pushToken) {
          await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: pushToken,
              title: '✅ Favora.pics Selesai',
              body: `Klien ${clientName || 'Anda'} telah selesai memilih ${selections.length} foto!`,
              data: { type: 'favora', projectId }
            })
          }).catch(() => {}); // ignore push notification errors
        }
      }
    } catch (pushErr) {
      console.error('Failed to send push notification', pushErr);
    }

    return NextResponse.json({ message: 'Berhasil menyimpan pilihan', status: 'submitted' });
  } catch (err: any) {
    console.error('API Gallery Submit Error:', err);
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan internal server' }, { status: 500 });
  }
}
