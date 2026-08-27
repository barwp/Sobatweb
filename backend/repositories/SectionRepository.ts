import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database'
import { BaseRepository, type Executor } from './BaseRepository'
import type { UpdateSectionInput } from '../validators/section.validator'

export interface SectionRow extends RowDataPacket {
  id: number; page_id: number; type: string; anchor: string; title: string | null; subtitle: string | null
  content: string | Record<string, unknown>; settings: string | Record<string, unknown>
  hidden: number; sort_order: number; updated_at: Date
}

export class SectionRepository extends BaseRepository {
  constructor(db: Executor = pool) { super(db) }

  async updateOwned(id: number, schoolId: number, input: UpdateSectionInput): Promise<void> {
    const values: Record<string, unknown> = {
      anchor: input.anchor,
      title: input.title,
      subtitle: input.subtitle,
      content: input.content === undefined ? undefined : JSON.stringify(input.content),
      settings: input.settings === undefined ? undefined : JSON.stringify(input.settings),
      hidden: input.hidden,
      sort_order: input.sortOrder,
    }
    const keys = Object.keys(values).filter((key) => values[key] !== undefined)
    await this.result(
      `UPDATE website_sections s JOIN websites w ON w.id=s.website_id SET ${keys.map((key) => `s.${key}=?`).join(',')},s.updated_at=NOW() WHERE s.id=? AND w.school_id=?`,
      [...keys.map((key) => values[key]), id, schoolId],
    )
  }

  async findOwned(id: number, schoolId: number): Promise<SectionRow | null> {
    const rows = await this.rows<SectionRow>(
      `SELECT s.id,s.page_id,s.type,s.anchor,s.title,s.subtitle,s.content,s.settings,
        s.hidden,s.sort_order,s.updated_at
       FROM website_sections s
       JOIN websites w ON w.id=s.website_id
       WHERE s.id=? AND w.school_id=? LIMIT 1`,
      [id, schoolId],
    )
    return rows[0] ?? null
  }
}
