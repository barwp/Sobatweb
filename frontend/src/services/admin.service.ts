import api from './api'
import type { ApiResponse } from '@/types'

export interface AdminDashboardStats {
  totalSchools: number
  activeSchools: number
  pendingSchools: number
  suspendedSchools: number
  totalUsers: number
  totalWebsites: number
  publishedWebsites: number
  draftWebsites: number
  totalSubdomains: number
  activeSubdomains: number
  totalTemplates: number
  recentSchools: any[]
  recentActivities: any[]
  recentPublished: any[]
  alerts: Array<{ type: string; title: string; message: string }>
}

export interface AdminSchoolItem {
  id: string
  name: string
  npsn?: string
  email: string
  personInCharge: string
  phone?: string
  city?: string
  province?: string
  address?: string
  status: 'active' | 'suspended' | 'pending' | 'deleted'
  websiteId?: string
  subdomain?: string
  fullDomain?: string
  websiteStatus?: 'published' | 'draft' | 'changed'
  templateName?: string
  userCount?: number
  storageUsedBytes?: number
  createdAt?: string
  updatedAt?: string
  lastActive?: string
}

export interface AdminSchoolPayload {
  name: string
  npsn?: string
  email: string
  phone?: string
  address?: string
  personInCharge: string
  subdomain: string
  status: 'active' | 'suspended' | 'pending'
  templateId?: number
  city?: string
  province?: string
}

export interface AdminUserItem {
  id: string
  schoolId?: string
  schoolName?: string
  name: string
  email: string
  role: 'admin' | 'school'
  status: 'active' | 'suspended' | 'pending'
  lastLoginAt?: string
  createdAt?: string
}

export interface AdminWebsiteItem {
  id: string
  schoolId: string
  schoolName: string
  templateId?: string
  templateName?: string
  name: string
  subdomain: string
  fullDomain: string
  status: 'published' | 'draft' | 'changed'
  pageCount: number
  publishedAt?: string
  updatedAt?: string
}

export interface AdminTemplateItem {
  id: string
  name: string
  slug: string
  category: string
  thumbnail: string
  description: string
  active: boolean
  usageCount: number
  features: string[]
  colorPreview: string[]
  tags?: string[]
}

export interface AdminDomainItem {
  id: string
  schoolId: string
  schoolName: string
  websiteId: string
  subdomain: string
  fullDomain: string
  status: 'active' | 'pending' | 'disabled'
  sslActive: boolean
  websiteStatus?: string
}

export interface AdminStorageItem {
  schoolId: string
  schoolName: string
  totalFiles: number
  usedBytes: number
  quotaBytes: number
  percentage: number
  level: 'normal' | 'warning' | 'critical' | 'full'
}

export interface AdminAuditLogItem {
  id: string
  userId?: string
  schoolId?: string
  websiteId?: string
  actor: string
  actorEmail: string
  role: 'admin' | 'school'
  action: string
  type: string
  details?: string
  ipAddress?: string
  createdAt: string
}

