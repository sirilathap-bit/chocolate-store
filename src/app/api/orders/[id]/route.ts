import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/jwt';
import { query } from '@/lib/db';

const ALLOWED_STATUSES = [
  'pending',
  'accepted',
  'preparing',
  'shipped',
  'delivered',
  'rejected',
  'cancelled'
];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'admin' && session.role !== 'staff') {
    return NextResponse.json(
      { error: 'Forbidden — staff or admin only' },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();

    const sets: string[] = [];
    const values: unknown[] = [];

    if (typeof body?.status === 'string' && ALLOWED_STATUSES.includes(body.status)) {
      values.push(body.status);
      sets.push(`status = $${values.length}`);
    }

    // Only admin can edit total_amount and customer_email
    if (session.role === 'admin') {
      if (body?.total_amount !== undefined && Number.isFinite(Number(body.total_amount))) {
        values.push(Math.max(0, Math.round(Number(body.total_amount))));
        sets.push(`total_amount = $${values.length}`);
      }
      if (typeof body?.customer_email === 'string') {
        values.push(body.customer_email.trim());
        sets.push(`customer_email = $${values.length}`);
      }
    }

    if (sets.length === 0) {
      return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
    }

    values.push(id);
    const updated = await query(
      `UPDATE orders SET ${sets.join(', ')}
       WHERE id = $${values.length}
       RETURNING id, user_id, customer_email, total_amount, status, created_at`,
      values
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    return NextResponse.json({ order: updated.rows[0] });
  } catch (err) {
    console.error('PATCH order error:', err);
    return NextResponse.json({ error: 'Unable to update order.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Forbidden — admin only' },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const deleted = await query('DELETE FROM orders WHERE id = $1 RETURNING id', [id]);
    if (deleted.rows.length === 0) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('DELETE order error:', err);
    return NextResponse.json({ error: 'Unable to delete order.' }, { status: 500 });
  }
}
