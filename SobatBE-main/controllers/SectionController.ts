import type { Context } from 'hono'
import type { Variables } from '../types/hono'
import type { UpdateSectionInput } from '../validators/section.validator'
import { SectionService } from '../services/SectionService'
import { ok } from '../utils/response'

export class SectionController {
  static async update(c: Context<{ Variables: Variables }>) {
    const id = Number(c.req.param('id'))
    const input = await c.req.json<UpdateSectionInput>()
    const section = await SectionService.update(id, c.get('user').schoolId, input)
    return c.json(ok({ section }, 'Section diperbarui'))
  }
}
