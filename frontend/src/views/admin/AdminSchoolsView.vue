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
import { normalizeApiError } from '@/utils/error-handler'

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
const detailModalOpen = ref(false)
const detailLoading = ref(false)
const selectedSchool = ref<AdminSchoolItem | null>(null)
const schoolDetail = ref<Awaited<ReturnType<typeof adminService.getSchoolDetail>>['data']['data'] | null>(null)
const saving = ref(false)
const openingEditorId = ref<string | null>(null)
const createErrors = ref<Record<string, string>>({})
const editErrors = ref<Record<string, string>>({})

const newSchool = ref({
  name: '',
  email: '',
  personInCharge: '',
  phone: '',
  npsn: '',
  subdomain: '',
  address: '',
  status: 'active' as 'active' | 'suspended' | 'pending',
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
  subdomain: '',
  status: 'active' as 'active' | 'suspended' | 'pending',
})

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const subdomainPattern = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/

function validateSchool(data: typeof newSchool.value): Record<string, string> {
  const errors: Record<string, string> = {}
  if (data.name.trim().length < 2) errors.name = 'Nama sekolah wajib diisi'
  if (!emailPattern.test(data.email.trim())) errors.email = 'Format email tidak valid'
  if (data.npsn.trim() && !/^\d{8}$/.test(data.npsn.trim())) errors.npsn = 'NPSN harus terdiri dari 8 digit'
  if (data.personInCharge.trim().length < 2) errors.personInCharge = 'Penanggung jawab wajib diisi'
  const subdomain = data.subdomain.trim().toLowerCase()
  if (!subdomain) errors.subdomain = 'Subdomain wajib diisi'
  else if (subdomain.length < 3 || subdomain.length > 63 || !subdomainPattern.test(subdomain)) errors.subdomain = 'Gunakan 3–63 karakter huruf kecil, angka, atau tanda hubung'
  return errors
}

function normalizedPayload(data: typeof newSchool.value) {
  return {
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    personInCharge: data.personInCharge.trim(),
    phone: data.phone.trim() || undefined,
    npsn: data.npsn.trim() || undefined,
    subdomain: data.subdomain.trim().toLowerCase(),
    address: data.address.trim() || undefined,
    status: data.status,
  }
}

function normalizedFieldErrors(errors?: Record<string, string | string[]>): Record<string, string> {
  return Object.fromEntries(Object.entries(errors ?? {}).map(([field, message]) => [field, Array.isArray(message) ? message.join(', ') : message]))
}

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
    toast.show(normalizeApiError(error).message, 'error')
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
  if (saving.value) return
  createErrors.value = validateSchool(newSchool.value)
  if (Object.keys(createErrors.value).length) return
  try {
    saving.value = true
    await adminService.createSchool(normalizedPayload(newSchool.value))
    toast.show('Sekolah baru berhasil dibuat', 'success')
    createModalOpen.value = false
    newSchool.value = { name: '', email: '', personInCharge: '', phone: '', npsn: '', subdomain: '', address: '', status: 'active' }
    await fetchSchools()
  } catch (error: unknown) {
    const normalized = normalizeApiError(error)
    createErrors.value = normalizedFieldErrors(normalized.errors)
    toast.show(normalized.message, 'error')
  } finally {
    saving.value = false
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
    subdomain: school.subdomain || '',
    status: school.status === 'deleted' ? 'suspended' : school.status,
  }
  editModalOpen.value = true
}

async function handleUpdateSchool(): Promise<void> {
  if (saving.value) return
  const comparable = { ...editSchoolData.value }
  editErrors.value = validateSchool(comparable)
  if (Object.keys(editErrors.value).length) return
  try {
    saving.value = true
    await adminService.updateSchool(editSchoolData.value.id, {
      ...normalizedPayload(comparable),
      city: comparable.city.trim() || undefined,
      province: comparable.province.trim() || undefined,
    })
    toast.show('Data sekolah berhasil diperbarui', 'success')
    editModalOpen.value = false
    await fetchSchools()
  } catch (error: unknown) {
    const normalized = normalizeApiError(error)
    editErrors.value = normalizedFieldErrors(normalized.errors)
    toast.show(normalized.message, 'error')
  } finally {
    saving.value = false
  }
}

