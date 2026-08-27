<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, Globe, Paintbrush,
  Search, Sparkles,
} from 'lucide-vue-next'
import { adminService, type AdminWebsiteItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'
import { useAdminStore } from '@/stores/admin.store'

const router = useRouter()
const toast = useToastStore()
const adminStore = useAdminStore()

const loading = ref(true)
const websites = ref<AdminWebsiteItem[]>([])
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 1 })

const search = ref('')
const filterStatus = ref('')

async function fetchWebsites(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getWebsites({
      search: search.value,
      status: filterStatus.value || undefined,
      page: pagination.value.page,
      limit: pagination.value.limit,
    })
    websites.value = res.data.data.items
    pagination.value = res.data.data.pagination
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat daftar website', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchWebsites())

watch([search, filterStatus], () => {
  pagination.value.page = 1
  void fetchWebsites()
})

async function handleToggleStatus(site: AdminWebsiteItem, targetStatus: 'published' | 'draft'): Promise<void> {
  if (!window.confirm(`Ubah status website ${site.schoolName} menjadi ${targetStatus.toUpperCase()}?`)) return
  try {
    await adminService.updateWebsiteStatus(site.id, targetStatus)
    toast.show(`Status website ${site.schoolName} diubah menjadi ${targetStatus}`, 'success')
    void fetchWebsites()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal merubah status website', 'error')
  }
}

async function openWebsiteEditor(site: AdminWebsiteItem): Promise<void> {
  try {
    const targetSchoolId = String(site.schoolId || (site as any).school_id || '')
    if (!targetSchoolId) {
      toast.show('ID Sekolah tidak ditemukan', 'error')
      return
    }
    const ctx = await adminStore.enterTenantContext(targetSchoolId)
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
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Website Engine Multi-Tenant</p>
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Semua Website</h1>
      <p class="mt-0.5 text-xs text-slate-500">Kelola status publikasi dan buka Visual Editor tenant secara aman.</p>
    </div>

    <!-- Filters & Search Bar -->
    <div class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div class="relative min-w-0 flex-1">
        <Search class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" placeholder="Cari nama sekolah, website, atau subdomain..." class="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-xs focus:border-indigo-500 focus:outline-hidden" />
      </div>

      <div class="flex items-center gap-2">
        <select v-model="filterStatus" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option value="">Semua Status Website</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>
    </div>

    <!-- Table Section -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat data website...</div>

      <div v-else-if="websites.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Nama Website & Sekolah</th>
              <th class="px-4 py-3.5">Subdomain / URL</th>
              <th class="px-4 py-3.5">Template Desain</th>
              <th class="px-4 py-3.5">Total Halaman</th>
              <th class="px-4 py-3.5">Status Publikasi</th>
              <th class="px-5 py-3.5 text-right">Aksi SuperAdmin</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="site in websites" :key="site.id" class="hover:bg-slate-50">
              <td class="px-5 py-4">
                <strong class="block font-bold text-slate-900">{{ site.name }}</strong>
                <span class="block text-[11px] text-slate-500">{{ site.schoolName }}</span>
              </td>

              <td class="px-4 py-4">
                <a :href="`http://localhost:5173/site/${site.subdomain}`" target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 hover:underline">
                  <span>{{ site.fullDomain }}</span>
                  <ExternalLink class="h-3 w-3" />
                </a>
              </td>

              <td class="px-4 py-4 font-semibold text-slate-700">
                {{ site.templateName || 'Modern School' }}
              </td>

              <td class="px-4 py-4 font-mono font-semibold text-slate-700">
                {{ site.pageCount || 1 }} Halaman
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" :class="site.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">
                  <CheckCircle2 v-if="site.status === 'published'" class="h-3 w-3" />
                  <span>{{ site.status }}</span>
                </span>
              </td>

              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button title="Buka Visual Editor (SuperAdmin Context)" class="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100" @click="openWebsiteEditor(site)">
                    <Paintbrush class="h-3.5 w-3.5" />
                    <span>Visual Editor</span>
                  </button>

                  <a :href="`http://localhost:5173/site/${site.subdomain}`" target="_blank" rel="noopener" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" title="Buka Live Site">
                    <Globe class="h-4 w-4" />
                  </a>

                  <button v-if="site.status === 'draft'" class="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700" @click="handleToggleStatus(site, 'published')">
                    <Sparkles class="h-3.5 w-3.5" />
                    <span>Publish</span>
                  </button>
                  <button v-else class="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100" @click="handleToggleStatus(site, 'draft')">
                    Unpublish
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Tidak ada website ditemukan.</div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs">
        <span class="text-slate-500">Halaman {{ pagination.page }} dari {{ pagination.totalPages }} (Total {{ pagination.total }} website)</span>
        <div class="flex gap-1">
          <button :disabled="pagination.page <= 1" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page--; fetchWebsites()">
            <ChevronLeft class="h-3.5 w-3.5 inline mr-1" />Sebelumnya
          </button>
          <button :disabled="pagination.page >= pagination.totalPages" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page++; fetchWebsites()">
            Selanjutnya<ChevronRight class="h-3.5 w-3.5 inline ml-1" />
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
