import { Hono } from 'hono'
import type { Variables } from '../types/hono'
import { authRoutes } from './auth.routes'
import { api as legacyApi } from './legacy.routes'
import { dashboardRoutes } from './dashboard.routes'
export const api = new Hono<{ Variables: Variables }>()
api.route('/auth', authRoutes)
api.route('/dashboard', dashboardRoutes)
api.route('/', legacyApi)
