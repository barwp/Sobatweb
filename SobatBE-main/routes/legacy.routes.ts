import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { pool } from '../config/database'
import { authMiddleware } from '../middleware/auth.middleware'
import { requireRole } from '../middleware/role.middleware'
import { hashPassword, verifyPassword } from '../utils/password'
import { signToken } from '../utils/jwt'
import { ok, fail } from '../utils/response'
import { env } from '../config/env'
import { RESERVED_SUBDOMAINS, slugify } from '../utils/slug'
import { logActivity } from '../services/ActivityLogService'
import type { Variables, AuthUser } from '../types/hono'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { jsonValidator } from '../middleware/validation.middleware'
import { createSectionSchema, moveSectionSchema, reorderSectionsSchema, updateSectionSchema } from '../validators/section.validator'
import { SectionController } from '../controllers/SectionController'
import { PageController } from '../controllers/PageController'
import { createPageSchema, updatePageSchema } from '../validators/page.validator'
import type { RowDataPacket } from 'mysql2/promise'
import { timezoneSchema } from '../validators/school.validator'
import { SchoolService } from '../services/SchoolService'
import { createTemplatePages } from '../services/TemplateBlueprintService'
export const api = new Hono<{ Variables: Variables }>()

// ============================================================
// Shared mapping helpers
// ============================================================

const json = (v: any) => (typeof v === 'string' ? JSON.parse(v) : v)
const id = (v: string) => Number(v)
const pageColumns = 'id,website_id,name,slug,title,status,is_home,sort_order,seo,created_at,updated_at'
const sectionColumns = 'id,website_id,page_id,type,title,subtitle,content,settings,hidden,sort_order,created_at,updated_at'
const navigationColumns = 'id,website_id,label,url,target,sort_order,is_system,created_at,updated_at'
const schoolColumns = 'id,name,principal_name,person_in_charge,email,phone,whatsapp,instagram,youtube,logo,description,address,city,province,postal_code,npsn,accreditation,timezone,status,created_at,updated_at'
const websiteColumns = 'id,school_id,template_id,name,subdomain,full_domain,status,theme,seo,published_at,created_at,updated_at'
const templateColumns = 'id,name,slug,category,thumbnail,description,preview_url,user_count,active,features,color_preview,tags,default_sections,default_theme,created_at,updated_at'
const subdomainColumns = 'id,school_id,website_id,subdomain,full_domain,status,ssl_active,created_at,updated_at'
const activityColumns = 'id,user_id,school_id,website_id,actor,actor_email,role,action,type,details,ip_address,user_agent,created_at'
interface WebsiteRow extends RowDataPacket {
  id: number; school_id: number; template_id: number | null; name: string; subdomain: string
  full_domain: string; status: string; theme: string | Record<string, unknown>
  seo: string | Record<string, unknown>; published_at: Date | null; updated_at: Date
  school_name?: string; template_name?: string; principal_name?: string | null
  person_in_charge?: string; school_email?: string; phone?: string; whatsapp?: string
  logo?: string | null; school_description?: string | null; address?: string | null
  city?: string; province?: string
}
interface PageRow extends RowDataPacket {
  id: number; website_id: number; name: string; slug: string; status: string
  is_home: number; sort_order: number
}
interface LegacySectionRow extends RowDataPacket {
  id: number; website_id: number; page_id: number | null; type: string; title: string | null
  subtitle: string | null; content: string | Record<string, unknown>
  settings: string | Record<string, unknown>; hidden: number; sort_order: number; updated_at: Date
}
interface NavigationRow extends RowDataPacket {
  id: number; label: string; url: string; target: string; sort_order: number; is_system: number
}
interface CountRow extends RowDataPacket { total: number }
interface ExistsRow extends RowDataPacket { taken: number }
const pagination = (rawPage?: string, rawLimit?: string, defaultLimit = 20) => {
  const parsedPage = Number(rawPage)
  const parsedLimit = Number(rawLimit)
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 ? Math.min(100, parsedLimit) : defaultLimit
  return { page, limit, offset: (page - 1) * limit }
}
const subSchema = z
  .string()
  .min(3)
  .max(63)
  .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/)
const authSchema = z.object({ email: z.email(), password: z.string().min(8) })
const registerSchema = authSchema.extend({
  schoolName: z.string().min(2),
  npsn: z.string().regex(/^\d{8}$/),
  personInCharge: z.string().min(2),
})
const userData = (r: any): AuthUser => ({
  id: Number(r.id),
  schoolId: r.school_id ? Number(r.school_id) : null,
  name: r.name,
  email: r.email,
  role: r.role,
  status: r.status,
})
async function websiteFor(u: AuthUser) {
  const ownershipClause = u.role === 'school' ? 'WHERE w.school_id = ?' : 'WHERE 1 = 1'
  const sql = `
    SELECT
      ${websiteColumns.split(',').map((column) => `w.${column}`).join(',')},
      t.name AS template_name,
      s.name AS school_name
    FROM websites w
    JOIN schools s
      ON s.id = w.school_id
    LEFT JOIN templates t
      ON t.id = w.template_id
    ${ownershipClause}
    ORDER BY w.id
    LIMIT 1
  `
  const [r] = await pool.execute<WebsiteRow[]>(sql, u.role === 'school' ? [u.schoolId] : [])
  return r[0]
}
function mapWebsite(w: WebsiteRow, pages: PageRow[] = [], sections: LegacySectionRow[] = [], navigation: NavigationRow[] = []) {
  return {
    id: String(w.id),
    schoolId: String(w.school_id),
    schoolName: w.school_name,
    name: w.name,
    subdomain: w.subdomain,
    fullDomain: w.full_domain,
    status: w.status,
    templateId: w.template_id ? String(w.template_id) : '',
    templateName: w.template_name ?? '',
    theme: json(w.theme),
    seo: json(w.seo),
    lastUpdated: w.updated_at,
    lastPublished: w.published_at,
    pages: pages.map((p) => ({
      id: String(p.id),
      name: p.name,
      slug: p.slug,
      status: p.status,
      isHome: !!p.is_home,
      order: p.sort_order,
      sortOrder: p.sort_order,
    })),
    sections: sections.map((s) => ({
      id: String(s.id),
      pageId: s.page_id ? String(s.page_id) : undefined,
      type: s.type,
      title: s.title,
      subtitle: s.subtitle,
      content: json(s.content),
      settings: json(s.settings),
      hidden: !!s.hidden,
      order: s.sort_order,
    })),
    navigation: navigation.map((n) => ({
      id: String(n.id),
      label: n.label,
      url: n.url,
      target: n.target,
      order: n.sort_order,
      isSystem: !!n.is_system,
    })),
  }
}
function mapSection(s: LegacySectionRow) {
  return {
    id: String(s.id), pageId: String(s.page_id), type: s.type, title: s.title ?? '',
    subtitle: s.subtitle, content: json(s.content), settings: json(s.settings),
    hidden: !!s.hidden, sortOrder: s.sort_order, updatedAt: s.updated_at,
  }
}
async function buildWebsiteSnapshot(w: WebsiteRow) {
  const [[school], [pages], [sections], [navigation]] = await Promise.all([
    pool.execute<any[]>(`SELECT ${schoolColumns} FROM schools WHERE id=?`, [w.school_id]),
    pool.execute<PageRow[]>(`SELECT ${pageColumns} FROM pages WHERE website_id=? ORDER BY sort_order`, [w.id]),
    pool.execute<LegacySectionRow[]>(`SELECT ${sectionColumns} FROM website_sections WHERE website_id=? ORDER BY page_id,sort_order`, [w.id]),
    pool.execute<NavigationRow[]>(`SELECT ${navigationColumns} FROM navigation_items WHERE website_id=? ORDER BY sort_order`, [w.id]),
  ])
  const mapped = mapWebsite(w, pages, sections, navigation)
  return { school: { id: String(school[0].id), name: school[0].name, description: school[0].description, email: school[0].email, phone: school[0].phone, whatsapp: school[0].whatsapp, logo: school[0].logo, address: school[0].address }, website: mapped, theme: mapped.theme, seo: mapped.seo, pages: mapped.pages, sections: mapped.sections, navigation: mapped.navigation }
}

