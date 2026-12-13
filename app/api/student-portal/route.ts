import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ message: 'Please sign in to view your portal' }, { status: 401 });
  }

  try {
    const students = await sql`
      SELECT id, email, full_name, student_id, grade, school
      FROM users
      WHERE id = ${userId} AND role = 'student'
      LIMIT 1
    `;
    const student = students[0];
    if (!student) {
      return NextResponse.json({ message: 'Student account not found' }, { status: 404 });
    }

    const [subjects, teachers, classes, payments, resources, assignments, attendance, progress] =
      await Promise.all([
        sql`
          SELECT
            s.id,
            s.subject_name,
            s.subject_code,
            EXISTS (
              SELECT 1
              FROM course_registrations cr
              WHERE cr.subject_id = s.id AND cr.student_id = ${userId}
            ) AS is_enrolled,
            (
              SELECT teacher.full_name
              FROM subject_teachers st
              JOIN users teacher ON teacher.id = st.teacher_id
              WHERE st.subject_id = s.id
              ORDER BY teacher.full_name
              LIMIT 1
            ) AS teacher_name
          FROM subjects s
          ORDER BY s.subject_name
        `,
        sql`
          SELECT
            s.id AS subject_id,
            s.subject_name,
            s.subject_code,
            teacher.id AS teacher_id,
            teacher.full_name AS teacher_name,
            teacher.email AS teacher_email,
            teacher.phone AS teacher_phone,
            teacher.qualification,
            teacher.class_schedule,
            teacher.fees AS expected_fee,
            COALESCE((
              SELECT json_agg(json_build_object(
                'id', c.id,
                'class_date', c.class_date,
                'start_time', c.start_time,
                'end_time', c.end_time,
                'zoom_link', c.zoom_link
              ) ORDER BY c.class_date, c.start_time)
              FROM classes c
              WHERE c.subject_id = s.id
                AND c.teacher_id = teacher.id
                AND c.grade = ${student.grade ?? ''}
            ), '[]'::json) AS classes
          FROM course_registrations cr
          JOIN subjects s ON s.id = cr.subject_id
          JOIN subject_teachers st ON st.subject_id = s.id
          JOIN users teacher ON teacher.id = st.teacher_id AND teacher.role = 'teacher'
          WHERE cr.student_id = ${userId}
          ORDER BY s.subject_name, teacher.full_name
        `,
        sql`
          SELECT
            c.id,
            c.class_date,
            c.start_time,
            c.end_time,
            c.zoom_link,
            s.subject_name,
            s.subject_code,
            teacher.full_name AS teacher_name
          FROM classes c
          JOIN subjects s ON s.id = c.subject_id
          LEFT JOIN users teacher ON teacher.id = c.teacher_id
          WHERE EXISTS (
            SELECT 1
            FROM course_registrations cr
            WHERE cr.student_id = ${userId} AND cr.subject_id = c.subject_id
          )
            AND (c.grade IS NULL OR c.grade = ${student.grade ?? ''})
          ORDER BY c.class_date, c.start_time
          LIMIT 30
        `,
        sql`
          SELECT id, amount, payment_date, status, receipt_number, description
          FROM payments
          WHERE student_id = ${userId}
          ORDER BY payment_date DESC NULLS LAST, id DESC
          LIMIT 8
        `,
        sql`
          SELECT l.id, l.title, l.lecture_date, l.recording_url,           teacher.full_name AS teacher_name
          FROM lectures l
          JOIN users teacher ON teacher.id = l.teacher_id
          WHERE l.recording_url IS NOT NULL
            AND BTRIM(l.recording_url) <> ''
            AND EXISTS (
              SELECT 1
              FROM subject_teachers st
              JOIN course_registrations cr ON cr.subject_id = st.subject_id
              WHERE cr.student_id = ${userId} AND st.teacher_id = l.teacher_id
            )
          ORDER BY l.lecture_date DESC NULLS LAST
          LIMIT 8
        `,
        sql`
          SELECT
            a.id,
            a.title,
            a.description,
            a.due_date,
            a.type,
            EXISTS (
              SELECT 1
              FROM submissions sub
              WHERE sub.assignment_id = a.id AND sub.student_id = ${userId}
            ) AS submitted
          FROM assignments a
          WHERE EXISTS (
            SELECT 1
            FROM subject_teachers st
            JOIN course_registrations cr ON cr.subject_id = st.subject_id
            WHERE cr.student_id = ${userId} AND st.teacher_id = a.teacher_id
          )
          ORDER BY a.due_date ASC NULLS LAST
          LIMIT 8
        `,
        sql`
          SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE LOWER(status) IN ('present', 'late'))::int AS attended
          FROM attendance
          WHERE student_id = ${userId}
        `,
        sql`
          SELECT
            COUNT(DISTINCT a.id)::int AS total,
            COUNT(DISTINCT a.id) FILTER (WHERE sub.id IS NOT NULL)::int AS completed
          FROM assignments a
          LEFT JOIN submissions sub
            ON sub.assignment_id = a.id AND sub.student_id = ${userId}
          WHERE EXISTS (
            SELECT 1
            FROM subject_teachers st
            JOIN course_registrations cr ON cr.subject_id = st.subject_id
            WHERE cr.student_id = ${userId} AND st.teacher_id = a.teacher_id
          )
        `,
      ]);

    const attendanceTotal = Number(attendance[0]?.total ?? 0);
    const attendanceCount = Number(attendance[0]?.attended ?? 0);
    const assignmentTotal = Number(progress[0]?.total ?? 0);
    const completedAssignments = Number(progress[0]?.completed ?? 0);

    return NextResponse.json({
      student: {
        id: Number(student.id),
        email: student.email,
        name: student.full_name,
        studentId: student.student_id,
        grade: student.grade,
        school: student.school,
      },
      subjects,
      teachers,
      classes,
      payments,
      resources,
      assignments,
      attendance: {
        total: attendanceTotal,
        attended: attendanceCount,
        percentage: attendanceTotal
          ? Math.round((attendanceCount / attendanceTotal) * 100)
          : 0,
      },
      progress: {
        total: assignmentTotal,
        completed: completedAssignments,
        percentage: assignmentTotal
          ? Math.round((completedAssignments / assignmentTotal) * 100)
          : 0,
      },
    });
  } catch (error) {
    console.error(
      'Student portal data error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ message: 'Unable to load student portal data' }, { status: 500 });
  }
}
