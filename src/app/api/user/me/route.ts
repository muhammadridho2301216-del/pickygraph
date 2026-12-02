import { NextResponse } from 'next/server';
import { getDbClient, ensureSchema } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    await ensureSchema();
    const client = getDbClient();

    const userRes = await client.execute({
      sql: 'SELECT id, email, full_name, studio_name, phone_number, name_last_updated, project_limit, unlimited_until, created_at, custom_logo, custom_domain, custom_logo_size, trial_used_at FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });

    if (userRes.rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    const user = userRes.rows[0];

    const projRes = await client.execute({
      sql: 'SELECT COUNT(*) as count FROM pg_projects WHERE user_id = ?',
      args: [decoded.userId]
    });

    const projectCount = projRes.rows[0].count;

    let isUnlimited = false;
    
    const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
    const isAdmin = adminEmails.includes(user.email as string);
    const effUnlimitedUntil = isAdmin ? '2099-12-31T23:59:59Z' : user.unlimited_until;
    const effProjectLimit = isAdmin ? 999999 : user.project_limit;

    if (effUnlimitedUntil) {
      const validUntil = new Date(effUnlimitedUntil as string);
      if (validUntil > new Date()) {
        isUnlimited = true;
      }
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        studioName: user.studio_name,
        phoneNumber: user.phone_number,
        nameLastUpdated: user.name_last_updated,
        projectLimit: effProjectLimit,
        unlimitedUntil: effUnlimitedUntil,
        createdAt: user.created_at,
        isUnlimited,
        isEnterprise: isAdmin || (effProjectLimit as number) >= 999999,
        customLogo: user.custom_logo || null,
        customDomain: user.custom_domain || null,
        customLogoSize: user.custom_logo_size || 60,
        trialUsedAt: user.trial_used_at || null
      },
      stats: {
        projectCount
      }
    });

  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
