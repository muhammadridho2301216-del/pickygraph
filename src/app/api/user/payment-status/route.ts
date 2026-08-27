import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';
import { verifyToken } from '../../../../lib/auth';

const PAKASIR_BASE = 'https://app.pakasir.com/api';

export async function GET(req: Request) {
  try {
    const decoded = verifyToken(req);
    const url = new URL(req.url);
    const orderId = url.searchParams.get('order_id');

    if (!orderId) {
      return NextResponse.json({ error: 'order_id is required' }, { status: 400 });
    }

    const client = getDbClient();

    // Check local DB first
    const payRes = await client.execute({
      sql: 'SELECT * FROM pg_payments WHERE order_id = ? AND user_id = ? LIMIT 1',
      args: [orderId, decoded.userId]
    });

    if (payRes.rows.length === 0) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    const payment = payRes.rows[0];

    // If already completed in our DB, return immediately
    if (payment.status === 'completed') {
      return NextResponse.json({ status: 'completed', payment });
    }

    // Otherwise, cross-check with Pakasir API
    const pakasirSlug = process.env.PAKASIR_PROJECT_SLUG;
    const pakasirKey = process.env.PAKASIR_API_KEY;

    if (pakasirSlug && pakasirKey) {
      try {
        const checkUrl = `${PAKASIR_BASE}/transactiondetail?project=${pakasirSlug}&amount=${payment.amount}&order_id=${orderId}&api_key=${pakasirKey}`;
        const pakasirRes = await fetch(checkUrl);
        const pakasirData = await pakasirRes.json();

        if (pakasirData?.transaction?.status === 'completed') {
          // Pakasir says completed but our webhook hasn't fired yet — manually process
          let projectLimit = 2;
          if (payment.package === 'medium') projectLimit = 10;
          else if (payment.package === 'premium') projectLimit = 20;

          // Calculate expiry: Reset 2 months starting from NOW
          const baseDate = new Date();
          baseDate.setMonth(baseDate.getMonth() + 2);
          const newExpiry = baseDate.toISOString();

          await client.execute({
            sql: 'UPDATE pg_users SET project_limit = ?, unlimited_until = ? WHERE id = ?',
            args: [projectLimit, newExpiry, decoded.userId]
          });

          await client.execute({
            sql: "UPDATE pg_payments SET status = 'completed', payment_method = ?, completed_at = ? WHERE id = ?",
            args: [
              pakasirData.transaction.payment_method || payment.payment_method,
              pakasirData.transaction.completed_at || new Date().toISOString(),
              payment.id
            ]
          });

          return NextResponse.json({ status: 'completed', payment: { ...payment, status: 'completed' } });
        }
      } catch (e) {
        console.error('[Payment Status] Pakasir check failed:', e);
      }
    }

    return NextResponse.json({ status: payment.status, payment });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
