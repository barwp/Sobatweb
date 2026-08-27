import api from './api'
import type { ApiResponse } from '@/types'
import type { WebsitePage } from '@/types/page'
import type { NavigationItem, LinkTarget } from '@/types/navigation'
import type { SectionItem } from '@/types/section'
export type { WebsitePage } from '@/types/page'

export interface WebsiteEditorContext {
  id: string
  schoolName: string
  fullDomain: string
  pages: WebsitePage[]
  sections: SectionItem[]
  navigation: NavigationItem[]
  theme: WebsiteTheme
  seo: WebsiteSeo
}

export interface WebsiteTheme { primaryColor: string; primaryDark: string; accentColor: string; fontFamily: string; borderRadius: 'sm' | 'md' | 'lg' | 'full'; colorMode?: string; templateVariant?: 'luma-academy' | 'luma-madrasah' | 'luma-alhikmah' }
export interface WebsiteSeo { title: string; description: string; keywords: string; ogImage: string }
export type WebsiteNavigationItem = NavigationItem
export interface WebsiteTemplate { id: string; name: string; category: string; thumbnail: string; description: string; previewUrl?: string; colorPreview: string[]; defaultTheme: WebsiteTheme }

export const websiteService = {
  get: () => api.get<ApiResponse<WebsiteEditorContext>>('/website'),
  listNavigation: () => api.get<ApiResponse<WebsiteNavigationItem[]>>('/website/navigation'),
  createNavigation: (payload: { label: string; linkTarget: LinkTarget; url: string; target?: '_self' | '_blank'; isSystem?: boolean }) => api.post<ApiResponse<{ item: WebsiteNavigationItem }>>('/website/navigation', payload),
  updateNavigation: (id: string, payload: { label: string; linkTarget: LinkTarget; url: string; target?: '_self' | '_blank' }) => api.put<ApiResponse<Record<string, never>>>(`/website/navigation/${id}`, payload),
  removeNavigation: (id: string) => api.delete<ApiResponse<Record<string, never>>>(`/website/navigation/${id}`),
  reorderNavigation: (ids: string[]) => api.put<ApiResponse<Record<string, never>>>('/website/navigation/reorder', { ids }),
  updateTheme: (payload: WebsiteTheme) => api.put<ApiResponse<Record<string, never>>>('/website/theme', payload),
  listTemplates: () => api.get<ApiResponse<WebsiteTemplate[]>>('/templates'),
  applyTemplate: (templateId: string) => api.post<ApiResponse<Record<string, never>>>(`/website/template/${templateId}`, { applyDefaultTheme: true }),
  updateSeo: (payload: WebsiteSeo) => api.put<ApiResponse<Record<string, never>>>('/website/seo', payload),
  publish: () => api.post<ApiResponse<{ url: string }>>('/website/publish'),
}
