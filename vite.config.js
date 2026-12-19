import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// modules/*/server.js 가 있으면 자동으로 개발 서버에 붙인다
async function loadModuleServers(env) {
  const dir = path.resolve('modules')
  const plugins = []
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name, 'server.js')
    if (!fs.existsSync(file)) continue
    const mod = await import(pathToFileURL(file).href)
    plugins.push(mod.default(env))
  }
  return plugins
}

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    base: './',
    plugins: [react(), ...(await loadModuleServers(env))],
    server: {
      watch: {
        ignored: ['**/modules/voice/.venv/**', '**/modules/voice/models/**', '**/modules/voice/cache/**'],
      },
      proxy: {
        // 경향신문 RSS는 브라우저 CORS를 허용하지 않아 개발 서버가 대신 받아옴
        '/rss': {
          target: 'https://www.khan.co.kr',
          changeOrigin: true,
        },
      },
    },
  }
})