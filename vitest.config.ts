import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.{test,spec}.{js,ts}'],
    exclude: [
      'node_modules/**',
      'dist/**',
      '.svelte-kit/**',
      'test-app/**'
    ],
    coverage: {
      provider: 'v8',
      reportsDirectory: './test-results/coverage',
      exclude: [
        'node_modules/**',
        'dist/**',
        '.svelte-kit/**',
        'test-app/**',
        'tests/**',
        '**/*.d.ts',
        '**/*.config.*'
      ]
    },
    reporters: ['verbose', 'json'],
    outputFile: {
      json: './test-results/results.json'
    },
    setupFiles: ['./tests/setup.ts']
  },
  resolve: {
    alias: {
      '@/src': resolve(__dirname, 'src'),
      $components: resolve('./src/lib/components'),
      $utils: resolve('./src/lib/utils'),
      $data: resolve('./src/lib/data'),
      $types: resolve('./src/lib/types')
    }
  }
})
