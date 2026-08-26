import type { Context } from 'hono'
import type { Variables } from '../types/hono'
import { DashboardService } from '../services/DashboardService'
import { ok } from '../utils/response'

export class DashboardController {
  static async get(c: Context<{ Variables: Variables }>) {
    return c.json(ok(await DashboardService.get(c.get('user').schoolId)))
  }
}
