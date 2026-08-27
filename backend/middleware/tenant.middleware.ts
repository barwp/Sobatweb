import type { AuthUser } from '../types/hono'
export const tenantId = (u: AuthUser) => (u.role === 'school' ? u.schoolId : null)
