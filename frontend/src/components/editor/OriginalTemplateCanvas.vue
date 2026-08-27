<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { WebsiteTheme } from '@/services/website.service'
import type { WebsitePage } from '@/types/page'
import type { SectionItem, SectionType } from '@/types/section'
import type { LinkTarget, NavigationItem } from '@/types/navigation'
import { inferLegacyLinkTarget, resolveLinkTarget } from '@/utils/link-target'

export type TemplateTextEdits = Record<string, string>
export type TemplateLinkEdits = Record<string, LinkTarget>
type TemplateImageElement = HTMLImageElement | HTMLVideoElement
type TemplateLinkElement = HTMLAnchorElement | HTMLButtonElement

const props = withDefaults(defineProps<{
  theme: WebsiteTheme; edits?: TemplateTextEdits; links?: TemplateLinkEdits
  pages?: WebsitePage[]; sections?: SectionItem[]; navigation?: NavigationItem[]
  currentPageId?: string | null; selectedSectionId?: string | null
  editable?: boolean; height?: string; hashAnchor?: string
}>(), { edits: () => ({}), links: () => ({}), pages: () => [], sections: () => [], navigation: () => [], currentPageId: null, selectedSectionId: null, editable: false, height: 'calc(100vh - 10rem)', hashAnchor: '' })

import type { SectionPreset } from '@/data/section-presets'
import { SECTION_PRESETS } from '@/data/section-presets'

const emit = defineEmits<{
  edit: [payload: { key: string; value: string }]
  select: [payload: { key: string; value: string; tag: string }]
  selectImage: [payload: { key: string; value: string; alt: string; tag: string }]
  selectLink: [payload: { key: string; value: string; label: string; target: LinkTarget; kind: 'button' | 'navigation' | 'link'; navigationId?: string }]
  selectSection: [sectionId: string]
  navigate: [target: LinkTarget]
  autoPopulateSections: [presets: SectionPreset[]]
}>()
const frame = ref<HTMLIFrameElement | null>(null)
let mutationObserver: MutationObserver | null = null
let cleanupListeners: Array<() => void> = []
let syncingStructure = false
let hasEmittedAutoPopulate = false
let isInlineTyping = false

const templateUrls: Record<string, string> = {
  'luma-academy': '/template-previews/luma-interaktif-1/index.html',
  'luma-madrasah': '/template-previews/luma-interaktif-2/index.html',
  'luma-alhikmah': '/template-previews/luma-interaktif-3/index.html',
}
const templateUrl = computed(() => templateUrls[props.theme.templateVariant ?? ''] ?? '')
const linkContext = computed(() => ({ pages: props.pages, sections: props.sections }))

const sectionsStructureKey = computed(() => {
  return props.sections.map((s) => `${s.id}:${s.sortOrder}:${s.hidden}:${s.type}`).join('|')
})

watch(() => [props.currentPageId, props.theme.templateVariant, props.sections.length], () => {
  if (!props.sections.length) hasEmittedAutoPopulate = false
})

function clearBridge(): void {
  mutationObserver?.disconnect(); mutationObserver = null
  cleanupListeners.forEach((cleanup) => cleanup()); cleanupListeners = []
}

function fingerprint(value: string): string {
  let hash = 2166136261
  for (const character of value) { hash ^= character.charCodeAt(0); hash = Math.imul(hash, 16777619) }
  return (hash >>> 0).toString(36)
}

function elementKey(element: HTMLElement, document: Document): string {
  const parts: string[] = []; let current: HTMLElement | null = element
  while (current && current !== document.body) {
    const siblings = current.parentElement ? [...current.parentElement.children].filter((item) => item.tagName === current?.tagName) : []
    parts.unshift(`${current.tagName.toLowerCase()}:nth-of-type(${Math.max(1, siblings.indexOf(current) + 1)})`); current = current.parentElement
  }
  return `body>${parts.join('>')}`
}

function semanticKey(prefix: 'text' | 'image' | 'link', element: HTMLElement, original: string, occurrence: number): string {
  const scope = element.closest<HTMLElement>('[data-section-id],[id]')?.dataset.sectionId || element.closest<HTMLElement>('[id]')?.id || 'document'
  return `${prefix}:${scope}:${element.tagName.toLowerCase()}:${fingerprint(original)}:${occurrence}`
}

