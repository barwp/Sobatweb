<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RotateCcw, Trash2 } from 'lucide-vue-next'
import { adminService, type AdminSchoolItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const trashSchools = ref<AdminSchoolItem[]>([])

async function fetchTrash(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getTrash()
    trashSchools.value = res.data.data.schools
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat daftar tempat sampah', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchTrash())

async function handleRestore(school: AdminSchoolItem): Promise<void> {
  try {
    await adminService.restoreSchool(school.id)
    toast.show(`Sekolah ${school.name} berhasil dipulihkan`, 'success')
    void fetchTrash()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memulihkan sekolah', 'error')
  }
}

async function handlePermanentDelete(school: AdminSchoolItem): Promise<void> {
  const confirmCode = window.prompt(`PERINGATAN PERMANEN:\nPenghapusan ini akan MENGHAPUS PERMANEN sekolah "${school.name}", seluruh website, halaman, media, dan user terkait dari database.\n\nKetik "${school.name}" untuk mengonfirmasi:`)
  if (confirmCode !== school.name) {
    toast.show('Konfirmasi tidak cocok. Penghapusan dibatalkan.', 'error')
    return
  }

  try {
    await adminService.deleteSchool(school.id, true)
    toast.show(`Sekolah ${school.name} telah dihapus permanen`, 'success')
    void fetchTrash()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menghapus sekolah secara permanen', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-rose-600">Soft-Delete Recovery</p>
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Trash / Tempat Sampah</h1>
      <p class="mt-0.5 text-xs text-slate-500">Pulihkan sekolah yang di-soft-delete atau hapus secara permanen.</p>
    </div>

    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat item tempat sampah...</div>

      <div v-else-if="trashSchools.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Nama Sekolah</th>
              <th class="px-4 py-3.5">Email PIC</th>
              <th class="px-4 py-3.5">NPSN</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Aksi Pemulihan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="school in trashSchools" :key="school.id" class="hover:bg-slate-50">
              <td class="px-5 py-4 font-bold text-slate-900">
                {{ school.name }}
              </td>

              <td class="px-4 py-4 font-mono text-[11px] text-slate-500">
                {{ school.email }}
              </td>

              <td class="px-4 py-4 font-mono font-semibold text-slate-700">
                {{ school.npsn || '—' }}
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                  Deleted (Trash)
                </span>
              </td>

              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button class="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700" @click="handleRestore(school)">
                    <RotateCcw class="h-3.5 w-3.5" />
                    <span>Pulihkan</span>
                  </button>

                  <button class="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100" @click="handlePermanentDelete(school)">
                    <Trash2 class="h-3.5 w-3.5" />
                    <span>Hapus Permanen</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Tempat sampah kosong. Tidak ada sekolah yang di-soft-delete.</div>
    </section>
  </div>
</template>