export const adminService = {
  getDashboard: () => api.get<ApiResponse<AdminDashboardStats>>('/admin/dashboard'),

  getSchools: (params?: { search?: string; status?: string; templateId?: string; websiteStatus?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<{ items: AdminSchoolItem[]; pagination: any }>>('/admin/schools', { params }),

  getSchoolDetail: (id: string) =>
    api.get<ApiResponse<{ school: AdminSchoolItem; website: AdminWebsiteItem; users: AdminUserItem[]; storage: any; activity: AdminAuditLogItem[] }>>(`/admin/schools/${id}`),

  createSchool: (data: AdminSchoolPayload) =>
    api.post<ApiResponse<{ schoolId: string; websiteId: string }>>('/admin/schools', data),

  updateSchool: (id: string, data: AdminSchoolPayload) =>
    api.patch<ApiResponse<null>>(`/admin/schools/${id}`, data),

  updateSchoolStatus: (id: string, status: 'active' | 'suspended' | 'pending' | 'deleted') =>
    api.patch<ApiResponse<null>>(`/admin/schools/${id}/status`, { status }),

  restoreSchool: (id: string) =>
    api.post<ApiResponse<null>>(`/admin/schools/${id}/restore`),

  deleteSchool: (id: string, force = false) =>
    api.delete<ApiResponse<null>>(`/admin/schools/${id}`, { params: { force } }),

  getSchoolUsers: (schoolId: string) =>
    api.get<ApiResponse<AdminUserItem[]>>(`/admin/schools/${schoolId}/users`),

  createSchoolUser: (schoolId: string, data: { name: string; email: string; password?: string }) =>
    api.post<ApiResponse<AdminUserItem>>(`/admin/schools/${schoolId}/users`, data),

  getUsers: (params?: { search?: string; role?: string; status?: string; schoolId?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<{ items: AdminUserItem[]; pagination: any }>>('/admin/users', { params }),

  updateUser: (id: string, data: Partial<AdminUserItem> & { password?: string }) =>
    api.patch<ApiResponse<null>>(`/admin/users/${id}`, data),

  deleteUser: (id: string) =>
    api.delete<ApiResponse<null>>(`/admin/users/${id}`),

  getWebsites: (params?: { search?: string; status?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<{ items: AdminWebsiteItem[]; pagination: any }>>('/admin/websites', { params }),

  getWebsiteDetail: (id: string) =>
    api.get<ApiResponse<{ website: AdminWebsiteItem; pages: any[] }>>(`/admin/websites/${id}`),

  updateWebsiteStatus: (id: string, status: 'published' | 'draft') =>
    api.patch<ApiResponse<null>>(`/admin/websites/${id}/status`, { status }),

  getTemplates: () =>
    api.get<ApiResponse<AdminTemplateItem[]>>('/admin/templates'),

  createTemplate: (data: Partial<AdminTemplateItem>) =>
    api.post<ApiResponse<{ id: string }>>('/admin/templates', data),

  updateTemplate: (id: string, data: Partial<AdminTemplateItem>) =>
    api.put<ApiResponse<null>>(`/admin/templates/${id}`, data),

  duplicateTemplate: (id: string) =>
    api.post<ApiResponse<{ id: string }>>(`/admin/templates/${id}/duplicate`),

  updateTemplateStatus: (id: string, active: boolean) =>
    api.patch<ApiResponse<null>>(`/admin/templates/${id}/status`, { active }),

  deleteTemplate: (id: string) =>
    api.delete<ApiResponse<null>>(`/admin/templates/${id}`),

  getSubdomains: () =>
    api.get<ApiResponse<AdminDomainItem[]>>('/admin/subdomains'),

  updateSubdomain: (id: string, data: { subdomain?: string; status?: 'active' | 'pending' | 'disabled' }) =>
    api.patch<ApiResponse<null>>(`/admin/subdomains/${id}`, data),

  getStorage: () =>
    api.get<ApiResponse<AdminStorageItem[]>>('/admin/storage'),

  getSchoolRequests: () =>
    api.get<ApiResponse<AdminSchoolItem[]>>('/admin/school-requests'),

  approveSchoolRequest: (id: string) =>
    api.patch<ApiResponse<null>>(`/admin/school-requests/${id}/approve`),

  rejectSchoolRequest: (id: string) =>
    api.patch<ApiResponse<null>>(`/admin/school-requests/${id}/reject`),

  getActivityLogs: (params?: { search?: string; type?: string; schoolId?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<{ items: AdminAuditLogItem[]; pagination: any }>>('/admin/activity-logs', { params }),

  getTrash: () =>
    api.get<ApiResponse<{ schools: AdminSchoolItem[] }>>('/admin/trash'),

  enterSuperAdminContext: (schoolId: string) =>
    api.post<ApiResponse<{ school: AdminSchoolItem; website: AdminWebsiteItem; homePage: any }>>(`/admin/superadmin-context/${schoolId}`),
}
