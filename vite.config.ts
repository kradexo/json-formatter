/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Lazy views import these; listing them stops the dev server from reloading the page on first use
  optimizeDeps: { include: ['ajv', 'ajv/dist/2020', 'jsonpath-plus', 'lossless-json'] },
  test: { include: ['src/**/*.test.ts'] },
})
