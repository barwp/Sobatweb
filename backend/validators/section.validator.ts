import { z } from 'zod'

export const SECTION_TYPES = [
  'hero', 'about', 'statistics', 'programs', 'teachers', 'news', 'gallery',
  'vision_mission', 'facilities', 'extracurricular', 'achievements', 'agenda',
  'testimonials', 'partners', 'video', 'faq', 'cta', 'ppdb', 'contact', 'map',
  'social_media', 'footer',
] as const

const sectionType = z.enum(SECTION_TYPES)
const sectionAnchor = z.string().trim().toLowerCase().min(1).max(191)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Anchor harus berupa kebab-case')
const boundedJson = (limit: number, label: string) => z.record(z.string(), z.unknown()).refine(
  (value) => Buffer.byteLength(JSON.stringify(value), 'utf8') <= limit,
  `${label} terlalu besar`,
)
const contentObject = boundedJson(256 * 1024, 'Content')
const settingsObject = boundedJson(64 * 1024, 'Settings')

export const createSectionSchema = z.object({
  type: sectionType,
  anchor: sectionAnchor.optional(),
  title: z.string().max(255).default(''),
  subtitle: z.string().max(5000).nullable().optional(),
  content: contentObject.default({}),
  settings: settingsObject.default({}),
  hidden: z.boolean().optional().default(false),
}).strict()

export const updateSectionSchema = z.object({
  anchor: sectionAnchor.optional(),
  title: z.string().max(255).optional(),
  subtitle: z.string().max(5000).nullable().optional(),
  content: contentObject.optional(),
  settings: settingsObject.optional(),
  hidden: z.boolean().optional(),
  sortOrder: z.number().int().positive().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Tidak ada perubahan')

export const reorderSectionsSchema = z.object({
  ids: z.array(z.union([z.string().regex(/^\d+$/), z.number().int().positive()])).min(1).max(200),
}).strict()

export const moveSectionSchema = z.object({ direction: z.enum(['up', 'down']) }).strict()
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>
