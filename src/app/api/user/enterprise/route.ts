import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

export async function PUT(req: Request) {
  try {
    const decoded = verifyToken(req);
    const { custom_domain, custom_logo, custom_logo_size } = await req.json();

    const client = getDbClient();

    const userRes = await client.execute({
      sql: 'SELECT email, project_limit FROM pg_users WHERE id = ? LIMIT 1',
      args: [decoded.userId]
    });

    if (userRes.rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    const user = userRes.rows[0];

    const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
    const isAdmin = adminEmails.includes(user.email as string);
    const isEnterprise = isAdmin || (user.project_limit as number) >= 999999;

    if (!isEnterprise) {
      return NextResponse.json({ error: 'Upgrade to Enterprise to use white-label features.' }, { status: 403 });
    }

    const logoSize = Number(custom_logo_size) || 60;

    await client.execute({
      sql: 'UPDATE pg_users SET custom_domain = ?, custom_logo = ?, custom_logo_size = ? WHERE id = ?',
      args: [custom_domain || null, custom_logo || null, logoSize, decoded.userId]
    });

    return NextResponse.json({ message: 'Settings saved successfully' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
