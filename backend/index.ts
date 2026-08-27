import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/bun'
import net from 'node:net'
import { api } from './routes'
import { env } from './config/env'
import { errorHandler } from './middleware/error.middleware'
import { ok } from './utils/response'
import { pool } from './config/database'
import { requestId } from './middleware/requestId.middleware'
import { securityHeaders } from './middleware/securityHeaders.middleware'
import { jsonBodyLimit } from './middleware/bodyLimit.middleware'
import type { Variables } from './types/hono'
import { resolveCorsOrigin } from './config/cors'

const app = new Hono<{ Variables: Variables }>()

app.use('*', requestId)
app.use('/uploads/*', async (c, next) => {
  await next()
  c.header('Cross-Origin-Resource-Policy', 'cross-origin')
  c.header('Cache-Control', 'public, max-age=31536000, immutable')
})
app.use('*', securityHeaders)
app.use(
  '*',
  cors({
    origin: resolveCorsOrigin,
    allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-Tenant-School-ID'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: false,
    maxAge: 86400,
  }),
)
app.use('/api/*', jsonBodyLimit)
app.onError(errorHandler)
app.get('/', (c) => c.json(ok({}, 'SobatBE API running')))
app.get('/api/health', async (c) => {
  await pool.query('SELECT 1')
  return c.json(ok({ status: 'ok' }, 'SobatBE API running'))
})
app.use(
  '/uploads/*',
  serveStatic({
    root: './storage/uploads',
    rewriteRequestPath: (path) => path.replace(/^\/uploads/, ''),
  }),
)
app.route('/api', api)
app.notFound((c) =>
  c.json(
    { success: false, message: 'Endpoint tidak ditemukan', requestId: c.get('requestId') },
    404,
  ),
)

async function findAvailablePort(startPort: number): Promise<number> {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.listen(startPort, () => {
      const { port } = server.address() as net.AddressInfo
      server.close(() => resolve(port))
    })
    server.on('error', () => {
      resolve(findAvailablePort(startPort + 1))
    })
  })
}

const activePort = await findAvailablePort(env.PORT)

if (activePort !== env.PORT) {
  console.log(`⚠️ Port ${env.PORT} sedang digunakan. Server backend otomatis dialihkan ke port ${activePort}`)
}

export default { port: activePort, fetch: app.fetch }
