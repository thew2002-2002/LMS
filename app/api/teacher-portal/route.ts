import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthenticatedTeacherId } from '@/lib/teacher-auth';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ message: 'Please sign in to view your teacher portal' }, { status: 401 });
  }

  try {
    const teachers = await sql`
      SELECT id, email, full_name, phone, address, qualification, class_schedule, fees
      FROM users
      WHERE id = ${userId} AND role = 'teacher'
      LIMIT 1
    `;
    const teacher = teachers[0];
    if (!teacher) {
      return NextResponse.json({ message: 'Teacher account not found' }, { status: 404 });
    }

    const teacherId = Number(teacher.id);
    const [subjects, classes, students, assignments, submissions, lectures] = await Promise.all([
      sql`
        SELECT s.id, s.subject_name, s.subject_code
        FROM subject_teachers st
        JOIN subjects s ON s.id = st.subject_id
        WHERE st.teacher_id = ${teacherId}
        ORDER BY s.subject_name
      `,
      sql`
        SELECT
          c.id,
          c.class_date,
          c.start_time,
          c.end_time,
          c.grade,
          c.zoom_link,
          s.id AS subject_id,
          s.subject_name,
          s.subject_code
        FROM classes c
        LEFT JOIN subjects s ON s.id = c.subject_id
        WHERE c.teacher_id = ${teacherId}
        ORDER BY c.class_date, c.start_time
        LIMIT 40
      `,
      sql`
        SELECT
          student.id,
          student.full_name,
          student.email,
          student.phone,
          student.grade,
          COALESCE((
            SELECT json_agg(json_build_object(
              'id', enrolled.id,
              'name', enrolled.subject_name,
              'code', enrolled.subject_code
            ) ORDER BY enrolled.subject_name)
            FROM (
              SELECT DISTINCT s.id, s.subject_name, s.subject_code
              FROM course_registrations cr
              JOIN subject_teachers st ON st.subject_id = cr.subject_id
              JOIN subjects s ON s.id = cr.subject_id
              WHERE cr.student_id = student.id AND st.teacher_id = ${teacherId}
            ) enrolled
          ), '[]'::json) AS subjects
        FROM users student
        WHERE student.role = 'student'
          AND EXISTS (
            SELECT 1
            FROM course_registrations cr
            JOIN subject_teachers st ON st.subject_id = cr.subject_id
            WHERE cr.student_id = student.id AND st.teacher_id = ${teacherId}
          )
        ORDER BY student.full_name
        LIMIT 150
      `,
      sql`
        SELECT id, title, description, due_date, type
        FROM assignments
        WHERE teacher_id = ${teacherId}
        ORDER BY due_date ASC NULLS LAST, id DESC
        LIMIT 50
      `,
      sql`
        SELECT
          sub.id,
          sub.assignment_id,
          sub.file_url,
          sub.submitted_at,
          sub.marks,
          sub.feedback,
          assignment.title AS assignment_title,
          student.full_name AS student_name,
          student.grade AS student_grade
        FROM submissions sub
        JOIN assignments assignment ON assignment.id = sub.assignment_id
        JOIN users student ON student.id = sub.student_id
        WHERE assignment.teacher_id = ${teacherId}
        ORDER BY sub.submitted_at DESC NULLS LAST, sub.id DESC
        LIMIT 100
      `,
      sql`
        SELECT id, title, lecture_date, zoom_link, recording_url
        FROM lectures
        WHERE teacher_id = ${teacherId}
        ORDER BY lecture_date DESC
        LIMIT 50
      `,
    ]);

    return NextResponse.json({
      teacher: {
        id: teacherId,
        name: teacher.full_name,
        email: teacher.email,
        phone: teacher.phone,
        address: teacher.address,
        qualification: teacher.qualification,
        classSchedule: teacher.class_schedule,
        fees: teacher.fees,
      },
      subjects,
      classes,
      students,
      assignments,
      submissions,
      lectures,
      salaryHistory: [],
    });
  } catch (error) {
    console.error(
      'Teacher portal data error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ message: 'Unable to load teacher portal data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }

    const teacherId = await getAuthenticatedTeacherId();
    if (!teacherId) {
      return NextResponse.json({ message: 'Please sign in as a teacher' }, { status: 401 });
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const dueDate = typeof body.due_date === 'string' ? body.due_date : '';
    const type = body.type === 'quiz' ? 'quiz' : 'assignment';
    const dueDateTimestamp = Date.parse(dueDate);

    if (!title || !dueDate || Number.isNaN(dueDateTimestamp)) {
      return NextResponse.json(
        { message: 'A title and valid due date are required' },
        { status: 400 }
      );
    }

    if (title.length > 200 || description.length > 5000) {
      return NextResponse.json(
        { message: 'The title or description is too long' },
        { status: 400 }
      );
    }

    const created = await sql`
      INSERT INTO assignments (teacher_id, title, description, due_date, type)
      VALUES (${teacherId}, ${title}, ${description || null}, ${dueDate}, ${type})
      RETURNING id, title, description, due_date, type
    `;

    return NextResponse.json(
      { message: `${type === 'quiz' ? 'Quiz' : 'Assignment'} created`, assignment: created[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      'Teacher assignment creation error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ message: 'Unable to create this task right now' }, { status: 500 });
  }
}
