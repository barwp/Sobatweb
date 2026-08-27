import { Hono } from 'hono'
import type { Variables } from '../types/hono'
import { authMiddleware } from '../middleware/auth.middleware'
import { DashboardController } from '../controllers/DashboardController'

export const dashboardRoutes = new Hono<{ Variables: Variables }>()
dashboardRoutes.get('/', authMiddleware, DashboardController.get)
