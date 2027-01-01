import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/jwt';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: 0
  });
  return response;
}
