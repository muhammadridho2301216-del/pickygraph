import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function PUT(req: Request) {
  try {
    const decoded = verifyToken(req);
    const { full_name, studio_name, phone_number } = await req.json();

    const client = getDbClient();
    const userRes = await client.execute({
      sql: 'SELECT full_name, name_last_updated FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });

    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const user = userRes.rows[0];

    let updateSql = 'UPDATE pg_users SET studio_name = ?, phone_number = ?';
    let args: any[] = [studio_name || '', phone_number || ''];

    // If name is changing, check 30 days rule
    if (full_name && full_name !== user.full_name) {
      if (user.name_last_updated) {
        const lastUpdate = new Date(user.name_last_updated as string);
        const diffDays = (new Date().getTime() - lastUpdate.getTime()) / (1000 * 3600 * 24);
        if (diffDays < 30) {
          const daysLeft = Math.ceil(30 - diffDays);
          return NextResponse.json({ error: `Nama hanya dapat diubah 1x dalam 30 hari. Coba lagi dalam ${daysLeft} hari.` }, { status: 400 });
        }
      }
      
      updateSql += ", full_name = ?, name_last_updated = datetime('now')";
      args.push(full_name);
    }

    updateSql += ' WHERE id = ?';
    args.push(decoded.userId);

    await client.execute({ sql: updateSql, args });

    return NextResponse.json({ message: 'Profil berhasil diperbarui' });
  } catch (e: any) {
    console.error('Update profile error:', e);
    return NextResponse.json({ error: e.message || 'Gagal mengupdate profil' }, { status: 401 });
  }
}
