import { NextResponse } from 'next/server';

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const provided = body.password || '';
  const actual = process.env.ADMIN_PASSWORD;

  if (!actual) {
    return NextResponse.json(
      { ok: false, error: 'Server is missing ADMIN_PASSWORD. Set it in your environment variables.' },
      { status: 500 }
    );
  }

  if (provided === actual) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ ok: false, error: 'Wrong password' }, { status: 401 });
}
