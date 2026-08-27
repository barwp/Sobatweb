import { pool } from '../config/database'
import { PageRepository, type PageRow } from '../repositories/PageRepository'
import { AppError, isDuplicateError } from '../utils/errors'
import type { CreatePageInput, UpdatePageInput } from '../validators/page.validator'

const parseJson = (value: PageRow['seo']) => typeof value === 'string' ? JSON.parse(value) : value
const response = (row: PageRow) => ({
  id: String(row.id),
  websiteId: String(row.website_id),
  name: row.name,
  slug: row.slug,
  title: row.title,
  status: row.status,
  isHome: !!row.is_home,
  order: row.sort_order,
  sortOrder: row.sort_order,
  seo: parseJson(row.seo),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

const requireSchool = (schoolId: number | null): number => {
  if (!schoolId) throw new AppError(403, 'Akun tidak terhubung ke sekolah')
  return schoolId
}

const pageTemplateSections = (template: CreatePageInput['template'], name: string) => {
  const base = { bgStyle: 'white', paddingY: 'lg', alignment: 'center', showSubtitle: true }
  if (template === 'standard') return [
    { type: 'hero', anchor: 'hero', title: name, content: { headline: name, description: 'Tuliskan pengantar halaman di sini.', buttonText: 'Pelajari Selengkapnya', buttonTarget: { type: 'none' } } },
    { type: 'about', anchor: 'content', title: 'Konten Utama', content: { description: 'Tuliskan konten halaman di sini.' } },
    { type: 'cta', anchor: 'cta', title: 'Ajakan', content: { buttonText: 'Hubungi Kami', buttonTarget: { type: 'none' } } },
  ].map((item) => ({ ...item, settings: base }))
  if (template === 'profile') return [
    { type: 'hero', anchor: 'hero', title: name, content: { headline: name, description: 'Profil sekolah' } },
    { type: 'about', anchor: 'sejarah', title: 'Sejarah Sekolah', content: { description: 'Tuliskan sejarah sekolah.' } },
    { type: 'vision_mission', anchor: 'visi-misi', title: 'Visi dan Misi', content: { vision: '', missions: [] } },
  ].map((item) => ({ ...item, settings: base }))
  if (template === 'program') return [
    { type: 'hero', anchor: 'hero', title: name, content: { headline: name, description: 'Program unggulan sekolah' } },
    { type: 'programs', anchor: 'program-list', title: 'Daftar Program', content: { items: [] } },
    { type: 'cta', anchor: 'cta', title: 'Informasi Pendaftaran', content: { buttonText: 'Daftar Sekarang', buttonTarget: { type: 'none' } } },
  ].map((item) => ({ ...item, settings: base }))
  return []
}

export class PageService {
  static async list(schoolId: number | null) {
    return (await new PageRepository().listOwned(requireSchool(schoolId))).map(response)
  }

  static async create(schoolId: number | null, input: CreatePageInput) {
    const tenantId = requireSchool(schoolId)
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const repository = new PageRepository(connection)
      const websiteId = await repository.lockWebsite(tenantId)
      if (!websiteId) throw new AppError(404, 'Website tidak ditemukan')
      await repository.lockWebsitePages(websiteId)
      const isHome = !(await repository.hasHome(websiteId))
      const id = await repository.create(websiteId, input, isHome)
      const sections = pageTemplateSections(input.template, input.name)
      for (const [index, section] of sections.entries()) await connection.execute(
        'INSERT INTO website_sections(website_id,page_id,type,anchor,title,content,settings,hidden,sort_order) VALUES(?,?,?,?,?,?,?,false,?)',
        [websiteId, id, section.type, section.anchor, section.title, JSON.stringify(section.content), JSON.stringify(section.settings), index + 1],
      )
      if (input.addToNavigation) await connection.execute(
        "INSERT INTO navigation_items(website_id,label,url,link_target,target,sort_order,is_system) VALUES(?,?,?,?, '_self',(SELECT COALESCE(MAX(x.sort_order),0)+1 FROM navigation_items x WHERE x.website_id=?),false)",
        [websiteId, input.name, isHome ? '/' : `/${input.slug}`, JSON.stringify({ type: 'page', pageId: String(id) }), websiteId],
      )
      const row = await repository.findOwned(id, tenantId)
      if (!row) throw new AppError(500, 'Halaman gagal dibuat')
      await connection.commit()
      return response(row)
    } catch (error) {
      await connection.rollback()
      if (isDuplicateError(error)) throw new AppError(409, 'Slug sudah digunakan oleh halaman lain')
      throw error
    } finally { connection.release() }
  }

  static async update(id: number, schoolId: number | null, input: UpdatePageInput) {
    const tenantId = requireSchool(schoolId)
    const repository = new PageRepository()
    try {
      await repository.updateOwned(id, tenantId, input)
      const row = await repository.findOwned(id, tenantId)
      if (!row) throw new AppError(404, 'Halaman tidak ditemukan')
      return response(row)
    } catch (error) {
      if (isDuplicateError(error)) throw new AppError(409, 'Slug sudah digunakan oleh halaman lain')
      throw error
    }
  }

  static async remove(id: number, schoolId: number | null): Promise<void> {
    const tenantId = requireSchool(schoolId)
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const repository = new PageRepository(connection)
      const page = await repository.findOwned(id, tenantId, true)
      if (!page) throw new AppError(404, 'Halaman tidak ditemukan')
      const total = await repository.countForWebsite(page.website_id)
      if (total <= 1) throw new AppError(409, 'Halaman terakhir tidak dapat dihapus')
      if (page.is_home) throw new AppError(409, 'Halaman utama tidak dapat dihapus. Jadikan halaman lain sebagai halaman utama terlebih dahulu.')
      await repository.deleteOwned(id, tenantId)
      await connection.commit()
    } catch (error) {
      await connection.rollback()
      throw error
    } finally { connection.release() }
  }

  static async setHome(id: number, schoolId: number | null) {
    const tenantId = requireSchool(schoolId)
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const repository = new PageRepository(connection)
      const websiteId = await repository.lockWebsite(tenantId)
      if (!websiteId) throw new AppError(404, 'Website tidak ditemukan')
      await repository.lockWebsitePages(websiteId)
      const page = await repository.findOwned(id, tenantId)
      if (!page || page.website_id !== websiteId) throw new AppError(404, 'Halaman tidak ditemukan')
      await repository.clearHome(websiteId)
      await repository.setHome(page.id, websiteId)
      const updated = await repository.findOwned(id, tenantId)
      if (!updated) throw new AppError(404, 'Halaman tidak ditemukan')
      await connection.commit()
      return response(updated)
    } catch (error) {
      await connection.rollback()
      throw error
    } finally { connection.release() }
  }

  static async duplicate(id: number, schoolId: number | null) {
    const tenantId = requireSchool(schoolId)
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const repository = new PageRepository(connection)
      const source = await repository.findOwned(id, tenantId, true)
      if (!source) throw new AppError(404, 'Halaman tidak ditemukan')
      let slug = `${source.slug}-copy`
      let suffix = 2
      while ((await connection.execute<any[]>('SELECT id FROM pages WHERE website_id=? AND slug=? LIMIT 1', [source.website_id, slug]))[0][0]) slug = `${source.slug}-copy-${suffix++}`
      const createdId = await repository.create(source.website_id, { name: `${source.name} Copy`, slug, template: 'empty', addToNavigation: false }, false)
      await connection.execute(
        `INSERT INTO website_sections(website_id,page_id,type,anchor,title,subtitle,content,settings,hidden,sort_order)
         SELECT website_id,?,type,anchor,title,subtitle,content,settings,hidden,sort_order FROM website_sections WHERE page_id=? ORDER BY sort_order`,
        [createdId, source.id],
      )
      const created = await repository.findOwned(createdId, tenantId)
      if (!created) throw new AppError(500, 'Halaman gagal diduplikasi')
      await connection.commit()
      return response(created)
    } catch (error) { await connection.rollback(); throw error }
    finally { connection.release() }
  }
}
