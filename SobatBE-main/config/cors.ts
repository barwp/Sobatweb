import { env } from './env'

const developmentOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

export const allowedOrigins = new Set([
  env.FRONTEND_URL,
  ...(env.APP_ENV === 'development' ? developmentOrigins : []),
])

export const resolveCorsOrigin = (origin: string) =>
  allowedOrigins.has(origin) ? origin : undefined
