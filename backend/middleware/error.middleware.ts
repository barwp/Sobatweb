import type { ErrorHandler } from 'hono'
import { AppError } from '../utils/errors'
import { fail } from '../utils/response'
import type { Variables } from '../types/hono'

export const errorHandler: ErrorHandler<{ Variables: Variables }> = (error, c) => {
  const requestId = c.get('requestId') || crypto.randomUUID()
  const message = error instanceof Error ? error.message : String(error)
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''

  console.error(
    JSON.stringify({
      level: 'error',
      requestId,
      code,
      message,
    }),
  )

  if (error instanceof AppError) {
    return c.json({ ...fail(error.message, error.errors), requestId }, error.status)
  }

  if (code === 'ECONNREFUSED' || message.includes('ECONNREFUSED')) {
    return c.json(
      {
        ...fail('Database MySQL belum aktif. Buka XAMPP / Laragon lalu klik "Start" pada MySQL.'),
        requestId,
      },
      503,
    )
  }

  if (code === 'ER_ACCESS_DENIED_ERROR' || message.includes('Access denied')) {
    return c.json(
      {
        ...fail('Password MySQL tidak cocok. Buka file backend/.env lalu sesuaikan DB_PASSWORD.'),
        requestId,
      },
      500,
    )
  }

  return c.json({ ...fail('Terjadi kesalahan pada server'), requestId }, 500)
}
