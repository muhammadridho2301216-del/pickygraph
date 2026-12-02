import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();
    
    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (id) {
      const projRes = await client.execute({
        sql: 'SELECT * FROM pg_projects WHERE id = ? AND user_id = ? LIMIT 1',
        args: [id, userId]
      });
      if (projRes.rows.length === 0) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
      
      const selRes = await client.execute({
        sql: 'SELECT photo_id, photo_url FROM pg_selections WHERE project_id = ? ORDER BY id ASC',
        args: [id]
      });

      // Kanonikalisasi URL unduhan dari photo_id: data lama menyimpan URL
      // domain usang (pickygraph.rfx.web.id sudah mati, pickygraph.biz.id
      // redirect) dan sebagian URL thumbnail lh3 yang kedaluwarsa — semuanya
      // membuat unduhan fotografer gagal / berisi error. URL relatif
      // /api/download selalu menunjuk proxy di domain yang sedang aktif.
      const selections = selRes.rows.map(r => {
        const pid = String(r.photo_id || '');
        if (/^[A-Za-z0-9_-]{10,}$/.test(pid)) {
          return `/api/download?fileId=${pid}`;
        }
        return r.photo_url;
      });

      return NextResponse.json({
        project: projRes.rows[0],
        selections
      });
    }

    const result = await client.execute({
      sql: 'SELECT * FROM pg_projects WHERE user_id = ? ORDER BY created_at DESC',
      args: [userId]
    });
    return NextResponse.json({ projects: result.rows });
  } catch (e: any) {
    // Bedakan error auth (401) dari error server/DB (500) — jangan telan semua jadi 401
    if (e.message === 'Unauthorized' || e.message === 'Invalid token') {
      return NextResponse.json({ error: e.message }, { status: 401 });
    }
    console.error('GET /api/user/projects error:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan internal server' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();

    const userRes = await client.execute({
      sql: 'SELECT project_limit, unlimited_until FROM pg_users WHERE id = ? LIMIT 1',
      args: [userId]
    });
    const user = userRes.rows[0];
    
    let activeLimit = Number(user.project_limit) || 2;
    if (user.unlimited_until && new Date(user.unlimited_until as string) > new Date()) {
      if (activeLimit <= 2) {
         activeLimit = 999999; // Backward compatibility untuk pengguna Pro lama
      }
    } else {
      activeLimit = 2; // Jika expired, paksa limit gratis
    }

    const countRes = await client.execute({
      sql: 'SELECT COUNT(*) as count FROM pg_projects WHERE user_id = ?',
      args: [userId]
    });
    if (Number(countRes.rows[0].count) >= activeLimit) {
      return NextResponse.json({ 
        error: 'PROJECT_LIMIT_REACHED', 
        message: `Limit project Anda (${activeLimit}) sudah penuh. Silakan perpanjang/upgrade paket via Dashboard.` 
      }, { status: 403 });
    }

    const body = await req.json();
    const { title, client_name, client_phone, client_password, drive_folder_id, slug, selection_limit } = body;
    if (!title || !slug || !drive_folder_id || !client_password) {
      return NextResponse.json({ error: 'Title, Slug, Drive Folder ID, and Password are required' }, { status: 400 });
    }

    const slugRes = await client.execute({
      sql: 'SELECT id FROM pg_projects WHERE slug = ? LIMIT 1',
      args: [slug]
    });
    if (slugRes.rows.length > 0) return NextResponse.json({ error: 'Slug sudah dipakai' }, { status: 400 });

    const id = 'pg-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    await client.execute({
      sql: "INSERT INTO pg_projects (id, user_id, title, client_name, client_phone, client_password, drive_folder_id, slug, selection_limit, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', datetime('now'))",
      args: [id, userId, title, client_name || '', client_phone || '', client_password, drive_folder_id, slug, selection_limit || 75]
    });

    return NextResponse.json({ message: 'Project created', id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();

    const body = await req.json();
    const { id, title, client_name, client_phone, client_password, drive_folder_id, slug, selection_limit } = body;
    
    const ownRes = await client.execute({
      sql: 'SELECT id FROM pg_projects WHERE id = ? AND user_id = ?',
      args: [id, userId]
    });
    if (ownRes.rows.length === 0) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });

    await client.execute({
      sql: "UPDATE pg_projects SET title = ?, client_name = ?, client_phone = ?, client_password = ?, drive_folder_id = ?, slug = ?, selection_limit = ?, updated_at = datetime('now') WHERE id = ?",
      args: [title, client_name, client_phone, client_password, drive_folder_id, slug, selection_limit, id]
    });

    return NextResponse.json({ message: 'Project updated' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    const client = getDbClient();

    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    const ownRes = await client.execute({
      sql: 'SELECT id FROM pg_projects WHERE id = ? AND user_id = ?',
      args: [id, userId]
    });
    if (ownRes.rows.length === 0) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });

    await client.execute({
      sql: 'DELETE FROM pg_selections WHERE project_id = ?',
      args: [id]
    });
    await client.execute({
      sql: 'DELETE FROM pg_projects WHERE id = ?',
      args: [id]
    });

    return NextResponse.json({ message: 'Project deleted' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
