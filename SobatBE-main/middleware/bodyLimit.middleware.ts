import { bodyLimit } from 'hono/body-limit'
import { createMiddleware } from 'hono/factory'
import { env } from '../config/env'
const limit = bodyLimit({
  maxSize: env.JSON_BODY_LIMIT,
  onError: (c) => c.json({ success: false, message: 'Payload terlalu besar' }, 413),
})
export const jsonBodyLimit = createMiddleware(async (c, next) =>
  c.req.header('content-type')?.toLowerCase().includes('application/json')
    ? limit(c, next)
    : next(),
)
