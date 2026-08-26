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
}
