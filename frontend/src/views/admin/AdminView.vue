<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AdminDashboardView from './AdminDashboardView.vue'
import AdminSchoolsView from './AdminSchoolsView.vue'
import AdminUsersView from './AdminUsersView.vue'
import AdminWebsitesView from './AdminWebsitesView.vue'
import AdminSchoolRequestsView from './AdminSchoolRequestsView.vue'
import AdminTemplatesView from './AdminTemplatesView.vue'
import AdminDomainsView from './AdminDomainsView.vue'
import AdminStorageView from './AdminStorageView.vue'
import AdminAuditLogsView from './AdminAuditLogsView.vue'
import AdminTrashView from './AdminTrashView.vue'

const route = useRoute()

const currentComponent = computed(() => {
  const path = route.path
  if (path === '/admin/schools') return AdminSchoolsView
  if (path === '/admin/users') return AdminUsersView
  if (path === '/admin/websites') return AdminWebsitesView
  if (path === '/admin/requests') return AdminSchoolRequestsView
  if (path === '/admin/templates') return AdminTemplatesView
  if (path === '/admin/domains' || path === '/admin/subdomains') return AdminDomainsView
  if (path === '/admin/storage') return AdminStorageView
  if (path === '/admin/logs') return AdminAuditLogsView
  if (path === '/admin/trash') return AdminTrashView
  return AdminDashboardView
})
</script>

<template>
  <component :is="currentComponent" />
</template>
