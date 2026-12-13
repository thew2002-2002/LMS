import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { setSessionCookie } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }

    const identifier =
      typeof body.identifier === 'string'
        ? body.identifier.trim()
        : typeof body.email === 'string'
          ? body.email.trim()
          : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      return NextResponse.json({ message: 'Identifier and password are required' }, { status: 400 });
    }

    const normalizedEmail = identifier.toLowerCase();
    const users = await sql`
      SELECT id, email, full_name, role, student_id, password_hash
      FROM users
      WHERE LOWER(email) = ${normalizedEmail}
        OR UPPER(student_id) = UPPER(${identifier})
      ORDER BY CASE WHEN LOWER(email) = ${normalizedEmail} THEN 0 ELSE 1 END
      LIMIT 1
    `;

    const user = users[0];
    if (!user || !(await verifyPassword(password, String(user.password_hash ?? '')))) {
      return NextResponse.json(
        { message: 'Invalid credentials. Please register if you are a new student.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      message: 'Login successful',
      id: user.id,
      role: user.role,
      name: user.full_name,
      student_id: user.student_id,
    });
    setSessionCookie(response, Number(user.id));
    return response;

  } catch (error) {
    console.error('Login error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}