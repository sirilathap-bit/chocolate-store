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

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const sets: string[] = [];
    const values: unknown[] = [];

    if (typeof body?.name === 'string' && body.name.trim()) {
      values.push(body.name.trim());
      sets.push(`name = $${values.length}`);
    }
    if (typeof body?.email === 'string' && body.email.includes('@')) {
      values.push(body.email.trim().toLowerCase());
      sets.push(`email = $${values.length}`);
    }
    if (typeof body?.role === 'string' && ALLOWED_ROLES.includes(body.role)) {
      values.push(body.role);
      sets.push(`role = $${values.length}`);
    }
    if (typeof body?.password === 'string' && body.password.length >= 6) {
      const hash = await bcrypt.hash(body.password, 10);
      values.push(hash);
      sets.push(`password_hash = $${values.length}`);
    }

    if (sets.length === 0) {
      return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
    }

    sets.push('updated_at = NOW()');
    values.push(id);

    const updated = await query(
      `UPDATE users SET ${sets.join(', ')}
       WHERE id = $${values.length}
       RETURNING id, name, email, role, created_at, updated_at`,
      values
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }
    return NextResponse.json({ user: updated.rows[0] });
  } catch (err) {
    console.error('Admin PATCH user error:', err);
    return NextResponse.json({ error: 'Unable to update user.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (id === auth.session?.userId) {
      return NextResponse.json(
        { error: 'You cannot delete your own active admin account.' },
        { status: 400 }
      );
    }

    const deleted = await query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    if (deleted.rows.length === 0) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('Admin DELETE user error:', err);
    return NextResponse.json({ error: 'Unable to delete user.' }, { status: 500 });
  }
}
