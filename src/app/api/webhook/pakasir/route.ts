import { NextResponse } from 'next/server';
import { getDbClient } from '../../../../lib/db';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const { amount, order_id, status, payment_method, completed_at } = payload;

    console.log('[Pakasir Webhook] Received:', JSON.stringify(payload));

    if (status !== 'completed') {
      console.log('[Pakasir Webhook] Status not completed, ignoring.');
      return NextResponse.json({ received: true });
    }

    if (!order_id || !amount) {
      return NextResponse.json({ error: 'Missing order_id or amount' }, { status: 400 });
    }

    const client = getDbClient();

    // Find the payment record
    const payRes = await client.execute({
      sql: 'SELECT * FROM pg_payments WHERE order_id = ? LIMIT 1',
      args: [order_id]
    });

    if (payRes.rows.length === 0) {
      console.error('[Pakasir Webhook] Payment not found for order_id:', order_id);
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    const payment = payRes.rows[0];

    // Validate amount matches
    if (Number(payment.amount) !== Number(amount)) {
      console.error('[Pakasir Webhook] Amount mismatch:', payment.amount, '!=', amount);
      return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
    }

    // Already processed?
    if (payment.status === 'completed') {
      console.log('[Pakasir Webhook] Already processed, skipping.');
      return NextResponse.json({ received: true, already_processed: true });
    }

    // Determine tier limits
    let projectLimit = 2;
    if (payment.package === 'medium') {
      projectLimit = 10;
    } else if (payment.package === 'premium') {
      projectLimit = 20;
    }

    // Calculate expiry: Reset 2 months starting from NOW
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() + 2);
    const newExpiry = baseDate.toISOString();

    // Upgrade user
    await client.execute({
      sql: 'UPDATE pg_users SET project_limit = ?, unlimited_until = ? WHERE id = ?',
      args: [projectLimit, newExpiry, payment.user_id]
    });

    // Update payment record
    await client.execute({
      sql: "UPDATE pg_payments SET status = 'completed', payment_method = ?, completed_at = ? WHERE id = ?",
      args: [payment_method || payment.payment_method, completed_at || new Date().toISOString(), payment.id]
    });

    console.log(`[Pakasir Webhook] User ${payment.user_id} upgraded to ${payment.package} (limit: ${projectLimit}) until ${newExpiry}`);

    return NextResponse.json({ received: true, upgraded: true });
  } catch (e: any) {
    console.error('[Pakasir Webhook Error]', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
