import { spawn } from 'node:child_process'
import { join } from 'node:path'

const rootDir = process.cwd()
const backendDir = join(rootDir, 'backend')
const frontendDir = join(rootDir, 'frontend')

console.log('⚡ Starting Sobatweb Servers (Backend: 8080 | Frontend: 5180)...\n')

let backendProc
try {
  backendProc = spawn('bun', ['run', 'dev'], { cwd: backendDir, stdio: 'inherit', shell: true })
} catch {
  backendProc = spawn('npm', ['run', 'dev'], { cwd: backendDir, stdio: 'inherit', shell: true })
}

const frontendProc = spawn('npm', ['run', 'dev'], { cwd: frontendDir, stdio: 'inherit', shell: true })

const cleanup = () => {
  backendProc.kill()
  frontendProc.kill()
  process.exit()
}

process.on('SIGINT', cleanup)
process.on('SIGTERM', cleanup)
