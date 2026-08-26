<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, Sparkles } from 'lucide-vue-next'
import SectionRenderer from './SectionRenderer.vue'
import type { SectionItem } from '@/types'
import type { WebsiteTheme } from '@/services/website.service'

const props = defineProps<{ sections: SectionItem[]; theme: WebsiteTheme; editable?: boolean; selectedSectionId?: string | null }>()
const emit = defineEmits<{ select: [id: string]; update: [id: string, patch: Partial<Pick<SectionItem, 'title' | 'subtitle' | 'content'>>] }>()
const hero = computed(() => props.sections.find((section) => section.type === 'hero'))
const statistics = computed(() => props.sections.find((section) => section.type === 'statistics'))
const rest = computed(() => props.sections.filter((section) => section.type !== 'hero' && section.type !== 'statistics'))
const variant = computed(() => props.theme.templateVariant ?? 'luma-academy')
const content = computed<Record<string, unknown>>(() => hero.value?.content ?? {})
const text = (key: string, fallback = '') => typeof content.value[key] === 'string' ? content.value[key] : fallback
const statItems = computed<Record<string, unknown>[]>(() => Array.isArray(statistics.value?.content.items) ? statistics.value!.content.items.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object') : [])
function editHero(key: string, event: FocusEvent): void { if (props.editable && hero.value) emit('update', hero.value.id, { content: { ...hero.value.content, [key]: (event.target as HTMLElement).innerText.trim() } }) }
function preventEditorNavigation(event: MouseEvent): void { if (props.editable) event.preventDefault() }
</script>

<template>
  <template v-if="hero">
    <section class="luma-hero" :class="variant" :data-section-id="hero.id" @click="emit('select', hero.id)">
      <div class="luma-orb one" /><div class="luma-orb two" />
      <div class="relative mx-auto max-w-6xl px-6 py-24 text-center lg:py-32">
        <span class="luma-eyebrow" :contenteditable="editable" @blur="editHero('eyebrow', $event)"><Sparkles class="h-3.5 w-3.5" />{{ text('eyebrow', 'Sekolah unggulan') }}</span>
        <h1 :contenteditable="editable" class="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl" @blur="editHero('headline', $event)">{{ text('headline', hero.title) }}</h1>
        <p :contenteditable="editable" class="mx-auto mt-5 max-w-2xl text-base leading-relaxed opacity-80" @blur="editHero('description', $event)">{{ text('description', hero.subtitle ?? '') }}</p>
        <div class="mt-9 flex flex-wrap justify-center gap-3"><a href="#program" class="luma-primary" :contenteditable="editable" @click="preventEditorNavigation" @blur="editHero('buttonText', $event)">{{ text('buttonText', 'Jelajahi Program') }}<ArrowRight class="h-4 w-4" /></a><a href="#tentang" class="luma-secondary">Tentang Kami</a></div>
        <div v-if="statItems.length" class="mt-14 grid grid-cols-2 divide-x divide-white/20 border-t border-white/20 pt-7 sm:grid-cols-4"><div v-for="(item, index) in statItems" :key="String(item.id ?? index)" class="px-3"><strong class="block text-2xl sm:text-3xl">{{ item.value }}</strong><span class="mt-1 block text-xs opacity-70">{{ item.label }}</span></div></div>
      </div>
    </section>
  </template>
  <SectionRenderer v-for="section in rest" :key="section.id" :section="section" :selected="selectedSectionId === section.id" :theme="theme" :editable="editable" @select="emit('select', section.id)" @update="emit('update', section.id, $event)" />
</template>

<style scoped>
.luma-hero { position: relative; overflow: hidden; isolation: isolate; color: white; }
.luma-hero.luma-academy { background: linear-gradient(135deg,#0a1e3a,#1a3461 52%,#2563eb); }
.luma-hero.luma-madrasah { background: linear-gradient(135deg,#0f3460,#1a4b8a 58%,#2d70c9); }
.luma-hero.luma-alhikmah { color: #1c1a20; background: #f5eee8; }
.luma-orb { position: absolute; border-radius: 9999px; filter: blur(1px); opacity: .32; z-index: -1; }
.one { width: 26rem; height: 26rem; top: -12rem; left: -8rem; background: #60a5fa; }.two { width: 20rem; height: 20rem; bottom: -10rem; right: -4rem; background: #f6c453; }
.luma-alhikmah .one { background: #c9a84c; }.luma-alhikmah .two { background: #8b1e3f; }
.luma-alhikmah h1 { color:#5c1229; font-family: Georgia, 'Times New Roman', serif; }.luma-alhikmah .luma-eyebrow { color:#8b1e3f; border-color:#c9a84c; background:#fff8; }.luma-alhikmah .luma-secondary { border-color:#8b1e3f; color:#8b1e3f; }
.luma-eyebrow { display:inline-flex; align-items:center; gap:.4rem; padding:.45rem .8rem; border:1px solid rgb(255 255 255 / .3); border-radius:9999px; background:rgb(255 255 255 / .1); font-size:.75rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase; }
.luma-primary,.luma-secondary { display:inline-flex; align-items:center; gap:.5rem; border-radius:.75rem; padding:.85rem 1.15rem; font-size:.875rem; font-weight:700; }.luma-primary { background:white;color:#0f3460; }.luma-secondary{border:1px solid rgb(255 255 255 / .5);color:white;}
</style>
