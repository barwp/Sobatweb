const STORAGE_KEY = 'sobatweb_superadmin_tenant_context'

export interface StoredTenantContext {
  schoolId: string
  school?: unknown
  website?: unknown
  homePage?: unknown
}

export const tenantContextStorage = {
  get(): StoredTenantContext | null {
    try {
      const value = sessionStorage.getItem(STORAGE_KEY)
      return value ? JSON.parse(value) as StoredTenantContext : null
    } catch {
      return null
    }
  },
  set(value: StoredTenantContext): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  },
  remove(): void {
    sessionStorage.removeItem(STORAGE_KEY)
  },
}
