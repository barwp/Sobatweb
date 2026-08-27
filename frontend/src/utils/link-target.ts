import type { LinkContext, LinkResolution, LinkTarget } from '@/types/navigation'

const invalid = (label = 'Tujuan tidak ditemukan'): LinkResolution => ({ href: '#', valid: false, newTab: false, label })

export function resolveLinkTarget(target: LinkTarget | null | undefined, context: LinkContext): LinkResolution {
  if (!target || target.type === 'none') return { href: '#', valid: true, newTab: false, label: 'Tanpa aksi' }

  if (target.type === 'external') {
    const raw = (target.url ?? '').trim()
    if (!raw) return invalid('URL tidak boleh kosong')
    if (/^(mailto:|tel:)/i.test(raw)) return { href: raw, valid: true, newTab: false, label: raw }
    let href = raw
    if (!/^(https?:\/\/|\/)/i.test(href)) {
      href = `https://${href}`
    }
    try {
      if (href.startsWith('/')) return { href, valid: true, newTab: !!target.newTab, label: raw }
      const parsed = new URL(href)
      if (!['http:', 'https:'].includes(parsed.protocol)) return invalid('URL tidak valid')
      return { href, valid: true, newTab: !!target.newTab, label: raw }
    } catch {
      return invalid('URL tidak valid')
    }
  }

  const page = 'pageId' in target ? context.pages.find((item) => item.id === target.pageId) : undefined
  const section = 'sectionId' in target ? context.sections.find((item) => item.id === target.sectionId) : undefined

  if (target.type === 'page') {
    return page
      ? { href: page.isHome ? '/' : `/${page.slug}`, valid: true, newTab: false, label: `Halaman: ${page.name}` }
      : invalid('Halaman tidak ditemukan')
  }

  if (target.type === 'section') {
    return section
      ? { href: `#${section.anchor}`, valid: true, newTab: false, label: `Section: ${section.title || section.type}` }
      : invalid('Section tidak ditemukan')
  }

  if (target.type === 'page-section') {
    if (!page || !section || section.pageId !== page.id) return invalid('Target halaman/section tidak ditemukan')
    return {
      href: `${page.isHome ? '/' : `/${page.slug}`}#${section.anchor}`,
      valid: true,
      newTab: false,
      label: `${page.name} → ${section.title || section.type}`,
    }
  }

  return invalid()
}

export function inferLegacyLinkTarget(url: string, context: LinkContext, currentPageId?: string | null, textLabel = ''): LinkTarget {
  const value = (url ?? '').trim()
  if (value && value !== '#') {
    if (/^https?:\/\//i.test(value) || /^(mailto:|tel:)/i.test(value)) return { type: 'external', url: value, newTab: /^https?:\/\//i.test(value) }
    const [path, hash = ''] = value.split('#')
    const page = path && path !== '/'
      ? context.pages.find((item) => `/${item.slug}` === path || item.slug === path.replace(/^\//, ''))
      : context.pages.find((item) => item.id === currentPageId) ?? context.pages.find((item) => item.isHome)
    const section = hash ? context.sections.find((item) => item.pageId === page?.id && (item.anchor === hash || item.type.replaceAll('_', '-') === hash)) : undefined
    if (page && section && path) return { type: 'page-section', pageId: page.id, sectionId: section.id }
    if (section) return { type: 'section', sectionId: section.id }
    if (page && !hash) return { type: 'page', pageId: page.id }
  }

  const labelStr = (textLabel ?? '').toLowerCase().trim()
  if (labelStr) {
    if (labelStr.includes('dashboard') || labelStr.includes('admin') || labelStr.includes('cms')) {
      return { type: 'external', url: '/admin', newTab: false }
    }
    if (labelStr.includes('alumni')) {
      const page = context.pages.find((p) => p.slug.includes('alumni') || p.name.toLowerCase().includes('alumni'))
      if (page) return { type: 'page', pageId: page.id }
      return { type: 'external', url: '/alumni', newTab: false }
    }
    if (labelStr.includes('beranda') || labelStr.includes('landing') || labelStr.includes('home')) {
      const page = context.pages.find((p) => p.isHome) ?? context.pages[0]
      if (page) return { type: 'page', pageId: page.id }
    }
    if (labelStr.includes('profil') || labelStr.includes('tentang') || labelStr.includes('about')) {
      const page = context.pages.find((p) => p.slug.includes('profil') || p.name.toLowerCase().includes('profil'))
      const section = context.sections.find((s) => s.type === 'about')
      if (page) return { type: 'page', pageId: page.id }
      if (section) return { type: 'section', sectionId: section.id }
    }
    if (labelStr.includes('program') || labelStr.includes('akademik') || labelStr.includes('jurusan')) {
      const page = context.pages.find((p) => p.slug.includes('program') || p.name.toLowerCase().includes('program'))
      const section = context.sections.find((s) => s.type === 'programs')
      if (page) return { type: 'page', pageId: page.id }
      if (section) return { type: 'section', sectionId: section.id }
    }
    if (labelStr.includes('ppdb') || labelStr.includes('daftar')) {
      const section = context.sections.find((s) => s.type === 'cta' || s.type === 'contact' || s.anchor.includes('ppdb'))
      if (section) return { type: 'section', sectionId: section.id }
    }
    if (labelStr.includes('berita') || labelStr.includes('news')) {
      const page = context.pages.find((p) => p.slug.includes('berita') || p.name.toLowerCase().includes('berita'))
      const section = context.sections.find((s) => s.type === 'news')
      if (page) return { type: 'page', pageId: page.id }
      if (section) return { type: 'section', sectionId: section.id }
    }
    if (labelStr.includes('galeri') || labelStr.includes('gallery')) {
      const page = context.pages.find((p) => p.slug.includes('galeri') || p.name.toLowerCase().includes('galeri'))
      const section = context.sections.find((s) => s.type === 'gallery')
      if (page) return { type: 'page', pageId: page.id }
      if (section) return { type: 'section', sectionId: section.id }
    }
    if (labelStr.includes('kontak') || labelStr.includes('contact')) {
      const section = context.sections.find((s) => s.type === 'contact' || s.type === 'footer')
      if (section) return { type: 'section', sectionId: section.id }
    }
  }

  return { type: 'none' }
}

export function isBrokenTarget(target: LinkTarget, context: LinkContext): boolean {
  return !resolveLinkTarget(target, context).valid
}

