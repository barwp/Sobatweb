import { z } from 'zod'

const slug = z.preprocess(
  (value) => typeof value === 'string' ? value.trim().toLowerCase().replace(/^\/+|\/+$/g, '') : value,
  z.string().min(1, 'Slug wajib diisi').max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug harus berupa kebab-case'),
)

export const createPageSchema = z.object({
  name: z.string().trim().min(1, 'Nama halaman wajib diisi').max(191),
  slug,
  template: z.enum(['empty', 'standard', 'profile', 'program']).optional().default('empty'),
  addToNavigation: z.boolean().optional().default(false),
}).strict()

export const updatePageSchema = z.object({
  name: z.string().trim().min(1, 'Nama halaman wajib diisi').max(191).optional(),
  slug: slug.optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Tidak ada perubahan')

export type CreatePageInput = z.infer<typeof createPageSchema>
export type UpdatePageInput = z.infer<typeof updatePageSchema>
