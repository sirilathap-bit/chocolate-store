import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/jwt';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const result = await query<{
      id: string;
      name: string;
      email: string;
      role: string;
      created_at: string;
    }>(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1 LIMIT 1',
      [session.userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Session check error:', err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