function imageSource(element: TemplateImageElement): string { return element.tagName === 'VIDEO' ? element.getAttribute('poster') ?? '' : element.getAttribute('src') ?? '' }
function setImageSource(element: TemplateImageElement, value: string): void { if (element.tagName === 'VIDEO') element.setAttribute('poster', value); else element.setAttribute('src', value) }
function resolvedImageSource(element: TemplateImageElement): string { return element.tagName === 'VIDEO' ? (element as HTMLVideoElement).poster : (element as HTMLImageElement).currentSrc || (element as HTMLImageElement).src }

function detectSectionType(element: HTMLElement): SectionType | null {
  const id = (element.dataset.sobatwebOriginalId ?? element.id ?? '').toLowerCase()
  const text = (element.textContent ?? '').replace(/\s+/g, ' ').toLowerCase()
  if (element.tagName === 'FOOTER' || id.includes('footer')) return 'footer'
  if (id.includes('hero') || id.includes('beranda') || /sekolah terbaik|generasi berakhlak|selamat datang/.test(text.slice(0, 180))) return 'hero'
  if (id.includes('tentang') || id.includes('about') || text.includes('tentang kami') || text.includes('profil sekolah')) return 'about'
  if (id.includes('fasilitas') || id.includes('facilities') || text.includes('fasilitas kami') || text.includes('fasilitas')) return 'facilities'
  if (id.includes('program') || id.includes('programs') || /program akademik|program unggulan|layanan unggulan/.test(text)) return 'programs'
  if (id.includes('guru') || id.includes('teachers') || id.includes('tim') || text.includes('tim kami') || text.includes('tenaga pengajar')) return 'teachers'
  if (id.includes('berita') || id.includes('news') || text.includes('kabar terbaru') || text.includes('berita')) return 'news'
  if (id.includes('galeri') || id.includes('gallery') || text.includes('galeri sekolah') || text.includes('galeri aktivitas')) return 'gallery'
  if (id.includes('testimoni') || id.includes('testimonials') || text.includes('testimoni')) return 'testimonials'
  if (id.includes('cta') || /siap memberikan|daftar sekarang|pendaftaran tahun ajaran|mari mulai kolaborasi/.test(text)) return 'cta'
  if (id.includes('prestasi') || id.includes('achievements') || /mengapa pilih|membuat kami berbeda|pencapaian kami/.test(text)) return 'achievements'
  if (id.includes('statistik') || id.includes('statistics') || (/siswa aktif|tingkat kelulusan|tahun berdiri/.test(text) && text.length < 500)) return 'statistics'
  if (id.includes('kontak') || id.includes('contact') || text.includes('hubungi kami')) return 'contact'
  if (id.includes('faq') || text.includes('faq') || text.includes('pertanyaan umum')) return 'faq'
  if (id.includes('visi') || id.includes('mission') || text.includes('visi misi')) return 'vision_mission'
  return null
}

