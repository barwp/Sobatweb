import { z } from 'zod'
const base = z.object({
  APP_NAME: z.string().default('SobatBE'),
  APP_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8000),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_DATABASE: z.string().regex(/^[a-zA-Z0-9_]+$/),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().default(''),
  JWT_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  JWT_ISSUER: z.string().min(1).default('sobatbe'),
  JWT_AUDIENCE: z.string().min(1).default('sobatweb'),
  BASE_DOMAIN: z.string().regex(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/).default('sobat.com'),
  UPLOAD_PATH: z.string().default('storage/uploads'),
  MAX_UPLOAD_SIZE: z.coerce
    .number()
    .int()
    .positive()
    .max(20 * 1024 * 1024)
    .default(5242880),
  JSON_BODY_LIMIT: z.coerce.number().int().positive().default(1048576),
})
const parsed = base.parse(process.env)
if (parsed.APP_ENV === 'production') {
  if (parsed.JWT_SECRET.length < 64 || /change|development|secret/i.test(parsed.JWT_SECRET))
    throw new Error('JWT_SECRET production harus acak dan minimal 64 karakter')
  if (!parsed.DB_PASSWORD) throw new Error('DB_PASSWORD wajib pada production')
  if (!parsed.FRONTEND_URL.startsWith('https://'))
    throw new Error('FRONTEND_URL production wajib HTTPS')
}
export const env = parsed
