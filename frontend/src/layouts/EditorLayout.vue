<script setup lang="ts">
import { RouterView } from 'vue-router'
import SuperAdminTenantBanner from '@/components/layout/SuperAdminTenantBanner.vue'
</script>

<template>
  <main class="min-h-screen bg-slate-100">
    <SuperAdminTenantBanner />
    <RouterView />
  </main>
</template>
