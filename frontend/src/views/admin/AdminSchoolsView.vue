<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  CheckCircle2, ChevronLeft, ChevronRight, Edit3, Eye, ExternalLink,
  Paintbrush, Plus, Search, Trash2, X, XCircle,
} from 'lucide-vue-next'
import { adminService, type AdminSchoolItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'
import { useAdminStore } from '@/stores/admin.store'

const router = useRouter()
const route = useRoute()
const toast = useToastStore()
const adminStore = useAdminStore()

const loading = ref(true)
const schools = ref<AdminSchoolItem[]>([])
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 1 })

const search = ref('')
const filterStatus = ref('')
const filterWebsiteStatus = ref('')

const createModalOpen = ref(false)
const editModalOpen = ref(false)
const selectedSchool = ref<AdminSchoolItem | null>(null)

const newSchool = ref({
  name: '',
  email: '',
  ownerName: '',
  phone: '',
  npsn: '',
  subdomain: '',
  password: 'password123',
})

const editSchoolData = ref({
  id: '',
  name: '',
  email: '',
  personInCharge: '',
  phone: '',
  npsn: '',
  city: '',
  province: '',
  address: '',
})

async function fetchSchools(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getSchools({
      search: search.value,
      status: filterStatus.value || undefined,
      websiteStatus: filterWebsiteStatus.value || undefined,
      page: pagination.value.page,
      limit: pagination.value.limit,
    })
    schools.value = res.data.data.items
    pagination.value = res.data.data.pagination
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat daftar sekolah', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (route.query.create === '1') createModalOpen.value = true
  void fetchSchools()
})

watch([search, filterStatus, filterWebsiteStatus], () => {
  pagination.value.page = 1
  void fetchSchools()
})

async function handleCreateSchool(): Promise<void> {
  if (!newSchool.value.name || !newSchool.value.email) {
    toast.show('Nama sekolah dan email wajib diisi', 'error')
    return
  }
  try {
    await adminService.createSchool(newSchool.value)
    toast.show('Sekolah baru berhasil dibuat', 'success')
    createModalOpen.value = false
    newSchool.value = { name: '', email: '', ownerName: '', phone: '', npsn: '', subdomain: '', password: 'password123' }
    void fetchSchools()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal membuat sekolah', 'error')
  }
}

function openEditModal(school: AdminSchoolItem): void {
  selectedSchool.value = school
  editSchoolData.value = {
    id: school.id,
    name: school.name,
    email: school.email,
    personInCharge: school.personInCharge || '',
    phone: school.phone || '',
    npsn: school.npsn || '',
    city: school.city || '',
    province: school.province || '',
    address: school.address || '',
  }
  editModalOpen.value = true
}

async function handleUpdateSchool(): Promise<void> {
  try {
    await adminService.updateSchool(editSchoolData.value.id, editSchoolData.value)
    toast.show('Data sekolah berhasil diperbarui', 'success')
    editModalOpen.value = false
    void fetchSchools()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memperbarui data sekolah', 'error')
  }
}

async function toggleSchoolStatus(school: AdminSchoolItem, targetStatus: 'active' | 'suspended'): Promise<void> {
  if (!window.confirm(`Apakah Anda yakin ingin mengubah status sekolah ${school.name} menjadi ${targetStatus.toUpperCase()}?`)) return
  try {
    await adminService.updateSchoolStatus(school.id, targetStatus)
    toast.show(`Status sekolah ${school.name} diubah menjadi ${targetStatus}`, 'success')
    void fetchSchools()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal mengubah status sekolah', 'error')
  }
}

async function handleSoftDelete(school: AdminSchoolItem): Promise<void> {
  if (!window.confirm(`Pindahkan sekolah "${school.name}" ke Trash?\n\nAkun dan website sekolah akan dinonaktifkan sementara dan dapat dipulihkan kapan saja dari menu Trash.`)) return
  try {
    await adminService.deleteSchool(school.id, false)
    toast.show(`Sekolah ${school.name} dipindahkan ke Trash`, 'success')
    void fetchSchools()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menghapus sekolah', 'error')
  }
}

