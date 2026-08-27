import type { ErrorHandler } from 'hono'
import { AppError } from '../utils/errors'
import { fail } from '../utils/response'
import type { Variables } from '../types/hono'
export const errorHandler: ErrorHandler<{ Variables: Variables }> = (error, c) => {
  const requestId = c.get('requestId') || crypto.randomUUID()
  if (error instanceof AppError)
    return c.json({ ...fail(error.message, error.errors), requestId }, error.status)
  console.error(
    JSON.stringify({
      level: 'error',
      requestId,
      message: error instanceof Error ? error.message : 'Unknown error',
    }),
  )
  return c.json({ ...fail('Terjadi kesalahan pada server'), requestId }, 500)
}
