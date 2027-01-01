import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query(
      `SELECT id, index_label, name, tagline, description, chocolate, notes, base_price, is_light
       FROM products
       ORDER BY index_label ASC`
    );
    return NextResponse.json({ products: result.rows });
  } catch (err) {
    console.error('Products fetch error:', err);
    return NextResponse.json(
      { error: 'Unable to load products.' },
      { status: 500 }
    );
  }
}
