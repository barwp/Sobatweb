import type { Context } from 'hono'
import type { Variables } from '../types/hono'
import type { RequestMeta } from '../types/models'
export const requestMeta = (c: Context<{ Variables: Variables }>): RequestMeta => ({
  ip: (c.req.header('x-forwarded-for')?.split(',')[0] || c.req.header('x-real-ip') || 'unknown')
    .trim()
    .slice(0, 45),
  userAgent: (c.req.header('user-agent') || '').slice(0, 500),
  requestId: c.get('requestId'),
})
