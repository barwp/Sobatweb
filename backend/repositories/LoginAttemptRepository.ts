import type { RowDataPacket } from 'mysql2/promise'
import { createHash } from 'node:crypto'
import { pool } from '../config/database'
import { BaseRepository } from './BaseRepository'
export const identifierHash = (email: string) => createHash('sha256').update(email).digest('hex')
export class LoginAttemptRepository extends BaseRepository {
  constructor() {
    super(pool)
  }
  async record(hash: string, ip: string, userAgent: string, success: boolean) {
    await this.result(
      'INSERT INTO login_attempts(identifier_hash,ip_address,user_agent,success) VALUES(?,?,?,?)',
      [hash, ip, userAgent, success],
    )
  }
  async recentFailures(hash: string, ip: string) {
    const r = await this.rows<RowDataPacket>(
      'SELECT COUNT(*) total FROM login_attempts WHERE identifier_hash=? AND ip_address=? AND success=0 AND created_at>DATE_SUB(NOW(),INTERVAL 15 MINUTE)',
      [hash, ip],
    )
    return Number(r[0]?.total ?? 0)
  }
}
