<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowDown, ArrowUp, Menu, Plus, Save, Trash2 } from 'lucide-vue-next'
import LinkTargetPicker from './LinkTargetPicker.vue'
import type { NavigationItem, LinkTarget } from '@/types/navigation'
import type { WebsitePage } from '@/types/page'
import type { SectionItem } from '@/types/section'

const props = defineProps<{ items: NavigationItem[]; pages: WebsitePage[]; sections: SectionItem[]; currentPageId: string | null; saving?: boolean }>()
const emit = defineEmits<{ add: [label: string, target: LinkTarget]; update: [id: string, label: string, target: LinkTarget]; remove: [id: string]; move: [id: string, direction: 'up' | 'down'] }>()
const selectedId = ref<string | null>(null)
const label = ref('')
const target = ref<LinkTarget>({ type: 'none' })
const selected = computed(() => props.items.find((item) => item.id === selectedId.value) ?? null)
watch(selected, (item) => { if (item) { label.value = item.label; target.value = structuredClone(item.linkTarget) } })
function select(item: NavigationItem): void { selectedId.value = item.id }
function add(): void { const value = label.value.trim(); if (!value) return; emit('add', value, target.value); label.value = ''; target.value = { type: 'none' }; selectedId.value = null }
function save(): void { if (selected.value && label.value.trim()) emit('update', selected.value.id, label.value.trim(), target.value) }
</script>

<template>
  <section class="space-y-3 rounded-xl border border-slate-200 p-3 text-xs">
    <h4 class="flex items-center gap-1.5 font-bold"><Menu class="h-3.5 w-3.5" />Navigasi</h4>
    <div class="space-y-1.5">
      <div v-for="(item,index) in items" :key="item.id" role="button" tabindex="0" class="flex w-full items-center gap-1 rounded-lg border px-2 py-1.5 text-left" :class="selectedId === item.id ? 'border-sky-400 bg-sky-50' : 'border-slate-200'" @click="select(item)" @keydown.enter.prevent="select(item)"><span class="min-w-0 flex-1 truncate">{{ item.label }}</span><span class="flex gap-0.5"><button :disabled="index === 0" title="Naik" @click.stop="emit('move', item.id, 'up')"><ArrowUp class="h-3 w-3" /></button><button :disabled="index === items.length - 1" title="Turun" @click.stop="emit('move', item.id, 'down')"><ArrowDown class="h-3 w-3" /></button><button title="Hapus" class="text-rose-500" @click.stop="emit('remove', item.id)"><Trash2 class="h-3 w-3" /></button></span></div>
    </div>
    <label class="block font-semibold">Label<input v-model="label" class="mt-1 w-full rounded-lg border border-slate-200 p-2 font-normal" placeholder="Nama menu" /></label>
    <LinkTargetPicker v-model="target" :pages="pages" :sections="sections" :current-page-id="currentPageId" />
    <button v-if="selected" :disabled="saving" class="w-full rounded-lg bg-sky-600 p-2 font-semibold text-white disabled:opacity-50" @click="save"><Save class="mr-1 inline h-3.5 w-3.5" />Simpan Menu</button>
    <button v-else :disabled="saving" class="w-full rounded-lg bg-sky-600 p-2 font-semibold text-white disabled:opacity-50" @click="add"><Plus class="mr-1 inline h-3.5 w-3.5" />Tambah Menu</button>
  </section>
</template>
