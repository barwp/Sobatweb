import type { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise'
export type Executor = Pool | PoolConnection
export abstract class BaseRepository {
  constructor(protected readonly db: Executor) {}
  protected async rows<T extends RowDataPacket>(sql: string, params: unknown[] = []) {
    const [rows] = await this.db.execute<T[]>(sql, params as never)
    return rows
  }
  protected async result(sql: string, params: unknown[] = []) {
    const [result] = await this.db.execute<ResultSetHeader>(sql, params as never)
    return result
  }
}
