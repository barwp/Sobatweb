import { existsSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'

const rootDir = process.cwd()
const backendDir = join(rootDir, 'backend')
const frontendDir = join(rootDir, 'frontend')

console.log('🚀 Starting Sobatweb Automated Setup...\n')

// 1. Setup Environment Files
console.log('📋 Checking environment configuration files...')
if (!existsSync(join(backendDir, '.env'))) {
  copyFileSync(join(backendDir, '.env.example'), join(backendDir, '.env'))
  console.log('  ✅ Created backend/.env from .env.example')
} else {
  console.log('  ℹ️ backend/.env already exists')
}

if (!existsSync(join(frontendDir, '.env'))) {
  copyFileSync(join(frontendDir, '.env.example'), join(frontendDir, '.env'))
  console.log('  ✅ Created frontend/.env from .env.example')
} else {
  console.log('  ℹ️ frontend/.env already exists')
}

// 2. Install Dependencies
console.log('\n📦 Installing Backend dependencies...')
try {
  execSync('bun install', { cwd: backendDir, stdio: 'inherit' })
} catch {
  console.log('  ⚠️ bun not found or failed, falling back to npm install...')
  execSync('npm install', { cwd: backendDir, stdio: 'inherit' })
}

console.log('\n📦 Installing Frontend dependencies...')
execSync('npm install', { cwd: frontendDir, stdio: 'inherit' })

// 3. Database Migration & Seed
console.log('\n🗄️ Setting up Database migrations & seed...')
try {
  execSync('bun run migrate', { cwd: backendDir, stdio: 'inherit' })
  execSync('bun run seed', { cwd: backendDir, stdio: 'inherit' })
  console.log('  ✅ Database migrated and seeded successfully!')
} catch {
  console.log('\n==================================================')
  console.log('  ⚠️ PERHATIAN: Service MySQL Belum Berjalan!')
  console.log('--------------------------------------------------')
  console.log('  Sistem membutuhkan database MySQL untuk menyimpan data.')
  console.log('  1. Buka Control Panel XAMPP / Laragon / MySQL Service.')
  console.log('  2. Klik tombol "Start" pada MySQL.')
  console.error('  3. Jika MySQL menggunakan password, atur DB_PASSWORD di file `backend/.env`.')
  console.log('  4. Jalankan kembali: npm run db:setup')
  console.log('==================================================\n')
}

console.log('\n🎉 Setup Completed Successfully!')
console.log('--------------------------------------------------')
console.log('To start the application, run:')
console.log('  npm run dev   (or run start.bat on Windows / ./start.sh on Linux)')
console.log('\nAccess Links:')
console.log('  Frontend : http://localhost:5180')
console.log('  Backend  : http://localhost:8080')
console.log('  Login    : http://localhost:5180/login')
console.log('--------------------------------------------------\n')
