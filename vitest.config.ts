import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  plugins: [sveltekit()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,ts}', 'tests/**/*.{test,spec}.{js,ts}'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'dist/', 'tests/e2e/', '.svelte-kit/']
    },
    setupFiles: ['./tests/setup.ts']
  },
  resolve: {
    alias: {
      $components: resolve('./src/lib/components'),
      $utils: resolve('./src/lib/utils'),
      $data: resolve('./src/lib/data'),
      $types: resolve('./src/lib/types')
    }
  }
})
