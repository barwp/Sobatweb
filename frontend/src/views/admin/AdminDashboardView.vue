<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertTriangle, Building2, Globe, Paintbrush, Plus, ShieldCheck, Users,
} from 'lucide-vue-next'
import { adminService, type AdminDashboardStats } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'
import { useAdminStore } from '@/stores/admin.store'

const router = useRouter()
const toast = useToastStore()
const adminStore = useAdminStore()
const loading = ref(true)
const stats = ref<AdminDashboardStats | null>(null)

onMounted(async () => {
  try {
    loading.value = true
    const res = await adminService.getDashboard()
    stats.value = res.data.data
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat statistik dashboard', 'error')
  } finally {
    loading.value = false
  }
})

async function openSchoolEditor(schoolId: string): Promise<void> {
  try {
    const ctx = await adminStore.enterTenantContext(schoolId)
    if (ctx.homePage) {
      await router.push(`/editor/${ctx.homePage.id}`)
    } else {
      toast.show('Halaman utama website sekolah belum tersedia', 'error')
    }
  } catch (error: any) {
    toast.show(error?.message || 'Gagal membuka mode editor sekolah', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Pusat Kontrol Multi-Tenant</p>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Dashboard SuperAdmin</h1>
        <p class="mt-0.5 text-xs text-slate-500">Statistik langsung & pemantauan aktivitas dari database MySQL.</p>
      </div>
      <button class="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700" @click="router.push('/admin/schools?create=1')">
        <Plus class="h-4 w-4" />
        <span>Tambah Sekolah Manual</span>
      </button>
    </div>

    <!-- Alert Notifications -->
    <div v-if="stats?.alerts?.length" class="space-y-2">
      <div v-for="alert in stats.alerts" :key="alert.title" class="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <div class="flex items-center gap-3">
          <AlertTriangle class="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <strong class="font-bold block">{{ alert.title }}</strong>
            <span>{{ alert.message }}</span>
          </div>
        </div>
        <button class="rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white hover:bg-amber-700" @click="router.push('/admin/requests')">
          Tinjau Permohonan
        </button>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="i in 8" :key="i" class="h-24 animate-pulse rounded-2xl bg-slate-200" />
    </div>

    <!-- Stats Grid -->
    <div v-else-if="stats" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold text-slate-500">Total Sekolah</p>
          <div class="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><Building2 class="h-5 w-5" /></div>
        </div>
        <p class="mt-2 text-2xl font-extrabold text-slate-900">{{ stats.totalSchools }}</p>
        <p class="mt-1 text-[11px] font-medium text-emerald-600">{{ stats.activeSchools }} sekolah aktif • {{ stats.pendingSchools }} pending</p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold text-slate-500">Website Dipublish</p>
          <div class="rounded-xl bg-emerald-50 p-2.5 text-emerald-600"><Globe class="h-5 w-5" /></div>
        </div>
        <p class="mt-2 text-2xl font-extrabold text-slate-900">{{ stats.publishedWebsites }}</p>
        <p class="mt-1 text-[11px] font-medium text-slate-500">dari total {{ stats.totalWebsites }} website dibuat</p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold text-slate-500">Subdomain Aktif</p>
          <div class="rounded-xl bg-purple-50 p-2.5 text-purple-600"><ShieldCheck class="h-5 w-5" /></div>
        </div>
        <p class="mt-2 text-2xl font-extrabold text-slate-900">{{ stats.activeSubdomains }}</p>
        <p class="mt-1 text-[11px] font-medium text-slate-500">domain *.sobat.com aktif</p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold text-slate-500">Total Pengguna</p>
          <div class="rounded-xl bg-sky-50 p-2.5 text-sky-600"><Users class="h-5 w-5" /></div>
        </div>
        <p class="mt-2 text-2xl font-extrabold text-slate-900">{{ stats.totalUsers }}</p>
        <p class="mt-1 text-[11px] font-medium text-slate-500">akun di seluruh tenant</p>
      </div>
    </div>

    <!-- Recent Data Lists -->
    <div v-if="stats" class="grid gap-6 lg:grid-cols-2">
      <!-- Recent Schools -->
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-900">Sekolah Terbaru Didaftarkan</h3>
          <button class="text-xs font-semibold text-indigo-600 hover:underline" @click="router.push('/admin/schools')">Lihat Semua</button>
        </div>
        <div v-if="stats.recentSchools?.length" class="space-y-2">
          <div v-for="school in stats.recentSchools" :key="school.id" class="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs hover:bg-slate-50">
            <div class="min-w-0">
              <strong class="block truncate font-bold text-slate-900">{{ school.name }}</strong>
              <span class="block truncate text-[11px] text-slate-400">{{ school.email }} • NPSN: {{ school.npsn || '—' }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" :class="school.status === 'active' ? 'bg-emerald-50 text-emerald-700' : (school.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600')">
                {{ school.status }}
              </span>
              <button title="Buka Editor Sekolah" class="rounded-lg border border-slate-200 bg-white p-1.5 text-indigo-600 hover:bg-indigo-50" @click="openSchoolEditor(school.id)">
                <Paintbrush class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
        <p v-else class="py-6 text-center text-xs text-slate-400">Belum ada data sekolah.</p>
      </section>

      <!-- Recent Activity Logs -->
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-900">Aktivitas Sistem Terkini</h3>
          <button class="text-xs font-semibold text-indigo-600 hover:underline" @click="router.push('/admin/logs')">Lihat Audit Log</button>
        </div>
        <div v-if="stats.recentActivities?.length" class="space-y-2">
          <div v-for="log in stats.recentActivities" :key="log.id" class="flex items-center justify-between rounded-xl border border-slate-100 p-2.5 text-xs">
            <div class="min-w-0">
              <strong class="block truncate font-semibold text-slate-800">{{ log.action }}</strong>
              <span class="block truncate text-[10px] text-slate-400">{{ log.actorEmail }} ({{ log.role }})</span>
            </div>
            <span class="whitespace-nowrap font-mono text-[10px] text-slate-400">{{ new Date(log.created_at || log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}</span>
          </div>
        </div>
        <p v-else class="py-6 text-center text-xs text-slate-400">Belum ada aktivitas tercatat.</p>
      </section>
    </div>
  </div>
</template>
