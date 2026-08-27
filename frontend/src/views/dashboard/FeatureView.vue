<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowDown, ArrowUp, CheckCircle2, FileText, Link2, Menu, Plus, Save, Settings, Trash2 } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast.store'
import { useDashboardStore } from '@/stores/dashboard.store'
import { useEditorStore } from '@/stores/editor.store'
import api from '@/services/api'
import { normalizeApiError } from '@/utils/error-handler'

const route = useRoute()
const toast = useToastStore()
const dashboard = useDashboardStore()
const editor = useEditorStore()
const modal = ref(false)

const pages = ref([['Beranda', '/', '14 Agu 2026, 10:45'], ['Tentang Kami', '/tentang', '12 Agu 2026, 14:20'], ['Program Keahlian', '/program', '14 Agu 2026, 09:10'], ['Dewan Guru & Staf', '/guru', '10 Agu 2026, 16:30'], ['Berita & Artikel', '/berita', '13 Agu 2026, 11:00'], ['Galeri Kegiatan', '/galeri', '08 Agu 2026, 15:45'], ['Kontak & PPDB', '/kontak', '11 Agu 2026, 13:15']])
const nav = ref(['Beranda', 'Tentang', 'Program', 'Guru & Staf', 'Berita', 'Galeri', 'Kontak'])
const tab = ref('Berita')
const media = ['hero-banner-students.jpg', 'kepala-sekolah-profile.jpg', 'lab-komputer-imac.jpg', 'logo-smk-sobat-tek.png', 'robotika-iot-praktik.jpg', 'prestasi-lks-nasional-2026.jpg']

const subdomainInput = ref('')

onMounted(async () => {
  if (!dashboard.data) {
    await dashboard.fetchDashboard().catch(() => undefined)
  }
  subdomainInput.value = dashboard.data?.website?.subdomain ?? 'smktelkom'
})

watch(() => dashboard.data?.website?.subdomain, (val) => {
  if (val) subdomainInput.value = val
})

const activeSubdomain = computed(() => dashboard.data?.website?.subdomain ?? subdomainInput.value)
const activeFullDomain = computed(() => dashboard.data?.website?.fullDomain ?? `${activeSubdomain.value || 'smktelkom'}.sobat.com`)

const key = computed(() => route.path.split('/').pop() ?? 'pages')
const info = computed(() => ({ pages: ['Manajemen Halaman (Pages)', 'Daftar seluruh halaman website sekolah dan status publikasinya.'], navigation: ['Pengaturan Navigasi Menu', 'Atur susunan menu tautan yang tampil di header website sekolah Anda.'], content: ['Pengelolaan Konten Sekolah', 'Kelola berita, foto dokumentasi kegiatan, guru, dan kurikulum jurusan.'], media: ['Media Library', 'Kelola seluruh gambar, logo, banner, dan dokumen website sekolah.'], templates: ['Pilih Template Website', 'Gunakan desain profesional yang sesuai dengan identitas sekolah Anda.'], subdomain: ['Pengaturan Subdomain', 'Kelola alamat website resmi sekolah dan status keamanan SSL.'], settings: ['Pengaturan Sekolah', 'Perbarui profil, informasi kontak, dan identitas sekolah.'] }[key.value] ?? ['Dashboard', '']))

function saved(msg = 'Perubahan berhasil disimpan'): void { toast.show(msg, 'success') }

