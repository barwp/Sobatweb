import mysql from 'mysql2/promise'
import { env } from './env'
export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USERNAME,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60_000,
  queueLimit: 100,
  enableKeepAlive: true,
  namedPlaceholders: false,
})
export type Db = mysql.Pool | mysql.PoolConnection
