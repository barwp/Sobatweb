import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database'
import { BaseRepository, type Executor } from './BaseRepository'
import type { UserRow } from '../types/models'
type DbUser = UserRow & RowDataPacket
export class UserRepository extends BaseRepository {
  constructor(db: Executor = pool) {
    super(db)
  }
  async findByEmail(email: string) {
    return (
      (
        await this.rows<DbUser>(
          `SELECT u.id,u.school_id,u.name,u.email,u.password,u.role,u.status,u.is_protected,
            s.status AS school_status
           FROM users u LEFT JOIN schools s ON s.id=u.school_id
           WHERE u.email=? LIMIT 1`,
          [email],
        )
      )[0] ?? null
    )
  }
  async findAuthoritativeById(id: number) {
    return (
      (
        await this.rows<DbUser>(
          `SELECT u.id,u.school_id,u.name,u.email,u.password,u.role,u.status,u.is_protected,
            s.status AS school_status
           FROM users u LEFT JOIN schools s ON s.id=u.school_id
           WHERE u.id=? LIMIT 1`,
          [id],
        )
      )[0] ?? null
    )
  }
  async createSchoolUser(schoolId: number, name: string, email: string, password: string) {
    const r = await this.result(
      "INSERT INTO users(school_id,name,email,password,role,status) VALUES(?,?,?,?, 'school','active')",
      [schoolId, name, email, password],
    )
    return Number(r.insertId)
  }
  async touchLogin(id: number) {
    await this.result('UPDATE users SET last_login_at=NOW() WHERE id=?', [id])
  }
}
