import { Hono } from 'hono'
import type { Variables } from '../types/hono'
import { AuthController } from '../controllers/AuthController'
import { authMiddleware } from '../middleware/auth.middleware'
import {
  loginRateLimit,
  refreshRateLimit,
  registerRateLimit,
} from '../middleware/rateLimit.middleware'
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
} from '../validators/auth.validator'
import { jsonValidator } from '../middleware/validation.middleware'
export const authRoutes = new Hono<{ Variables: Variables }>()
authRoutes.post(
  '/register',
  registerRateLimit,
  jsonValidator(registerSchema, 'Data registrasi tidak valid'),
  AuthController.register,
)
authRoutes.post('/login', loginRateLimit, jsonValidator(loginSchema), AuthController.login)
authRoutes.post(
  '/refresh',
  refreshRateLimit,
  jsonValidator(refreshSchema),
  AuthController.refresh,
)
authRoutes.get('/me', authMiddleware, AuthController.me)
authRoutes.post('/logout', authMiddleware, jsonValidator(logoutSchema), AuthController.logout)
authRoutes.post('/logout-all', authMiddleware, AuthController.logoutAll)
