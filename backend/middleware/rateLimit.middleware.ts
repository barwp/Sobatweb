import { createMiddleware } from 'hono/factory'
type Entry = { count: number; reset: number }
export interface RateStore {
  increment(key: string, windowMs: number): { count: number; reset: number }
}
class MemoryRateStore implements RateStore {
  private map = new Map<string, Entry>()
  increment(key: string, windowMs: number) {
    const now = Date.now(),
      old = this.map.get(key)
    if (!old || old.reset <= now) {
      const next = { count: 1, reset: now + windowMs }
      this.map.set(key, next)
      return next
    }
    old.count++
    return old
  }
}
const store = new MemoryRateStore()
export const rateLimit = (
  name: string,
  limit: number,
  windowMs: number,
  message = 'Terlalu banyak request',
) =>
  createMiddleware(async (c, next) => {
    const ip = (
        c.req.header('x-forwarded-for')?.split(',')[0] ||
        c.req.header('x-real-ip') ||
        'unknown'
      ).trim(),
      r = store.increment(`${name}:${ip}`, windowMs)
    c.header('RateLimit-Limit', String(limit))
    c.header('RateLimit-Remaining', String(Math.max(0, limit - r.count)))
    if (r.count > limit) return c.json({ success: false, message }, 429)
    await next()
  })
export const loginRateLimit = rateLimit(
  'login',
  30,
  60_000,
  'Terlalu banyak percobaan. Silakan coba kembali beberapa saat lagi.',
)
export const registerRateLimit = rateLimit('register', 5, 600_000)
export const refreshRateLimit = rateLimit('refresh', 20, 60_000)
export const publicRateLimit = rateLimit('public', 120, 60_000)
