import { ref } from 'vue'
import { defineStore } from 'pinia'
import { adminService, type AdminSchoolItem, type AdminWebsiteItem } from '@/services/admin.service'

export interface SuperAdminTenantContext {
  active: boolean
  school: AdminSchoolItem | null
  website: AdminWebsiteItem | null
  homePage: any | null
}

export const useAdminStore = defineStore('admin', () => {
  const tenantContext = ref<SuperAdminTenantContext>({
    active: false,
    school: null,
    website: null,
    homePage: null,
  })

  async function enterTenantContext(schoolId: string): Promise<SuperAdminTenantContext> {
    const res = await adminService.enterSuperAdminContext(schoolId)
    const payload = res.data.data
    tenantContext.value = {
      active: true,
      school: payload.school,
      website: payload.website,
      homePage: payload.homePage,
    }
    return tenantContext.value
  }

  function exitTenantContext(): void {
    tenantContext.value = {
      active: false,
      school: null,
      website: null,
      homePage: null,
    }
  }

  return {
    tenantContext,
    enterTenantContext,
    exitTenantContext,
  }
})
