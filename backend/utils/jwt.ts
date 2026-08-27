import { SignJWT, jwtVerify } from 'jose'
import { createHash, randomBytes } from 'node:crypto'
import { env } from '../config/env'
import type { Role } from '../types/hono'
const key = new TextEncoder().encode(env.JWT_SECRET)
const alg = 'HS256'
export async function signAccessToken(user: { id: number; role: Role }) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg, typ: 'JWT' })
    .setSubject(String(user.id))
    .setIssuer(env.JWT_ISSUER)
    .setAudience(env.JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(env.JWT_ACCESS_EXPIRES_IN)
    .sign(key)
}
export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, key, {
    algorithms: [alg],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  })
  const id = Number(payload.sub)
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Invalid subject')
  return { id }
}
export const createRefreshToken = () => randomBytes(48).toString('base64url')
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')
export const signToken = signAccessToken
export const verifyToken = verifyAccessToken
