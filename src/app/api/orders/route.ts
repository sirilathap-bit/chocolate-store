import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/jwt';
import { pool, query } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isPrivileged = session.role === 'admin' || session.role === 'staff';
    const ordersRes = isPrivileged
      ? await query(
          `SELECT o.id, o.user_id, o.customer_email, o.total_amount, o.status, o.created_at,
                  COALESCE(
                    json_agg(
                      json_build_object(
                        'id', oi.id,
                        'item_id', oi.item_id,
                        'name', oi.name,
                        'subtitle', oi.subtitle,
                        'unit_price', oi.unit_price,
                        'qty', oi.qty
                      )
                    ) FILTER (WHERE oi.id IS NOT NULL),
                    '[]'::json
                  ) AS items
           FROM orders o
           LEFT JOIN order_items oi ON oi.order_id = o.id
           GROUP BY o.id
           ORDER BY o.created_at DESC`
        )
      : await query(
          `SELECT o.id, o.user_id, o.customer_email, o.total_amount, o.status, o.created_at,
                  COALESCE(
                    json_agg(
                      json_build_object(
                        'id', oi.id,
                        'item_id', oi.item_id,
                        'name', oi.name,
                        'subtitle', oi.subtitle,
                        'unit_price', oi.unit_price,
                        'qty', oi.qty
                      )
                    ) FILTER (WHERE oi.id IS NOT NULL),
                    '[]'::json
                  ) AS items
           FROM orders o
           LEFT JOIN order_items oi ON oi.order_id = o.id
           WHERE o.user_id = $1
           GROUP BY o.id
           ORDER BY o.created_at DESC`,
          [session.userId]
        );

    return NextResponse.json({ orders: ordersRes.rows });
  } catch (err) {
    console.error('Get orders error:', err);
    return NextResponse.json(
      { error: 'Unable to load orders.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const client = await pool.connect();
  try {
    const session = await getSessionUser();
    const body = await req.json();
    const items = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json(
        { error: 'Your bag is empty.' },
        { status: 400 }
      );
    }

    const totalAmount = items.reduce(
      (sum: number, item: { price: number; qty: number }) =>
        sum + Math.round(Number(item.price) * Number(item.qty)),
      0
    );

    await client.query('BEGIN');
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, customer_email, total_amount, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id, customer_email, total_amount, status, created_at`,
      [session?.userId ?? null, session?.email ?? body?.customerEmail ?? null, totalAmount]
    );

    const order = orderRes.rows[0];
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, item_id, name, subtitle, unit_price, qty)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          order.id,
          String(item.id),
          String(item.name),
          String(item.subtitle ?? ''),
          Math.round(Number(item.price)),
          Math.max(1, Math.round(Number(item.qty)))
        ]
      );
    }
    await client.query('COMMIT');

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Create order error:', err);
    return NextResponse.json(
      { error: 'Unable to place order right now.' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
