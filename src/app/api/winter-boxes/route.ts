import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/jwt';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    const body = await req.json();

    const result = await query(
      `INSERT INTO winter_boxes (user_id, size_id, size_name, bonbon_ids, wrap_id, recipient, message, price)
       VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
       RETURNING id, size_name, price, created_at`,
      [
        session?.userId ?? null,
        String(body?.sizeId ?? 'dozen'),
        String(body?.sizeName ?? 'Dozen'),
        JSON.stringify(Array.isArray(body?.bonbonIds) ? body.bonbonIds : []),
        String(body?.wrapId ?? 'polar-night'),
        String(body?.recipient ?? ''),
        String(body?.message ?? ''),
        Math.round(Number(body?.price ?? 1040))
      ]
    );

    return NextResponse.json({ winterBox: result.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Save winter box error:', err);
    return NextResponse.json(
      { error: 'Unable to save winter box.' },
      { status: 500 }
    );
  }
}
