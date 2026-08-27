import { z } from 'zod'
const email = z
  .string({ error: 'Email wajib diisi' })
  .trim()
  .min(1, 'Email wajib diisi')
  .toLowerCase()
  .email('Format email tidak valid')
  .max(191, 'Email maksimal 191 karakter')
const password = z
  .string({ error: 'Password wajib diisi' })
  .min(1, 'Password wajib diisi')
  .min(8, 'Password minimal 8 karakter')
  .max(72, 'Password maksimal 72 karakter')
export const loginSchema = z.object({ email, password }).strict()
export const registerSchema = z
  .object({
    schoolName: z
      .string({ error: 'Nama sekolah wajib diisi' })
      .trim()
      .min(1, 'Nama sekolah wajib diisi')
      .min(2, 'Nama sekolah minimal 2 karakter')
      .max(191, 'Nama sekolah maksimal 191 karakter'),
    npsn: z
      .string({ error: 'NPSN wajib diisi' })
      .trim()
      .min(1, 'NPSN wajib diisi')
      .regex(/^\d{8}$/, 'NPSN harus terdiri dari 8 digit'),
    personInCharge: z
      .string({ error: 'Penanggung jawab wajib diisi' })
      .trim()
      .min(1, 'Penanggung jawab wajib diisi')
      .min(2, 'Penanggung jawab minimal 2 karakter')
      .max(191, 'Penanggung jawab maksimal 191 karakter'),
    email,
    password,
  })
  .strict()
export const refreshSchema = z.object({ refreshToken: z.string().min(40).max(500) }).strict()
export const logoutSchema = refreshSchema
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
