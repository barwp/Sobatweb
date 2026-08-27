<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { adminService, type AdminStorageItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const storageList = ref<AdminStorageItem[]>([])

async function fetchStorage(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getStorage()
    storageList.value = res.data.data
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat statistik storage', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchStorage())

function formatBytes(bytes: number): string {
  if (!bytes) return '0 MB'
  const mb = bytes / (1024 * 1024)
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Monitoring Kapasitas Server</p>
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Storage & Media Management</h1>
      <p class="mt-0.5 text-xs text-slate-500">Pantau penggunaan media & batas kuota penyimpanan tiap sekolah.</p>
    </div>

    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat penggunaan storage...</div>

      <div v-else-if="storageList.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Sekolah / Tenant</th>
              <th class="px-4 py-3.5">Total Berkas</th>
              <th class="px-4 py-3.5">Penggunaan Storage</th>
              <th class="px-4 py-3.5">Batas Kuota</th>
              <th class="px-4 py-3.5">Kapasitas (%)</th>
              <th class="px-5 py-3.5 text-right">Status Kuota</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="item in storageList" :key="item.schoolId" class="hover:bg-slate-50">
              <td class="px-5 py-4 font-bold text-slate-900">
                {{ item.schoolName }}
              </td>

              <td class="px-4 py-4 font-mono font-semibold text-slate-700">
                {{ item.totalFiles }} file
              </td>

              <td class="px-4 py-4 font-mono font-semibold text-indigo-600">
                {{ formatBytes(item.usedBytes) }}
              </td>

              <td class="px-4 py-4 font-mono text-slate-500">
                {{ formatBytes(item.quotaBytes) }}
              </td>

              <td class="px-4 py-4 w-48">
                <div class="space-y-1">
                  <div class="flex justify-between text-[10px] font-bold text-slate-600">
                    <span>{{ item.percentage }}%</span>
                  </div>
                  <div class="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div class="h-full transition-all" :class="item.level === 'full' ? 'bg-rose-600' : (item.level === 'critical' ? 'bg-orange-500' : (item.level === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'))" :style="{ width: `${Math.min(100, item.percentage)}%` }" />
                  </div>
                </div>
              </td>

              <td class="px-5 py-4 text-right">
                <span class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" :class="item.level === 'full' ? 'bg-rose-100 text-rose-800' : (item.level === 'critical' ? 'bg-orange-100 text-orange-800' : (item.level === 'warning' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'))">
                  {{ item.level }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Belum ada data penyimpanan.</div>
    </section>
  </div>
</template>
