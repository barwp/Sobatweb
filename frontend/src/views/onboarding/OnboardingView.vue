<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Building2, ChevronLeft, ChevronRight, Globe, Layout, Sparkles } from 'lucide-vue-next'
import { onboardingService, type WebsiteTemplate } from '@/services/onboarding.service'
import { normalizeApiError } from '@/utils/error-handler'
import { useToastStore } from '@/stores/toast.store'

const router = useRouter()
const toast = useToastStore()

const step = ref(1)
const busy = ref(false)
const templates = ref<WebsiteTemplate[]>([])
const selected = ref('')
const school = ref({ name: '', npsn: '', personInCharge: '', email: '' })
const subdomain = ref('')

const steps = [
  ['Profil', Building2],
  ['Template', Layout],
  ['Alamat', Globe],
]

const chosen = computed(() => templates.value.find((template) => template.id === selected.value))
const progress = computed(() => (step.value / steps.length) * 100)

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 30)
}

onMounted(async () => {
  try {
    const [onboarding, list] = await Promise.all([onboardingService.get(), onboardingService.templates()])
    school.value = { ...school.value, ...onboarding.data.data.school }
    subdomain.value = slug(school.value.name)
    templates.value = list.data.data
    selected.value = templates.value[0]?.id ?? ''
  } catch (error) {
    toast.show(normalizeApiError(error).message, 'error')
  }
})

async function next(): Promise<void> {
  try {
    busy.value = true
    if (step.value === 1) {
      await onboardingService.updateSchool(school.value)
      subdomain.value ||= slug(school.value.name)
    }
    step.value++
  } catch (error) {
    toast.show(normalizeApiError(error).message, 'error')
  } finally {
    busy.value = false
  }
}

async function finish(): Promise<void> {
  try {
    busy.value = true
    if (!selected.value) throw new Error('Pilih template terlebih dahulu')

    const checkResult = await onboardingService.checkSubdomain(subdomain.value)
    if (!checkResult.data.data.available) throw new Error('Subdomain sudah digunakan atau tidak valid')

    const primary = chosen.value?.colorPreview?.[0] ?? '#0284c7'
    const dark = chosen.value?.colorPreview?.[1] ?? '#0369a1'
    const accent = chosen.value?.colorPreview?.[2] ?? '#f59e0b'

    await onboardingService.complete({
      templateId: selected.value,
      subdomain: subdomain.value,
      theme: {
        ...chosen.value?.defaultTheme,
        primaryColor: primary,
        primaryDark: dark,
        accentColor: accent,
        borderRadius: 'md',
      },
      seo: {
        title: school.value.name,
        description: `Website resmi ${school.value.name}`,
        keywords: school.value.name,
        ogImage: '',
      },
    })

    toast.show('Website berhasil dibuat. Anda dapat mengeditnya di canvas.', 'success')
    await router.push('/dashboard')
  } catch (error) {
    toast.show(normalizeApiError(error).message, 'error')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 px-4 py-8">
    <div class="mx-auto max-w-5xl">
      <div class="text-center">
        <div class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 font-black text-white">
          E
        </div>
        <h1 class="mt-3 text-2xl font-extrabold">Buat Website Sekolah</h1>
        <p class="text-sm text-slate-500">Isi data sekolah, pilih template, dan tentukan subdomain website Anda.</p>
      </div>

      <div class="my-8 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div class="h-full bg-sky-600 transition-all" :style="{ width: `${progress}%` }" />
      </div>

      <div class="mt-3 grid grid-cols-3 gap-2">
        <div
          v-for="(item, index) in steps"
          :key="String(item[0])"
          class="text-center text-xs font-semibold"
          :class="step >= index + 1 ? 'text-sky-700' : 'text-slate-400'"
        >
          <component :is="item[1]" class="mx-auto h-4 w-4" />
          <span class="hidden sm:block">{{ item[0] }}</span>
        </div>
      </div>

      <section class="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <template v-if="step === 1">
          <h2 class="text-lg font-bold">Profil Sekolah</h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <label class="text-xs font-semibold">Nama Sekolah
              <input v-model="school.name" class="mt-1 w-full rounded-xl border p-3 font-normal" />
            </label>

            <label class="text-xs font-semibold">NPSN
              <input v-model="school.npsn" class="mt-1 w-full rounded-xl border p-3 font-normal" />
            </label>

            <label class="text-xs font-semibold">Penanggung Jawab (PIC)
              <input v-model="school.personInCharge" class="mt-1 w-full rounded-xl border p-3 font-normal" />
            </label>

            <label class="text-xs font-semibold">Email Kontak
              <input v-model="school.email" class="mt-1 w-full rounded-xl border p-3 font-normal" />
            </label>
          </div>
        </template>

        <template v-else-if="step === 2">
          <h2 class="text-lg font-bold">Pilih Template Website</h2>
          <p class="mt-1 text-sm text-slate-500">Palet warna dan gaya visual awal akan otomatis mengikuti template pilihan Anda.</p>
          <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button
              v-for="template in templates"
              :key="template.id"
              class="overflow-hidden rounded-2xl border text-left transition"
              :class="selected === template.id ? 'border-sky-500 ring-2 ring-sky-100' : 'border-slate-200 hover:border-sky-300'"
              @click="selected = template.id"
            >
              <img :src="template.thumbnail" :alt="template.name" class="h-28 w-full object-cover" />
              <div class="p-3">
                <strong class="text-sm text-slate-900">{{ template.name }}</strong>
                <p class="mt-1 text-xs text-slate-500 line-clamp-2">{{ template.description }}</p>
                <div class="mt-3 flex gap-1">
                  <i v-for="shade in template.colorPreview" :key="shade" class="h-3 w-3 rounded-full" :style="{ backgroundColor: shade }" />
                </div>
              </div>
            </button>
          </div>
        </template>

        <template v-else-if="step === 3">
          <h2 class="text-lg font-bold">Alamat Subdomain Website</h2>
          <p class="mt-1 text-sm text-slate-500">Tentukan nama subdomain resmi untuk website sekolah Anda.</p>
          <div class="mx-auto mt-8 max-w-xl">
            <label class="text-xs font-semibold">Subdomain pilihan</label>
            <div class="mt-2 flex">
              <input v-model="subdomain" class="min-w-0 flex-1 rounded-l-xl border border-slate-200 p-3 font-mono" />
              <span class="rounded-r-xl border border-l-0 bg-slate-50 p-3 text-slate-500 font-mono">.sobat.com</span>
            </div>
            <p class="mt-3 rounded-xl bg-sky-50 p-3 text-xs text-sky-700 font-mono">
              Preview URL: http://localhost:5173/site/{{ subdomain }}
            </p>
          </div>
        </template>

        <div class="mt-8 flex justify-between border-t pt-5">
          <button
            class="rounded-xl border px-4 py-2.5 text-xs font-semibold disabled:opacity-30"
            :disabled="step === 1 || busy"
            @click="step--"
          >
            <ChevronLeft class="mr-1 inline h-4 w-4" />
            Kembali
          </button>

          <button
            v-if="step < 3"
            :disabled="busy"
            class="rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50 hover:bg-sky-700"
            @click="next"
          >
            Lanjutkan
            <ChevronRight class="ml-1 inline h-4 w-4" />
          </button>

          <button
            v-else
            :disabled="busy"
            class="rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50 hover:from-sky-600 hover:to-indigo-700"
            @click="finish"
          >
            <Sparkles class="mr-1 inline h-4 w-4" />
            {{ busy ? 'Membuat…' : 'Buat Website' }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
