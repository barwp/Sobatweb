<script setup lang="ts">
import { useRouter } from 'vue-router'
import { LogOut, ShieldAlert } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin.store'

const router = useRouter()
const adminStore = useAdminStore()

function exitMode(): void {
  adminStore.exitTenantContext()
  void router.push('/admin/schools')
}
</script>

<template>
  <div v-if="adminStore.tenantContext.active" class="sticky top-0 z-50 flex items-center justify-between border-b border-amber-300 bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm sm:px-6">
    <div class="flex items-center gap-2">
      <ShieldAlert class="h-4 w-4 shrink-0 text-slate-950" />
      <span>
        Mode SuperAdmin: Anda sedang mengelola sekolah <u>{{ adminStore.tenantContext.school?.name ?? 'Tenant' }}</u>
      </span>
    </div>
    <button class="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800" @click="exitMode">
      <LogOut class="h-3.5 w-3.5" />
      <span>Exit School Mode</span>
    </button>
  </div>
</template>