async function accessSchoolEditor(school: AdminSchoolItem): Promise<void> {
  try {
    const ctx = await adminStore.enterTenantContext(school.id)
    if (ctx.homePage) {
      await router.push(`/editor/${ctx.homePage.id}`)
    } else {
      toast.show('Halaman utama website sekolah belum tersedia', 'error')
    }
  } catch (error: any) {
    toast.show(error?.message || 'Gagal membuka mode editor sekolah', 'error')
  }
}

async function accessSchoolDashboard(school: AdminSchoolItem): Promise<void> {
  try {
    await adminStore.enterTenantContext(school.id)
    await router.push('/dashboard')
  } catch (error: any) {
    toast.show(error?.message || 'Gagal membuka dashboard sekolah', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Pusat Kontrol Tenant</p>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Sekolah</h1>
        <p class="mt-0.5 text-xs text-slate-500">Kelola profil, akun, subdomain, dan akses editor sekolah.</p>
      </div>
      <button class="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700" @click="createModalOpen = true">
        <Plus class="h-4 w-4" />
        <span>Tambah Sekolah</span>
      </button>
    </div>

    <!-- Filters & Search Bar -->
    <div class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div class="relative min-w-0 flex-1">
        <Search class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" placeholder="Cari nama sekolah, email, atau NPSN..." class="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-xs focus:border-indigo-500 focus:outline-hidden" />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select v-model="filterStatus" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option value="">Semua Status Akun</option>
          <option value="active">Aktif</option>
          <option value="pending">Pending Verifikasi</option>
          <option value="suspended">Suspended</option>
        </select>

        <select v-model="filterWebsiteStatus" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option value="">Semua Status Website</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>
    </div>

    <!-- Table Section -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat data sekolah...</div>

      <div v-else-if="schools.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Sekolah & Contact</th>
              <th class="px-4 py-3.5">NPSN & Wilayah</th>
              <th class="px-4 py-3.5">Subdomain & Website</th>
              <th class="px-4 py-3.5">Template</th>
              <th class="px-4 py-3.5">Status Akun</th>
              <th class="px-5 py-3.5 text-right">Aksi SuperAdmin</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="school in schools" :key="school.id" class="hover:bg-slate-50/80">
              <td class="px-5 py-4">
                <strong class="block font-bold text-slate-900">{{ school.name }}</strong>
                <span class="block text-[11px] text-slate-500">{{ school.email }} • PIC: {{ school.personInCharge || '—' }}</span>
              </td>

              <td class="px-4 py-4">
                <span class="block font-mono font-semibold text-slate-700">{{ school.npsn || '—' }}</span>
                <span class="block text-[11px] text-slate-400">{{ school.city || 'Kota -' }}, {{ school.province || 'Provinsi -' }}</span>
              </td>

              <td class="px-4 py-4">
                <a v-if="school.fullDomain" :href="`http://localhost:5173/site/${school.subdomain}`" target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 hover:underline">
                  <span>{{ school.fullDomain }}</span>
                  <ExternalLink class="h-3 w-3" />
                </a>
                <span v-else class="text-slate-400">—</span>
                <span class="block text-[10px] uppercase tracking-wider" :class="school.websiteStatus === 'published' ? 'font-bold text-emerald-600' : 'text-slate-400'">
                  Website: {{ school.websiteStatus || 'draft' }}
                </span>
              </td>

              <td class="px-4 py-4 font-semibold text-slate-700">
                {{ school.templateName || 'Modern School' }}
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" :class="school.status === 'active' ? 'bg-emerald-50 text-emerald-700' : (school.status === 'suspended' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700')">
                  {{ school.status }}
                </span>
              </td>

              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button title="Buka Editor Sekolah (SuperAdmin)" class="flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100" @click="accessSchoolEditor(school)">
                    <Paintbrush class="h-3.5 w-3.5" />
                    <span>Visual Editor</span>
                  </button>

                  <button title="Buka Dashboard Sekolah" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="accessSchoolDashboard(school)">
                    <Eye class="h-4 w-4" />
                  </button>

                  <button title="Edit Data Sekolah" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="openEditModal(school)">
                    <Edit3 class="h-4 w-4" />
                  </button>

                  <button v-if="school.status === 'active'" title="Suspend Akun Sekolah" class="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100" @click="toggleSchoolStatus(school, 'suspended')">
                    <XCircle class="h-4 w-4" />
                  </button>
                  <button v-else title="Aktifkan Sekolah" class="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100" @click="toggleSchoolStatus(school, 'active')">
                    <CheckCircle2 class="h-4 w-4" />
                  </button>

                  <button title="Pindahkan ke Trash" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" @click="handleSoftDelete(school)">
                    <Trash2 class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Tidak ada data sekolah ditemukan.</div>

      <!-- Pagination Footer -->
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs">
        <span class="text-slate-500">Halaman {{ pagination.page }} dari {{ pagination.totalPages }} (Total {{ pagination.total }} sekolah)</span>
        <div class="flex gap-1">
          <button :disabled="pagination.page <= 1" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page--; fetchSchools()">
            <ChevronLeft class="h-3.5 w-3.5 inline mr-1" />Sebelumnya
          </button>
          <button :disabled="pagination.page >= pagination.totalPages" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page++; fetchSchools()">
            Selanjutnya<ChevronRight class="h-3.5 w-3.5 inline ml-1" />
          </button>
        </div>
      </div>
    </section>

    <!-- Modal Create School -->
    <div v-if="createModalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">Tambah Sekolah Baru</h3>
          <button class="text-slate-400 hover:text-slate-600" @click="createModalOpen = false"><X class="h-4 w-4" /></button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 text-xs">
          <label class="block font-semibold sm:col-span-2">Nama Sekolah *
            <input v-model="newSchool.name" placeholder="Misal: SMK Sobat Teknologi" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Email Utama Sekolah *
            <input v-model="newSchool.email" type="email" placeholder="admin@sekolah.sch.id" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Nama Penanggung Jawab
            <input v-model="newSchool.ownerName" placeholder="Ahmad Fauzi, S.Kom" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">NPSN
            <input v-model="newSchool.npsn" placeholder="20109988" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Nomor Telepon
            <input v-model="newSchool.phone" placeholder="081234567890" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold sm:col-span-2">Subdomain Pilihan
            <div class="mt-1 flex">
              <input v-model="newSchool.subdomain" placeholder="smktelkom" class="min-w-0 flex-1 rounded-l-xl border p-2.5 font-normal" />
              <span class="rounded-r-xl border border-l-0 bg-slate-50 p-2.5 text-slate-500 font-mono">.sobat.com</span>
            </div>
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button class="rounded-xl border px-4 py-2 text-xs font-semibold" @click="createModalOpen = false">Batal</button>
          <button class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700" @click="handleCreateSchool">Simpan Sekolah</button>
        </div>
      </div>
    </div>

    <!-- Modal Edit School -->
    <div v-if="editModalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">Edit Profil Sekolah</h3>
          <button class="text-slate-400 hover:text-slate-600" @click="editModalOpen = false"><X class="h-4 w-4" /></button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 text-xs">
          <label class="block font-semibold sm:col-span-2">Nama Sekolah
            <input v-model="editSchoolData.name" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Email Kontak
            <input v-model="editSchoolData.email" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Penanggung Jawab (PIC)
            <input v-model="editSchoolData.personInCharge" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">NPSN
            <input v-model="editSchoolData.npsn" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Kota / Kabupaten
            <input v-model="editSchoolData.city" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold sm:col-span-2">Alamat Lengkap
            <textarea v-model="editSchoolData.address" rows="2" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button class="rounded-xl border px-4 py-2 text-xs font-semibold" @click="editModalOpen = false">Batal</button>
          <button class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700" @click="handleUpdateSchool">Simpan Perubahan</button>
        </div>
      </div>
    </div>
  </div>
</template>
