import { describe, expect, test } from 'bun:test'
import app from '../index'

describe('development CORS', () => {
  for (const origin of [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]) {
    test(`allows browser preflight from ${origin}`, async () => {
      const response = await app.fetch(
        new Request('http://localhost:8000/api/auth/login', {
          method: 'OPTIONS',
          headers: {
            Origin: origin,
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type,x-tenant-school-id',
          },
        }),
      )

      expect(response.status).toBe(204)
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe(origin)
      expect(response.headers.get('Access-Control-Allow-Methods')).toContain('POST')
      expect(response.headers.get('Access-Control-Allow-Headers')).toContain('Content-Type')
      expect(response.headers.get('Access-Control-Allow-Headers')).toContain('X-Tenant-School-ID')
    })
  }

  test('does not allow an unknown origin', async () => {
    const response = await app.fetch(
      new Request('http://localhost:8000/api/auth/login', {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://attacker.example',
          'Access-Control-Request-Method': 'POST',
        },
      }),
    )

    expect(response.headers.has('Access-Control-Allow-Origin')).toBeFalse()
  })

  test('allows uploaded images to render on the frontend origin', async () => {
    const response = await app.fetch(
      new Request('http://localhost:8000/uploads/file-that-does-not-exist.jpg', {
        headers: { Origin: 'http://127.0.0.1:5173' },
      }),
    )

    expect(response.headers.get('Cross-Origin-Resource-Policy')).toBe('cross-origin')
  })
})
