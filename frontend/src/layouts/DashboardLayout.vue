<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import MobileSidebar from '@/components/layout/MobileSidebar.vue'
import SuperAdminTenantBanner from '@/components/layout/SuperAdminTenantBanner.vue'
import { useDashboardStore } from '@/stores/dashboard.store'

const open = ref(false)
const dashboard = useDashboardStore()
onMounted(() => void dashboard.fetchDashboard())
</script>

<template>
  <div class="flex h-dvh min-h-0 flex-col overflow-hidden bg-slate-50 font-sans">
    <SuperAdminTenantBanner />
    <AppHeader @menu="open = true" />
    <div class="flex min-h-0 flex-1 overflow-hidden">
      <aside class="hidden min-h-0 w-64 shrink-0 border-r border-slate-200 bg-white md:flex">
        <AppSidebar />
      </aside>
      <main class="mx-auto min-h-0 w-full max-w-7xl flex-1 overflow-y-auto p-4 sm:p-5">
        <RouterView />
      </main>
    </div>
    <MobileSidebar :open="open" @close="open = false" />
  </div>
</template>
