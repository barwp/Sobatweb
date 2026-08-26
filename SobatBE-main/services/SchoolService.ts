import { SchoolRepository } from '../repositories/SchoolRepository'
import { AppError } from '../utils/errors'
import type { SupportedTimezone } from '../validators/school.validator'

export class SchoolService {
  static async updateTimezone(schoolId: number | null, timezone: SupportedTimezone): Promise<void> {
    if (!schoolId) throw new AppError(403, 'Akun tidak terhubung ke sekolah')
    if (!(await new SchoolRepository().updateTimezone(schoolId, timezone))) {
      throw new AppError(404, 'Sekolah tidak ditemukan')
    }
  }
}
