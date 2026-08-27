import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database'
import { BaseRepository, type Executor } from './BaseRepository'
import type { RefreshTokenRow } from '../types/models'
type DbToken = RefreshTokenRow & RowDataPacket
export class RefreshTokenRepository extends BaseRepository {
  constructor(db: Executor = pool) {
    super(db)
  }
  async create(userId: number, hash: string, expires: Date) {
    await this.result('INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES(?,?,?)', [
      userId,
      hash,
      expires,
    ])
  }
  async activeByHash(hash: string) {
    return (
      (
        await this.rows<DbToken>(
          `SELECT id,user_id,token_hash,expires_at,revoked_at
           FROM refresh_tokens
           WHERE token_hash=? AND revoked_at IS NULL AND expires_at>NOW() LIMIT 1`,
          [hash],
        )
      )[0] ?? null
    )
  }
  async rotate(id: number, userId: number, hash: string, expires: Date) {
    await this.result(
      'UPDATE refresh_tokens SET revoked_at=NOW() WHERE id=? AND revoked_at IS NULL',
      [id],
    )
    await this.create(userId, hash, expires)
  }
  async revokeHash(hash: string, userId: number) {
    await this.result(
      'UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE token_hash=? AND user_id=?',
      [hash, userId],
    )
  }
  async revokeAll(userId: number) {
    await this.result(
      'UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE user_id=?',
      [userId],
    )
  }
}
