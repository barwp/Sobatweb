import type { AuthUser } from '../types/hono'
export const userResponse = (u: AuthUser) => ({
  id: u.id,
  schoolId: u.schoolId,
  name: u.name,
  email: u.email,
  role: u.role,
  status: u.status,
})
