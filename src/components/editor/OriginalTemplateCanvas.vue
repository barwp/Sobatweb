<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { WebsiteTheme } from '@/services/website.service'

export type TemplateTextEdits = Record<string, string>
export type TemplateAssetEdits = TemplateTextEdits

const props = withDefaults(defineProps<{
  theme: WebsiteTheme
  edits?: TemplateTextEdits
  editable?: boolean
  height?: string
}>(), { edits: () => ({}), editable: false, height: 'calc(100vh - 10rem)' })

const emit = defineEmits<{
  edit: [payload: { key: string; value: string }]
  select: [payload: { key: string; value: string; tag: string }]
  selectImage: [payload: { key: string; value: string; alt: string; tag: string }]
  selectLink: [payload: { key: string; value: string; label: string }]
}>()
const frame = ref<HTMLIFrameElement | null>(null)
let mutationObserver: MutationObserver | null = null
let cleanupListeners: Array<() => void> = []

const templateUrls: Record<string, string> = {
  'luma-academy': '/template-previews/luma-interaktif-1/index.html',
  'luma-madrasah': '/template-previews/luma-interaktif-2/index.html',
  'luma-alhikmah': '/template-previews/luma-interaktif-3/index.html',
}
const templateUrl = computed(() => templateUrls[props.theme.templateVariant ?? ''] ?? '')

function clearBridge(): void {
  mutationObserver?.disconnect()
  mutationObserver = null
  cleanupListeners.forEach((cleanup) => cleanup())
  cleanupListeners = []
}

function elementKey(element: HTMLElement, document: Document): string {
  const parts: string[] = []
  let current: HTMLElement | null = element
  while (current && current !== document.body) {
    const tag = current.tagName.toLowerCase()
    const siblings = current.parentElement
      ? [...current.parentElement.children].filter((sibling) => sibling.tagName === current?.tagName)
      : []
    parts.unshift(`${tag}:nth-of-type(${Math.max(1, siblings.indexOf(current) + 1)})`)
    current = current.parentElement
  }
  return `body>${parts.join('>')}`
}

