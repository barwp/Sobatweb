<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import {
  CheckCircle2, ChevronLeft, ChevronRight, Edit3, KeyRound, Search, Trash2, UserPlus, X, XCircle,
} from 'lucide-vue-next'
import { adminService, type AdminUserItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const users = ref<AdminUserItem[]>([])
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 1 })

const search = ref('')
const filterRole = ref('')
const filterStatus = ref('')

const modalOpen = ref(false)
const selectedUser = ref<AdminUserItem | null>(null)
const isEdit = ref(false)

const formData = ref({
  id: '',
  name: '',
  email: '',
  role: 'school' as 'admin' | 'school',
  status: 'active' as 'active' | 'suspended' | 'pending',
  password: '',
})

async function fetchUsers(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getUsers({
      search: search.value,
      role: filterRole.value || undefined,
      status: filterStatus.value || undefined,
      page: pagination.value.page,
      limit: pagination.value.limit,
    })
    users.value = res.data.data.items
    pagination.value = res.data.data.pagination
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat daftar pengguna', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchUsers())

watch([search, filterRole, filterStatus], () => {
  pagination.value.page = 1
  void fetchUsers()
})

function openAddModal(): void {
  isEdit.value = false
  selectedUser.value = null
  formData.value = { id: '', name: '', email: '', role: 'school', status: 'active', password: 'password123' }
  modalOpen.value = true
}

function openEditModal(user: AdminUserItem): void {
  isEdit.value = true
  selectedUser.value = user
  formData.value = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    password: '',
  }
  modalOpen.value = true
}

async function handleSaveUser(): Promise<void> {
  if (!formData.value.name || !formData.value.email) {
    toast.show('Nama dan email wajib diisi', 'error')
    return
  }
  try {
    if (isEdit.value) {
      await adminService.updateUser(formData.value.id, formData.value)
      toast.show('Data pengguna berhasil diperbarui', 'success')
    } else {
      toast.show('Pengguna baru ditambahkan', 'success')
    }
    modalOpen.value = false
    void fetchUsers()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menyimpan data pengguna', 'error')
  }
}

async function toggleUserStatus(user: AdminUserItem, targetStatus: 'active' | 'suspended'): Promise<void> {
  if (!window.confirm(`Ubah status pengguna ${user.email} menjadi ${targetStatus.toUpperCase()}?`)) return
  try {
    await adminService.updateUser(user.id, { status: targetStatus })
    toast.show(`Status pengguna ${user.name} diubah menjadi ${targetStatus}`, 'success')
    void fetchUsers()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal merubah status pengguna', 'error')
  }
}

async function handleResetPassword(user: AdminUserItem): Promise<void> {
  const newPass = window.prompt(`Reset Password untuk ${user.email}:\nMasukkan password baru:`, 'password123')
  if (!newPass) return
  try {
    await adminService.updateUser(user.id, { password: newPass })
    toast.show(`Password pengguna ${user.email} berhasil di-reset`, 'success')
  } catch (error: any) {
    toast.show(error?.message || 'Gagal reset password pengguna', 'error')
  }
}

