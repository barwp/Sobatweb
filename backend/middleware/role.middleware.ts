import { createMiddleware } from 'hono/factory'
import type { Variables, Role } from '../types/hono'
import { fail } from '../utils/response'
export const requireRole = (role: Role) =>
  createMiddleware<{ Variables: Variables }>(async (c, next) =>
    c.get('user').role === role ? next() : c.json(fail('Forbidden'), 403),
  )
