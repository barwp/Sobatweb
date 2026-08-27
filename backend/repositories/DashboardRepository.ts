import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database'
import { BaseRepository, type Executor } from './BaseRepository'

export interface DashboardIdentityRow extends RowDataPacket {
  school_id: number
  school_name: string
  school_logo: string | null
  school_email: string
  school_timezone: string
  website_id: number
  website_name: string
  website_status: 'published' | 'draft' | 'changed'
  subdomain: string
  full_domain: string
  website_updated_at: Date
  published_at: Date | null
  template_id: number | null
  template_name: string | null
}

export interface DashboardStatsRow extends RowDataPacket {
  pages_count: number
  sections_count: number
  media_count: number
}

export interface DashboardHomeRow extends RowDataPacket {
  page_id: number
  page_name: string
  page_slug: string
  section_id: number | null
  section_title: string | null
  section_type: string | null
  section_sort_order: number | null
  section_hidden: number | null
}

export class DashboardRepository extends BaseRepository {
  constructor(db: Executor = pool) { super(db) }

  async identity(schoolId: number): Promise<DashboardIdentityRow | null> {
    const rows = await this.rows<DashboardIdentityRow>(
      `SELECT s.id AS school_id,s.name AS school_name,s.logo AS school_logo,s.email AS school_email,s.timezone AS school_timezone,
        w.id AS website_id,w.name AS website_name,w.status AS website_status,w.subdomain,w.full_domain,
        w.updated_at AS website_updated_at,w.published_at,t.id AS template_id,t.name AS template_name
       FROM schools s
       JOIN websites w ON w.school_id=s.id
       LEFT JOIN templates t ON t.id=w.template_id
       WHERE s.id=? ORDER BY w.id LIMIT 1`,
      [schoolId],
    )
    return rows[0] ?? null
  }

  async stats(websiteId: number): Promise<DashboardStatsRow> {
    const rows = await this.rows<DashboardStatsRow>(
      `SELECT
        (SELECT COUNT(*) FROM pages WHERE website_id=?) AS pages_count,
        (SELECT COUNT(*) FROM website_sections WHERE website_id=?) AS sections_count,
        (SELECT COUNT(*) FROM media WHERE website_id=?) AS media_count`,
      [websiteId, websiteId, websiteId],
    )
    return rows[0]
  }

  async homeStructure(websiteId: number): Promise<DashboardHomeRow[]> {
    return this.rows<DashboardHomeRow>(
      `SELECT p.id AS page_id,p.name AS page_name,p.slug AS page_slug,
        ws.id AS section_id,ws.title AS section_title,ws.type AS section_type,
        ws.sort_order AS section_sort_order,ws.hidden AS section_hidden
       FROM pages p
       LEFT JOIN website_sections ws ON ws.page_id=p.id
       WHERE p.website_id=? AND p.is_home=1
       ORDER BY ws.sort_order ASC,ws.id ASC`,
      [websiteId],
    )
  }
}
