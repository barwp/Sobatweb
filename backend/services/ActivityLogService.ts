import type { Db } from '../config/database'
import type { AuthUser } from '../types/hono'
export async function logActivity(
  db: Db,
  u: AuthUser,
  action: string,
  type: string,
  websiteId: number | null = null,
  details: string | null = null,
  schoolId: number | null = null,
) {
  await db.execute(
    'INSERT INTO activity_logs(user_id,school_id,website_id,actor,actor_email,role,action,type,details) VALUES(?,?,?,?,?,?,?,?,?)',
    [u.id, schoolId ?? u.schoolId, websiteId, u.name, u.email, u.role, action, type, details],
  )
}