function syncSections(document: Document): void {
  syncingStructure = true
  try {
    document.querySelectorAll<HTMLElement>('[data-sobatweb-section-clone="true"]').forEach((node) => node.remove())
    const originals = [...document.querySelectorAll<HTMLElement>('main > section, footer')]
    const templates = new Map<SectionType, HTMLElement[]>()
    for (const node of originals) {
      if (node.dataset.sobatwebOriginalId === undefined) node.dataset.sobatwebOriginalId = node.id
      const type = (node.dataset.sobatwebSectionType as SectionType | undefined) ?? detectSectionType(node)
      if (!type) continue
      node.dataset.sobatwebSectionType = type
      delete node.dataset.sectionId
      node.removeAttribute('aria-selected')
      templates.set(type, [...(templates.get(type) ?? []), node])
    }

    const existingTypes = new Set(props.sections.map((s) => s.type === 'contact' && !(templates.get('contact')?.length) ? 'footer' : s.type))
    const missingPresets: SectionPreset[] = []

    for (const node of originals) {
      const type = (node.dataset.sobatwebSectionType as SectionType | undefined) ?? detectSectionType(node) ?? 'about'
      if (!existingTypes.has(type)) {
        const preset = SECTION_PRESETS.find((p) => p.type === type) ?? SECTION_PRESETS.find((p) => p.type === 'about')!
        const rawTitle = (node.querySelector('h1, h2, h3')?.textContent ?? '').replace(/\s+/g, ' ').trim()
        const title = type === 'footer' ? 'Footer Website' : (rawTitle && rawTitle.length <= 60 && !rawTitle.toLowerCase().includes('menu cepat') ? rawTitle : preset.name)
        missingPresets.push({
          ...preset,
          defaultData: {
            ...preset.defaultData,
            type,
            title,
          },
        })
      }
    }

    if (props.editable && !hasEmittedAutoPopulate && missingPresets.length > 0) {
      hasEmittedAutoPopulate = true
      emit('autoPopulateSections', missingPresets)
    }

    for (const node of originals) {
      const nodeType = node.dataset.sobatwebSectionType as SectionType | undefined
      if (nodeType && !existingTypes.has(nodeType)) {
        if (node.style.display === 'none') node.style.display = ''
      } else {
        if (node.style.display !== 'none') node.style.display = 'none'
      }
    }

    const usage = new Map<SectionType, number>()
    const nodesById = new Map<string, HTMLElement>()
    for (const section of [...props.sections].sort((a, b) => a.sortOrder - b.sortOrder)) {
      const preferredType = section.type === 'contact' && !(templates.get('contact')?.length) ? 'footer' : section.type
      const pool = templates.get(preferredType)
      if (!pool?.length) continue
      const index = usage.get(preferredType) ?? 0
      const source = pool[Math.min(index, pool.length - 1)]!
      const node = index < pool.length ? source : (source.cloneNode(true) as HTMLElement)
      if (node !== source) {
        node.dataset.sobatwebSectionClone = 'true'
        source.parentElement?.insertBefore(node, source.nextSibling)
      }
      usage.set(preferredType, index + 1)
      const nextDisplay = section.hidden ? 'none' : ''
      if (node.style.display !== nextDisplay) node.style.display = nextDisplay
      if (node.id !== section.anchor) node.id = section.anchor
      if (node.dataset.sectionId !== section.id) node.dataset.sectionId = section.id
      if (node.style.scrollMarginTop !== '5.5rem') node.style.scrollMarginTop = '5.5rem'
      const isSelected = String(props.selectedSectionId === section.id)
      if (node.getAttribute('aria-selected') !== isSelected) node.setAttribute('aria-selected', isSelected)
      nodesById.set(section.id, node)
      if (props.editable) {
        const select = (event: Event) => {
          if (!(event.target as HTMLElement).closest('[data-sobatweb-link-editable="true"],[data-sobatweb-image-editable="true"]')) {
            emit('selectSection', section.id)
          }
        }
        node.addEventListener('click', select)
        cleanupListeners.push(() => node.removeEventListener('click', select))
      }
    }
    const main = document.querySelector('main')
    if (main) {
      const expectedNodes = [...props.sections]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((s) => nodesById.get(s.id))
        .filter((n): n is HTMLElement => n !== undefined)

      const currentChildren = [...main.children]
      const needsReorder = expectedNodes.length !== currentChildren.length ||
        expectedNodes.some((node, i) => currentChildren[i] !== node)

      if (needsReorder) {
        for (const node of expectedNodes) {
          if (node.parentElement === main) main.appendChild(node)
        }
      }
    }
  } finally {
    syncingStructure = false
  }
}

function setResolvedLink(element: TemplateLinkElement, target: LinkTarget): void {
  const resolution = resolveLinkTarget(target, linkContext.value)
  if (element.tagName === 'A') {
    const anchor = element as HTMLAnchorElement
    if (anchor.getAttribute('href') !== resolution.href) anchor.setAttribute('href', resolution.href)
    const targetAttr = resolution.newTab ? '_blank' : '_self'
    if (anchor.target !== targetAttr) anchor.target = targetAttr
    const relAttr = resolution.newTab ? 'noopener noreferrer' : ''
    if (anchor.rel !== relAttr) anchor.rel = relAttr
  }
  const validStr = String(resolution.valid)
  if (element.dataset.sobatwebTargetValid !== validStr) element.dataset.sobatwebTargetValid = validStr
}

