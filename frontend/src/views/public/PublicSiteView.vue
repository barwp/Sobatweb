<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import api from '@/services/api'
import SectionRenderer from '@/components/editor/SectionRenderer.vue'
import OriginalTemplateCanvas, { type TemplateLinkEdits, type TemplateTextEdits } from '@/components/editor/OriginalTemplateCanvas.vue'
import type { ApiResponse, SectionItem } from '@/types'
import type { WebsitePage } from '@/types/page'
import type { WebsiteSeo, WebsiteTheme } from '@/services/website.service'
import type { LinkTarget, NavigationItem } from '@/types/navigation'

interface PublicSite {
  school: { name: string; description?: string | null }
  website: { subdomain: string; fullDomain: string }
  theme: WebsiteTheme
  seo: WebsiteSeo
  pages: WebsitePage[]
  sections: SectionItem[]
  navigation?: NavigationItem[]
}

const route = useRoute()
const router = useRouter()
const open = ref(false)
const site = ref<PublicSite | null>(null)
const loading = ref(true)
const error = ref('')
const subdomain = computed(() => String(route.params.subdomain ?? ''))
const activePage = computed(() => {
  const slug = typeof route.params.slug === 'string' ? route.params.slug : ''
  return site.value?.pages.find((page) => slug ? page.slug === slug : page.isHome) ?? site.value?.pages[0]
})
const pageSections = computed(() => site.value?.sections.filter((section) => section.pageId === activePage.value?.id) ?? [])
const templateCarrier = computed(() => pageSections.value[0] ?? site.value?.sections[0] ?? null)
const templateEdits = computed<TemplateTextEdits>(() => {
  const variant = site.value?.theme.templateVariant
  const allEdits = templateCarrier.value?.content.templateEdits
  if (!variant || !allEdits || typeof allEdits !== 'object' || Array.isArray(allEdits)) return {}
  const variantEdits = (allEdits as Record<string, unknown>)[variant]
  return variantEdits && typeof variantEdits === 'object' && !Array.isArray(variantEdits) ? variantEdits as TemplateTextEdits : {}
})
const templateLinks = computed<TemplateLinkEdits>(() => {
  const variant = site.value?.theme.templateVariant
  const allLinks = templateCarrier.value?.content.templateLinks
  if (!variant || !allLinks || typeof allLinks !== 'object' || Array.isArray(allLinks)) return {}
  const variantLinks = (allLinks as Record<string, unknown>)[variant]
  return variantLinks && typeof variantLinks === 'object' && !Array.isArray(variantLinks) ? variantLinks as TemplateLinkEdits : {}
})
const hashAnchor = computed(() => {
  const hash = route.hash || window.location.hash
  return hash ? hash.replace(/^#/, '') : ''
})
const themeStyle = computed(() => site.value ? { fontFamily: site.value.theme.fontFamily } : {})

async function load(): Promise<void> {
  loading.value = true; error.value = ''
  try { site.value = (await api.get<ApiResponse<PublicSite>>(`/public/sites/${subdomain.value}`, { params: { published: Date.now() } })).data.data }
  catch { error.value = 'Situs belum dipublish atau alamat tidak ditemukan.' }
  finally { loading.value = false }
}
function refreshPublishedSite(): void { if (document.visibilityState === 'visible') void load() }
function handlePublicNavigation(target: LinkTarget): void {
  if (!site.value) return
  if (target.type === 'page' || target.type === 'page-section') {
    const page = site.value.pages.find((p) => p.id === target.pageId)
    if (!page) return
    const section = target.type === 'page-section' ? site.value.sections.find((s) => s.id === target.sectionId) : undefined
    const pagePath = page.isHome ? `/site/${subdomain.value}` : `/site/${subdomain.value}/${page.slug}`
    const targetHash = section ? `#${section.anchor}` : ''
    void router.push(`${pagePath}${targetHash}`)
  }
}
watch(() => route.fullPath, () => void load(), { immediate: true })
onMounted(() => {
  window.addEventListener('focus', refreshPublishedSite)
  document.addEventListener('visibilitychange', refreshPublishedSite)
})
onBeforeUnmount(() => {
  window.removeEventListener('focus', refreshPublishedSite)
  document.removeEventListener('visibilitychange', refreshPublishedSite)
})
</script>

<template>
  <div v-if="loading" class="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Memuat website…</div>
  <div v-else-if="error" class="grid min-h-screen place-items-center bg-slate-50 p-6 text-center"><div><h1 class="text-xl font-bold text-slate-900">Website tidak tersedia</h1><p class="mt-2 text-sm text-slate-500">{{ error }}</p></div></div>
  <div v-else-if="site" class="min-h-screen bg-white text-slate-800" :style="themeStyle">
    <OriginalTemplateCanvas
      v-if="site.theme.templateVariant"
      :theme="site.theme"
      :edits="templateEdits"
      :links="templateLinks"
      :pages="site.pages"
      :sections="pageSections"
      :navigation="site.navigation"
      :current-page-id="activePage?.id"
      :hash-anchor="hashAnchor"
      :editable="false"
      height="calc(100vh - 2rem)"
      @navigate="handlePublicNavigation"
    />
    <template v-else>
      <header class="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur"><div class="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5"><RouterLink :to="`/site/${site.website.subdomain}`" class="min-w-0"><strong class="block truncate text-base">{{ site.school.name }}</strong><span class="block truncate text-xs text-slate-500">{{ site.school.description || 'Website resmi sekolah' }}</span></RouterLink><nav class="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex"><RouterLink v-for="page in site.pages" :key="page.id" :to="page.isHome ? `/site/${site.website.subdomain}` : `/site/${site.website.subdomain}/${page.slug}`" class="hover:text-sky-600">{{ page.name }}</RouterLink></nav><button class="p-2 md:hidden" @click="open = !open"><X v-if="open" class="h-5 w-5" /><Menu v-else class="h-5 w-5" /></button></div><nav v-if="open" class="space-y-2 border-t px-5 py-3 md:hidden"><RouterLink v-for="page in site.pages" :key="page.id" :to="page.isHome ? `/site/${site.website.subdomain}` : `/site/${site.website.subdomain}/${page.slug}`" class="block py-1.5 text-sm font-medium" @click="open = false">{{ page.name }}</RouterLink></nav></header>
      <main><SectionRenderer v-for="section in pageSections" :key="section.id" :section="section" :theme="site.theme" /></main>
      <footer class="bg-slate-950 px-6 py-7 text-center text-xs text-slate-400">© {{ new Date().getFullYear() }} {{ site.school.name }}.</footer>
    </template>
  </div>
</template>

