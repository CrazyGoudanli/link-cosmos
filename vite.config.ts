import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const isGhPages = process.env.GITHUB_ACTIONS === 'true'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: isGhPages ? '/link-cosmos/' : '/',
})
