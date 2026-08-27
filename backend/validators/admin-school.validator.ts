import { z } from 'zod'
import { subdomainValidator } from './subdomain.validator'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || undefined)

const optionalNpsn = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined)
  .pipe(z.string().regex(/^\d{8}$/, 'NPSN harus terdiri dari 8 digit').optional())

export const createAdminSchoolSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama sekolah wajib diisi').max(191),
    npsn: optionalNpsn,
    email: z.string().trim().toLowerCase().email('Format email tidak valid').max(191),
    phone: optionalText(50),
    address: optionalText(5_000),
    personInCharge: z.string().trim().min(2, 'Penanggung jawab wajib diisi').max(191),
    subdomain: subdomainValidator,
    templateId: z.coerce.number().int().positive().optional(),
    status: z.enum(['active', 'suspended', 'pending']).default('active'),
  })
  .strict()

export const updateAdminSchoolSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama sekolah wajib diisi').max(191),
    npsn: optionalNpsn,
    email: z.string().trim().toLowerCase().email('Format email tidak valid').max(191),
    phone: optionalText(50),
    address: optionalText(5_000),
    personInCharge: z.string().trim().min(2, 'Penanggung jawab wajib diisi').max(191),
    subdomain: subdomainValidator,
    city: optionalText(120),
    province: optionalText(120),
    status: z.enum(['active', 'suspended', 'pending']),
  })
  .strict()

export type CreateAdminSchoolInput = z.infer<typeof createAdminSchoolSchema>
export type UpdateAdminSchoolInput = z.infer<typeof updateAdminSchoolSchema>
