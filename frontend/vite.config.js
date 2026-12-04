import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import adminPlugin from './vite-plugin-admin.js'

export default defineConfig(({ mode }) => {
  // '' = load every variable in .env.local, not just VITE_ ones.
  // DATABASE_URL stays on the dev server; it is never sent to the browser.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), adminPlugin({ databaseUrl: env.DATABASE_URL })],
  }
})