import { z } from 'zod'
export const idParamSchema = z.object({ id: z.coerce.number().int().positive().safe() })
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).default(''),
})