function syncNavigation(document: Document): void {
  if (!props.navigation.length || syncingStructure) return
  syncingStructure = true
  try {
    const anchors = [...document.querySelectorAll<HTMLAnchorElement>('nav a[href]')].filter((anchor, index) => index > 0 && anchor.innerText.trim())
    const used = new Set<string>()
    for (const [index, anchor] of anchors.entries()) {
      const originalLabel = anchor.dataset.sobatwebOriginalNavLabel ?? anchor.innerText.trim()
      if (!anchor.dataset.sobatwebOriginalNavLabel) anchor.dataset.sobatwebOriginalNavLabel = originalLabel
      const exact = props.navigation.find((item) => !used.has(item.id) && item.label.toLowerCase() === originalLabel.toLowerCase())
      const item = exact ?? props.navigation.find((entry) => !used.has(entry.id)) ?? props.navigation[index % props.navigation.length]
      if (!item) {
        if (anchor.style.display !== 'none') anchor.style.display = 'none'
        continue
      }
      used.add(item.id)
      if (anchor.style.display !== '') anchor.style.display = ''
      if (anchor.innerText !== item.label) anchor.innerText = item.label
      if (anchor.dataset.sobatwebNavigationId !== item.id) anchor.dataset.sobatwebNavigationId = item.id
      setResolvedLink(anchor, item.linkTarget)
    }
  } finally {
    syncingStructure = false
  }
}

