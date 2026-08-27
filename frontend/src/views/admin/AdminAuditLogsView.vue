<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Search } from 'lucide-vue-next'
import { adminService, type AdminAuditLogItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const logs = ref<AdminAuditLogItem[]>([])
const pagination = ref({ page: 1, limit: 15, total: 0, totalPages: 1 })

const search = ref('')
const filterType = ref('')

async function fetchLogs(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getActivityLogs({
      search: search.value,
      type: filterType.value || undefined,
      page: pagination.value.page,
      limit: pagination.value.limit,
    })
    logs.value = res.data.data.items
    pagination.value = res.data.data.pagination
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat log aktivitas', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchLogs())

watch([search, filterType], () => {
  pagination.value.page = 1
  void fetchLogs()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Audit & Keamanan</p>
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Activity & Audit Logs</h1>
      <p class="mt-0.5 text-xs text-slate-500">Catatan lengkap seluruh aktivitas pengguna dan perubahan dalam sistem.</p>
    </div>

    <!-- Search & Filter -->
    <div class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div class="relative min-w-0 flex-1">
        <Search class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" placeholder="Cari actor, email, atau deskripsi aktivitas..." class="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-xs focus:border-indigo-500 focus:outline-hidden" />
      </div>

      <div class="flex items-center gap-2">
        <select v-model="filterType" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option value="">Semua Kategori Aksi</option>
          <option value="user">User & Akses</option>
          <option value="publish">Publikasi Website</option>
          <option value="subdomain">Subdomain</option>
          <option value="template">Template</option>
          <option value="edit">Pengeditan Canvas</option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat log aktivitas...</div>

      <div v-else-if="logs.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Waktu Audit</th>
              <th class="px-4 py-3.5">Pelaku (Actor)</th>
              <th class="px-4 py-3.5">Role</th>
              <th class="px-5 py-3.5">Aktivitas / Tindakan</th>
              <th class="px-4 py-3.5 text-right">Tipe</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="log in logs" :key="log.id" class="hover:bg-slate-50">
              <td class="px-5 py-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                {{ new Date(log.createdAt || (log as any).created_at).toLocaleString() }}
              </td>

              <td class="px-4 py-4">
                <strong class="block font-bold text-slate-900">{{ log.actor }}</strong>
                <span class="block font-mono text-[11px] text-slate-400">{{ log.actorEmail }}</span>
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" :class="log.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'">
                  {{ log.role }}
                </span>
              </td>

              <td class="px-5 py-4 font-semibold text-slate-800">
                {{ log.action }}
              </td>

              <td class="px-4 py-4 text-right">
                <span class="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-mono font-bold uppercase text-slate-600">
                  {{ log.type }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Belum ada log aktivitas tercatat.</div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs">
        <span class="text-slate-500">Halaman {{ pagination.page }} dari {{ pagination.totalPages }} (Total {{ pagination.total }} log)</span>
        <div class="flex gap-1">
          <button :disabled="pagination.page <= 1" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page--; fetchLogs()">
            <ChevronLeft class="h-3.5 w-3.5 inline mr-1" />Sebelumnya
          </button>
          <button :disabled="pagination.page >= pagination.totalPages" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page++; fetchLogs()">
            Selanjutnya<ChevronRight class="h-3.5 w-3.5 inline ml-1" />
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
