<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, ExternalLink, Link2 } from 'lucide-vue-next'
import type { WebsitePage } from '@/types/page'
import type { SectionItem } from '@/types/section'
import type { LinkTarget } from '@/types/navigation'
import { resolveLinkTarget } from '@/utils/link-target'

const props = defineProps<{ modelValue: LinkTarget; pages: WebsitePage[]; sections: SectionItem[]; currentPageId?: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [target: LinkTarget] }>()
const type = computed(() => props.modelValue.type)
const currentSections = computed(() => props.sections.filter((section) => section.pageId === props.currentPageId))
const targetPageId = computed(() => 'pageId' in props.modelValue ? props.modelValue.pageId : props.currentPageId ?? props.pages[0]?.id ?? '')
const targetPageSections = computed(() => props.sections.filter((section) => section.pageId === targetPageId.value))
const resolution = computed(() => resolveLinkTarget(props.modelValue, { pages: props.pages, sections: props.sections }))

function changeType(event: Event): void {
  const next = (event.target as HTMLSelectElement).value as LinkTarget['type']
  const pageId = props.currentPageId ?? props.pages[0]?.id ?? ''
  const section = props.sections.find((item) => item.pageId === pageId)
  if (next === 'section') emit('update:modelValue', { type: 'section', sectionId: section?.id ?? '' })
  else if (next === 'page') emit('update:modelValue', { type: 'page', pageId })
  else if (next === 'page-section') emit('update:modelValue', { type: 'page-section', pageId, sectionId: section?.id ?? '' })
  else if (next === 'external') emit('update:modelValue', { type: 'external', url: 'https://', newTab: true })
  else emit('update:modelValue', { type: 'none' })
}
function updateField(field: string, value: string | boolean): void {
  emit('update:modelValue', { ...props.modelValue, [field]: value } as LinkTarget)
}
function updatePageSectionPage(pageId: string): void {
  const sectionId = props.sections.find((section) => section.pageId === pageId)?.id ?? ''
  emit('update:modelValue', { type: 'page-section', pageId, sectionId })
}
</script>

<template>
  <div class="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
    <p class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600"><Link2 class="h-3.5 w-3.5" />Tujuan Link</p>
    <label class="block font-semibold">Jenis Tujuan
      <select :value="type" class="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 font-normal" @change="changeType">
        <option value="none">Tanpa Aksi</option><option value="section">Section</option><option value="page">Halaman</option><option value="page-section">Halaman + Section</option><option value="external">External URL</option>
      </select>
    </label>
    <label v-if="modelValue.type === 'section'" class="block font-semibold">Section
      <select :value="modelValue.sectionId" class="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 font-normal" @change="updateField('sectionId', ($event.target as HTMLSelectElement).value)"><option value="">Pilih section</option><option v-for="section in currentSections" :key="section.id" :value="section.id">{{ section.title || section.type }}</option></select>
    </label>
    <label v-else-if="modelValue.type === 'page'" class="block font-semibold">Halaman
      <select :value="modelValue.pageId" class="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 font-normal" @change="updateField('pageId', ($event.target as HTMLSelectElement).value)"><option value="">Pilih halaman</option><option v-for="page in pages" :key="page.id" :value="page.id">{{ page.name }}</option></select>
    </label>
    <template v-else-if="modelValue.type === 'page-section'">
      <label class="block font-semibold">Halaman<select :value="modelValue.pageId" class="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 font-normal" @change="updatePageSectionPage(($event.target as HTMLSelectElement).value)"><option v-for="page in pages" :key="page.id" :value="page.id">{{ page.name }}</option></select></label>
      <label class="block font-semibold">Section<select :value="modelValue.sectionId" class="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 font-normal" @change="updateField('sectionId', ($event.target as HTMLSelectElement).value)"><option value="">Pilih section</option><option v-for="section in targetPageSections" :key="section.id" :value="section.id">{{ section.title || section.type }}</option></select></label>
    </template>
    <template v-else-if="modelValue.type === 'external'">
      <label class="block font-semibold">URL<input :value="modelValue.url" type="url" class="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 font-normal" placeholder="https://example.com" @input="updateField('url', ($event.target as HTMLInputElement).value)" /></label>
      <label class="flex items-center gap-2 font-normal"><input :checked="modelValue.newTab" type="checkbox" @change="updateField('newTab', ($event.target as HTMLInputElement).checked)" />Buka di tab baru</label>
    </template>
    <p v-if="!resolution.valid" class="flex items-center gap-1 rounded-lg bg-amber-50 p-2 text-[10px] text-amber-700"><AlertTriangle class="h-3.5 w-3.5" />Tujuan tidak ditemukan. Pilih target baru.</p>
    <p v-else class="flex items-center gap-1 break-all rounded-lg bg-white p-2 font-mono text-[10px] text-slate-500"><ExternalLink class="h-3 w-3 shrink-0" />{{ resolution.href }}</p>
  </div>
</template>
