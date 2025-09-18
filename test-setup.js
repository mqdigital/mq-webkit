import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
	test: {
		globals: true,
		environment: 'node',
		include: ['tests/**/*.test.ts'],
		coverage: {
			reporter: ['text', 'json', 'html'],
			exclude: [
				'node_modules/',
				'dist/',
				'tests/e2e/',
				'tests/performance/',
				'**/*.d.ts',
				'**/*.config.*'
			],
		},
		setupFiles: ['./tests/setup.ts'],
	},
	resolve: {
		alias: {
			'@': resolve(__dirname, 'src'),
			'@test': resolve(__dirname, 'tests'),
		},
	},
});