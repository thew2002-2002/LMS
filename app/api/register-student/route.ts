import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hashPassword } from '@/lib/password';

type RegistrationBody = {
  full_name?: unknown;
  email?: unknown;
  password?: unknown;
  address?: unknown;
  school?: unknown;
  age?: unknown;
  grade?: unknown;
  phone?: unknown;
  nic?: unknown;
};

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as RegistrationBody | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }

    const fullName = text(body.full_name);
    const email = text(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const address = text(body.address);
    const school = text(body.school);
    const grade = text(body.grade);
    const phone = text(body.phone);
    const nic = text(body.nic);
    const age = Number(body.age);

    if (!fullName || !email || !password || !address || !school || !grade || !phone || !body.age) {
      return NextResponse.json(
        { message: 'Please complete all required registration fields' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: 'Enter a valid email address' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(age) || age < 5 || age > 100) {
      return NextResponse.json({ message: 'Enter a valid age' }, { status: 400 });
    }

    if (
      fullName.length > 120 ||
      email.length > 254 ||
      address.length > 300 ||
      school.length > 160 ||
      grade.length > 80 ||
      phone.length > 32 ||
      nic.length > 32
    ) {
      return NextResponse.json(
        { message: 'One or more fields exceed the allowed length' },
        { status: 400 }
      );
    }

    const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json({ message: 'An account with this email already exists' }, { status: 409 });
    }

    const studentId = `STU-${randomBytes(6).toString('hex').toUpperCase()}`;
    const passwordHash = await hashPassword(password);
    const students = await sql`
      INSERT INTO users (
        email, password_hash, full_name, role, student_id, grade,
        address, school, age, phone, nic
      )
      VALUES (
        ${email}, ${passwordHash}, ${fullName}, 'student', ${studentId}, ${grade},
        ${address}, ${school}, ${age}, ${phone}, ${nic || null}
      )
      RETURNING id, email, full_name, role, student_id, grade
    `;

    return NextResponse.json(
      { message: 'Student registered successfully', student: students[0] },
      { status: 201 }
    );
  } catch (error) {
    const databaseError = error as { code?: string };
    if (databaseError.code === '23505') {
      return NextResponse.json(
        { message: 'An account with this email or student ID already exists. Please try again.' },
        { status: 409 }
      );
    }

    console.error(
      'Student registration error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ message: 'Unable to complete registration right now' }, { status: 500 });
  }
}
