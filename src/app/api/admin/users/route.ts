import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSessionUser } from '@/lib/jwt';
import { query } from '@/lib/db';

const ALLOWED_ROLES = ['admin', 'staff', 'user'];

async function requireAdmin() {
  const session = await getSessionUser();
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  if (session.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Forbidden — admin only' }, { status: 403 }) };
  }
  return { session };
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const res = await query(
      `SELECT id, name, email, role, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
    );
    return NextResponse.json({ users: res.rows });
  } catch (err) {
    console.error('Admin GET users error:', err);
    return NextResponse.json({ error: 'Unable to load users.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    const role = ALLOWED_ROLES.includes(body?.role) ? body.role : 'user';

    if (!name || !email.includes('@') || password.length < 6) {
      return NextResponse.json(
        { error: 'Valid name, email, and password (min 6 chars) are required.' },
        { status: 400 }
      );
    }

    const exists = await query('SELECT id FROM users WHERE email = $1 LIMIT 1', [email]);
    if (exists.rows.length > 0) {
      return NextResponse.json(
        { error: 'A user with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, passwordHash, role]
    );
    return NextResponse.json({ user: created.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Admin POST user error:', err);
    return NextResponse.json({ error: 'Unable to create user.' }, { status: 500 });
  }
}