// ============================================================
// Public website and subdomain availability
// ============================================================

api.get('/subdomains/check', async (c) => {
  const name = c.req.query('name') ?? ''
  if (!subSchema.safeParse(name).success || RESERVED_SUBDOMAINS.has(name))
    return c.json(
      ok({
        available: false,
        name,
        fullDomain: `${name}.${env.BASE_DOMAIN}`,
        reason: 'Nama tidak valid atau dicadangkan',
      }),
    )
  const [r] = await pool.execute<ExistsRow[]>(
    `SELECT (
       EXISTS(SELECT 1 FROM subdomains WHERE subdomain=? LIMIT 1)
       OR EXISTS(SELECT 1 FROM websites WHERE subdomain=? LIMIT 1)
     ) AS taken`,
    [name, name],
  )
  return c.json(ok({ available: !r[0]?.taken, name, fullDomain: `${name}.${env.BASE_DOMAIN}` }))
})
api.get('/public/sites/:subdomain', async (c) => {
  c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  c.header('Pragma', 'no-cache')
  c.header('Expires', '0')
  const [r] = await pool.execute<WebsiteRow[]>(
    `
      SELECT
        w.id,w.school_id,w.template_id,w.name,w.subdomain,w.full_domain,w.status,
        w.theme,w.seo,w.published_at,w.updated_at,
        s.name AS school_name,
        s.principal_name,
        s.person_in_charge,
        s.email AS school_email,
        s.phone,
        s.whatsapp,
        s.logo,
        s.description AS school_description,
        s.address,
        s.city,
        s.province,
        t.name AS template_name
      FROM websites w
      JOIN schools s
        ON s.id = w.school_id
      JOIN subdomains d
        ON d.website_id = w.id
      LEFT JOIN templates t
        ON t.id = w.template_id
      WHERE w.subdomain = ?
        AND EXISTS (
          SELECT 1
          FROM website_versions published_version
          WHERE published_version.website_id = w.id
        )
        AND d.status = 'active'
        AND s.status = 'active'
      LIMIT 1
    `,
    [c.req.param('subdomain')],
  )
  if (!r[0]) return c.json(fail('Website tidak ditemukan'), 404)
  const w = r[0]
  const [versions] = await pool.execute<any[]>(`SELECT snapshot FROM website_versions WHERE website_id=? ORDER BY version_number DESC LIMIT 1`, [w.id])
  if (versions[0]) return c.json(ok(json(versions[0].snapshot)))
  const [pages, sections, nav] = await Promise.all([
    pool.execute<PageRow[]>(`SELECT ${pageColumns} FROM pages WHERE website_id=? ORDER BY sort_order`, [w.id]),
    pool.execute<LegacySectionRow[]>(
      `SELECT ${sectionColumns} FROM website_sections WHERE website_id=? AND hidden=0 ORDER BY sort_order`,
      [w.id],
    ),
    pool.execute<NavigationRow[]>(`SELECT ${navigationColumns} FROM navigation_items WHERE website_id=? ORDER BY sort_order`, [
      w.id,
    ]),
  ])
  return c.json(
    ok({
      school: {
        id: String(w.school_id),
        name: w.school_name,
        principalName: w.principal_name,
        personInCharge: w.person_in_charge,
        email: w.school_email,
        phone: w.phone,
        whatsapp: w.whatsapp,
        logo: w.logo,
        description: w.school_description,
        address: w.address,
        city: w.city,
        province: w.province,
      },
      website: mapWebsite(w, pages[0], sections[0], nav[0]),
      theme: json(w.theme),
      seo: json(w.seo),
      navigation: mapWebsite(w, [], [], nav[0]).navigation,
      pages: mapWebsite(w, pages[0]).pages,
      sections: mapWebsite(w, [], sections[0]).sections,
    }),
  )
})
api.get('/public/sites/:subdomain/pages/:slug', async (c) => {
  const [r] = await pool.execute<PageRow[]>(
    `
      SELECT
        p.id,p.website_id,p.name,p.slug,p.title,p.status,p.is_home,p.sort_order,p.seo,
        p.created_at,p.updated_at,
        w.theme,
        w.seo,
        s.name AS school_name
      FROM pages p
      JOIN websites w
        ON w.id = p.website_id
      JOIN schools s
        ON s.id = w.school_id
      JOIN subdomains d
        ON d.website_id = w.id
      WHERE w.subdomain = ?
        AND p.slug = ?
        AND w.status = 'published'
        AND d.status = 'active'
        AND s.status = 'active'
      LIMIT 1
    `,
    [c.req.param('subdomain'), c.req.param('slug')],
  )
  if (!r[0]) return c.json(fail('Halaman tidak ditemukan'), 404)
  const [secs] = await pool.execute<LegacySectionRow[]>(
    `SELECT ${sectionColumns} FROM website_sections WHERE page_id=? AND hidden=0 ORDER BY sort_order`,
    [r[0].id],
  )
  return c.json(
    ok({
      page: r[0],
      sections: secs.map((s) => ({ ...s, content: json(s.content), settings: json(s.settings) })),
    }),
  )
})
api.use('*', authMiddleware)