async function toggleSchoolStatus(school: AdminSchoolItem, targetStatus: 'active' | 'suspended'): Promise<void> {
  if (!window.confirm(`Apakah Anda yakin ingin mengubah status sekolah ${school.name} menjadi ${targetStatus.toUpperCase()}?`)) return
  try {
    await adminService.updateSchoolStatus(school.id, targetStatus)
    toast.show(`Status sekolah ${school.name} diubah menjadi ${targetStatus}`, 'success')
    void fetchSchools()
  } catch (error: unknown) {
    toast.show(normalizeApiError(error).message, 'error')
  }
}

async function handleSoftDelete(school: AdminSchoolItem): Promise<void> {
  if (!window.confirm(`Pindahkan sekolah "${school.name}" ke Trash?\n\nAkun dan website sekolah akan dinonaktifkan sementara dan dapat dipulihkan kapan saja dari menu Trash.`)) return
  try {
    await adminService.deleteSchool(school.id, false)
    toast.show(`Sekolah ${school.name} dipindahkan ke Trash`, 'success')
    void fetchSchools()
  } catch (error: unknown) {
    toast.show(normalizeApiError(error).message, 'error')
  }
}

async function accessSchoolEditor(school: AdminSchoolItem): Promise<void> {
  if (openingEditorId.value) return
  try {
    openingEditorId.value = school.id
    const ctx = await adminStore.enterTenantContext(school.id)
    if (ctx.homePage) {
      await router.push({ path: `/editor/${ctx.homePage.id}`, query: { schoolId: school.id } })
    } else {
      toast.show('Halaman utama website sekolah belum tersedia', 'error')
    }
  } catch (error: unknown) {
    toast.show(normalizeApiError(error).message, 'error')
  } finally {
    openingEditorId.value = null
  }
}

function liveWebsiteUrl(school: AdminSchoolItem): string {
  return school.subdomain ? router.resolve(`/site/${school.subdomain}`).href : '#'
}

function formatLastActive(value?: string): string {
  return value ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'Belum pernah'
}