function scrollToAnchor(anchor: string): void {
  if (!anchor) return
  frame.value?.contentDocument?.getElementById(anchor.replace(/^#/, ''))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let bridgeRetryTimer: ReturnType<typeof setTimeout> | null = null

function installBridge(): void {
  const activeEl = frame.value?.contentDocument?.activeElement
  if (isInlineTyping || (activeEl && activeEl.getAttribute('contenteditable') === 'true')) return

  const win = frame.value?.contentWindow
  const savedY = win ? (win.scrollY || win.pageYOffset || 0) : 0
  const savedX = win ? (win.scrollX || win.pageXOffset || 0) : 0

  clearBridge()
  if (bridgeRetryTimer) { clearTimeout(bridgeRetryTimer); bridgeRetryTimer = null }
  const document = frame.value?.contentDocument
  if (!document?.body) return

  const originalSections = document.querySelectorAll<HTMLElement>('main > section, footer')
  if (!originalSections.length) {
    bridgeRetryTimer = setTimeout(() => installBridge(), 150)
    return
  }

  syncSections(document)
  syncNavigation(document)

  const style = document.createElement('style')
  style.dataset.sobatwebEditor = 'true'
  style.textContent = 'html{scroll-behavior:smooth}[data-section-id]{scroll-margin-top:5.5rem}' + (props.editable ? '[data-section-id][aria-selected="true"]{outline:3px solid #0ea5e9!important;outline-offset:-3px}[data-sobatweb-editable="true"]{cursor:text}[data-sobatweb-editable="true"]:hover{outline:2px dashed #0ea5e9;outline-offset:3px}[data-sobatweb-image-editable="true"],[data-sobatweb-link-editable="true"]{cursor:pointer!important;pointer-events:auto!important}[data-sobatweb-image-editable="true"]:hover{outline:3px dashed #f59e0b;outline-offset:3px}[data-sobatweb-link-editable="true"]:hover{outline:3px dashed #10b981;outline-offset:3px}[data-sobatweb-link-selected="true"]{outline:3px solid #10b981!important;outline-offset:3px}' : '')
  document.head.appendChild(style)
  cleanupListeners.push(() => style.remove())

  const textOccurrences = new Map<string, number>()
  for (const element of document.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6,p,li,label')) {
    if (!element.innerText.trim() || element.querySelector('h1,h2,h3,h4,h5,h6,p,li')) continue
    const original = element.dataset.sobatwebOriginalText ?? element.innerText.replace(/\s+/g, ' ').trim()
    element.dataset.sobatwebOriginalText = original
    const occurrence = (textOccurrences.get(original) ?? 0) + 1
    textOccurrences.set(original, occurrence)
    const key = element.dataset.sobatwebEditKey ?? semanticKey('text', element, original, occurrence)
    element.dataset.sobatwebEditKey = key
    const saved = props.edits[key] ?? props.edits[elementKey(element, document)]
    if (typeof saved === 'string' && element.innerText !== saved) element.innerText = saved
    if (!props.editable) continue
    element.dataset.sobatwebEditable = 'true'
    element.contentEditable = 'true'
    element.spellcheck = false

    const select = () => emit('select', { key, value: element.innerText, tag: element.tagName.toLowerCase() })
    const saveOnInput = () => {
      isInlineTyping = true
      const value = element.innerText
      emit('edit', { key, value })
    }
    const saveOnBlur = () => {
      isInlineTyping = false
      const value = element.innerText.trim()
      emit('edit', { key, value })
      select()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      event.stopPropagation()
      if (event.key === 'Enter') {
        const isSingleLine = /^h[1-6]$/i.test(element.tagName) || element.tagName === 'LABEL'
        if (isSingleLine) {
          event.preventDefault()
          element.blur()
        }
      }
    }

    element.addEventListener('click', select)
    element.addEventListener('focus', () => { isInlineTyping = true; select() })
    element.addEventListener('keydown', handleKeyDown)
    element.addEventListener('input', saveOnInput)
    element.addEventListener('blur', saveOnBlur)
    cleanupListeners.push(() => {
      element.removeEventListener('click', select)
      element.removeEventListener('focus', () => { isInlineTyping = true; select() })
      element.removeEventListener('keydown', handleKeyDown)
      element.removeEventListener('input', saveOnInput)
      element.removeEventListener('blur', saveOnBlur)
    })
  }

  const imageOccurrences = new Map<string, number>()
  for (const element of document.querySelectorAll<TemplateImageElement>('img,video[poster]')) {
    const original = element.dataset.sobatwebOriginalImage ?? imageSource(element)
    if (!original) continue
    element.dataset.sobatwebOriginalImage = original
    const occurrence = (imageOccurrences.get(original) ?? 0) + 1
    imageOccurrences.set(original, occurrence)
    const key = element.dataset.sobatwebImageKey ?? semanticKey('image', element, original, occurrence)
    element.dataset.sobatwebImageKey = key
    const saved = props.edits[key]
    if (typeof saved === 'string') setImageSource(element, saved)
    if (!props.editable) continue
    element.dataset.sobatwebImageEditable = 'true'
    const select = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
      emit('selectImage', { key, value: resolvedImageSource(element), alt: element.getAttribute('alt') ?? 'Poster video', tag: element.tagName.toLowerCase() })
    }
    element.addEventListener('click', select, true)
    cleanupListeners.push(() => element.removeEventListener('click', select, true))
  }

  const linkOccurrences = new Map<string, number>()
  for (const element of document.querySelectorAll<TemplateLinkElement>('a[href],button')) {
    const label = element.getAttribute('aria-label')?.trim() || element.getAttribute('title')?.trim() || element.innerText.trim() || 'Ikon sosial media'
    const legacyUrl = element.tagName === 'A' ? (element as HTMLAnchorElement).getAttribute('href') ?? '#' : '#'
    const original = element.dataset.sobatwebOriginalLink ?? `${label}|${legacyUrl}`
    element.dataset.sobatwebOriginalLink = original
    const navigationId = element.dataset.sobatwebNavigationId
    const occurrence = (linkOccurrences.get(original) ?? 0) + 1
    linkOccurrences.set(original, occurrence)
    const key = navigationId ? `navigation:${navigationId}` : element.dataset.sobatwebLinkKey ?? semanticKey('link', element, original, occurrence)
    element.dataset.sobatwebLinkKey = key
    const savedLabel = props.edits[key]
    if (typeof savedLabel === 'string' && element.innerText.trim() && element.innerText !== savedLabel) element.innerText = savedLabel
    const navigation = navigationId ? props.navigation.find((item) => item.id === navigationId) : undefined
    const configured = navigation?.linkTarget ?? props.links[key]
    const target = configured ?? inferLegacyLinkTarget(legacyUrl, linkContext.value, props.currentPageId, element.innerText.trim() || label)
    if (configured) setResolvedLink(element, target)
    const kind = navigationId ? 'navigation' : element.tagName === 'BUTTON' || element.className.toString().toLowerCase().includes('btn') ? 'button' : 'link'
    const click = (event: Event) => {
      if (props.editable) {
        event.preventDefault()
        event.stopPropagation()
        document.querySelectorAll<HTMLElement>('[data-sobatweb-link-selected="true"]').forEach((selected) => delete selected.dataset.sobatwebLinkSelected)
        element.dataset.sobatwebLinkSelected = 'true'
        emit('selectLink', { key, value: legacyUrl, label: element.innerText.trim() || label, target, kind, ...(navigationId ? { navigationId } : {}) })
        return
      }
      if (!configured && target.type === 'none') return
      if (target.type === 'external') {
        if (target.url && target.url.startsWith('/')) {
          event.preventDefault()
          event.stopPropagation()
          emit('navigate', { type: 'external', url: target.url })
        }
        return
      }
      event.preventDefault()
      event.stopPropagation()
      if (target.type === 'section') {
        const section = props.sections.find((item) => item.id === target.sectionId)
        if (section) scrollToAnchor(section.anchor)
      }
      emit('navigate', target)
    }
    element.addEventListener('click', click, true)
    cleanupListeners.push(() => element.removeEventListener('click', click, true))
    if (props.editable) element.dataset.sobatwebLinkEditable = 'true'
  }

  mutationObserver = new MutationObserver(() => {
    if (syncingStructure || isInlineTyping) return
    const activeEl = frame.value?.contentDocument?.activeElement
    if (activeEl && (activeEl.getAttribute('contenteditable') === 'true' || activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) return
    if (!document.querySelector('main > section')) installBridge()
    else syncNavigation(document)
  })
  mutationObserver.observe(document.body, { childList: true, subtree: true, attributes: false, characterData: false })

  if (win && Math.abs((win.scrollY || 0) - savedY) > 5 && !props.hashAnchor) {
    win.scrollTo(savedX, savedY)
  }

  if (props.hashAnchor) window.setTimeout(() => scrollToAnchor(props.hashAnchor), 100)
}

async function onLoad(): Promise<void> {
  await nextTick()
  installBridge()
  if (props.hashAnchor) scrollToAnchor(props.hashAnchor)
}
watch(() => props.editable, installBridge)
watch(
  () => [sectionsStructureKey.value, props.navigation, props.currentPageId, props.selectedSectionId],
  () => {
    if (isInlineTyping) return
    const activeEl = frame.value?.contentDocument?.activeElement
    if (activeEl && activeEl.getAttribute('contenteditable') === 'true') return
    installBridge()
  }
)
watch(() => props.hashAnchor, (anchor) => { if (anchor) scrollToAnchor(anchor) })
watch(() => props.edits, (edits) => {
  if (isInlineTyping) return
  const document = frame.value?.contentDocument; if (!document) return
  const activeEl = document.activeElement
  if (activeEl && activeEl.getAttribute('contenteditable') === 'true') return
  for (const element of document.querySelectorAll<HTMLElement>('[data-sobatweb-edit-key]')) {
    if (element === activeEl) continue
    const value = edits[element.dataset.sobatwebEditKey ?? '']
    if (typeof value === 'string' && element.innerText !== value) element.innerText = value
  }
  for (const element of document.querySelectorAll<TemplateImageElement>('[data-sobatweb-image-key]')) {
    const value = edits[element.dataset.sobatwebImageKey ?? '']; if (typeof value === 'string' && imageSource(element) !== value) setImageSource(element, value)
  }
}, { deep: true })
watch(() => props.links, installBridge, { deep: true })
onBeforeUnmount(clearBridge)
</script>

<template><iframe v-if="templateUrl" ref="frame" :key="templateUrl" :src="templateUrl" title="Template website" class="block min-h-[640px] w-full border-0 bg-white" :style="{ height: props.height }" @load="onLoad" /></template>
