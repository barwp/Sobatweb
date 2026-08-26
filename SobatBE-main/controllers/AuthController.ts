import type { Context } from 'hono'
import type { Variables } from '../types/hono'
import type { LoginInput, RegisterInput } from '../validators/auth.validator'
import { AuthService } from '../services/AuthService'
import { ok } from '../utils/response'
import { requestMeta } from '../utils/request'
import { userResponse } from '../dto/UserResponseDTO'
type Input<T> = { in: { json: T }; out: { json: T } }
export class AuthController {
  static async login(c: Context<{ Variables: Variables }, string, Input<LoginInput>>) {
    const result = await AuthService.login(c.req.valid('json'), requestMeta(c))
    return c.json(ok({ ...result, user: userResponse(result.user) }, 'Login berhasil'))
  }
  static async register(c: Context<{ Variables: Variables }, string, Input<RegisterInput>>) {
    const result = await AuthService.register(c.req.valid('json'))
    return c.json(ok({ ...result, user: userResponse(result.user) }, 'Registrasi berhasil'), 201)
  }
  static async refresh(
    c: Context<{ Variables: Variables }, string, Input<{ refreshToken: string }>>,
  ) {
    return c.json(
      ok(await AuthService.refresh(c.req.valid('json').refreshToken), 'Token diperbarui'),
    )
  }
  static async me(c: Context<{ Variables: Variables }>) {
    return c.json(ok({ user: userResponse(c.get('user')) }))
  }
  static async logout(
    c: Context<{ Variables: Variables }, string, Input<{ refreshToken: string }>>,
  ) {
    await AuthService.logout(c.get('user').id, c.req.valid('json').refreshToken)
    return c.json(ok({}, 'Logout berhasil'))
  }
  static async logoutAll(c: Context<{ Variables: Variables }>) {
    await AuthService.logoutAll(c.get('user').id)
    return c.json(ok({}, 'Semua sesi dicabut'))
  }
}