async function openSchoolDetail(school: AdminSchoolItem): Promise<void> {
  detailModalOpen.value = true
  detailLoading.value = true
  schoolDetail.value = null
  try {
    schoolDetail.value = (await adminService.getSchoolDetail(school.id)).data.data
  } catch (error: unknown) {
    toast.show(normalizeApiError(error).message, 'error')
    detailModalOpen.value = false
  } finally {
    detailLoading.value = false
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
              <th class="px-4 py-3.5">Terakhir Aktif</th>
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
                <a v-if="school.fullDomain && school.websiteStatus === 'published'" :href="liveWebsiteUrl(school)" target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 hover:underline">
                  <span>{{ school.fullDomain }}</span>
                  <ExternalLink class="h-3 w-3" />
                </a>
                <span v-else class="font-mono text-slate-500">{{ school.fullDomain || '—' }}</span>
                <span class="block text-[10px] uppercase tracking-wider" :class="school.websiteStatus === 'published' ? 'font-bold text-emerald-600' : 'text-slate-400'">
                  Website: {{ school.websiteStatus || 'draft' }}
                </span>
              </td>

              <td class="px-4 py-4 font-semibold text-slate-700">
                {{ school.templateName || 'Belum ditentukan' }}
              </td>

              <td class="px-4 py-4 text-[11px] text-slate-500">
                {{ formatLastActive(school.lastActive) }}
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" :class="school.status === 'active' ? 'bg-emerald-50 text-emerald-700' : (school.status === 'suspended' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700')">
                  {{ school.status }}
                </span>
              </td>

              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button :disabled="openingEditorId !== null" title="Buka Editor Sekolah (SuperAdmin)" class="flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60" @click="accessSchoolEditor(school)">
                    <Paintbrush class="h-3.5 w-3.5" />
                    <span>{{ openingEditorId === school.id ? 'Membuka Editor...' : 'Visual Editor' }}</span>
                  </button>

                  <a v-if="school.subdomain && school.websiteStatus === 'published'" :href="liveWebsiteUrl(school)" target="_blank" rel="noopener" title="Buka Live Website" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100">
                    <ExternalLink class="h-4 w-4" />
                  </a>
                  <button v-else disabled title="Website belum dipublikasikan" class="cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-300">
                    <ExternalLink class="h-4 w-4" />
                  </button>

                  <button title="Lihat Detail Sekolah" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="openSchoolDetail(school)">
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
      <form class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4" @submit.prevent="handleCreateSchool">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">Tambah Sekolah Baru</h3>
          <button type="button" class="text-slate-400 hover:text-slate-600" @click="createModalOpen = false"><X class="h-4 w-4" /></button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 text-xs">
          <label class="block font-semibold sm:col-span-2">Nama Sekolah *
            <input v-model="newSchool.name" placeholder="Misal: SMK Sobat Teknologi" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="createErrors.name" class="mt-1 block text-rose-600">{{ createErrors.name }}</span>
          </label>

          <label class="block font-semibold">Email Utama Sekolah *
            <input v-model="newSchool.email" type="email" placeholder="admin@sekolah.sch.id" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="createErrors.email" class="mt-1 block text-rose-600">{{ createErrors.email }}</span>
          </label>

          <label class="block font-semibold">Nama Penanggung Jawab *
            <input v-model="newSchool.personInCharge" placeholder="Ahmad Fauzi, S.Kom" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="createErrors.personInCharge" class="mt-1 block text-rose-600">{{ createErrors.personInCharge }}</span>
          </label>

          <label class="block font-semibold">NPSN
            <input v-model="newSchool.npsn" placeholder="20109988" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="createErrors.npsn" class="mt-1 block text-rose-600">{{ createErrors.npsn }}</span>
          </label>

          <label class="block font-semibold">Nomor Telepon
            <input v-model="newSchool.phone" placeholder="081234567890" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold sm:col-span-2">Alamat
            <textarea v-model="newSchool.address" rows="2" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold sm:col-span-2">Subdomain Pilihan *
            <div class="mt-1 flex">
              <input v-model="newSchool.subdomain" placeholder="smktelkom" class="min-w-0 flex-1 rounded-l-xl border p-2.5 font-normal" />
              <span class="rounded-r-xl border border-l-0 bg-slate-50 p-2.5 text-slate-500 font-mono">.sobat.com</span>
            </div>
            <span v-if="createErrors.subdomain" class="mt-1 block text-rose-600">{{ createErrors.subdomain }}</span>
          </label>

          <label class="block font-semibold sm:col-span-2">Status Akun
            <select v-model="newSchool.status" class="mt-1 w-full rounded-xl border bg-white p-2.5 font-normal">
              <option value="active">Aktif</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button type="button" :disabled="saving" class="rounded-xl border px-4 py-2 text-xs font-semibold disabled:opacity-50" @click="createModalOpen = false">Batal</button>
          <button type="submit" :disabled="saving" class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{{ saving ? 'Menyimpan...' : 'Simpan Sekolah' }}</button>
        </div>
      </form>
    </div>

    <div v-if="detailModalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">Detail Sekolah</h3>
          <button class="text-slate-400 hover:text-slate-600" @click="detailModalOpen = false"><X class="h-4 w-4" /></button>
        </div>
        <div v-if="detailLoading" class="py-8 text-center text-xs text-slate-400">Memuat detail sekolah...</div>
        <div v-else-if="schoolDetail" class="grid gap-3 text-xs sm:grid-cols-2">
          <div><span class="block text-slate-400">Nama</span><strong>{{ schoolDetail.school.name }}</strong></div>
          <div><span class="block text-slate-400">NPSN</span><strong>{{ schoolDetail.school.npsn || '—' }}</strong></div>
          <div><span class="block text-slate-400">Email</span><strong>{{ schoolDetail.school.email }}</strong></div>
          <div><span class="block text-slate-400">Penanggung Jawab</span><strong>{{ schoolDetail.school.personInCharge || '—' }}</strong></div>
          <div><span class="block text-slate-400">Subdomain</span><strong>{{ schoolDetail.website?.fullDomain || '—' }}</strong></div>
          <div><span class="block text-slate-400">Status Website</span><strong>{{ schoolDetail.website?.status || 'draft' }}</strong></div>
          <div><span class="block text-slate-400">Jumlah Pengguna</span><strong>{{ schoolDetail.users.length }}</strong></div>
          <div><span class="block text-slate-400">Jumlah Halaman</span><strong>{{ schoolDetail.website?.pageCount || 0 }}</strong></div>
          <div class="sm:col-span-2"><span class="block text-slate-400">Alamat</span><strong>{{ schoolDetail.school.address || '—' }}</strong></div>
        </div>
        <div class="flex justify-end border-t pt-3">
          <button class="rounded-xl border px-4 py-2 text-xs font-semibold" @click="detailModalOpen = false">Tutup</button>
        </div>
      </div>
    </div>

    <!-- Modal Edit School -->
    <div v-if="editModalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <form class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4" @submit.prevent="handleUpdateSchool">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">Edit Profil Sekolah</h3>
          <button type="button" class="text-slate-400 hover:text-slate-600" @click="editModalOpen = false"><X class="h-4 w-4" /></button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 text-xs">
          <label class="block font-semibold sm:col-span-2">Nama Sekolah
            <input v-model="editSchoolData.name" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="editErrors.name" class="mt-1 block text-rose-600">{{ editErrors.name }}</span>
          </label>

          <label class="block font-semibold">Email Kontak
            <input v-model="editSchoolData.email" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="editErrors.email" class="mt-1 block text-rose-600">{{ editErrors.email }}</span>
          </label>

          <label class="block font-semibold">Penanggung Jawab (PIC)
            <input v-model="editSchoolData.personInCharge" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="editErrors.personInCharge" class="mt-1 block text-rose-600">{{ editErrors.personInCharge }}</span>
          </label>

          <label class="block font-semibold">NPSN
            <input v-model="editSchoolData.npsn" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
            <span v-if="editErrors.npsn" class="mt-1 block text-rose-600">{{ editErrors.npsn }}</span>
          </label>

          <label class="block font-semibold">Nomor Telepon
            <input v-model="editSchoolData.phone" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Kota / Kabupaten
            <input v-model="editSchoolData.city" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Provinsi
            <input v-model="editSchoolData.province" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold sm:col-span-2">Alamat Lengkap
            <textarea v-model="editSchoolData.address" rows="2" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold sm:col-span-2">Subdomain
            <div class="mt-1 flex">
              <input v-model="editSchoolData.subdomain" class="min-w-0 flex-1 rounded-l-xl border p-2.5 font-normal" />
              <span class="rounded-r-xl border border-l-0 bg-slate-50 p-2.5 font-mono text-slate-500">.sobat.com</span>
            </div>
            <span v-if="editErrors.subdomain" class="mt-1 block text-rose-600">{{ editErrors.subdomain }}</span>
          </label>

          <label class="block font-semibold sm:col-span-2">Status Akun
            <select v-model="editSchoolData.status" class="mt-1 w-full rounded-xl border bg-white p-2.5 font-normal">
              <option value="active">Aktif</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button type="button" :disabled="saving" class="rounded-xl border px-4 py-2 text-xs font-semibold disabled:opacity-50" @click="editModalOpen = false">Batal</button>
          <button type="submit" :disabled="saving" class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
