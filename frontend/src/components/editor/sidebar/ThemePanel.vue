<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ExternalLink, LoaderCircle } from 'lucide-vue-next'
import { websiteService, type WebsiteTemplate, type WebsiteTheme } from '@/services/website.service'

defineProps<{ theme: WebsiteTheme; status: string }>()
const emit = defineEmits<{ selectTemplate: [template: WebsiteTemplate] }>()
const templates = ref<WebsiteTemplate[]>([])
const loading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try { templates.value = (await websiteService.listTemplates()).data.data }
  catch { loadError.value = 'Template tidak dapat dimuat. Coba muat ulang editor.' }
  finally { loading.value = false }
})
</script>
<template>
  <div class="space-y-4 text-xs">
    <div>
      <h4 class="font-bold uppercase tracking-wider text-slate-800">Template Website</h4>
      <p class="mt-0.5 text-[11px] text-slate-400">Pilih salah satu template Luma. Desain di canvas langsung mengikuti template pilihan.</p>
    </div>

    <p v-if="loading" class="flex items-center gap-2 py-5 text-slate-400"><LoaderCircle class="h-4 w-4 animate-spin" />Memuat template...</p>
    <p v-else-if="loadError" class="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-600">{{ loadError }}</p>
    <div v-else class="space-y-3">
      <article v-for="template in templates" :key="template.id" class="overflow-hidden rounded-xl border bg-white transition-all" :class="theme.templateVariant === template.defaultTheme.templateVariant ? 'border-sky-500 ring-2 ring-sky-500/20' : 'border-slate-200 hover:border-slate-300'">
        <button class="block w-full text-left" @click="emit('selectTemplate', template)">
          <img v-if="template.thumbnail" :src="template.thumbnail" :alt="`Preview ${template.name}`" class="h-24 w-full object-cover object-top" />
          <div v-else class="h-16" :style="{ background: `linear-gradient(135deg, ${template.colorPreview?.[0] ?? '#0f4c81'}, ${template.colorPreview?.[1] ?? '#f6c453'})` }" />
          <div class="p-3">
            <div class="flex items-start justify-between gap-2"><div><strong class="block text-sm text-slate-800">{{ template.name }}</strong><span class="mt-0.5 block text-[10px] text-slate-400">{{ template.category }}</span></div><span v-if="theme.templateVariant === template.defaultTheme.templateVariant" class="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">Dipakai</span></div>
            <p class="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{{ template.description }}</p>
            <span class="mt-2 flex gap-1"><i v-for="color in template.colorPreview" :key="color" class="h-3.5 w-3.5 rounded-full border border-black/10" :style="{ backgroundColor: color }" /></span>
          </div>
        </button>
        <a v-if="template.previewUrl" :href="template.previewUrl" target="_blank" rel="noopener" class="flex items-center gap-1 border-t border-slate-100 px-3 py-2 text-[11px] font-medium text-sky-700 hover:bg-sky-50"><ExternalLink class="h-3 w-3" />Lihat desain asli</a>
      </article>
    </div>
    <p class="text-[10px] text-slate-400">Status: {{ status }}</p>
  </div>
</template>
