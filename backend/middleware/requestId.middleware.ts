import { createMiddleware } from 'hono/factory'
import type { Variables } from '../types/hono'
export const requestId = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const id = crypto.randomUUID()
  c.set('requestId', id)
  c.header('X-Request-ID', id)
  const started = performance.now()
  await next()
  console.log(
    JSON.stringify({
      requestId: id,
      timestamp: new Date().toISOString(),
      method: c.req.method,
      path: new URL(c.req.url).pathname,
      status: c.res.status,
      userId: c.get('user')?.id,
      durationMs: Math.round(performance.now() - started),
    }),
  )
})
