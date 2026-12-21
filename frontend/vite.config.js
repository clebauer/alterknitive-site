import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import apiPlugin from './vite-plugin-api.js'

export default defineConfig(({ mode }) => {
  // make .env.local (DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET) available to the api/ functions
  // while developing. on Vercel these come from Settings -> Environment Variables instead.
  // only VITE_ variables ever reach the browser, so these stay server-side.
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value
  }

  return {
    plugins: [react(), apiPlugin()],
  }
})