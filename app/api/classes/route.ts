import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// 1. අලුත් Class එකක් හදන්න (POST)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject_id, teacher_id, grade, class_date, start_time, end_time, zoom_link } = body;

    const newClass = await sql`
      INSERT INTO classes (subject_id, teacher_id, grade, class_date, start_time, end_time, zoom_link)
      VALUES (${subject_id}, ${teacher_id}, ${grade}, ${class_date}, ${start_time}, ${end_time}, ${zoom_link || null})
      RETURNING *
    `;

    return NextResponse.json({ message: 'Class created successfully', class: newClass[0] }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating class:", error);
    return NextResponse.json({ message: error.message || 'Internal server error' }, { status: 500 });
  }
}

// 2. Classes ටික ගන්න (GET)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subject_id');

    if (!subjectId) {
      return NextResponse.json({ message: 'Subject ID required' }, { status: 400 });
    }

    const classes = await sql`
      SELECT c.*, u.full_name as teacher_name 
      FROM classes c
      JOIN users u ON c.teacher_id = u.id
      WHERE c.subject_id = ${subjectId}
      ORDER BY c.id DESC
    `;

    return NextResponse.json(classes);
  } catch (error: any) {
    console.error("Error fetching classes:", error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// 3. Class එකක් Edit කරන්න (PUT)
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, grade, class_date, start_time, end_time, zoom_link } = body;

    const updatedClass = await sql`
      UPDATE classes 
      SET grade = ${grade}, class_date = ${class_date}, start_time = ${start_time}, end_time = ${end_time}, zoom_link = ${zoom_link || null}
      WHERE id = ${id}
      RETURNING *
    `;

    return NextResponse.json({ message: 'Class updated successfully', class: updatedClass[0] }, { status: 200 });
  } catch (error: any) {
    console.error("Error updating class:", error);
    return NextResponse.json({ message: error.message || 'Internal server error' }, { status: 500 });
  }
}

// 4. Class එකක් මකන්න (DELETE)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ message: 'Class ID required' }, { status: 400 });
    }

    await sql`DELETE FROM classes WHERE id = ${id}`;

    return NextResponse.json({ message: 'Class deleted successfully' }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting class:", error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}