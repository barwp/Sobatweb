import { pool } from '../config/database'
import { hashPassword, verifyPassword } from '../utils/password'
import { createRefreshToken, hashToken, signAccessToken } from '../utils/jwt'
import { AppError, isDuplicateError } from '../utils/errors'
import { normalizeEmail } from '../utils/normalize'
import type { AuthUser } from '../types/hono'
import type { LoginInput, RegisterInput } from '../validators/auth.validator'
import type { RequestMeta } from '../types/models'
import { UserRepository } from '../repositories/UserRepository'
import { SchoolRepository } from '../repositories/SchoolRepository'
import { RefreshTokenRepository } from '../repositories/RefreshTokenRepository'
import { LoginAttemptRepository, identifierHash } from '../repositories/LoginAttemptRepository'
const expiry = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
const authoritative = (
  r: Awaited<ReturnType<UserRepository['findAuthoritativeById']>>,
): AuthUser => {
  if (!r) throw new AppError(401, 'Token tidak valid')
  return {
    id: r.id,
    schoolId: r.school_id,
    name: r.name,
    email: r.email,
    role: r.role,
    status: r.status,
    schoolStatus: r.school_status,
    isProtected: !!r.is_protected,
  }
}
export class AuthService {
  static async tokens(user: AuthUser, repo = new RefreshTokenRepository()) {
    const refreshToken = createRefreshToken(),
      accessToken = await signAccessToken(user)
    await repo.create(user.id, hashToken(refreshToken), expiry())
    return { accessToken, token: accessToken, refreshToken, tokenType: 'Bearer', expiresIn: 900 }
  }
  static async login(input: LoginInput, meta: RequestMeta) {
    const email = normalizeEmail(input.email),
      attempts = new LoginAttemptRepository(),
      fingerprint = identifierHash(email)
    if ((await attempts.recentFailures(fingerprint, meta.ip)) >= 5)
      throw new AppError(429, 'Terlalu banyak percobaan login. Coba lagi nanti.')
    const users = new UserRepository(),
      row = await users.findByEmail(email)
    const dummy = '$2b$12$C6UzMDM.H6dfI/f/IKcEe.9fI3R4V9R5X6vO1kN8Qe1MXNQFh7f7a',
      valid = await verifyPassword(input.password, row?.password ?? dummy)
    if (!row || !valid) {
      await attempts.record(fingerprint, meta.ip, meta.userAgent, false)
      throw new AppError(401, 'Email atau kata sandi salah')
    }
    const user = authoritative(row)
    if (user.status !== 'active' || (user.role === 'school' && user.schoolStatus !== 'active'))
      throw new AppError(403, 'Akun tidak aktif')
    await Promise.all([
      users.touchLogin(user.id),
      attempts.record(fingerprint, meta.ip, meta.userAgent, true),
    ])
    return { ...(await this.tokens(user)), user }
  }
  static async register(input: RegisterInput) {
    const email = normalizeEmail(input.email),
      conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      const users = new UserRepository(conn),
        schools = new SchoolRepository(conn)
      if (await users.findByEmail(email))
        throw new AppError(409, 'Email sudah terdaftar', { email: 'Email ini sudah digunakan' })
      if (await schools.existsNpsn(input.npsn))
        throw new AppError(409, 'NPSN sudah terdaftar', { npsn: 'NPSN ini sudah digunakan' })
      const schoolId = await schools.createRegistration(
          input.schoolName,
          input.personInCharge,
          email,
          input.npsn,
        ),
        userId = await users.createSchoolUser(
          schoolId,
          input.personInCharge,
          email,
          await hashPassword(input.password),
        )
      const user = authoritative(await users.findAuthoritativeById(userId))
      const session = await this.tokens(user, new RefreshTokenRepository(conn))
      await conn.commit()
      return { ...session, user }
    } catch (e) {
      await conn.rollback()
      if (isDuplicateError(e)) throw new AppError(409, 'Email atau NPSN sudah terdaftar')
      throw e
    } finally {
      conn.release()
    }
  }
  static async refresh(token: string) {
    const hash = hashToken(token),
      conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      const sessions = new RefreshTokenRepository(conn),
        old = await sessions.activeByHash(hash)
      if (!old) throw new AppError(401, 'Refresh token tidak valid')
      const user = authoritative(await new UserRepository(conn).findAuthoritativeById(old.user_id))
      if (user.status !== 'active' || (user.role === 'school' && user.schoolStatus !== 'active'))
        throw new AppError(403, 'Akun tidak aktif')
      const next = createRefreshToken()
      await sessions.rotate(old.id, user.id, hashToken(next), expiry())
      await conn.commit()
      const accessToken = await signAccessToken(user)
      return {
        accessToken,
        token: accessToken,
        refreshToken: next,
        tokenType: 'Bearer',
        expiresIn: 900,
      }
    } catch (e) {
      await conn.rollback()
      throw e
    } finally {
      conn.release()
    }
  }
  static async logout(userId: number, token: string) {
    await new RefreshTokenRepository().revokeHash(hashToken(token), userId)
  }
  static async logoutAll(userId: number) {
    await new RefreshTokenRepository().revokeAll(userId)
  }
}
