import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database'
import { BaseRepository, type Executor } from './BaseRepository'
import type { CreatePageInput, UpdatePageInput } from '../validators/page.validator'

export interface PageRow extends RowDataPacket {
  id: number
  website_id: number
  name: string
  slug: string
  title: string | null
  status: 'published' | 'draft'
  is_home: number
  sort_order: number
  seo: string | Record<string, unknown> | null
  created_at: Date
  updated_at: Date
}

interface WebsiteIdRow extends RowDataPacket { id: number }
interface CountRow extends RowDataPacket { total: number }

const columns = 'p.id,p.website_id,p.name,p.slug,p.title,p.status,p.is_home,p.sort_order,p.seo,p.created_at,p.updated_at'

export class PageRepository extends BaseRepository {
  constructor(db: Executor = pool) { super(db) }

  async listOwned(schoolId: number): Promise<PageRow[]> {
    return this.rows<PageRow>(
      `SELECT ${columns} FROM pages p
       JOIN websites w ON w.id=p.website_id
       WHERE w.school_id=? ORDER BY p.sort_order ASC,p.id ASC`,
      [schoolId],
    )
  }

  async findOwned(id: number, schoolId: number, lock = false): Promise<PageRow | null> {
    const rows = await this.rows<PageRow>(
      `SELECT ${columns} FROM pages p
       JOIN websites w ON w.id=p.website_id
       WHERE p.id=? AND w.school_id=? LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
      [id, schoolId],
    )
    return rows[0] ?? null
  }

  async lockWebsite(schoolId: number): Promise<number | null> {
    const rows = await this.rows<WebsiteIdRow>(
      'SELECT id FROM websites WHERE school_id=? ORDER BY id LIMIT 1 FOR UPDATE',
      [schoolId],
    )
    return rows[0]?.id ?? null
  }

  async lockWebsitePages(websiteId: number): Promise<void> {
    await this.rows<WebsiteIdRow>('SELECT id FROM pages WHERE website_id=? FOR UPDATE', [websiteId])
  }

  async countForWebsite(websiteId: number): Promise<number> {
    const rows = await this.rows<CountRow>('SELECT COUNT(*) AS total FROM pages WHERE website_id=?', [websiteId])
    return Number(rows[0]?.total ?? 0)
  }

  async hasHome(websiteId: number): Promise<boolean> {
    const rows = await this.rows<WebsiteIdRow>('SELECT id FROM pages WHERE website_id=? AND is_home=1 LIMIT 1', [websiteId])
    return rows.length > 0
  }

  async create(websiteId: number, input: CreatePageInput, isHome: boolean): Promise<number> {
    const result = await this.result(
      `INSERT INTO pages(website_id,name,slug,status,is_home,sort_order)
       VALUES(?,?,?,'draft',?,(SELECT COALESCE(MAX(x.sort_order),0)+1 FROM pages x WHERE x.website_id=?))`,
      [websiteId, input.name, input.slug, isHome, websiteId],
    )
    return Number(result.insertId)
  }

  async updateOwned(id: number, schoolId: number, input: UpdatePageInput): Promise<void> {
    const values: Record<'name' | 'slug', string | undefined> = { name: input.name, slug: input.slug }
    const keys = (Object.keys(values) as Array<keyof typeof values>).filter((key) => values[key] !== undefined)
    await this.result(
      `UPDATE pages p JOIN websites w ON w.id=p.website_id
       SET ${keys.map((key) => `p.${key}=?`).join(',')}
       WHERE p.id=? AND w.school_id=?`,
      [...keys.map((key) => values[key]), id, schoolId],
    )
  }

  async clearHome(websiteId: number): Promise<void> {
    await this.result('UPDATE pages SET is_home=0 WHERE website_id=? AND is_home=1', [websiteId])
  }

  async setHome(id: number, websiteId: number): Promise<void> {
    await this.result('UPDATE pages SET is_home=1 WHERE id=? AND website_id=?', [id, websiteId])
  }

  async deleteOwned(id: number, schoolId: number): Promise<void> {
    await this.result(
      'DELETE p FROM pages p JOIN websites w ON w.id=p.website_id WHERE p.id=? AND w.school_id=?',
      [id, schoolId],
    )
  }
}