// ============================================================
// School profile and website management
// ============================================================

api.get('/school/profile', async (c) => {
  const u = c.get('user')
  const [r] = await pool.execute<any[]>(`SELECT ${schoolColumns} FROM schools WHERE id=?`, [u.schoolId])
  if (!r[0]) return c.json(fail('Sekolah tidak ditemukan'), 404)
  const s = r[0]
  return c.json(
    ok({
      id: String(s.id),
      name: s.name,
      principalName: s.principal_name,
      personInCharge: s.person_in_charge,
      email: s.email,
      phone: s.phone,
      whatsapp: s.whatsapp,
      instagram: s.instagram,
      youtube: s.youtube,
      logo: s.logo,
      description: s.description,
      address: s.address,
      city: s.city,
      province: s.province,
      npsn: s.npsn,
      accreditation: s.accreditation,
      timezone: s.timezone,
      status: s.status,
      createdAt: s.created_at,
    }),
  )
})
api.put('/school/profile', async (c) => {
  const u = c.get('user'),
    b = await c.req.json()
  if ('timezone' in b) {
    const parsed = timezoneSchema.safeParse(b.timezone)
    if (!parsed.success) return c.json(fail('Zona waktu tidak valid', { timezone: parsed.error.issues[0]?.message ?? 'Zona waktu tidak didukung' }), 422)
    if (Object.keys(b).length === 1) {
      await SchoolService.updateTimezone(u.schoolId, parsed.data)
      await logActivity(pool, u, 'Zona waktu sekolah diperbarui', 'edit')
      return c.json(ok({ timezone: parsed.data }, 'Zona waktu berhasil diperbarui'))
    }
  }
  const map: any = {
    name: 'name',
    principalName: 'principal_name',
    personInCharge: 'person_in_charge',
    email: 'email',
    phone: 'phone',
    whatsapp: 'whatsapp',
    instagram: 'instagram',
    youtube: 'youtube',
    logo: 'logo',
    description: 'description',
    address: 'address',
    city: 'city',
    province: 'province',
    npsn: 'npsn',
    accreditation: 'accreditation',
  }
  const keys = Object.keys(b).filter((k) => map[k])
  if (!keys.length) return c.json(fail('Tidak ada data'), 400)
  await pool.execute(`UPDATE schools SET ${keys.map((k) => `${map[k]}=?`).join(',')} WHERE id=?`, [
    ...keys.map((k) => b[k]),
    u.schoolId,
  ])
  await logActivity(pool, u, 'Profil sekolah diperbarui', 'edit')
  return c.json(ok({}, 'Profil berhasil diperbarui'))
})
api.get('/website', async (c) => {
  const u = c.get('user'),
    w = await websiteFor(u)
  if (!w) return c.json(fail('Website tidak ditemukan'), 404)
  const [pages, sections, nav] = await Promise.all([
    pool.execute<PageRow[]>(`SELECT ${pageColumns} FROM pages WHERE website_id=? ORDER BY sort_order`, [w.id]),
    pool.execute<LegacySectionRow[]>(`SELECT ${sectionColumns} FROM website_sections WHERE website_id=? ORDER BY sort_order`, [
      w.id,
    ]),
    pool.execute<NavigationRow[]>(`SELECT ${navigationColumns} FROM navigation_items WHERE website_id=? ORDER BY sort_order`, [
      w.id,
    ]),
  ])
  return c.json(ok(mapWebsite(w, pages[0], sections[0], nav[0])))
})
async function updateWeb(c: any, field: 'theme' | 'seo' | null = null) {
  const u = c.get('user'),
    w = await websiteFor(u)
  if (!w) return c.json(fail('Website tidak ditemukan'), 404)
  const b = await c.req.json()
  if (field)
    await pool.execute(
      `UPDATE websites SET ${field}=?,status=IF(status='published','changed',status) WHERE id=? AND school_id=?`,
      [JSON.stringify(b), w.id, u.schoolId],
    )
  else {
    const name = b.name ?? w.name
    await pool.execute(
      "UPDATE websites SET name=?,status=IF(status='published','changed',status) WHERE id=? AND school_id=?",
      [name, w.id, u.schoolId],
    )
  }
  await logActivity(pool, u, 'Website diperbarui', 'edit', w.id)
  return c.json(ok({}, 'Website berhasil diperbarui'))
}
api.put('/website', (c) => updateWeb(c))
api.put('/website/theme', (c) => updateWeb(c, 'theme'))
api.put('/website/seo', (c) => updateWeb(c, 'seo'))
api.post('/website/publish', async (c) => {
  const u = c.get('user'),
    w = await websiteFor(u)
  if (!w) return c.json(fail('Website tidak ditemukan'), 404)
  const snapshot = await buildWebsiteSnapshot(w)
  const [versionRows] = await pool.execute<any[]>(`SELECT COALESCE(MAX(version_number), 0) + 1 AS nextVersion FROM website_versions WHERE website_id=?`, [w.id])
  await pool.execute(
    "UPDATE websites SET status='published',published_at=NOW() WHERE id=? AND school_id=?",
    [w.id, u.schoolId],
  )
  await pool.execute(`INSERT INTO website_versions(website_id,version_number,snapshot,published_by) VALUES(?,?,?,?)`, [w.id, versionRows[0].nextVersion, JSON.stringify(snapshot), u.id])
  await logActivity(pool, u, 'Website dipublish', 'publish', w.id)
  return c.json(ok({ url: `${env.FRONTEND_URL}/site/${w.subdomain}?v=${versionRows[0].nextVersion}` }, 'Website berhasil dipublish'))
})
api.get('/website/preview', async (c) => {
  const w = await websiteFor(c.get('user'))
  return w
    ? c.json(ok({ url: `${env.FRONTEND_URL}/site/${w.subdomain}` }))
    : c.json(fail('Website tidak ditemukan'), 404)
})
api.get('/website/pages', PageController.list)
api.post('/website/pages', jsonValidator(createPageSchema), PageController.create)
api.get('/website/pages/:id', async (c) => {
  const u = c.get('user')
  const [r] = await pool.execute<any[]>(
    `SELECT p.id,p.website_id,p.name,p.slug,p.title,p.status,p.is_home,p.sort_order,p.seo,p.created_at,p.updated_at
     FROM pages p JOIN websites w ON w.id=p.website_id WHERE p.id=? AND w.school_id=?`,
    [id(c.req.param('id')), u.schoolId],
  )
  return r[0] ? c.json(ok(r[0])) : c.json(fail('Halaman tidak ditemukan'), 404)
})
api.put('/website/pages/reorder', async (c) => {
  const u = c.get('user'),
    b = await c.req.json<{ ids: (string | number)[] }>(),
    conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    for (let i = 0; i < b.ids.length; i++)
      await conn.execute(
        'UPDATE pages p JOIN websites w ON w.id=p.website_id SET p.sort_order=? WHERE p.id=? AND w.school_id=?',
        [i + 1, id(String(b.ids[i])), u.schoolId],
      )
    await conn.commit()
    return c.json(ok({}, 'Urutan disimpan'))
  } catch (e) {
    await conn.rollback()
    throw e
  } finally {
    conn.release()
  }
})
api.put('/website/pages/:id', jsonValidator(updatePageSchema), PageController.update)
api.patch('/website/pages/:id', jsonValidator(updatePageSchema), PageController.update)
api.patch('/website/pages/:id/set-home', PageController.setHome)
api.delete('/website/pages/:id', PageController.remove)
api.get('/pages/:pageId/sections', async (c) => {
  const u = c.get('user')
  const [r] = await pool.execute<any[]>(
    `SELECT ${sectionColumns.split(',').map((column) => `s.${column}`).join(',')}
     FROM website_sections s JOIN websites w ON w.id=s.website_id
     WHERE s.page_id=? AND w.school_id=? ORDER BY s.sort_order`,
    [id(c.req.param('pageId')), u.schoolId],
  )
  return c.json(
    ok(
      r.map(mapSection),
    ),
  )
})
api.post('/pages/:pageId/sections', jsonValidator(createSectionSchema), async (c) => {
  const u = c.get('user'),
    pid = id(c.req.param('pageId')),
    b = await c.req.json()
  const [p] = await pool.execute<any[]>(
    'SELECT p.website_id FROM pages p JOIN websites w ON w.id=p.website_id WHERE p.id=? AND w.school_id=?',
    [pid, u.schoolId],
  )
  if (!p[0]) return c.json(fail('Halaman tidak ditemukan'), 404)
  if (b.type === 'footer') {
    const [footer] = await pool.execute<any[]>(
      "SELECT id FROM website_sections WHERE website_id=? AND type='footer' LIMIT 1",
      [p[0].website_id],
    )
    if (footer[0]) return c.json(fail('Footer website sudah tersedia'), 409)
  }
  const [r] = await pool.execute<any>(
    'INSERT INTO website_sections(website_id,page_id,type,title,subtitle,content,settings,hidden,sort_order) VALUES(?,?,?,?,?,?,?,?,(SELECT COALESCE(MAX(x.sort_order),0)+1 FROM website_sections x WHERE x.page_id=?))',
    [
      p[0].website_id,
      pid,
      b.type,
      b.title ?? '',
      b.subtitle ?? null,
      JSON.stringify(b.content ?? {}),
      JSON.stringify(b.settings ?? {}),
      !!b.hidden,
      pid,
    ],
  )
  await logActivity(pool, u, 'Section dibuat', 'edit', p[0].website_id, b.type)
  const [created] = await pool.execute<LegacySectionRow[]>(`SELECT ${sectionColumns} FROM website_sections WHERE id=?`, [r.insertId])
  return c.json(ok({ section: mapSection(created[0]) }, 'Section dibuat'), 201)
})
api.get('/sections/:id', async (c) => {
  const u = c.get('user')
  const [r] = await pool.execute<LegacySectionRow[]>(
    `SELECT ${sectionColumns.split(',').map((column) => `s.${column}`).join(',')}
     FROM website_sections s JOIN websites w ON w.id=s.website_id WHERE s.id=? AND w.school_id=?`,
    [id(c.req.param('id')), u.schoolId],
  )
  return r[0]
    ? c.json(ok({ ...r[0], content: json(r[0].content), settings: json(r[0].settings) }))
    : c.json(fail('Section tidak ditemukan'), 404)
})
api.put('/sections/reorder', jsonValidator(reorderSectionsSchema), async (c) => {
  const u = c.get('user'),
    b = await c.req.json<{ ids: (string | number)[] }>()
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    for (let i = 0; i < b.ids.length; i++)
      await conn.execute(
        'UPDATE website_sections s JOIN websites w ON w.id=s.website_id SET s.sort_order=? WHERE s.id=? AND w.school_id=?',
        [i + 1, id(String(b.ids[i])), u.schoolId],
      )
    await conn.commit()
    return c.json(ok({}, 'Urutan disimpan'))
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
})
api.put('/sections/:id', jsonValidator(updateSectionSchema), SectionController.update)
api.delete('/sections/:id', async (c) => {
  const u = c.get('user')
  await pool.execute(
    'DELETE s FROM website_sections s JOIN websites w ON w.id=s.website_id WHERE s.id=? AND w.school_id=?',
    [id(c.req.param('id')), u.schoolId],
  )
  await logActivity(pool, u, 'Section dihapus', 'edit')
  return c.json(ok({}, 'Section dihapus'))
})
api.post('/sections/:id/duplicate', async (c) => {
  const u = c.get('user'),
    sid = id(c.req.param('id')),
    conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [source] = await conn.execute<any[]>(
      `SELECT ${sectionColumns.split(',').map((column) => `s.${column}`).join(',')}
       FROM website_sections s JOIN websites w ON w.id=s.website_id
       WHERE s.id=? AND w.school_id=? FOR UPDATE`,
      [sid, u.schoolId],
    )
    if (!source[0]) { await conn.rollback(); return c.json(fail('Section tidak ditemukan'), 404) }
    await conn.execute(
      'UPDATE website_sections SET sort_order=sort_order+1 WHERE page_id=? AND sort_order>?',
      [source[0].page_id, source[0].sort_order],
    )
    const [r] = await conn.execute<any>(
      "INSERT INTO website_sections(website_id,page_id,type,title,subtitle,content,settings,hidden,sort_order) VALUES(?,?,?,?,?,?,?,?,?)",
      [source[0].website_id, source[0].page_id, source[0].type, `${source[0].title ?? ''} (Salinan)`, source[0].subtitle, source[0].content, source[0].settings, source[0].hidden, source[0].sort_order + 1],
    )
    const [created] = await conn.execute<any[]>(`SELECT ${sectionColumns} FROM website_sections WHERE id=?`, [r.insertId])
    await conn.commit()
    return c.json(ok({ section: mapSection(created[0]) }, 'Section diduplikasi'), 201)
  } catch (error) { await conn.rollback(); throw error } finally { conn.release() }
})
api.put('/sections/:id/move', jsonValidator(moveSectionSchema), async (c) => {
  const u = c.get('user'),
    b = await c.req.json(), sid = id(c.req.param('id')), conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [current] = await conn.execute<any[]>(
      `SELECT s.id,s.page_id,s.sort_order
       FROM website_sections s JOIN websites w ON w.id=s.website_id
       WHERE s.id=? AND w.school_id=? FOR UPDATE`,
      [sid, u.schoolId],
    )
    if (!current[0]) { await conn.rollback(); return c.json(fail('Section tidak ditemukan'), 404) }
    const comparison = b.direction === 'up' ? '<' : '>'
    const ordering = b.direction === 'up' ? 'DESC' : 'ASC'
    const [adjacent] = await conn.execute<any[]>(
      `SELECT id,sort_order FROM website_sections WHERE page_id=? AND sort_order ${comparison} ? ORDER BY sort_order ${ordering} LIMIT 1 FOR UPDATE`,
      [current[0].page_id, current[0].sort_order],
    )
    if (adjacent[0]) {
      await conn.execute('UPDATE website_sections SET sort_order=? WHERE id=?', [adjacent[0].sort_order, sid])
      await conn.execute('UPDATE website_sections SET sort_order=? WHERE id=?', [current[0].sort_order, adjacent[0].id])
    }
    await conn.commit()
    return c.json(ok({}, 'Section dipindahkan'))
  } catch (error) { await conn.rollback(); throw error } finally { conn.release() }
})
api.get('/website/navigation', async (c) => {
  const w = await websiteFor(c.get('user'))
  if (!w) return c.json(fail('Website tidak ditemukan'), 404)
  const [r] = await pool.execute<any[]>(
    `SELECT ${navigationColumns} FROM navigation_items WHERE website_id=? ORDER BY sort_order`,
    [w.id],
  )
  return c.json(
    ok(
      r.map((n) => ({
        id: String(n.id),
        label: n.label,
        url: n.url,
        target: n.target,
        order: n.sort_order,
        isSystem: !!n.is_system,
      })),
    ),
  )
})
api.post('/website/navigation', async (c) => {
  const w = await websiteFor(c.get('user')),
    b = await c.req.json()
  if (!w) return c.json(fail('Website tidak ditemukan'), 404)
  const [r] = await pool.execute<any>(
    'INSERT INTO navigation_items(website_id,label,url,target,sort_order,is_system) VALUES(?,?,?,?,(SELECT COALESCE(MAX(x.sort_order),0)+1 FROM navigation_items x WHERE x.website_id=?),?)',
    [w.id, b.label, b.url, b.target ?? '_self', w.id, !!b.isSystem],
  )
  return c.json(ok({ id: String(r.insertId) }, 'Navigasi dibuat'), 201)
})
api.put('/website/navigation/reorder', async (c) => {
  const u = c.get('user'),
    b = await c.req.json<{ ids: (string | number)[] }>()
  for (let i = 0; i < b.ids.length; i++)
    await pool.execute(
      'UPDATE navigation_items n JOIN websites w ON w.id=n.website_id SET n.sort_order=? WHERE n.id=? AND w.school_id=?',
      [i + 1, id(String(b.ids[i])), u.schoolId],
    )
  return c.json(ok({}, 'Urutan disimpan'))
})
api.put('/website/navigation/:id', async (c) => {
  const u = c.get('user'),
    b = await c.req.json()
  await pool.execute(
    'UPDATE navigation_items n JOIN websites w ON w.id=n.website_id SET n.label=?,n.url=?,n.target=? WHERE n.id=? AND w.school_id=?',
    [b.label, b.url, b.target ?? '_self', id(c.req.param('id')), u.schoolId],
  )
  return c.json(ok({}, 'Navigasi diperbarui'))
})
api.delete('/website/navigation/:id', async (c) => {
  const u = c.get('user')
  await pool.execute(
    'DELETE n FROM navigation_items n JOIN websites w ON w.id=n.website_id WHERE n.id=? AND w.school_id=?',
    [id(c.req.param('id')), u.schoolId],
  )
  return c.json(ok({}, 'Navigasi dihapus'))
})
api.get('/templates', async (c) => {
  const [r] = await pool.execute<any[]>(`SELECT ${templateColumns} FROM templates WHERE active=1 ORDER BY id`)
  return c.json(
    ok(
      r.map((t) => ({
        id: String(t.id),
        name: t.name,
        category: t.category,
        thumbnail: t.thumbnail,
        description: t.description,
        previewUrl: t.preview_url,
        userCount: t.user_count,
        active: !!t.active,
        features: json(t.features),
        colorPreview: json(t.color_preview),
        tags: json(t.tags),
        defaultTheme: json(t.default_theme),
      })),
    ),
  )
})
api.get('/templates/:id', async (c) => {
  const [r] = await pool.execute<any[]>(`SELECT ${templateColumns} FROM templates WHERE id=? AND active=1`, [
    id(c.req.param('id')),
  ])
  return r[0] ? c.json(ok(r[0])) : c.json(fail('Template tidak ditemukan'), 404)
})
api.post('/website/template/:templateId', async (c) => {
  const u = c.get('user'),
    w = await websiteFor(u),
    tid = id(c.req.param('templateId')),
    b = await c.req.json().catch(() => ({}))
  const [t] = await pool.execute<any[]>(
    'SELECT id,name,default_theme FROM templates WHERE id=? AND active=1',
    [tid],
  )
  if (!w || !t[0]) return c.json(fail('Website/template tidak ditemukan'), 404)
  if (b.applyDefaultTheme)
    await pool.execute(
      "UPDATE websites SET template_id=?,theme=?,status=IF(status='published','changed',status) WHERE id=? AND school_id=?",
      [tid, t[0].default_theme || w.theme, w.id, u.schoolId],
    )
  else
    await pool.execute(
      "UPDATE websites SET template_id=?,status=IF(status='published','changed',status) WHERE id=? AND school_id=?",
      [tid, w.id, u.schoolId],
    )
  await logActivity(pool, u, 'Ganti template', 'template', w.id, t[0].name)
  return c.json(ok({}, 'Template diterapkan'))
})
api.get('/media', async (c) => {
  const u = c.get('user'),
    { page, limit, offset } = pagination(c.req.query('page'), c.req.query('limit')),
    search = `%${c.req.query('search') || ''}%`
  const [[r], [n]] = await Promise.all([
    pool.execute<any[]>(
      `SELECT id,name,url,file_size,mime_type,width,height,category,created_at
       FROM media WHERE school_id=? AND name LIKE ? ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`,
      [u.schoolId, search],
    ),
    pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM media WHERE school_id=? AND name LIKE ?', [u.schoolId, search]),
  ])
  return c.json(
    ok({
      items: r.map((m) => ({
        id: String(m.id),
        name: m.name,
        url: m.url,
        size: `${Math.ceil(m.file_size / 1024)} KB`,
        mimeType: m.mime_type,
        uploadedAt: m.created_at,
        category: m.category,
        dimensions: m.width && m.height ? `${m.width}x${m.height}` : undefined,
      })),
      pagination: { page, limit, total: n[0].total, totalPages: Math.ceil(n[0].total / limit) },
    }),
  )
})
api.post('/media', async (c) => {
  const u = c.get('user'),
    body = await c.req.parseBody(),
    file = body.file
  if (!(file instanceof File)) return c.json(fail('File wajib diisi'), 422)
  const allowed: any = {
    'image/jpeg': 'image',
    'image/png': 'image',
    'image/webp': 'image',
    'application/pdf': 'document',
  }
  let category = String(body.category || allowed[file.type])
  if (category === 'logo' && !file.type.startsWith('image/'))
    return c.json(fail('Logo harus berupa gambar'), 422)
  if (!allowed[file.type] || !['image', 'document', 'logo'].includes(category))
    return c.json(fail('Tipe file tidak didukung'), 422)
  if (file.size > env.MAX_UPLOAD_SIZE) return c.json(fail('Ukuran file melebihi batas'), 422)
  const ext = extname(file.name).toLowerCase(),
    filename = `${crypto.randomUUID()}${ext}`,
    dir = join(import.meta.dir, '..', env.UPLOAD_PATH)
  await mkdir(dir, { recursive: true })
  const path = join(dir, filename)
  await writeFile(path, new Uint8Array(await file.arrayBuffer()))
  const url = `${new URL(c.req.url).origin}/uploads/${filename}`
  const w = await websiteFor(u)
  const [r] = await pool.execute<any>(
    'INSERT INTO media(school_id,website_id,name,original_name,file_path,url,file_size,mime_type,category) VALUES(?,?,?,?,?,?,?,?,?)',
    [
      u.schoolId,
      w?.id ?? null,
      String(body.name || file.name),
      file.name,
      path,
      url,
      file.size,
      file.type,
      category,
    ],
  )
  await logActivity(pool, u, 'Media diunggah', 'media', w?.id ?? null, file.name)
  return c.json(ok({ id: String(r.insertId), url }, 'Media berhasil diunggah'), 201)
})
api.delete('/media/:id', async (c) => {
  const u = c.get('user')
  const [r] = await pool.execute<any[]>('SELECT file_path FROM media WHERE id=? AND school_id=?', [
    id(c.req.param('id')),
    u.schoolId,
  ])
  if (!r[0]) return c.json(fail('Media tidak ditemukan'), 404)
  await pool.execute('DELETE FROM media WHERE id=? AND school_id=?', [
    id(c.req.param('id')),
    u.schoolId,
  ])
  await unlink(r[0].file_path).catch(() => {})
  await logActivity(pool, u, 'Media dihapus', 'media')
  return c.json(ok({}, 'Media dihapus'))
})
api.get('/onboarding', async (c) => {
  const u = c.get('user'),
    [s] = await pool.execute<any[]>(`SELECT ${schoolColumns} FROM schools WHERE id=?`, [u.schoolId]),
    w = await websiteFor(u)
  return c.json(ok({ school: s[0], website: w, completed: !!w?.published_at }))
})
api.put('/onboarding/school', async (c) => updateWebProfile(c))
async function updateWebProfile(c: any) {
  const u = c.get('user'),
    b = await c.req.json()
  await pool.execute(
    'UPDATE schools SET name=?,principal_name=?,person_in_charge=?,email=?,phone=?,whatsapp=?,logo=?,description=?,address=?,city=?,province=?,accreditation=?,instagram=?,youtube=? WHERE id=?',
    [
      b.name,
      b.principalName ?? null,
      b.personInCharge,
      b.email,
      b.phone ?? '',
      b.whatsapp ?? '',
      b.logo ?? null,
      b.description ?? '',
      b.address ?? '',
      b.city ?? '',
      b.province ?? '',
      b.accreditation ?? null,
      b.instagram ?? null,
      b.youtube ?? null,
      u.schoolId,
    ],
  )
  return c.json(ok({}, 'Data onboarding disimpan'))
}
api.post('/onboarding/check-subdomain', async (c) => {
  const b = await c.req.json()
  const name = String(b.name || b.subdomain || '')
  if (!subSchema.safeParse(name).success || RESERVED_SUBDOMAINS.has(name))
    return c.json(ok({ available: false }))
  const [r] = await pool.execute<any[]>('SELECT id FROM websites WHERE subdomain=?', [name])
  return c.json(ok({ available: !r.length, fullDomain: `${name}.${env.BASE_DOMAIN}` }))
})
api.put('/onboarding/template', async (c) => {
  const u = c.get('user'),
    b = await c.req.json()
  ;(u as any).pendingTemplateId = b.templateId
  return c.json(ok({ templateId: b.templateId }, 'Template dipilih'))
})
api.put('/onboarding/subdomain', async (c) => updateSubdomain(c))
async function updateSubdomain(c: any) {
  const u = c.get('user'),
    b = await c.req.json(),
    name = String(b.subdomain || b.name || '')
  if (!subSchema.safeParse(name).success || RESERVED_SUBDOMAINS.has(name))
    return c.json(fail('Subdomain tidak valid'), 422)
  const w = await websiteFor(u)
  if (!w)
    return c.json(
      ok(
        { subdomain: name, fullDomain: `${name}.${env.BASE_DOMAIN}` },
        'Subdomain tersedia untuk onboarding',
      ),
    )
  try {
    await pool.execute('UPDATE websites SET subdomain=?,full_domain=? WHERE id=? AND school_id=?', [
      name,
      `${name}.${env.BASE_DOMAIN}`,
      w.id,
      u.schoolId,
    ])
    await pool.execute(
      'UPDATE subdomains SET subdomain=?,full_domain=? WHERE website_id=? AND school_id=?',
      [name, `${name}.${env.BASE_DOMAIN}`, w.id, u.schoolId],
    )
    await logActivity(pool, u, 'Subdomain diperbarui', 'subdomain', w.id, name)
    return c.json(
      ok({ subdomain: name, fullDomain: `${name}.${env.BASE_DOMAIN}` }, 'Subdomain diperbarui'),
    )
  } catch {
    return c.json(fail('Subdomain sudah digunakan'), 409)
  }
}
api.get('/school/subdomain', async (c) => {
  const u = c.get('user')
  const [r] = await pool.execute<any[]>(`SELECT ${subdomainColumns} FROM subdomains WHERE school_id=?`, [u.schoolId])
  return c.json(ok(r[0] ?? null))
})
api.put('/school/subdomain', (c) => updateSubdomain(c))
api.post('/onboarding/complete', async (c) => {
  const u = c.get('user'),
    b = await c.req.json(),
    name = String(b.subdomain || '')
  if (!subSchema.safeParse(name).success || RESERVED_SUBDOMAINS.has(name))
    return c.json(fail('Subdomain tidak valid'), 422)
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [existing] = await conn.execute<any[]>('SELECT id FROM websites WHERE school_id=?', [
      u.schoolId,
    ])
    let wid: number
    if (existing[0]) {
      wid = existing[0].id
      await conn.execute(
        "UPDATE websites SET template_id=?,subdomain=?,full_domain=?,theme=?,seo=?,status='draft',published_at=NULL WHERE id=?",
        [
          id(String(b.templateId)),
          name,
          `${name}.${env.BASE_DOMAIN}`,
          JSON.stringify(b.theme ?? {}),
          JSON.stringify(b.seo ?? {}),
          wid,
        ],
      )
    } else {
      const [s] = await conn.execute<any[]>('SELECT name FROM schools WHERE id=?', [u.schoolId])
      const [r] = await conn.execute<any>(
        "INSERT INTO websites(school_id,template_id,name,subdomain,full_domain,status,theme,seo) VALUES(?,?,?,?,?,'draft',?,?)",
        [
          u.schoolId,
          id(String(b.templateId)),
          `Website ${s[0].name}`,
          name,
          `${name}.${env.BASE_DOMAIN}`,
          JSON.stringify(b.theme ?? {}),
          JSON.stringify(b.seo ?? {}),
        ],
      )
      wid = r.insertId
    }
    await conn.execute(
      "INSERT INTO subdomains(school_id,website_id,subdomain,full_domain,status,ssl_active) VALUES(?,?,?,?,'active',false) ON DUPLICATE KEY UPDATE subdomain=VALUES(subdomain),full_domain=VALUES(full_domain),status='active'",
      [u.schoolId, wid, name, `${name}.${env.BASE_DOMAIN}`],
    )
    const [pageCount] = await conn.execute<any[]>('SELECT COUNT(*) AS total FROM pages WHERE website_id=?', [wid])
    if (!pageCount[0].total) {
      const [school] = await conn.execute<any[]>('SELECT name FROM schools WHERE id=?', [u.schoolId])
      const pages = createTemplatePages(school[0].name)
      for (const [pageIndex, page] of pages.entries()) {
        const [created] = await conn.execute<any>('INSERT INTO pages(website_id,name,slug,status,is_home,sort_order) VALUES(?,?,?,\'draft\',?,?)', [wid, page.name, page.slug, !!page.isHome, pageIndex + 1])
        for (const [sectionIndex, section] of page.sections.entries()) await conn.execute(
          'INSERT INTO website_sections(website_id,page_id,type,title,subtitle,content,settings,hidden,sort_order) VALUES(?,?,?,?,?,?,?,?,?)',
          [wid, created.insertId, section.type, section.title, section.subtitle ?? null, JSON.stringify(section.content), JSON.stringify(section.settings ?? {}), false, sectionIndex + 1],
        )
        await conn.execute('INSERT INTO navigation_items(website_id,label,url,target,sort_order,is_system) VALUES(?,?,?,?,?,?)', [wid, page.name, page.isHome ? '/' : `/${page.slug}`, '_self', pageIndex + 1, true])
      }
    }
    await logActivity(conn, u, 'Template dipilih dan website draft dibuat', 'template', wid)
    await conn.commit()
    return c.json(
      ok({ websiteId: String(wid), url: `${env.FRONTEND_URL}/editor` }, 'Website draft berhasil dibuat'),
    )
  } catch (e) {
    await conn.rollback()
    throw e
  } finally {
    conn.release()
  }
})
api.get('/activity-logs', async (c) => {
  const u = c.get('user')
  const { limit, offset } = pagination(c.req.query('page'), c.req.query('limit'), 100)
  const [r] = await pool.execute<any[]>(
    `SELECT ${activityColumns} FROM activity_logs
     WHERE school_id=? ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
    [u.schoolId],
  )
  return c.json(ok(r))
})
const admin = new Hono<{ Variables: Variables }>()
admin.use('*', requireRole('admin'))
admin.get('/dashboard', async (c) => {
  const [r] = await pool.query<any[]>(
    "SELECT (SELECT COUNT(*) FROM schools) totalSchools,(SELECT COUNT(*) FROM schools WHERE status='active') activeSchools,(SELECT COUNT(*) FROM websites) totalWebsites,(SELECT COUNT(*) FROM websites WHERE status='published') publishedWebsites,(SELECT COUNT(*) FROM templates) totalTemplates,(SELECT COUNT(*) FROM subdomains) totalSubdomains",
  )
  const [logs] = await pool.query<any[]>(
    `SELECT ${activityColumns} FROM activity_logs ORDER BY created_at DESC LIMIT 10`,
  )
  return c.json(ok({ ...r[0], recentActivities: logs }))
})
admin.get('/schools', async (c) => {
  const search = `%${c.req.query('search') || ''}%`
  const { page, limit, offset } = pagination(c.req.query('page'), c.req.query('limit'))
  const [[r], [count]] = await Promise.all([
    pool.execute<any[]>(
      `SELECT ${schoolColumns} FROM schools WHERE name LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`,
      [search, search],
    ),
    pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM schools WHERE name LIKE ? OR email LIKE ?', [search, search]),
  ])
  const total = Number(count[0]?.total ?? 0)
  return c.json(
    ok({ items: r, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }),
  )
})
admin.get('/schools/:id', async (c) => {
  const [r] = await pool.execute<any[]>(`SELECT ${schoolColumns} FROM schools WHERE id=?`, [id(c.req.param('id'))])
  return r[0] ? c.json(ok(r[0])) : c.json(fail('Sekolah tidak ditemukan'), 404)
})
admin.patch('/schools/:id/status', async (c) => {
  const u = c.get('user'),
    b = await c.req.json()
  await pool.execute('UPDATE schools SET status=? WHERE id=?', [b.status, id(c.req.param('id'))])
  await logActivity(pool, u, `Status sekolah: ${b.status}`, 'user')
  return c.json(ok({}, 'Status diperbarui'))
})
admin.delete('/schools/:id', async (c) => {
  await pool.execute('DELETE FROM schools WHERE id=?', [id(c.req.param('id'))])
  return c.json(ok({}, 'Sekolah dihapus'))
})
admin.get('/websites', async (c) => {
  const search = `%${c.req.query('search') || ''}%`,
    status = c.req.query('status')
  const { page, limit, offset } = pagination(c.req.query('page'), c.req.query('limit'))
  const filter = `WHERE (w.name LIKE ? OR s.name LIKE ?) ${status ? 'AND w.status=?' : ''}`
  const params = status ? [search, search, status] : [search, search]
  const [[r], [count]] = await Promise.all([
    pool.execute<WebsiteRow[]>(
      `SELECT w.id,w.school_id,w.template_id,w.name,w.subdomain,w.full_domain,w.status,w.theme,w.seo,w.published_at,w.created_at,w.updated_at,
        s.name AS school_name,t.name AS template_name
       FROM websites w JOIN schools s ON s.id=w.school_id LEFT JOIN templates t ON t.id=w.template_id
       ${filter} ORDER BY w.id DESC LIMIT ${limit} OFFSET ${offset}`,
      params,
    ),
    pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total FROM websites w JOIN schools s ON s.id=w.school_id ${filter}`,
      params,
    ),
  ])
  const total = Number(count[0]?.total ?? 0)
  return c.json(
    ok({ items: r, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }),
  )
})
admin.get('/websites/:id', async (c) => {
  const [r] = await pool.execute<any[]>(`SELECT ${websiteColumns} FROM websites WHERE id=?`, [
    id(c.req.param('id')),
  ])
  return r[0] ? c.json(ok(r[0])) : c.json(fail('Website tidak ditemukan'), 404)
})
admin.get('/templates', async (c) => {
  const [r] = await pool.query<any[]>(`SELECT ${templateColumns} FROM templates ORDER BY id DESC`)
  return c.json(ok(r))
})
admin.post('/templates', async (c) => {
  const b = await c.req.json()
  const [r] = await pool.execute<any>(
    'INSERT INTO templates(name,slug,category,thumbnail,description,features,color_preview,tags,default_theme) VALUES(?,?,?,?,?,?,?,?,?)',
    [
      b.name,
      slugify(b.slug || b.name),
      b.category,
      b.thumbnail,
      b.description,
      JSON.stringify(b.features ?? []),
      JSON.stringify(b.colorPreview ?? []),
      JSON.stringify(b.tags ?? []),
      JSON.stringify(b.defaultTheme ?? {}),
    ],
  )
  return c.json(ok({ id: String(r.insertId) }, 'Template dibuat'), 201)
})
admin.get('/templates/:id', async (c) => {
  const [r] = await pool.execute<any[]>(`SELECT ${templateColumns} FROM templates WHERE id=?`, [
    id(c.req.param('id')),
  ])
  return r[0] ? c.json(ok(r[0])) : c.json(fail('Template tidak ditemukan'), 404)
})
admin.put('/templates/:id', async (c) => {
  const b = await c.req.json()
  await pool.execute(
    'UPDATE templates SET name=?,category=?,thumbnail=?,description=?,features=?,color_preview=? WHERE id=?',
    [
      b.name,
      b.category,
      b.thumbnail,
      b.description,
      JSON.stringify(b.features ?? []),
      JSON.stringify(b.colorPreview ?? []),
      id(c.req.param('id')),
    ],
  )
  return c.json(ok({}, 'Template diperbarui'))
})
admin.patch('/templates/:id/status', async (c) => {
  const b = await c.req.json()
  await pool.execute('UPDATE templates SET active=? WHERE id=?', [
    !!b.active,
    id(c.req.param('id')),
  ])
  return c.json(ok({}, 'Status diperbarui'))
})
admin.delete('/templates/:id', async (c) => {
  await pool.execute('DELETE FROM templates WHERE id=?', [id(c.req.param('id'))])
  return c.json(ok({}, 'Template dihapus'))
})
admin.get('/subdomains', async (c) => {
  const [r] = await pool.query<any[]>(
    `SELECT ${subdomainColumns.split(',').map((column) => `d.${column}`).join(',')},s.name AS school_name
     FROM subdomains d JOIN schools s ON s.id=d.school_id ORDER BY d.id DESC`,
  )
  return c.json(ok(r))
})
admin.patch('/subdomains/:id/status', async (c) => {
  const b = await c.req.json()
  await pool.execute('UPDATE subdomains SET status=? WHERE id=?', [b.status, id(c.req.param('id'))])
  return c.json(ok({}, 'Status diperbarui'))
})
admin.get('/activity-logs', async (c) => {
  const { limit, offset } = pagination(c.req.query('page'), c.req.query('limit'), 100)
  const [r] = await pool.execute<any[]>(
    `SELECT ${activityColumns} FROM activity_logs ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
  )
  return c.json(ok(r))
})
api.route('/admin', admin)
