import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [sveltekit()],
  kit: {
    adapter: '@sveltejs/adapter-auto',
    files: {
      hooks: {
        server: 'src/hooks.server.ts',
        client: 'src/hooks.client.ts'
      }
    },
    alias: {
      $components: 'src/lib/components',
      $utils: 'src/lib/utils',
      $data: 'src/lib/data',
      $types: 'src/lib/types'
    }
  },
  optimizeDeps: {
    include: ['lucide-svelte']
  }
})