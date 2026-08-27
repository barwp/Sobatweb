import { DashboardRepository } from '../repositories/DashboardRepository'
import { AppError } from '../utils/errors'

export class DashboardService {
  static async get(schoolId: number | null) {
    if (!schoolId) throw new AppError(403, 'Akun tidak terhubung ke sekolah')
    const repository = new DashboardRepository()
    const identity = await repository.identity(schoolId)
    if (!identity) throw new AppError(404, 'Website sekolah belum tersedia')
    const [stats, homeRows] = await Promise.all([
      repository.stats(identity.website_id),
      repository.homeStructure(identity.website_id),
    ])
    const firstHome = homeRows[0]
    return {
      school: {
        id: String(identity.school_id), name: identity.school_name,
        logo: identity.school_logo, email: identity.school_email, timezone: identity.school_timezone,
      },
      website: {
        id: String(identity.website_id), name: identity.website_name,
        status: identity.website_status, subdomain: identity.subdomain,
        fullDomain: identity.full_domain,
        template: identity.template_id ? { id: String(identity.template_id), name: identity.template_name ?? 'Tanpa template' } : null,
        updatedAt: identity.website_updated_at, publishedAt: identity.published_at,
      },
      stats: {
        pages: Number(stats.pages_count), sections: Number(stats.sections_count), media: Number(stats.media_count),
      },
      homePage: firstHome ? {
        id: String(firstHome.page_id), name: firstHome.page_name, slug: firstHome.page_slug,
        sections: homeRows.flatMap((row) => row.section_id === null ? [] : [{
          id: String(row.section_id), title: row.section_title ?? row.section_type ?? 'Section',
          type: row.section_type ?? 'section', sortOrder: Number(row.section_sort_order ?? 0), hidden: !!row.section_hidden,
        }]),
      } : null,
    }
  }
}
