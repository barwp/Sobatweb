import type { Context } from 'hono'
import type { Variables } from '../types/hono'
import type { CreatePageInput, UpdatePageInput } from '../validators/page.validator'
import { PageService } from '../services/PageService'
import { ok } from '../utils/response'
import { pool } from '../config/database'
import { logActivity } from '../services/ActivityLogService'

type Input<T> = { in: { json: T }; out: { json: T } }

export class PageController {
  static async list(c: Context<{ Variables: Variables }>) {
    return c.json(ok(await PageService.list(c.get('user').schoolId)))
  }

  static async create(c: Context<{ Variables: Variables }, string, Input<CreatePageInput>>) {
    const page = await PageService.create(c.get('user').schoolId, c.req.valid('json'))
    await logActivity(pool, c.get('user'), 'Halaman dibuat', 'edit', Number(page.websiteId), page.name)
    return c.json(ok({ id: page.id, page }, 'Halaman dibuat'), 201)
  }

  static async update(c: Context<{ Variables: Variables }, string, Input<UpdatePageInput>>) {
    const page = await PageService.update(Number(c.req.param('id')), c.get('user').schoolId, c.req.valid('json'))
    await logActivity(pool, c.get('user'), 'Halaman diperbarui', 'edit', Number(page.websiteId), page.name)
    return c.json(ok({ page }, 'Halaman diperbarui'))
  }

  static async remove(c: Context<{ Variables: Variables }>) {
    await PageService.remove(Number(c.req.param('id')), c.get('user').schoolId)
    await logActivity(pool, c.get('user'), 'Halaman dihapus', 'edit')
    return c.json(ok({}, 'Halaman dihapus'))
  }

  static async setHome(c: Context<{ Variables: Variables }>) {
    const page = await PageService.setHome(Number(c.req.param('id')), c.get('user').schoolId)
    await logActivity(pool, c.get('user'), 'Halaman utama diperbarui', 'edit', Number(page.websiteId), page.name)
    return c.json(ok({ page }, 'Halaman utama diperbarui'))
  }

  static async duplicate(c: Context<{ Variables: Variables }>) {
    const page = await PageService.duplicate(Number(c.req.param('id')), c.get('user').schoolId)
    await logActivity(pool, c.get('user'), 'Halaman diduplikasi', 'edit', Number(page.websiteId), page.name)
    return c.json(ok({ page }, 'Halaman diduplikasi'), 201)
  }
}
