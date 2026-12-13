import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hashPassword } from '@/lib/password';

type TeacherRegistrationBody = {
  full_name?: unknown;
  email?: unknown;
  password?: unknown;
  subject_ids?: unknown;
  qualification?: unknown;
  age?: unknown;
  address?: unknown;
  class_schedule?: unknown;
  fees?: unknown;
  phone?: unknown;
};

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as TeacherRegistrationBody | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }

    const fullName = text(body.full_name);
    const email = text(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const qualification = text(body.qualification);
    const address = text(body.address);
    const classSchedule = text(body.class_schedule);
    const phone = text(body.phone);
    const age = Number(body.age);
    const feesInput = typeof body.fees === 'string' ? body.fees.trim() : body.fees;
    const fees = Number(feesInput);
    const subjectIds = Array.isArray(body.subject_ids)
      ? [...new Set(body.subject_ids.map(Number))]
      : [];

    if (
      !fullName ||
      !email ||
      !password ||
      !qualification ||
      !address ||
      !classSchedule ||
      !phone ||
      !body.age ||
      feesInput === '' ||
      feesInput === undefined ||
      feesInput === null ||
      subjectIds.length === 0
    ) {
      return NextResponse.json(
        { message: 'Please complete every required field and select at least one subject' },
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

    if (!Number.isInteger(age) || age < 18 || age > 100) {
      return NextResponse.json({ message: 'Teachers must be at least 18 years old' }, { status: 400 });
    }

    if (!Number.isFinite(fees) || fees < 0) {
      return NextResponse.json({ message: 'Enter a valid expected fee amount' }, { status: 400 });
    }

    if (
      fullName.length > 120 ||
      email.length > 254 ||
      qualification.length > 250 ||
      address.length > 300 ||
      classSchedule.length > 1000 ||
      phone.length > 32 ||
      subjectIds.some((id) => !Number.isSafeInteger(id) || id <= 0)
    ) {
      return NextResponse.json(
        { message: 'One or more fields exceed the allowed format or length' },
        { status: 400 }
      );
    }

    const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json({ message: 'An account with this email already exists' }, { status: 409 });
    }

    const subjectJson = JSON.stringify(subjectIds);
    const availableSubjects = await sql`
      SELECT id
      FROM subjects
      WHERE id IN (
        SELECT value::integer
        FROM jsonb_array_elements_text(${subjectJson}::jsonb) AS requested(value)
      )
    `;
    if (availableSubjects.length !== subjectIds.length) {
      return NextResponse.json(
        { message: 'One or more selected subjects are no longer available' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const teachers = await sql`
      WITH new_teacher AS (
        INSERT INTO users (
          email, password_hash, full_name, role, qualification, age,
          address, class_schedule, fees, phone
        )
        VALUES (
          ${email}, ${passwordHash}, ${fullName}, 'teacher', ${qualification},
          ${age}, ${address}, ${classSchedule}, ${fees}, ${phone}
        )
        RETURNING id, email, full_name, role, qualification, age, class_schedule, fees
      ),
      assigned_subjects AS (
        INSERT INTO subject_teachers (subject_id, teacher_id)
        SELECT subjects.id, new_teacher.id
        FROM new_teacher
        CROSS JOIN jsonb_array_elements_text(${subjectJson}::jsonb) AS requested(value)
        JOIN subjects ON subjects.id = requested.value::integer
        RETURNING subject_id
      )
      SELECT
        new_teacher.*,
        COALESCE(
          (
            SELECT json_agg(json_build_object(
              'id', subjects.id,
              'name', subjects.subject_name,
              'code', subjects.subject_code
            ) ORDER BY subjects.subject_name)
            FROM assigned_subjects
            JOIN subjects ON subjects.id = assigned_subjects.subject_id
          ),
          '[]'::json
        ) AS subjects
      FROM new_teacher
    `;

    return NextResponse.json(
      { message: 'Teacher registered successfully', teacher: teachers[0] },
      { status: 201 }
    );
  } catch (error) {
    const databaseError = error as { code?: string };
    if (databaseError.code === '23505') {
      return NextResponse.json(
        { message: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    console.error(
      'Teacher registration error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json(
      { message: 'Unable to complete teacher registration right now' },
      { status: 500 }
    );
  }
}
