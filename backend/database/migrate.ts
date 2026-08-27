import mysql, { type Connection, type RowDataPacket } from 'mysql2/promise'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { env } from '../config/env'

const isFresh = process.argv.includes('--fresh')
const migrationsDirectory = join(import.meta.dir, 'migrations')

interface MigrationRow extends RowDataPacket {
  name: string
}

interface CountRow extends RowDataPacket {
  total: number
}

interface TableRow extends RowDataPacket {
  tableName: string
}

function printConnectionError(error: unknown): void {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  const message = error instanceof Error ? error.message : String(error)

  console.error('\n❌ Gagal Terhubung ke Database MySQL!\n')
  console.error(`  Host     : ${env.DB_HOST}`)
  console.error(`  Port     : ${env.DB_PORT}`)
  console.error(`  Database : ${env.DB_DATABASE}`)
  console.error(`  Username : ${env.DB_USERNAME}`)
  console.error(`  Error    : ${code} (${message})\n`)

  if (code === 'ECONNREFUSED') {
    console.error('💡 PENYEBAB & SOLUSI:')
    console.error('  1. Service MySQL belum dinyalakan di komputer Anda.')
    console.error('  2. Jika menggunakan XAMPP / Laragon: Buka XAMPP/Laragon Control Panel -> Klik "Start" pada MySQL.')
    console.error('  3. Jika menggunakan Services Windows: Tekan Win+R -> ketik services.msc -> cari MySQL -> Start.')
  } else if (code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('💡 PENYEBAB & SOLUSI:')
    console.error('  1. Password MySQL di backend/.env tidak cocok.')
    console.error('  2. Buka file `backend/.env` lalu ubah DB_PASSWORD sesuai password MySQL lokal Anda (misal: DB_PASSWORD=root).')
  } else {
    console.error('💡 Pastikan MySQL server aktif dan periksa file `backend/.env`.')
  }
  console.error('')
}

async function tryFallbackPasswords(): Promise<string | null> {
  const candidates = ['root', '123456', 'secret', 'admin', 'mysql', 'root123']
  for (const pass of candidates) {
    try {
      const conn = await mysql.createConnection({
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USERNAME,
        password: pass,
      })
      await conn.end()
      return pass
    } catch {
      // continue testing
    }
  }
  return null
}

async function ensureMigrationTable(connection: Connection): Promise<void> {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      batch INT UNSIGNED NOT NULL DEFAULT 1,
      executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  const [batchColumn] = await connection.query<CountRow[]>(`
    SELECT COUNT(*) AS total
    FROM information_schema.columns
    WHERE table_schema = ? AND table_name = 'migrations' AND column_name = 'batch'
  `, [env.DB_DATABASE])

  if (Number(batchColumn[0]?.total ?? 0) === 0) {
    await connection.query(
      'ALTER TABLE migrations ADD COLUMN batch INT UNSIGNED NOT NULL DEFAULT 1 AFTER name',
    )
  }
}

async function dropApplicationTables(connection: Connection): Promise<void> {
  console.warn('WARNING: migrate:fresh will remove all database data.')

  const [tables] = await connection.query<TableRow[]>(`
    SELECT TABLE_NAME AS tableName
    FROM information_schema.tables
    WHERE table_schema = ? AND table_type = 'BASE TABLE'
  `, [env.DB_DATABASE])

  await connection.query('SET FOREIGN_KEY_CHECKS = 0')
  try {
    for (const { tableName } of tables) {
      const safeTableName = tableName.replace(/`/g, '``')
      await connection.query(`DROP TABLE IF EXISTS \`${safeTableName}\``)
    }
  } finally {
    await connection.query('SET FOREIGN_KEY_CHECKS = 1')
  }

  console.log(`Dropped ${tables.length} application table(s).\n`)
}

async function run(): Promise<void> {
  let connection: Connection | undefined

  try {
    connection = await mysql.createConnection({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USERNAME,
      password: env.DB_PASSWORD,
      multipleStatements: true,
    })

    const safeDatabaseName = env.DB_DATABASE.replace(/`/g, '``')
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDatabaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
    await connection.changeUser({ database: env.DB_DATABASE })

    console.log(`Database: ${env.DB_DATABASE}\n`)

    if (isFresh) await dropApplicationTables(connection)

    await ensureMigrationTable(connection)

    const migrationFiles = (await readdir(migrationsDirectory))
      .filter((file) => file.endsWith('.sql'))
      .sort()
    const [completed] = await connection.query<MigrationRow[]>('SELECT name FROM migrations')
    const completedNames = new Set(completed.map(({ name }) => name))
    const pending = migrationFiles.filter((file) => !completedNames.has(file))

    if (pending.length === 0) {
      console.log('Nothing to migrate.')
      return
    }

    const [batchRows] = await connection.query<CountRow[]>(
      'SELECT COALESCE(MAX(batch), 0) + 1 AS total FROM migrations',
    )
    const batch = Number(batchRows[0]?.total ?? 1)

    console.log('Running migrations...\n')
    for (const file of pending) {
      const sql = await readFile(join(migrationsDirectory, file), 'utf8')
      await connection.query(sql)
      await connection.execute('INSERT INTO migrations(name, batch) VALUES(?, ?)', [file, batch])
      console.log(`✓ ${file}`)
    }

    console.log('\nMigration completed successfully.')
  } catch (error) {
    const code = typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : ''

    printConnectionError(error)

    if (code === 'ER_ACCESS_DENIED_ERROR') {
      const workingPassword = await tryFallbackPasswords()
      if (workingPassword !== null) {
        console.log(`✨ DITEMUKAN PASSWORD MYSQL YANG COCOK: "${workingPassword}"`)
        console.log(`  Buka file \`backend/.env\` lalu atur: DB_PASSWORD=${workingPassword}\n`)
      }
    }

    process.exitCode = 1
  } finally {
    await connection?.end()
  }
}

await run()
