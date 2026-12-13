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

    const lectureId = Number(body.lecture_id);
    const recordingUrl = typeof body.recording_url === 'string' ? body.recording_url.trim() : '';

    if (!Number.isInteger(lectureId) || lectureId <= 0) {
      return NextResponse.json({ message: 'A valid lecture is required' }, { status: 400 });
    }

    let url: URL;
    try {
      url = new URL(recordingUrl);
    } catch {
      return NextResponse.json({ message: 'Enter a valid recording URL' }, { status: 400 });
    }

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return NextResponse.json({ message: 'Recording links must use HTTP or HTTPS' }, { status: 400 });
    }

    const updated = await sql`
      UPDATE lectures
      SET recording_url = ${url.toString()}
      WHERE id = ${lectureId} AND teacher_id = ${teacherId}
      RETURNING id, title, recording_url
    `;

    if (updated.length === 0) {
      return NextResponse.json({ message: 'Lecture not found for this teacher' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Recording link saved', lecture: updated[0] });
  } catch (error) {
    console.error(
      'Recording link update error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json({ message: 'Unable to save the recording link right now' }, { status: 500 });
  }
}
