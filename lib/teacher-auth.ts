import { sql } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function getAuthenticatedTeacherId(): Promise<number | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  const teachers = await sql`
    SELECT id
    FROM users
    WHERE id = ${userId} AND role = 'teacher'
    LIMIT 1
  `;

  return teachers[0] ? Number(teachers[0].id) : null;
}
