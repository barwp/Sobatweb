import { ref } from 'vue'
import { defineStore } from 'pinia'
import { websiteService } from '@/services/website.service'
import type { LinkContext, LinkTarget, NavigationItem } from '@/types/navigation'
import { inferLegacyLinkTarget, resolveLinkTarget } from '@/utils/link-target'

export const useNavigationStore = defineStore('navigation', () => {
  const items = ref<NavigationItem[]>([])
  const loading = ref(false)
  const saving = ref(false)

  function hydrate(input: NavigationItem[], context: LinkContext): void {
    items.value = input.map((item) => ({ ...item, linkTarget: item.linkTarget?.type ? item.linkTarget : inferLegacyLinkTarget(item.url, context) }))
  }

  async function fetch(context: LinkContext): Promise<void> {
    loading.value = true
    try { hydrate((await websiteService.listNavigation()).data.data, context) }
    finally { loading.value = false }
  }

  async function create(label: string, linkTarget: LinkTarget, context: LinkContext): Promise<NavigationItem> {
    saving.value = true
    try {
      const resolution = resolveLinkTarget(linkTarget, context)
      const response = await websiteService.createNavigation({ label, linkTarget, url: resolution.href, target: resolution.newTab ? '_blank' : '_self' })
      const item = { ...response.data.data.item, order: items.value.length + 1 }
      items.value.push(item)
      return item
    } finally { saving.value = false }
  }

  async function update(id: string, patch: { label?: string; linkTarget?: LinkTarget }, context: LinkContext): Promise<void> {
    const index = items.value.findIndex((item) => item.id === id)
    if (index < 0) return
    const before = { ...items.value[index]! }
    const next = { ...before, ...patch }
    items.value[index] = next
    saving.value = true
    try {
      const resolution = resolveLinkTarget(next.linkTarget, context)
      await websiteService.updateNavigation(id, { label: next.label, linkTarget: next.linkTarget, url: resolution.href, target: resolution.newTab ? '_blank' : '_self' })
      next.url = resolution.href; next.target = resolution.newTab ? '_blank' : '_self'
    } catch (error) { items.value[index] = before; throw error }
    finally { saving.value = false }
  }

  async function remove(id: string): Promise<void> {
    const before = [...items.value]
    items.value = items.value.filter((item) => item.id !== id)
    try { await websiteService.removeNavigation(id) }
    catch (error) { items.value = before; throw error }
  }

  async function move(id: string, direction: 'up' | 'down'): Promise<void> {
    const from = items.value.findIndex((item) => item.id === id)
    const to = direction === 'up' ? from - 1 : from + 1
    if (from < 0 || to < 0 || to >= items.value.length) return
    const before = [...items.value]
    const [item] = items.value.splice(from, 1); if (!item) return
    items.value.splice(to, 0, item)
    items.value.forEach((entry, index) => { entry.order = index + 1 })
    try { await websiteService.reorderNavigation(items.value.map((entry) => entry.id)) }
    catch (error) { items.value = before; throw error }
  }

  return { items, loading, saving, hydrate, fetch, create, update, remove, move }
})
