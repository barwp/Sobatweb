<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { CheckCircle2, XCircle } from 'lucide-vue-next'
import { adminService, type AdminSchoolItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const requests = ref<AdminSchoolItem[]>([])

async function fetchRequests(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getSchoolRequests()
    requests.value = res.data.data
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat permohonan sekolah', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchRequests())

async function handleApprove(school: AdminSchoolItem): Promise<void> {
  if (!window.confirm(`Setujui pendaftaran sekolah ${school.name}?\n\nSekolah dan akun admin akan langsung aktif.`)) return
  try {
    await adminService.approveSchoolRequest(school.id)
    toast.show(`Pendaftaran sekolah ${school.name} disetujui`, 'success')
    void fetchRequests()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menyetujui sekolah', 'error')
  }
}

async function handleReject(school: AdminSchoolItem): Promise<void> {
  if (!window.confirm(`Tolak permohonan pendaftaran ${school.name}?`)) return
  try {
    await adminService.rejectSchoolRequest(school.id)
    toast.show(`Permohonan sekolah ${school.name} ditolak`, 'success')
    void fetchRequests()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menolak sekolah', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Verifikasi Onboarding</p>
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Permohonan Sekolah Baru</h1>
      <p class="mt-0.5 text-xs text-slate-500">Tinjau dan setujui sekolah baru yang meminta akses platform.</p>
    </div>

    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat permohonan...</div>

      <div v-else-if="requests.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Nama Sekolah & Email</th>
              <th class="px-4 py-3.5">Penanggung Jawab</th>
              <th class="px-4 py-3.5">NPSN & Alamat</th>
              <th class="px-4 py-3.5">Tanggal Permohonan</th>
              <th class="px-5 py-3.5 text-right">Aksi Verifikasi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="req in requests" :key="req.id" class="hover:bg-slate-50">
              <td class="px-5 py-4">
                <strong class="block font-bold text-slate-900">{{ req.name }}</strong>
                <span class="block font-mono text-[11px] text-slate-500">{{ req.email }}</span>
              </td>
              <td class="px-4 py-4 font-semibold text-slate-700">
                {{ req.personInCharge || '—' }}
              </td>
              <td class="px-4 py-4 text-slate-600">
                <span class="block font-mono font-semibold text-slate-800">NPSN: {{ req.npsn || '—' }}</span>
                <span class="block text-[11px] text-slate-400">{{ req.city || '' }} {{ req.province || '' }}</span>
              </td>
              <td class="px-4 py-4 font-mono text-[11px] text-slate-500">
                {{ req.createdAt ? new Date(req.createdAt).toLocaleDateString() : '—' }}
              </td>
              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button class="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700" @click="handleApprove(req)">
                    <CheckCircle2 class="h-3.5 w-3.5" />
                    <span>Setujui</span>
                  </button>
                  <button class="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100" @click="handleReject(req)">
                    <XCircle class="h-3.5 w-3.5" />
                    <span>Tolak</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Tidak ada permohonan sekolah baru saat ini.</div>
    </section>
  </div>
</template>
