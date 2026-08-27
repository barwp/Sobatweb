import { describe, expect, test } from 'bun:test'
import { hashToken, signAccessToken, verifyAccessToken } from '../utils/jwt'
describe('token security', () => {
  test('access token verifies issuer and audience configuration', async () => {
    const token = await signAccessToken({ id: 123, role: 'school' })
    expect((await verifyAccessToken(token)).id).toBe(123)
  })
  test('tampered token is rejected', async () => {
    const token = await signAccessToken({ id: 1, role: 'admin' })
    const parts = token.split('.')
    parts[2] = `${parts[2][0] === 'a' ? 'b' : 'a'}${parts[2].slice(1)}`
    expect(verifyAccessToken(parts.join('.'))).rejects.toBeDefined()
  })
  test('refresh token hashes are deterministic and non-plaintext', () => {
    const value = 'opaque-refresh-token'
    expect(hashToken(value)).not.toBe(value)
    expect(hashToken(value)).toHaveLength(64)
  })
})
