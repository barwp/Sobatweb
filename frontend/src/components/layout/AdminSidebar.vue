<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import {
  Building2, Globe, HardDrive, History, UserCheck, Layout, LayoutDashboard, Link2, LogOut,
  ShieldCheck, Trash2, Users,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth.store'

defineEmits<{ navigate: [] }>()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const menuGroups = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard Admin', path: '/admin', icon: LayoutDashboard, color: 'text-indigo-400' },
    ],
  },
  {
    title: 'Management',
    items: [
      { label: 'Kelola Sekolah', path: '/admin/schools', icon: Building2, color: 'text-sky-400' },
      { label: 'Global Users', path: '/admin/users', icon: Users, color: 'text-emerald-400' },
      { label: 'Semua Website', path: '/admin/websites', icon: Globe, color: 'text-amber-400' },
      { label: 'Permohonan Sekolah', path: '/admin/requests', icon: UserCheck, color: 'text-cyan-400' },
    ],
  },
  {
    title: 'Website System',
    items: [
      { label: 'Template Desain', path: '/admin/templates', icon: Layout, color: 'text-violet-400' },
      { label: 'Subdomain & DNS', path: '/admin/domains', icon: Link2, color: 'text-purple-400' },
      { label: 'Storage & Media', path: '/admin/storage', icon: HardDrive, color: 'text-rose-400' },
    ],
  },
  {
    title: 'System & Security',
    items: [
      { label: 'Activity & Audit Log', path: '/admin/logs', icon: History, color: 'text-teal-400' },
      { label: 'Trash / Sampah', path: '/admin/trash', icon: Trash2, color: 'text-slate-400' },
    ],
  },
]

function isActive(path: string): boolean {
  if (path === '/admin') return route.path === '/admin'
  return route.path.startsWith(path)
}

function logout(): void {
  auth.clearSession()
  void router.push('/login')
}
</script>

<template>
  <div class="flex h-full select-none flex-col justify-between overflow-y-auto bg-slate-900 p-4 text-slate-300">
    <div class="space-y-5">
      <div class="flex items-center gap-3 px-2 py-1">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-500 text-white shadow-md">
          <ShieldCheck class="h-5 w-5" />
        </div>
        <div>
          <h3 class="text-sm font-extrabold leading-tight text-white">Edusite SuperAdmin</h3>
          <p class="text-[10px] font-semibold uppercase tracking-wider text-indigo-400">Multi-Tenant Engine</p>
        </div>
      </div>

      <nav class="space-y-4">
        <div v-for="group in menuGroups" :key="group.title" class="space-y-1">
          <p class="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">{{ group.title }}</p>
          <RouterLink
            v-for="item in group.items"
            :key="item.path"
            :to="item.path"
            class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors"
            :class="isActive(item.path) ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'"
            @click="$emit('navigate')"
          >
            <component :is="item.icon" class="h-4 w-4 shrink-0" :class="isActive(item.path) ? '' : item.color" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>
    </div>

    <div class="border-t border-slate-800 pt-4">
      <div class="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 p-2.5">
        <div class="min-w-0 pr-2">
          <p class="truncate text-xs font-semibold text-white">Super Administrator</p>
          <p class="truncate text-[10px] text-slate-400">{{ auth.user?.email || 'admin@edusite.id' }}</p>
        </div>
        <button title="Keluar" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-rose-400" @click="logout">
          <LogOut class="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
</template>
