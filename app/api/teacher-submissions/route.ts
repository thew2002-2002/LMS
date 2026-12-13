import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAuthenticatedTeacherId } from '@/lib/teacher-auth';

export async function PUT(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }

    const teacherId = await getAuthenticatedTeacherId();
    if (!teacherId) {
      return NextResponse.json({ message: 'Please sign in as a teacher' }, { status: 401 });
    }

    const submissionId = Number(body.submission_id);
    const marks = Number(body.marks);
    const feedback = typeof body.feedback === 'string' ? body.feedback.trim() : '';

    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json({ message: 'A valid submission is required' }, { status: 400 });
    }

    if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
      return NextResponse.json({ message: 'Marks must be a whole number from 0 to 100' }, { status: 400 });
    }

    if (feedback.length > 2000) {
      return NextResponse.json({ message: 'Feedback must be 2000 characters or fewer' }, { status: 400 });
    }

    const updated = await sql`
      UPDATE submissions submission
      SET marks = ${marks},
          feedback = ${feedback || null}
      FROM assignments assignment
      WHERE submission.id = ${submissionId}
        AND assignment.id = submission.assignment_id
        AND assignment.teacher_id = ${teacherId}
      RETURNING submission.id, submission.marks, submission.feedback
    `;

    if (updated.length === 0) {
      return NextResponse.json({ message: 'Submission not found for this teacher' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Submission evaluated', submission: updated[0] });
  } catch (error) {
    console.error(
      'Submission evaluation error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ message: 'Unable to save the evaluation right now' }, { status: 500 });
  }
}
