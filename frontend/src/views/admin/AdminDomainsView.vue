<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { CheckCircle2, Edit3, ExternalLink, ShieldCheck, XCircle } from 'lucide-vue-next'
import { adminService, type AdminDomainItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const domains = ref<AdminDomainItem[]>([])

const modalOpen = ref(false)
const selectedDomain = ref<AdminDomainItem | null>(null)
const subdomainInput = ref('')

async function fetchDomains(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getSubdomains()
    domains.value = res.data.data
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat daftar subdomain', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchDomains())

function openEditModal(d: AdminDomainItem): void {
  selectedDomain.value = d
  subdomainInput.value = d.subdomain
  modalOpen.value = true
}

async function handleSaveSubdomain(): Promise<void> {
  if (!selectedDomain.value) return
  const val = subdomainInput.value.trim().toLowerCase()
  if (!val) { toast.show('Subdomain tidak boleh kosong', 'error'); return }

  try {
    await adminService.updateSubdomain(selectedDomain.value.id, { subdomain: val })
    toast.show('Subdomain berhasil diperbarui', 'success')
    modalOpen.value = false
    void fetchDomains()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memperbarui subdomain', 'error')
  }
}

async function toggleStatus(d: AdminDomainItem): Promise<void> {
  const nextStatus = d.status === 'active' ? 'disabled' : 'active'
  try {
    await adminService.updateSubdomain(d.id, { status: nextStatus })
    toast.show(`Status subdomain ${d.fullDomain} diubah menjadi ${nextStatus}`, 'success')
    void fetchDomains()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal mengubah status subdomain', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Sistem Routing Multi-Tenant</p>
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Subdomain & DNS</h1>
      <p class="mt-0.5 text-xs text-slate-500">Kelola pemetaan domain resmi sekolah dan validasi reserved names.</p>
    </div>

    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat data subdomain...</div>

      <div v-else-if="domains.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Sekolah / Tenant</th>
              <th class="px-4 py-3.5">Subdomain Name</th>
              <th class="px-4 py-3.5">Full Domain</th>
              <th class="px-4 py-3.5">Status SSL & DNS</th>
              <th class="px-4 py-3.5">Status Domain</th>
              <th class="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="d in domains" :key="d.id" class="hover:bg-slate-50">
              <td class="px-5 py-4 font-bold text-slate-900">
                {{ d.schoolName }}
              </td>

              <td class="px-4 py-4 font-mono font-semibold text-indigo-600">
                {{ d.subdomain }}
              </td>

              <td class="px-4 py-4 font-mono text-slate-700">
                <a :href="`http://localhost:5173/site/${d.subdomain}`" target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline">
                  <span>{{ d.fullDomain }}</span>
                  <ExternalLink class="h-3 w-3" />
                </a>
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 text-[10px]">
                  <ShieldCheck class="h-3 w-3 text-emerald-600" />
                  <span>SSL Aktif & Terproteksi</span>
                </span>
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase" :class="d.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'">
                  {{ d.status }}
                </span>
              </td>

              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button title="Edit Subdomain" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="openEditModal(d)">
                    <Edit3 class="h-4 w-4" />
                  </button>

                  <button :title="d.status === 'active' ? 'Non-aktifkan Domain' : 'Aktifkan Domain'" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="toggleStatus(d)">
                    <XCircle v-if="d.status === 'active'" class="h-4 w-4 text-rose-500" />
                    <CheckCircle2 v-else class="h-4 w-4 text-emerald-600" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Belum ada subdomain terdaftar.</div>
    </section>

    <!-- Modal Edit Subdomain -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">Edit Subdomain Sekolah</h3>
        </div>

        <div class="space-y-3 text-xs">
          <p class="text-slate-500">Ubah subdomain untuk <strong>{{ selectedDomain?.schoolName }}</strong>. Nama reserved (`admin`, `api`, `app`, `dashboard`) dilarang.</p>
          <label class="block font-semibold">Subdomain Baru
            <div class="mt-1 flex">
              <input v-model="subdomainInput" class="min-w-0 flex-1 rounded-l-xl border p-2.5 font-mono font-semibold" />
              <span class="rounded-r-xl border border-l-0 bg-slate-50 p-2.5 text-slate-500 font-mono">.sobat.com</span>
            </div>
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button class="rounded-xl border px-4 py-2 text-xs font-semibold" @click="modalOpen = false">Batal</button>
          <button class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700" @click="handleSaveSubdomain">Simpan Subdomain</button>
        </div>
      </div>
    </div>
  </div>
</template>
