import { z } from 'zod'

export const supportedTimezones = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'] as const
export const timezoneSchema = z.enum(supportedTimezones, { error: 'Zona waktu tidak didukung' })
export type SupportedTimezone = z.infer<typeof timezoneSchema>