function textFingerprint(value: string): string {
  let hash = 2166136261
  for (const character of value) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

function semanticElementKey(element: HTMLElement, occurrence: number): string {
  const scope = element.closest<HTMLElement>('[id]')?.id || 'document'
  const text = element.innerText.replace(/\s+/g, ' ').trim()
  return `text:${scope}:${element.tagName.toLowerCase()}:${textFingerprint(text)}:${occurrence}`
}

type TemplateImageElement = HTMLImageElement | HTMLVideoElement

function imageSource(element: TemplateImageElement): string {
  return element.tagName === 'VIDEO' ? element.getAttribute('poster') ?? '' : element.getAttribute('src') ?? ''
}

function setImageSource(element: TemplateImageElement, value: string): void {
  if (element.tagName === 'VIDEO') element.setAttribute('poster', value)
  else element.setAttribute('src', value)
}

function resolvedImageSource(element: TemplateImageElement): string {
  return element.tagName === 'VIDEO'
    ? (element as HTMLVideoElement).poster
    : (element as HTMLImageElement).currentSrc || (element as HTMLImageElement).src
}

function semanticImageKey(element: TemplateImageElement, source: string, occurrence: number): string {
  const scope = element.closest<HTMLElement>('[id]')?.id || 'document'
  return `image:${scope}:${element.tagName.toLowerCase()}:${textFingerprint(source)}:${occurrence}`
}

function semanticLinkKey(element: HTMLAnchorElement, source: string, label: string, occurrence: number): string {
  const scope = element.closest<HTMLElement>('[id]')?.id || 'document'
  return `link:${scope}:a:${textFingerprint(`${label}|${source}`)}:${occurrence}`
}

function setLinkTarget(element: HTMLAnchorElement, value: string): void {
  element.setAttribute('href', value)
  if (/^https?:\/\//i.test(value)) {
    element.target = '_blank'
    element.rel = 'noopener noreferrer'
  }
}

function installBridge(): void {
  clearBridge()
  const document = frame.value?.contentDocument
  if (!document?.body) return

  const style = document.createElement('style')
  style.dataset.sobatwebEditor = 'true'
  style.textContent = props.editable
    ? '[data-sobatweb-editable="true"]{cursor:text}[data-sobatweb-editable="true"]:hover{outline:2px dashed #0ea5e9;outline-offset:3px}[data-sobatweb-editable="true"]:focus{outline:2px solid #0284c7;outline-offset:3px}[data-sobatweb-image-editable="true"],[data-sobatweb-link-editable="true"]{cursor:pointer!important;pointer-events:auto!important}[data-sobatweb-image-editable="true"]:hover{outline:3px dashed #f59e0b;outline-offset:3px;filter:brightness(.92)}[data-sobatweb-image-selected="true"]{outline:3px solid #f59e0b!important;outline-offset:3px}[data-sobatweb-link-editable="true"]:hover{outline:3px dashed #10b981;outline-offset:3px}[data-sobatweb-link-selected="true"]{outline:3px solid #10b981!important;outline-offset:3px}'
    : ''
  document.head.appendChild(style)
  cleanupListeners.push(() => style.remove())

  const wired = new WeakSet<HTMLElement>()
  const wiredImages = new WeakSet<TemplateImageElement>()
  const wiredLinks = new WeakSet<HTMLAnchorElement>()
  const wireEditableElements = () => {
    const candidates = [...document.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6,p,a,button,li,label')]
      .filter((element) => element.innerText.trim() && !element.querySelector('h1,h2,h3,h4,h5,h6,p,li'))
    const occurrences = new Map<string, number>()
    for (const element of candidates) {
      const scope = element.closest<HTMLElement>('[id]')?.id || 'document'
      const occurrenceGroup = element.dataset.sobatwebOriginalGroup
        ?? `${scope}:${element.tagName}:${element.innerText.replace(/\s+/g, ' ').trim()}`
      element.dataset.sobatwebOriginalGroup = occurrenceGroup
      const occurrence = (occurrences.get(occurrenceGroup) ?? 0) + 1
      occurrences.set(occurrenceGroup, occurrence)
      const key = element.dataset.sobatwebEditKey ?? semanticElementKey(element, occurrence)
      const legacyKey = elementKey(element, document)
      element.dataset.sobatwebEditKey = key
      const savedValue = props.edits[key] ?? props.edits[legacyKey]
      if (typeof savedValue === 'string' && element.innerText !== savedValue) element.innerText = savedValue
      if (wired.has(element)) continue
      wired.add(element)
      if (!props.editable) continue

      element.dataset.sobatwebEditable = 'true'
      element.contentEditable = 'true'
      element.spellcheck = false
      const preventNavigation = (event: Event) => {
        if (element.tagName === 'A' || element.tagName === 'BUTTON') event.preventDefault()
      }
      const selectText = () => emit('select', { key, value: element.innerText.trim(), tag: element.tagName.toLowerCase() })
      const saveText = () => {
        const value = element.innerText.trim()
        emit('edit', { key, value })
        emit('select', { key, value, tag: element.tagName.toLowerCase() })
      }
      element.addEventListener('click', preventNavigation)
      element.addEventListener('click', selectText)
      element.addEventListener('focus', selectText)
      element.addEventListener('input', saveText)
      element.addEventListener('blur', saveText)
      cleanupListeners.push(() => {
        element.removeEventListener('click', preventNavigation)
        element.removeEventListener('click', selectText)
        element.removeEventListener('focus', selectText)
        element.removeEventListener('input', saveText)
        element.removeEventListener('blur', saveText)
      })
    }

    const imageCandidates = [...document.querySelectorAll<TemplateImageElement>('img,video[poster]')]
      .filter((element) => imageSource(element).trim())
    const imageOccurrences = new Map<string, number>()
    for (const element of imageCandidates) {
      const originalSource = element.dataset.sobatwebOriginalImage ?? imageSource(element)
      element.dataset.sobatwebOriginalImage = originalSource
      const scope = element.closest<HTMLElement>('[id]')?.id || 'document'
      const occurrenceGroup = `${scope}:${element.tagName}:${originalSource}`
      const occurrence = (imageOccurrences.get(occurrenceGroup) ?? 0) + 1
      imageOccurrences.set(occurrenceGroup, occurrence)
      const key = element.dataset.sobatwebImageKey ?? semanticImageKey(element, originalSource, occurrence)
      element.dataset.sobatwebImageKey = key
      const savedValue = props.edits[key]
      if (typeof savedValue === 'string' && imageSource(element) !== savedValue) setImageSource(element, savedValue)
      if (wiredImages.has(element)) continue
      wiredImages.add(element)
      if (!props.editable) continue

      element.dataset.sobatwebImageEditable = 'true'
      const selectImage = (event: Event) => {
        event.preventDefault()
        event.stopPropagation()
        document.querySelectorAll<HTMLElement>('[data-sobatweb-image-selected="true"]').forEach((selected) => delete selected.dataset.sobatwebImageSelected)
        document.querySelectorAll<HTMLElement>('[data-sobatweb-link-selected="true"]').forEach((selected) => delete selected.dataset.sobatwebLinkSelected)
        element.dataset.sobatwebImageSelected = 'true'
        emit('selectImage', {
          key,
          value: resolvedImageSource(element),
          alt: element.tagName === 'IMG' ? element.getAttribute('alt') ?? '' : 'Poster video',
          tag: element.tagName.toLowerCase(),
        })
      }
      element.addEventListener('click', selectImage, true)
      cleanupListeners.push(() => element.removeEventListener('click', selectImage, true))
    }

    const linkCandidates = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')]
      .filter((element) => Boolean(element.getAttribute('aria-label')) || !element.innerText.trim())
    const linkOccurrences = new Map<string, number>()
    for (const element of linkCandidates) {
      const originalSource = element.dataset.sobatwebOriginalLink ?? element.getAttribute('href') ?? '#'
      const label = element.getAttribute('aria-label')?.trim() || element.getAttribute('title')?.trim() || 'Ikon sosial media'
      element.dataset.sobatwebOriginalLink = originalSource
      const scope = element.closest<HTMLElement>('[id]')?.id || 'document'
      const occurrenceGroup = `${scope}:${label}:${originalSource}`
      const occurrence = (linkOccurrences.get(occurrenceGroup) ?? 0) + 1
      linkOccurrences.set(occurrenceGroup, occurrence)
      const key = element.dataset.sobatwebLinkKey ?? semanticLinkKey(element, originalSource, label, occurrence)
      element.dataset.sobatwebLinkKey = key
      const savedValue = props.edits[key]
      if (typeof savedValue === 'string' && element.getAttribute('href') !== savedValue) setLinkTarget(element, savedValue)
      if (wiredLinks.has(element)) continue
      wiredLinks.add(element)
      if (!props.editable) continue

      element.dataset.sobatwebLinkEditable = 'true'
      const selectLink = (event: Event) => {
        event.preventDefault()
        event.stopPropagation()
        document.querySelectorAll<HTMLElement>('[data-sobatweb-link-selected="true"]').forEach((selected) => delete selected.dataset.sobatwebLinkSelected)
        document.querySelectorAll<HTMLElement>('[data-sobatweb-image-selected="true"]').forEach((selected) => delete selected.dataset.sobatwebImageSelected)
        element.dataset.sobatwebLinkSelected = 'true'
        emit('selectLink', { key, value: element.getAttribute('href') ?? '', label })
      }
      element.addEventListener('click', selectLink, true)
      cleanupListeners.push(() => element.removeEventListener('click', selectLink, true))
    }
  }
  wireEditableElements()
  mutationObserver = new MutationObserver(() => wireEditableElements())
  mutationObserver.observe(document.body, { childList: true, subtree: true })

  const stopLinks = (event: Event) => {
    const target = event.target as HTMLElement | null
    if (props.editable && target?.closest('a')) event.preventDefault()
  }
  document.addEventListener('click', stopLinks, true)
  cleanupListeners.push(() => document.removeEventListener('click', stopLinks, true))

  window.setTimeout(wireEditableElements, 300)
  window.setTimeout(wireEditableElements, 1200)
}

async function onLoad(): Promise<void> {
  await nextTick()
  frame.value?.contentWindow?.scrollTo({ top: 0, left: 0 })
  installBridge()
}

watch(() => props.editable, () => installBridge())
watch(() => props.edits, (edits) => {
  const document = frame.value?.contentDocument
  if (!document?.body) return
  for (const element of document.querySelectorAll<HTMLElement>('[data-sobatweb-edit-key]')) {
    const value = edits[element.dataset.sobatwebEditKey ?? ''] ?? edits[elementKey(element, document)]
    if (typeof value === 'string' && element.innerText !== value) element.innerText = value
  }
  for (const element of document.querySelectorAll<TemplateImageElement>('[data-sobatweb-image-key]')) {
    const value = edits[element.dataset.sobatwebImageKey ?? '']
    if (typeof value === 'string' && imageSource(element) !== value) setImageSource(element, value)
  }
  for (const element of document.querySelectorAll<HTMLAnchorElement>('[data-sobatweb-link-key]')) {
    const value = edits[element.dataset.sobatwebLinkKey ?? '']
    if (typeof value === 'string' && element.getAttribute('href') !== value) setLinkTarget(element, value)
  }
}, { deep: true })

onBeforeUnmount(clearBridge)
</script>

<template>
  <iframe
    v-if="templateUrl"
    ref="frame"
    :key="templateUrl"
    :src="templateUrl"
    title="Template website"
    class="block min-h-[640px] w-full border-0 bg-white"
    :style="{ height: props.height }"
    @load="onLoad"
  />
</template>
