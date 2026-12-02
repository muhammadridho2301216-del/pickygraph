import { NextResponse } from 'next/server';
import { getDbClient, ensureSchema } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

// Free trial: paket Medium (project_limit 10) selama 7 hari, sekali per akun.
// Penegakan di server: kolom trial_used_at di pg_users menjadi bukti pakai;
// update bersyarat (WHERE trial_used_at IS NULL) mencegah aktivasi ganda
// termasuk dari request bersamaan.
const TRIAL_DAYS = 7;
const TRIAL_LIMIT = 10; // setara paket medium

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    await ensureSchema();
    const client = getDbClient();

    const res = await client.execute({
      sql: 'SELECT trial_used_at, unlimited_until FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });
    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const user = res.rows[0];
    const hasActivePlan =
      !!user.unlimited_until && new Date(user.unlimited_until as string) > new Date();

    return NextResponse.json({
      trialUsedAt: user.trial_used_at || null,
      eligible: !user.trial_used_at && !hasActivePlan,
      hasActivePlan,
      trialDays: TRIAL_DAYS,
      trialPackage: 'medium'
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const decoded = verifyToken(req);
    await ensureSchema();
    const client = getDbClient();

    const res = await client.execute({
      sql: 'SELECT trial_used_at, unlimited_until FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });
    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const user = res.rows[0];

    if (user.trial_used_at) {
      return NextResponse.json(
        { error: 'Free trial sudah pernah digunakan untuk akun ini.' },
        { status: 400 }
      );
    }
    if (user.unlimited_until && new Date(user.unlimited_until as string) > new Date()) {
      return NextResponse.json(
        { error: 'Anda masih memiliki paket aktif. Trial hanya untuk akun tanpa paket aktif.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const expiry = new Date(now);
    expiry.setDate(expiry.getDate() + TRIAL_DAYS);

    const upd = await client.execute({
      sql: 'UPDATE pg_users SET project_limit = ?, unlimited_until = ?, trial_used_at = ? WHERE id = ? AND trial_used_at IS NULL',
      args: [TRIAL_LIMIT, expiry.toISOString(), now.toISOString(), decoded.userId]
    });

    if (upd.rowsAffected === 0) {
      return NextResponse.json(
        { error: 'Free trial sudah pernah digunakan untuk akun ini.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: `Free trial paket Medium aktif selama ${TRIAL_DAYS} hari.`,
      trial: {
        package: 'medium',
        projectLimit: TRIAL_LIMIT,
        expiresAt: expiry.toISOString()
      }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
