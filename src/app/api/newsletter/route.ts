import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? '').trim().toLowerCase();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    await query(
      `INSERT INTO newsletter_subscribers (email)
       VALUES ($1)
       ON CONFLICT (email) DO NOTHING`,
      [email]
    );

    return NextResponse.json({ ok: true, email }, { status: 201 });
  } catch (err) {
    console.error('Newsletter error:', err);
    return NextResponse.json(
      { error: 'Unable to subscribe right now.' },
      { status: 500 }
    );
  }
}
