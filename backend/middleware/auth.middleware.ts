import { createMiddleware } from 'hono/factory'
import { verifyAccessToken } from '../utils/jwt'
import { fail } from '../utils/response'
import type { Variables, AuthUser } from '../types/hono'
import { UserRepository } from '../repositories/UserRepository'
export const authMiddleware = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const header = c.req.header('Authorization')
  if (!header?.startsWith('Bearer ') || header.length <= 7) return c.json(fail('Unauthorized'), 401)
  try {
    const { id } = await verifyAccessToken(header.slice(7)),
      row = await new UserRepository().findAuthoritativeById(id)
    if (!row) return c.json(fail('Token tidak valid'), 401)
    const user: AuthUser = {
      id: row.id,
      schoolId: row.school_id,
      name: row.name,
      email: row.email,
      role: row.role,
      status: row.status,
      schoolStatus: row.school_status,
      isProtected: !!row.is_protected,
    }
    if (user.status !== 'active' || (user.role === 'school' && user.schoolStatus !== 'active'))
      return c.json(fail('Akun tidak aktif'), 403)
    c.set('user', user)
    await next()
  } catch {
    return c.json(fail('Token tidak valid'), 401)
  }
})
