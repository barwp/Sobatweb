<script setup lang="ts">
import { ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { ExternalLink, Menu, ShieldCheck, X } from 'lucide-vue-next'
import AdminSidebar from '@/components/layout/AdminSidebar.vue'
import { useAuthStore } from '@/stores/auth.store'

const open = ref(false)
const router = useRouter()
const auth = useAuthStore()

async function switchToSchoolUser(): Promise<void> {
  await auth.logout()
  await router.push('/login')
}
</script>

<template>
  <div class="flex h-screen flex-col bg-slate-100 font-sans">
    <nav class="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-4 text-white sm:px-6">
      <div class="flex items-center gap-3">
        <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-800 md:hidden" @click="open = true">
          <Menu class="h-5 w-5" />
        </button>
        <span class="flex items-center gap-1.5 text-sm font-extrabold">
          <ShieldCheck class="h-4 w-4 text-indigo-400" />
          Edusite Admin Portal
        </span>
        <span class="text-slate-600">/</span>
        <span class="hidden text-xs font-semibold text-slate-400 sm:inline">Superadmin Control Center</span>
      </div>
      <button class="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700" @click="switchToSchoolUser">
        <span>Beralih ke User Sekolah</span>
        <ExternalLink class="h-3 w-3" />
      </button>
    </nav>

    <div class="flex min-h-0 flex-1 overflow-hidden">
      <aside class="hidden w-64 shrink-0 border-r border-slate-800 bg-slate-900 md:block">
        <AdminSidebar />
      </aside>
      <main class="mx-auto w-full max-w-7xl flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <RouterView />
      </main>
    </div>

    <div v-if="open" class="fixed inset-0 z-50 flex md:hidden">
      <button class="fixed inset-0 bg-black/70" @click="open = false" />
      <div class="relative z-10 flex h-full w-72 flex-col bg-slate-900">
        <div class="flex items-center justify-between border-b border-slate-800 p-4 text-white">
          <b class="text-xs">Menu Admin</b>
          <button @click="open = false"><X class="h-5 w-5" /></button>
        </div>
        <div class="flex-1">
          <AdminSidebar @navigate="open = false" />
        </div>
      </div>
    </div>
  </div>
</template>
