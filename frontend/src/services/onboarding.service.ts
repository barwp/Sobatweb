import api from './api'
import type { ApiResponse } from '@/types'

export interface WebsiteTemplate { id: string; name: string; category: string; thumbnail: string; description: string; previewUrl?: string; features: string[]; colorPreview: string[]; defaultTheme: Record<string, string> }
export const onboardingService = {
  get: () => api.get<ApiResponse<{ school: { name: string; npsn: string; personInCharge: string; email: string }; website: unknown }>>('/onboarding'),
  templates: () => api.get<ApiResponse<WebsiteTemplate[]>>('/templates'),
  updateSchool: (payload: Record<string, string>) => api.put<ApiResponse<Record<string, never>>>('/onboarding/school', payload),
  checkSubdomain: (subdomain: string) => api.post<ApiResponse<{ available: boolean; fullDomain?: string }>>('/onboarding/check-subdomain', { subdomain }),
  complete: (payload: { templateId: string; subdomain: string; theme: Record<string, string>; seo: Record<string, string> }) => api.post<ApiResponse<{ url: string }>>('/onboarding/complete', payload),
}
