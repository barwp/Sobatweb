import { describe, expect, test } from 'bun:test'
import { createPageSchema, updatePageSchema } from '../validators/page.validator'
import { timezoneSchema } from '../validators/school.validator'
import { loginSchema, registerSchema } from '../validators/auth.validator'
import { idParamSchema, paginationSchema } from '../validators/common.validator'
import { subdomainValidator } from '../validators/subdomain.validator'
import { validationErrors } from '../middleware/validation.middleware'
import { createAdminSchoolSchema } from '../validators/admin-school.validator'
describe('validation hardening', () => {
  test('normalizes email and rejects mass assignment', () => {
    expect(loginSchema.parse({ email: '  TEST@EMAIL.COM ', password: 'password123' }).email).toBe(
      'test@email.com',
    )
    expect(
      loginSchema.safeParse({ email: 'a@b.com', password: 'password123', role: 'admin' }).success,
    ).toBeFalse()
  })
  test('password is 8-72 chars', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'short' }).success).toBeFalse()
    expect(
      loginSchema.safeParse({ email: 'a@b.com', password: 'x'.repeat(73) }).success,
    ).toBeFalse()
  })
  test('register requires eight digit NPSN', () => {
    expect(
      registerSchema.safeParse({
        schoolName: 'School',
        personInCharge: 'Admin',
        npsn: '123',
        email: 'a@b.com',
        password: 'password123',
      }).success,
    ).toBeFalse()
  })
  test('returns human-readable errors for every invalid registration field', () => {
    const result = registerSchema.safeParse({
      schoolName: '',
      npsn: '',
      personInCharge: '',
      email: 'smk.test123',
      password: 'vincent',
    })
    expect(result.success).toBeFalse()
    if (!result.success) {
      expect(validationErrors(result.error)).toEqual({
        schoolName: 'Nama sekolah wajib diisi',
        npsn: 'NPSN wajib diisi',
        personInCharge: 'Penanggung jawab wajib diisi',
        email: 'Format email tidak valid',
        password: 'Password minimal 8 karakter',
      })
    }
  })
  test('returns the expected single-field email and password messages', () => {
    const valid = {
      schoolName: 'SMK Test',
      npsn: '12345671',
      personInCharge: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    }
    const invalidEmail = registerSchema.safeParse({ ...valid, email: 'smk.test123' })
    const shortPassword = registerSchema.safeParse({ ...valid, password: 'vincent' })
    expect(invalidEmail.success).toBeFalse()
    expect(shortPassword.success).toBeFalse()
    if (!invalidEmail.success)
      expect(validationErrors(invalidEmail.error)).toEqual({ email: 'Format email tidak valid' })
    if (!shortPassword.success)
      expect(validationErrors(shortPassword.error)).toEqual({
        password: 'Password minimal 8 karakter',
      })
  })
  test('handles missing fields and accepts a valid registration', () => {
    const missing = registerSchema.safeParse({})
    expect(missing.success).toBeFalse()
    if (!missing.success) {
      expect(validationErrors(missing.error)).toEqual({
        schoolName: 'Nama sekolah wajib diisi',
        npsn: 'NPSN wajib diisi',
        personInCharge: 'Penanggung jawab wajib diisi',
        email: 'Email wajib diisi',
        password: 'Password wajib diisi',
      })
    }
    expect(
      registerSchema.safeParse({
        schoolName: 'SMK Test',
        npsn: '12345671',
        personInCharge: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      }).success,
    ).toBeTrue()
  })
  test('IDs and pagination are bounded', () => {
    expect(idParamSchema.safeParse({ id: '0' }).success).toBeFalse()
    expect(idParamSchema.safeParse({ id: '1 OR 1=1' }).success).toBeFalse()
    expect(paginationSchema.safeParse({ limit: '999999' }).success).toBeFalse()
  })
  test('subdomain rejects traversal and reserved format', () => {
    expect(subdomainValidator.safeParse('../../.env').success).toBeFalse()
    expect(subdomainValidator.safeParse('-admin').success).toBeFalse()
    expect(subdomainValidator.safeParse('sobat-school').success).toBeTrue()
  })
})

describe('page validation', () => {
  test('normalizes a leading slash and accepts kebab-case', () => {
    const result = createPageSchema.safeParse({ name: 'Tentang Sekolah', slug: '/tentang-sekolah' })
    expect(result.success).toBeTrue()
    if (result.success) expect(result.data.slug).toBe('tentang-sekolah')
  })

  test('rejects traversal, query strings, markup, spaces, and empty updates', () => {
    for (const slug of ['../../admin', 'profil?id=1', '<script>', 'dua kata']) {
      expect(createPageSchema.safeParse({ name: 'Test', slug }).success).toBeFalse()
    }
    expect(updatePageSchema.safeParse({}).success).toBeFalse()
  })
})

describe('school timezone validation', () => {
  test('accepts supported IANA zones and rejects labels or arbitrary values', () => {
    for (const timezone of ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']) {
      expect(timezoneSchema.safeParse(timezone).success).toBeTrue()
    }
    expect(timezoneSchema.safeParse('WIB').success).toBeFalse()
    expect(timezoneSchema.safeParse('invalid/timezone').success).toBeFalse()
  })
})

describe('admin school validation', () => {
  const valid = {
    name: 'SMK Pengujian',
    npsn: '12345678',
    email: 'admin@pengujian.sch.id',
    phone: '',
    address: '',
    personInCharge: 'Admin Sekolah',
    subdomain: 'smk-pengujian',
    status: 'active',
  }

  test('normalizes optional empty strings without accepting unused properties', () => {
    const result = createAdminSchoolSchema.safeParse(valid)
    expect(result.success).toBeTrue()
    if (result.success) {
      expect(result.data.phone).toBeUndefined()
      expect(result.data.address).toBeUndefined()
    }
    expect(createAdminSchoolSchema.safeParse({ ...valid, ownerName: 'field lama' }).success).toBeFalse()
  })

  test('returns field errors for invalid email, NPSN, and subdomain', () => {
    const result = createAdminSchoolSchema.safeParse({ ...valid, email: 'invalid', npsn: '123', subdomain: '-invalid' })
    expect(result.success).toBeFalse()
    if (!result.success) {
      const errors = validationErrors(result.error)
      expect(errors.email).toBe('Format email tidak valid')
      expect(errors.npsn).toBe('NPSN harus terdiri dari 8 digit')
      expect(errors.subdomain).toBeDefined()
    }
  })
})
