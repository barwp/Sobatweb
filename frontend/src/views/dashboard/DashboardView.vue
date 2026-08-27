<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2, ChevronRight, Clock, ExternalLink, FileText, Globe, Image as ImageIcon, Layers, Palette, Settings, ShieldCheck } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard.store'
import { formatDateTime } from '@/utils/date'

const router = useRouter()
const dashboard = useDashboardStore()
const data = computed(() => dashboard.data)
const editorPath = computed(() => data.value?.homePage ? `/editor/${data.value.homePage.id}` : null)
const previewPath = computed(() => data.value?.website.subdomain ? `/site/${data.value.website.subdomain}` : null)

const status = computed(() => ({
  published: { label: 'Terpublikasi', badge: 'Live & Published', classes: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  draft: { label: 'Draft', badge: 'Draft', classes: 'border-amber-200 bg-amber-50 text-amber-800' },
  changed: { label: 'Ada Perubahan', badge: 'Belum Dipublish', classes: 'border-indigo-200 bg-indigo-50 text-indigo-800' },
}[data.value?.website.status ?? 'draft']))

const stats = computed(() => data.value ? [
  { label: 'Status Website', value: status.value.label, note: data.value.website.status === 'published' ? 'Website sedang live' : 'Perlu dipublish', icon: Globe, box: 'bg-emerald-50 text-emerald-600' },
  { label: 'Total Halaman', value: `${data.value.stats.pages} Halaman`, note: `${data.value.stats.sections} section`, icon: FileText, box: 'bg-sky-50 text-sky-600' },
  { label: 'File Media', value: `${data.value.stats.media} Item`, note: 'Media website', icon: ImageIcon, box: 'bg-amber-50 text-amber-600' },
  { label: 'Terakhir Dipublish', value: formatDate(data.value.website.publishedAt), note: data.value.website.publishedAt ? 'Zona waktu sekolah' : 'Belum pernah dipublish', icon: Clock, box: 'bg-indigo-50 text-indigo-600' },
] : [])

function formatDate(value: string | null): string {
  return formatDateTime(value, data.value?.school.timezone ?? 'Asia/Jakarta')
}
</script>

<template>
  <div v-if="dashboard.loading" class="space-y-5" aria-busy="true">
    <div class="h-16 animate-pulse rounded-2xl bg-slate-200"/>
    <div class="h-40 animate-pulse rounded-2xl bg-slate-200"/>
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="i in 4" :key="i" class="h-28 animate-pulse rounded-2xl bg-slate-200"/>
    </div>
  </div>

  <div v-else-if="dashboard.error" class="flex min-h-72 items-center justify-center">
    <div class="max-w-md rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-sm">
      <h1 class="text-lg font-bold text-slate-900">Website Anda belum dibuat</h1>
      <p class="mt-2 text-sm text-slate-600">Pilih template company profile untuk membuat website pertama Anda.</p>
      <RouterLink to="/onboarding" class="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700">
        <Palette class="h-4 w-4"/>Pilih Template
      </RouterLink>
    </div>
  </div>

  <div v-else-if="data" class="space-y-6">
    <div class="flex flex-col justify-between gap-3 md:flex-row md:items-center">
      <div>
        <h1 class="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Selamat datang, {{ data.school.name }}</h1>
        <p class="mt-0.5 text-xs text-slate-500 sm:text-sm">Kelola tata letak, konten kejuruan, dan publikasi website sekolah Anda dengan mudah.</p>
      </div>
      <button :disabled="!editorPath" class="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300" @click="editorPath && router.push(editorPath)">
        <Palette class="h-4 w-4"/>Buka Visual Editor
      </button>
    </div>

    <section class="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div class="min-w-0 max-w-2xl space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              <Layers class="h-3 w-3"/>Template: <strong>{{ data.website.template?.name ?? 'Belum dipilih' }}</strong>
            </span>
            <span class="inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold" :class="status.classes">
              <CheckCircle2 class="h-3.5 w-3.5"/>{{ status.badge }}
            </span>
          </div>
          <div>
            <h2 class="text-lg font-bold text-slate-900 sm:text-xl">{{ data.website.name }}</h2>
            <RouterLink v-if="previewPath" :to="previewPath" class="mt-1 inline-flex max-w-full items-center gap-1.5 break-all font-mono text-xs text-sky-600 sm:text-sm">
              <Globe class="h-4 w-4 shrink-0 text-sky-500"/>https://{{ data.website.fullDomain }}<ExternalLink class="h-3.5 w-3.5 shrink-0"/>
            </RouterLink>
          </div>
          <p class="text-xs leading-relaxed text-slate-500">Terakhir diperbarui: <strong>{{ formatDate(data.website.updatedAt) }}</strong> <span class="mx-1">•</span> Terakhir dipublish: <strong>{{ formatDate(data.website.publishedAt) }}</strong></p>
        </div>
        <div class="flex shrink-0 flex-wrap items-center gap-2.5">
          <button :disabled="!editorPath" class="flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white disabled:bg-slate-300" @click="editorPath && router.push(editorPath)">
            <Palette class="h-4 w-4"/>Edit Website
          </button>
          <RouterLink v-if="previewPath" :to="previewPath" class="rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-800">Preview Website</RouterLink>
          <RouterLink to="/dashboard/settings" aria-label="Pengaturan sekolah" class="rounded-xl bg-slate-100 p-2.5 text-slate-600"><Settings class="h-4 w-4"/></RouterLink>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <article v-for="stat in stats" :key="stat.label" class="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div class="min-w-0">
          <span class="block text-xs font-medium text-slate-500">{{ stat.label }}</span>
          <span class="mt-1 block break-words text-base font-bold text-slate-900">{{ stat.value }}</span>
          <span class="mt-0.5 block text-[11px] font-medium text-slate-400">
            <ShieldCheck v-if="stat.label === 'Status Website'" class="mr-1 inline h-3 w-3"/>{{ stat.note }}
          </span>
        </div>
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" :class="stat.box">
          <component :is="stat.icon" class="h-6 w-6"/>
        </div>
      </article>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
        <div class="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Struktur Blok Section {{ data.homePage?.name ?? 'Halaman Utama' }}</h3>
            <p class="mt-0.5 text-xs text-slate-500">Urutan tampilan konten di halaman utama website sekolah</p>
          </div>
          <button v-if="editorPath" class="flex items-center gap-1 text-xs font-semibold text-sky-600" @click="router.push(editorPath)">
            Ubah di Editor<ChevronRight class="h-3.5 w-3.5"/>
          </button>
        </div>
        <div v-if="data.homePage?.sections.length" class="space-y-2">
          <button v-for="(section,index) in data.homePage.sections" :key="section.id" class="group flex w-full items-center justify-between rounded-xl border border-slate-100 p-3 text-left text-xs transition-all hover:border-sky-300 hover:bg-sky-50/30" @click="editorPath && router.push(editorPath)">
            <span class="flex min-w-0 items-center gap-3">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600">{{ index+1 }}</span>
              <span class="min-w-0">
                <strong class="block truncate font-semibold text-slate-800 group-hover:text-sky-600">{{ section.title }}</strong>
                <small class="font-mono text-[10px] uppercase tracking-wider text-slate-400">{{ section.type }} <span v-if="section.hidden" class="ml-1 rounded bg-slate-200 px-1.5 py-0.5 text-slate-600">Disembunyikan</span></small>
              </span>
            </span>
            <ChevronRight class="h-4 w-4 shrink-0 text-slate-400"/>
          </button>
        </div>
        <p v-else class="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Belum ada section pada halaman utama.</p>
      </section>

      <aside class="space-y-4 lg:col-span-4">
        <div class="rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 p-5 text-white shadow-md">
          <h4 class="mb-1 text-sm font-bold">Butuh Bantuan Desain?</h4>
          <p class="mb-4 text-xs leading-relaxed opacity-90">Tim support Edusite siap membantu sekolah Anda mengkustomisasi website agar tampak lebih berstandar industri.</p>
          <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" class="inline-block rounded-xl bg-white px-4 py-2 text-xs font-bold text-sky-700 shadow-sm">Hubungi Support WhatsApp</a>
        </div>
      </aside>
    </div>
  </div>
</template>