async function handleDeleteUser(user: AdminUserItem): Promise<void> {
  if (!window.confirm(`Apakah Anda yakin ingin menghapus akun ${user.email}?`)) return
  try {
    await adminService.deleteUser(user.id)
    toast.show(`Pengguna ${user.email} berhasil dihapus`, 'success')
    void fetchUsers()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menghapus pengguna', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Pusat Kontrol Akses</p>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Global Users</h1>
        <p class="mt-0.5 text-xs text-slate-500">Kelola seluruh pengguna tenant & SuperAdmin dalam satu tempat.</p>
      </div>
      <button class="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700" @click="openAddModal">
        <UserPlus class="h-4 w-4" />
        <span>Tambah User</span>
      </button>
    </div>

    <!-- Filters & Search Bar -->
    <div class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div class="relative min-w-0 flex-1">
        <Search class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" placeholder="Cari nama pengguna atau email..." class="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-xs focus:border-indigo-500 focus:outline-hidden" />
      </div>

      <div class="flex items-center gap-2">
        <select v-model="filterRole" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option value="">Semua Role</option>
          <option value="admin">SuperAdmin</option>
          <option value="school">School Admin / Owner</option>
        </select>

        <select v-model="filterStatus" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
          <option value="">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="suspended">Suspended</option>
          <option value="pending">Pending</option>
        </select>
      </div>
    </div>

    <!-- Table Section -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat data pengguna...</div>

      <div v-else-if="users.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-100 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Nama & Email</th>
              <th class="px-4 py-3.5">Sekolah / Tenant</th>
              <th class="px-4 py-3.5">Role System</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-4 py-3.5">Terakhir Login</th>
              <th class="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="u in users" :key="u.id" class="hover:bg-slate-50">
              <td class="px-5 py-4">
                <strong class="block font-bold text-slate-900">{{ u.name }}</strong>
                <span class="block font-mono text-[11px] text-slate-500">{{ u.email }}</span>
              </td>

              <td class="px-4 py-4 font-semibold text-slate-700">
                {{ u.schoolName || (u.role === 'admin' ? 'Edusite Platform (Global)' : 'Tidak ada sekolah') }}
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" :class="u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'">
                  {{ u.role === 'admin' ? 'SuperAdmin' : 'School Owner / Admin' }}
                </span>
              </td>

              <td class="px-4 py-4">
                <span class="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" :class="u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : (u.status === 'suspended' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700')">
                  {{ u.status }}
                </span>
              </td>

              <td class="px-4 py-4 font-mono text-[11px] text-slate-500">
                {{ u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Belum pernah login' }}
              </td>

              <td class="px-5 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button title="Reset Password" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="handleResetPassword(u)">
                    <KeyRound class="h-4 w-4" />
                  </button>

                  <button title="Edit User" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="openEditModal(u)">
                    <Edit3 class="h-4 w-4" />
                  </button>

                  <button v-if="u.status === 'active'" title="Suspend User" class="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100" @click="toggleUserStatus(u, 'suspended')">
                    <XCircle class="h-4 w-4" />
                  </button>
                  <button v-else title="Aktifkan User" class="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100" @click="toggleUserStatus(u, 'active')">
                    <CheckCircle2 class="h-4 w-4" />
                  </button>

                  <button title="Hapus User" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" @click="handleDeleteUser(u)">
                    <Trash2 class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="p-8 text-center text-xs text-slate-400">Tidak ada data pengguna.</div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs">
        <span class="text-slate-500">Halaman {{ pagination.page }} dari {{ pagination.totalPages }} (Total {{ pagination.total }} pengguna)</span>
        <div class="flex gap-1">
          <button :disabled="pagination.page <= 1" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page--; fetchUsers()">
            <ChevronLeft class="h-3.5 w-3.5 inline mr-1" />Sebelumnya
          </button>
          <button :disabled="pagination.page >= pagination.totalPages" class="rounded-lg border bg-white px-2.5 py-1 text-slate-600 disabled:opacity-30" @click="pagination.page++; fetchUsers()">
            Selanjutnya<ChevronRight class="h-3.5 w-3.5 inline ml-1" />
          </button>
        </div>
      </div>
    </section>

    <!-- Modal Add/Edit User -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">{{ isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru' }}</h3>
          <button class="text-slate-400 hover:text-slate-600" @click="modalOpen = false"><X class="h-4 w-4" /></button>
        </div>

        <div class="space-y-3 text-xs">
          <label class="block font-semibold">Nama Lengkap
            <input v-model="formData.name" placeholder="Misal: Ahmad Fauzi" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Alamat Email
            <input v-model="formData.email" type="email" placeholder="user@sekolah.sch.id" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Role Akses
            <select v-model="formData.role" class="mt-1 w-full rounded-xl border p-2.5 font-normal bg-white">
              <option value="school">School Admin / Owner</option>
              <option value="admin">SuperAdmin Global</option>
            </select>
          </label>

          <label class="block font-semibold">Status Akun
            <select v-model="formData.status" class="mt-1 w-full rounded-xl border p-2.5 font-normal bg-white">
              <option value="active">Aktif</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </label>

          <label v-if="!isEdit" class="block font-semibold">Password Awal
            <input v-model="formData.password" type="text" class="mt-1 w-full rounded-xl border p-2.5 font-normal font-mono" />
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button class="rounded-xl border px-4 py-2 text-xs font-semibold" @click="modalOpen = false">Batal</button>
          <button class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700" @click="handleSaveUser">Simpan Pengguna</button>
        </div>
      </div>
    </div>
  </div>
</template>