async function saveSubdomain(): Promise<void> {
  const name = subdomainInput.value.trim().toLowerCase()
  if (!name) { toast.show('Subdomain tidak boleh kosong', 'error'); return }
  try {
    const res = await api.put('/school/subdomain', { subdomain: name })
    const updated = res.data.data
    if (dashboard.data?.website) {
      dashboard.data.website.subdomain = updated.subdomain ?? name
      dashboard.data.website.fullDomain = updated.fullDomain ?? `${name}.sobat.com`
    }
    if (editor.domain) {
      editor.domain = updated.fullDomain ?? `${name}.sobat.com`
    }
    toast.show(`Subdomain berhasil diperbarui menjadi ${updated.fullDomain ?? `${name}.sobat.com`}`, 'success')
  } catch (error) {
    toast.show(normalizeApiError(error).message, 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{{ info[0] }}</h1>
        <p class="mt-0.5 text-xs text-slate-500 sm:text-sm">{{ info[1] }}</p>
      </div>
      <button v-if="['pages', 'media'].includes(key)" class="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white" @click="modal = true">
        <Plus class="h-4 w-4" />{{ key === 'pages' ? 'Tambah Halaman' : 'Upload Media' }}
      </button>
    </div>

    <section v-if="key === 'pages'" class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-200 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-6 py-3.5">Nama Halaman</th>
              <th class="px-4 py-3.5">URL Slug</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-4 py-3.5">Terakhir Diperbarui</th>
              <th class="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="(p, i) in pages" :key="p[1]" class="hover:bg-slate-50">
              <td class="flex items-center gap-2.5 px-6 py-3.5 font-semibold">
                <FileText class="h-4 w-4 text-sky-600" />{{ p[0] }}
                <span v-if="i === 0" class="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">Beranda Utama</span>
              </td>
              <td class="px-4 font-mono text-[11px] text-slate-500">{{ p[1] }}</td>
              <td class="px-4">
                <span class="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700">
                  <CheckCircle2 class="h-3 w-3" />Published
                </span>
              </td>
              <td class="px-4 text-[11px] text-slate-500">{{ p[2] }}</td>
              <td class="px-6 text-right">
                <RouterLink to="/editor/site-sobat-1" class="font-medium text-sky-700">Edit</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <template v-else-if="key === 'navigation'">
      <section class="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <span class="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Pratinjau Live Header Menu</span>
        <div class="flex items-center justify-between overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-white">
          <strong class="text-sky-400">SMK Sobat Teknologi</strong>
          <div class="flex gap-4 text-slate-300">
            <span v-for="item in nav" :key="item" class="whitespace-nowrap">{{ item }}</span>
          </div>
          <span class="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px]">Daftar PPDB</span>
        </div>
      </section>
      <div class="grid gap-6 lg:grid-cols-12">
        <section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h3 class="flex items-center gap-2 text-sm font-bold">
            <Menu class="h-4 w-4 text-sky-600" />Daftar Item Menu ({{ nav.length }})
          </h3>
          <div v-for="(item, i) in nav" :key="item" class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs">
            <span class="flex items-center gap-3">
              <b class="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px]">{{ i + 1 }}</b>{{ item }}
            </span>
            <span class="flex gap-1">
              <button><ArrowUp class="h-3.5 w-3.5" /></button>
              <button><ArrowDown class="h-3.5 w-3.5" /></button>
              <button class="text-rose-500"><Trash2 class="h-3.5 w-3.5" /></button>
            </span>
          </div>
        </section>
        <section class="h-fit rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h3 class="mb-4 text-sm font-bold">Tambah Item Menu</h3>
          <div class="space-y-3">
            <input placeholder="Label menu" class="w-full rounded-xl border border-slate-200 p-2.5 text-xs" />
            <input placeholder="#section atau /halaman" class="w-full rounded-xl border border-slate-200 p-2.5 text-xs" />
            <button class="w-full rounded-xl bg-sky-600 py-2.5 text-xs font-bold text-white" @click="saved('Menu berhasil ditambahkan')">Tambah Menu</button>
          </div>
        </section>
      </div>
    </template>

    <template v-else-if="key === 'content'">
      <div class="flex gap-2 overflow-x-auto border-b border-slate-200">
        <button v-for="t in ['Berita', 'Galeri', 'Guru & Staf', 'Program Keahlian']" :key="t" class="whitespace-nowrap border-b-2 px-4 py-2.5 text-xs font-semibold" :class="tab === t ? 'border-sky-600 text-sky-600' : 'border-transparent text-slate-500'" @click="tab = t">{{ t }}</button>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="i in 6" :key="i" class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <img src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&auto=format&fit=crop&q=80" class="h-36 w-full object-cover" />
          <div class="p-4">
            <span class="text-[10px] font-bold uppercase text-sky-600">{{ tab }}</span>
            <h3 class="mt-1 text-sm font-bold">{{ tab }} SMK Sobat Teknologi {{ i }}</h3>
            <p class="mt-1 text-xs text-slate-500">Konten sekolah yang dapat dikelola langsung dari dashboard.</p>
          </div>
        </article>
      </div>
    </template>

    <template v-else-if="key === 'media'">
      <div class="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        <article v-for="(m, i) in media" :key="m" class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <img :src="`https://images.unsplash.com/photo-${['1523240795612-9a054b0db644', '1534528741775-53994a69daeb', '1516321318423-f06f85e504b3', '1546410531-bb4caa6b424d', '1485827404703-89b55fcc595', '1531482615713-2afd69097998'][i]}?w=500&auto=format&fit=crop&q=80`" class="h-32 w-full object-cover" />
          <div class="p-3">
            <p class="truncate text-xs font-semibold">{{ m }}</p>
            <p class="mt-1 text-[10px] text-slate-400">JPG • 1.4 MB</p>
          </div>
        </article>
      </div>
    </template>

    <template v-else-if="key === 'templates'">
      <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <article v-for="(t, i) in ['Modern School', 'Academic Excellence', 'Creative Campus', 'Technology Vocational', 'Minimal Education', 'Modern Vocational Next']" :key="t" class="overflow-hidden rounded-2xl border bg-white shadow-xs" :class="i === 0 ? 'border-sky-500 ring-2 ring-sky-100' : 'border-slate-200'">
          <img src="https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80" class="h-40 w-full object-cover" />
          <div class="p-4">
            <div class="flex justify-between">
              <h3 class="text-sm font-bold">{{ t }}</h3>
              <span v-if="i === 0" class="text-xs font-semibold text-emerald-600">Aktif</span>
            </div>
            <p class="mt-2 text-xs text-slate-500">Template responsif khusus website sekolah modern.</p>
            <button class="mt-4 w-full rounded-xl bg-sky-600 py-2 text-xs font-bold text-white" @click="saved('Template berhasil diterapkan')">{{ i === 0 ? 'Template Aktif' : 'Gunakan Template' }}</button>
          </div>
        </article>
      </div>
    </template>

    <template v-else>
      <div class="grid gap-6 lg:grid-cols-3">
        <section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h3 class="flex items-center gap-2 text-sm font-bold">
            <component :is="key === 'subdomain' ? Link2 : Settings" class="h-4 w-4 text-sky-600" />{{ key === 'subdomain' ? 'Alamat Website Sekolah' : 'Profil Sekolah' }}
          </h3>
          <template v-if="key === 'subdomain'">
            <label class="block text-xs font-semibold">Subdomain</label>
            <div class="flex">
              <input v-model="subdomainInput" class="min-w-0 flex-1 rounded-l-xl border border-slate-200 p-3 text-sm" placeholder="Masukkan subdomain" />
              <span class="rounded-r-xl border border-l-0 border-slate-200 bg-slate-50 p-3 text-sm text-slate-500">.sobat.com</span>
            </div>
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-700">Subdomain aktif • SSL terproteksi • DNS terhubung</div>
          </template>
          <template v-else>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="text-xs font-semibold">Nama Sekolah
                <input value="SMK Sobat Teknologi" class="mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-normal" />
              </label>
              <label class="text-xs font-semibold">NPSN
                <input value="20109988" class="mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-normal" />
              </label>
              <label class="text-xs font-semibold sm:col-span-2">Alamat
                <textarea class="mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-normal" rows="3">Jl. Merdeka Belajar No. 45, Kebayoran Baru, Jakarta Selatan</textarea>
              </label>
            </div>
          </template>
          <button class="flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700" @click="key === 'subdomain' ? saveSubdomain() : saved()">
            <Save class="h-4 w-4" />Simpan Perubahan
          </button>
        </section>
        <aside class="rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 p-6 text-white">
          <h3 class="font-bold">Status Website</h3>
          <p class="mt-2 text-xs opacity-90">Website sekolah aktif dan dapat diakses publik.</p>
          <div class="mt-5 rounded-xl bg-white/10 p-3 text-xs">https://{{ activeFullDomain }}</div>
        </aside>
      </div>
    </template>

    <div v-if="modal" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h3 class="text-sm font-bold">{{ key === 'pages' ? 'Tambah Halaman Baru' : 'Upload Media' }}</h3>
        <div class="mt-4 space-y-3">
          <input :placeholder="key === 'pages' ? 'Nama halaman' : 'Pilih file media'" :type="key === 'pages' ? 'text' : 'file'" class="w-full rounded-xl border border-slate-200 p-2.5 text-xs" />
          <button class="w-full rounded-xl bg-sky-600 py-2.5 text-xs font-bold text-white" @click="modal = false; saved()">Simpan</button>
          <button class="w-full text-xs text-slate-500" @click="modal = false">Batal</button>
        </div>
      </div>
    </div>
  </div>
</template>
