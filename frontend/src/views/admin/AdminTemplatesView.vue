<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  CheckCircle2, Copy, Edit3, Plus, Trash2, X, XCircle,
} from 'lucide-vue-next'
import { adminService, type AdminTemplateItem } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast.store'

const toast = useToastStore()
const loading = ref(true)
const templates = ref<AdminTemplateItem[]>([])

const modalOpen = ref(false)
const isEdit = ref(false)

const formData = ref({
  id: '',
  name: '',
  category: 'Informasi Sekolah',
  thumbnail: '',
  description: '',
})

async function fetchTemplates(): Promise<void> {
  try {
    loading.value = true
    const res = await adminService.getTemplates()
    templates.value = res.data.data
  } catch (error: any) {
    toast.show(error?.message || 'Gagal memuat daftar template', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => void fetchTemplates())

function openAddModal(): void {
  isEdit.value = false
  formData.value = { id: '', name: '', category: 'Informasi Sekolah', thumbnail: '', description: '' }
  modalOpen.value = true
}

function openEditModal(tpl: AdminTemplateItem): void {
  isEdit.value = true
  formData.value = {
    id: tpl.id,
    name: tpl.name,
    category: tpl.category,
    thumbnail: tpl.thumbnail,
    description: tpl.description,
  }
  modalOpen.value = true
}

async function handleSaveTemplate(): Promise<void> {
  if (!formData.value.name) { toast.show('Nama template wajib diisi', 'error'); return }
  try {
    if (isEdit.value) {
      await adminService.updateTemplate(formData.value.id, formData.value)
      toast.show('Template berhasil diperbarui', 'success')
    } else {
      await adminService.createTemplate(formData.value)
      toast.show('Template baru berhasil ditambahkan', 'success')
    }
    modalOpen.value = false
    void fetchTemplates()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menyimpan template', 'error')
  }
}

async function handleDuplicate(tpl: AdminTemplateItem): Promise<void> {
  try {
    await adminService.duplicateTemplate(tpl.id)
    toast.show(`Template ${tpl.name} berhasil digandakan`, 'success')
    void fetchTemplates()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menggandakan template', 'error')
  }
}

async function toggleTemplateStatus(tpl: AdminTemplateItem): Promise<void> {
  try {
    await adminService.updateTemplateStatus(tpl.id, !tpl.active)
    toast.show(`Status template ${tpl.name} diperbarui`, 'success')
    void fetchTemplates()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal mengubah status template', 'error')
  }
}

async function handleDeleteTemplate(tpl: AdminTemplateItem): Promise<void> {
  if (tpl.usageCount > 0) {
    toast.show(`Template sedang digunakan oleh ${tpl.usageCount} sekolah, tidak dapat dihapus`, 'error')
    return
  }
  if (!window.confirm(`Hapus template ${tpl.name}?`)) return
  try {
    await adminService.deleteTemplate(tpl.id)
    toast.show(`Template ${tpl.name} dihapus`, 'success')
    void fetchTemplates()
  } catch (error: any) {
    toast.show(error?.message || 'Gagal menghapus template', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Website Design Engine</p>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Manajemen Template Desain</h1>
        <p class="mt-0.5 text-xs text-slate-500">Kelola katalog template dan pantau penggunaannya oleh sekolah.</p>
      </div>
      <button class="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700" @click="openAddModal">
        <Plus class="h-4 w-4" />
        <span>Tambah Template</span>
      </button>
    </div>

    <div v-if="loading" class="p-8 text-center text-xs text-slate-400">Memuat katalog template...</div>

    <div v-else-if="templates.length" class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <article v-for="tpl in templates" :key="tpl.id" class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <img :src="tpl.thumbnail || 'https://images.unsplash.com/photo-1562774053-701939374585?w=800'" :alt="tpl.name" class="h-40 w-full object-cover" />
        <div class="p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-slate-900">{{ tpl.name }}</h3>
            <span class="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" :class="tpl.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">
              {{ tpl.active ? 'Aktif' : 'Non-Aktif' }}
            </span>
          </div>

          <p class="text-xs text-slate-500 line-clamp-2">{{ tpl.description || 'Template responsif profil sekolah.' }}</p>

          <div class="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span class="font-semibold text-slate-600">{{ tpl.usageCount || 0 }} Sekolah Menggunakan</span>
            <div class="flex items-center gap-1">
              <button title="Gandakan Template" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="handleDuplicate(tpl)">
                <Copy class="h-3.5 w-3.5" />
              </button>
              <button title="Edit Metadata" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="openEditModal(tpl)">
                <Edit3 class="h-3.5 w-3.5" />
              </button>
              <button :title="tpl.active ? 'Non-aktifkan' : 'Aktifkan'" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100" @click="toggleTemplateStatus(tpl)">
                <CheckCircle2 v-if="!tpl.active" class="h-3.5 w-3.5 text-emerald-600" />
                <XCircle v-else class="h-3.5 w-3.5 text-slate-400" />
              </button>
              <button title="Hapus Template" class="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" @click="handleDeleteTemplate(tpl)">
                <Trash2 class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="p-8 text-center text-xs text-slate-400">Belum ada template.</div>

    <!-- Modal Add/Edit Template -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b pb-3">
          <h3 class="text-sm font-bold text-slate-900">{{ isEdit ? 'Edit Template' : 'Tambah Template Baru' }}</h3>
          <button class="text-slate-400 hover:text-slate-600" @click="modalOpen = false"><X class="h-4 w-4" /></button>
        </div>

        <div class="space-y-3 text-xs">
          <label class="block font-semibold">Nama Template *
            <input v-model="formData.name" placeholder="Misal: Luma Al-Hikmah" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>

          <label class="block font-semibold">Kategori
            <select v-model="formData.category" class="mt-1 w-full rounded-xl border p-2.5 font-normal bg-white">
              <option value="Informasi Sekolah">Informasi Sekolah</option>
              <option value="Akademik">Akademik</option>
              <option value="Kejuruan">Kejuruan</option>
            </select>
          </label>

          <label class="block font-semibold">URL Thumbnail Gambar
            <input v-model="formData.thumbnail" placeholder="https://..." class="mt-1 w-full rounded-xl border p-2.5 font-normal font-mono" />
          </label>

          <label class="block font-semibold">Deskripsi Singkat
            <textarea v-model="formData.description" rows="3" class="mt-1 w-full rounded-xl border p-2.5 font-normal" />
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t pt-3">
          <button class="rounded-xl border px-4 py-2 text-xs font-semibold" @click="modalOpen = false">Batal</button>
          <button class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700" @click="handleSaveTemplate">Simpan Template</button>
        </div>
      </div>
    </div>
  </div>
</template>
