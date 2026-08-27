import { pool } from '../config/database'
import { BaseRepository, type Executor } from './BaseRepository'
import type { RowDataPacket } from 'mysql2/promise'

export interface SchoolTimezoneRow extends RowDataPacket {
  id: number
  timezone: string
}
export class SchoolRepository extends BaseRepository {
  constructor(db: Executor = pool) {
    super(db)
  }
  async existsNpsn(npsn: string) {
    return !!(
      await this.rows<import('mysql2/promise').RowDataPacket>(
        'SELECT id FROM schools WHERE npsn=? LIMIT 1',
        [npsn],
      )
    )[0]
  }
  async createRegistration(name: string, pic: string, email: string, npsn: string) {
    const r = await this.result(
      "INSERT INTO schools(name,person_in_charge,email,npsn,status) VALUES(?,?,?,?,'active')",
      [name, pic, email, npsn],
    )
    return Number(r.insertId)
  }
  async findTimezone(id: number): Promise<SchoolTimezoneRow | null> {
    return (await this.rows<SchoolTimezoneRow>('SELECT id,timezone FROM schools WHERE id=? LIMIT 1', [id]))[0] ?? null
  }
  async updateTimezone(id: number, timezone: string): Promise<boolean> {
    return (await this.result('UPDATE schools SET timezone=? WHERE id=?', [timezone, id])).affectedRows > 0
  }
}
