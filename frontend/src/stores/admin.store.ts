import { ref } from 'vue'
import { defineStore } from 'pinia'
import { adminService, type AdminSchoolItem, type AdminWebsiteItem } from '@/services/admin.service'
import { tenantContextStorage } from '@/utils/tenant-context'

export interface SuperAdminTenantContext {
  active: boolean
  school: AdminSchoolItem | null
  website: AdminWebsiteItem | null
  homePage: any | null
}

export const useAdminStore = defineStore('admin', () => {
  const stored = tenantContextStorage.get()
  const tenantContext = ref<SuperAdminTenantContext>(stored ? {
    active: true,
    school: stored.school as AdminSchoolItem | null ?? null,
    website: stored.website as AdminWebsiteItem | null ?? null,
    homePage: stored.homePage ?? null,
  } : { active: false, school: null, website: null, homePage: null })

  async function enterTenantContext(schoolId: string): Promise<SuperAdminTenantContext> {
    const res = await adminService.enterSuperAdminContext(schoolId)
    const payload = res.data.data
    tenantContext.value = {
      active: true,
      school: payload.school,
      website: payload.website,
      homePage: payload.homePage,
    }
    tenantContextStorage.set({ schoolId, school: payload.school, website: payload.website, homePage: payload.homePage })
    return tenantContext.value
  }

  function exitTenantContext(): void {
    tenantContext.value = {
      active: false,
      school: null,
      website: null,
      homePage: null,
    }
    tenantContextStorage.remove()
  }

  return {
    tenantContext,
    enterTenantContext,
    exitTenantContext,
  }
})
