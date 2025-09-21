import { writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'

/**
 * Configure Ultractite for a generated client website
 * @param projectPath Path to the generated project
 * @returns Promise that resolves when configuration is complete
 */
export async function configureUltractite(projectPath: string): Promise<void> {
	const ultraciteConfig = {
		name: "webkit-client",
		version: "1.0.0",
		description: "Code formatting configuration for WebKit client websites",
		formatter: {
			rules: {
				typescript: {
					indent: { size: 2, type: "spaces" },
					quotes: { type: "single", avoidEscape: true },
					semi: true,
					trailingComma: "es5",
					bracketSpacing: true,
					bracketSameLine: false,
					arrowParens: "avoid"
				},
				javascript: {
					indent: { size: 2, type: "spaces" },
					quotes: { type: "single", avoidEscape: true },
					semi: true,
					trailingComma: "es5"
				},
				svelte: {
					indent: { size: 2, type: "spaces" },
					quotes: { type: "single", avoidEscape: true }
				},
				json: {
					indent: { size: 2, type: "spaces" }
				},
				markdown: {
					proseWrap: "always",
					printWidth: 80
				}
			}
		},
		linter: {
			rules: {
				typescript: {
					"no-unused-vars": "error",
					"no-console": "warn",
					"prefer-const": "error",
					"no-var": "error",
					"object-shorthand": "error",
					"prefer-arrow-callback": "error"
				},
				javascript: {
					"no-unused-vars": "error",
					"no-console": "warn",
					"prefer-const": "error",
					"no-var": "error"
				},
				svelte: {
					"no-unused-vars": "warn",
					"prefer-const": "error"
				}
			},
			ignorePatterns: [
				"node_modules/**",
				"dist/**",
				"build/**",
				".svelte-kit/**",
				"*.min.js",
				"*.min.css"
			]
		},
		files: {
			include: ["**/*.{ts,js,svelte,json,md}"],
			exclude: [
				"node_modules/**",
				"dist/**",
				"build/**",
				".svelte-kit/**",
				"*.min.js",
				"*.min.css"
			]
		}
	}

	// Write Ultractite configuration
	const configPath = join(projectPath, '.ultracite.json')
	writeFileSync(configPath, JSON.stringify(ultraciteConfig, null, 2))

	// Update package.json scripts
	const packageJsonPath = join(projectPath, 'package.json')
	if (existsSync(packageJsonPath)) {
		const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'))
		packageJson.scripts = {
			...packageJson.scripts,
			"lint": "npx ultracite lint",
			"format": "npx ultracite fix",
			"format:check": "npx ultracite lint"
		}
		writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2))
	}

	// Install Ultractite as dev dependency
	try {
		execSync('cd "' + projectPath + '" && bun add -D ultracite', {
			stdio: 'inherit',
			timeout: 300000 // 5 minute timeout
		})
	} catch (error) {
		console.warn('Failed to install Ultractite:', error)
	}
}

/**
 * Check if Ultractite is properly configured
 * @param projectPath Path to check
 * @returns boolean indicating if configuration exists
 */
export function isUltractiteConfigured(projectPath: string): boolean {
	return existsSync(join(projectPath, '.ultracite.json'))
}

/**
 * Run Ultractite formatting on a project
 * @param projectPath Path to the project
 * @param checkOnly Whether to only check without fixing
 */
export async function runUltractite(projectPath: string, checkOnly = false): Promise<void> {
	const command = checkOnly ? 'lint' : 'fix'
	try {
		execSync('cd "' + projectPath + '" && npx ultracite ' + command, {
			stdio: 'inherit',
			timeout: 120000 // 2 minute timeout
		})
	} catch (error) {
		console.warn('Ultractite failed:', error)
		throw error
	}
}