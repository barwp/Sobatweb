import { AppError } from '../utils/errors'
import { SectionRepository, type SectionRow } from '../repositories/SectionRepository'
import type { UpdateSectionInput } from '../validators/section.validator'

const parseJson = (value: string | Record<string, unknown>): Record<string, unknown> =>
  typeof value === 'string' ? JSON.parse(value) as Record<string, unknown> : value

const response = (row: SectionRow) => ({
  id: String(row.id), pageId: String(row.page_id), type: row.type, anchor: row.anchor, title: row.title ?? '',
  subtitle: row.subtitle, content: parseJson(row.content), settings: parseJson(row.settings),
  hidden: !!row.hidden, sortOrder: row.sort_order, updatedAt: row.updated_at,
})

export class SectionService {
  static async update(id: number, schoolId: number | null, input: UpdateSectionInput) {
    if (!schoolId) throw new AppError(403, 'Akun tidak terhubung ke sekolah')
    const repository = new SectionRepository()
    await repository.updateOwned(id, schoolId, input)
    const row = await repository.findOwned(id, schoolId)
    if (!row) throw new AppError(404, 'Section tidak ditemukan')
    return response(row)
  }
}
