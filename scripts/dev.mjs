import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { createServer } from 'node:net'

const rootDir = process.cwd()
const backendDir = join(rootDir, 'backend')
const frontendDir = join(rootDir, 'frontend')

function findFreePort(startPort) {
  return new Promise((resolve) => {
    const server = createServer()
    server.listen(startPort, () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
    server.on('error', () => {
      resolve(findFreePort(startPort + 1))
    })
  })
}

async function main() {
  const backendPort = await findFreePort(Number(process.env.PORT) || 8080)
  const frontendPort = await findFreePort(5180)

  console.log('⚡ Starting Sobatweb Servers...')
  console.log(`  🌐 Backend API : http://localhost:${backendPort}`)
  console.log(`  📱 Frontend App: http://localhost:${frontendPort}`)
  console.log(`  🔑 Login Portal: http://localhost:${frontendPort}/login\n`)

  const envVars = {
    ...process.env,
    PORT: String(backendPort),
    FRONTEND_URL: `http://localhost:${frontendPort}`,
    VITE_API_BASE_URL: `http://localhost:${backendPort}/api`,
  }

  let backendProc
  try {
    backendProc = spawn('bun', ['run', 'dev'], {
      cwd: backendDir,
      stdio: 'inherit',
      shell: true,
      env: envVars,
    })
  } catch {
    backendProc = spawn('npm', ['run', 'dev'], {
      cwd: backendDir,
      stdio: 'inherit',
      shell: true,
      env: envVars,
    })
  }

  const frontendProc = spawn('npm', ['run', 'dev', '--', '--port', String(frontendPort)], {
    cwd: frontendDir,
    stdio: 'inherit',
    shell: true,
    env: envVars,
  })

  const cleanup = () => {
    try { backendProc.kill() } catch {}
    try { frontendProc.kill() } catch {}
    process.exit()
  }

  process.on('SIGINT', cleanup)
  process.on('SIGTERM', cleanup)
}

main()
