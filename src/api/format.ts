import { randomUUID } from 'node:crypto';
import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Format API endpoints
 */

// Request/Response schemas
const FormatRequest = z.object({
	paths: z.array(z.string()).default(['src']),
	checkOnly: z.boolean().default(false),
	fix: z.boolean().default(true),
	cache: z.boolean().default(true)
});

const FormatCheckRequest = z.object({
	paths: z.array(z.string()).default(['src']),
	quiet: z.boolean().default(false)
});

type FormatRequest = z.infer<typeof FormatRequest>;
type FormatCheckRequest = z.infer<typeof FormatCheckRequest>;

/**
 * API response wrapper
 */
interface ApiResponse<T = any> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
}

/**
 * Format API class
 */
export class FormatAPI {
	constructor(private readonly projectRoot: string = process.cwd()) {}

	/**
	 * POST /projects/{id}/format - Format code
	 */
	async formatCode(projectId: string, request: FormatRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = FormatRequest.parse(request);

			console.log(chalk.blue('🎨 Formatting code...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				checkOnly: validated.checkOnly,
				fix: validated.fix,
				paths: validated.paths,
				files: [],
				duration: 0,
				success: true
			};

			const startTime = Date.now();

			try {
				// Build ultracite command
				const args = ['npx ultracite'];

				if (validated.checkOnly) {
					args.push('--check');
				} else if (validated.fix) {
					args.push('--write');
				}

				if (!validated.cache) {
					args.push('--no-cache');
				}

				args.push(...validated.paths);

				// Run formatting
				execSync(args.join(' '), {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				result.success = true;
				result.message = 'Code formatted successfully';

			} catch (error: any) {
				if (validated.checkOnly) {
					// Check mode - parse output for files that need formatting
					result.files = this.parseFormatOutput(error.stdout || error.message);
					result.success = result.files.length === 0;
					result.message = result.success ? 'Code is properly formatted' : `${result.files.length} files need formatting`;
				} else {
					// Write mode - actual error
					result.success = false;
					result.message = 'Failed to format code';
					result.error = error.message;
				}
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.success,
				data: result,
				message: result.message
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/format/check - Check formatting
	 */
	async checkFormatting(projectId: string, request: FormatCheckRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = FormatCheckRequest.parse(request);

			console.log(chalk.blue('🔍 Checking code formatting...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				paths: validated.paths,
				files: [],
				isFormatted: true,
				duration: 0
			};

			const startTime = Date.now();

			try {
				// Run format check
				const args = ['npx ultracite', '--check', ...validated.paths];

				execSync(args.join(' '), {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				result.isFormatted = true;
				result.message = 'Code is properly formatted';

			} catch (error: any) {
				// Parse output for files that need formatting
				result.files = this.parseFormatOutput(error.stdout || error.message);
				result.isFormatted = result.files.length === 0;
				result.message = result.isFormatted ? 'Code is properly formatted' : `${result.files.length} files need formatting`;
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.isFormatted,
				data: result,
				message: result.message
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * GET /projects/{id}/format/config - Get format configuration
	 */
	async getFormatConfig(projectId: string): Promise<ApiResponse<any>> {
		try {
			const configPath = 'ultracite.config.json';
			const { existsSync, readFileSync } = require('node:fs');

			let config = null;
			if (existsSync(configPath)) {
				const content = readFileSync(configPath, 'utf8');
				config = JSON.parse(content);
			}

			return {
				success: true,
				data: {
					config,
					formatter: 'ultracite',
					supportedFileTypes: ['.ts', '.js', '.svelte', '.json', '.md'],
					rules: {
						indent: 'tab',
						semi: true,
						singleQuote: true,
						trailingComma: 'es5',
						printWidth: 100,
						tabWidth: 2,
						useTabs: true,
						quoteProps: 'as-needed',
						jsxSingleQuote: false,
						bracketSpacing: true,
						bracketSameLine: false,
						arrowParens: 'avoid'
					}
				},
				message: 'Format configuration retrieved'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * PUT /projects/{id}/format/config - Update format configuration
	 */
	async updateFormatConfig(projectId: string, config: any): Promise<ApiResponse<any>> {
		try {
			const configPath = 'ultracite.config.json';
			const { writeFileSync } = require('node:fs');

			writeFileSync(configPath, JSON.stringify(config, null, 2));

			return {
				success: true,
				data: { config },
				message: 'Format configuration updated'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/format/diff - Show formatting diff
	 */
	async showFormattingDiff(projectId: string, paths: string[] = ['src']): Promise<ApiResponse<any>> {
		try {
			console.log(chalk.blue('📊 Showing formatting diff...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				paths,
				diff: '',
				filesChanged: 0,
				linesAdded: 0,
				linesRemoved: 0,
				duration: 0
			};

			const startTime = Date.now();

			try {
				// This would integrate with a diff tool
				// For now, return a mock diff
				result.diff = '```diff\n- const x = { a: 1, b: 2 }\n+ const x = { a: 1, b: 2 }\n```';
				result.filesChanged = 1;
				result.linesAdded = 1;
				result.linesRemoved = 1;

			} catch (error: any) {
				return {
					success: false,
					error: error.message || 'Failed to generate formatting diff'
				};
			}

			result.duration = Date.now() - startTime;

			return {
				success: true,
				data: result,
				message: `Formatting diff: ${result.filesChanged} files changed`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * Parse format output for files
	 */
	private parseFormatOutput(output: string): any[] {
		const files: any[] = [];
		const lines = output.split('\n');

		for (const line of lines) {
			if (line.includes('would be formatted') || line.includes('Code style issues found')) {
				// Extract file paths from output
				const pathMatch = line.match(/^([^\s]+):/);
				if (pathMatch) {
					files.push({
						path: pathMatch[1],
						message: 'File needs formatting',
						severity: 'warning'
					});
				}
			}
		}

		return files;
	}

	/**
	 * Get supported file types for formatting
	 */
	getSupportedFileTypes(): string[] {
		return ['.ts', '.js', '.svelte', '.json', '.md', '.yml', '.yaml'];
	}

	/**
	 * Check if a file should be formatted
	 */
	shouldFormatFile(filePath: string): boolean {
		const ext = filePath.slice(filePath.lastIndexOf('.'));
		return this.getSupportedFileTypes().includes(ext);
	}

	/**
	 * Get formatting statistics
	 */
	async getFormattingStats(projectId: string): Promise<ApiResponse<any>> {
		try {
			const { readdirSync, statSync } = require('node:fs');
			const { join } = require('node:path');

			const stats = {
				totalFiles: 0,
				formattableFiles: 0,
				fileTypes: {} as Record<string, number>,
				estimatedFormattingTime: 0
			};

			// Scan project files
			const scanDirectory = (dir: string) => {
				const files = readdirSync(dir);
				for (const file of files) {
					const fullPath = join(dir, file);
					const stat = statSync(fullPath);

					if (stat.isDirectory()) {
						if (!file.startsWith('.') && file !== 'node_modules') {
							scanDirectory(fullPath);
						}
					} else {
						stats.totalFiles++;
						if (this.shouldFormatFile(file)) {
							stats.formattableFiles++;
							const ext = file.slice(file.lastIndexOf('.'));
							stats.fileTypes[ext] = (stats.fileTypes[ext] || 0) + 1;
						}
					}
				}
			};

			scanDirectory(this.projectRoot);

			// Estimate formatting time (rough estimate)
			stats.estimatedFormattingTime = stats.formattableFiles * 0.1; // 0.1 seconds per file

			return {
				success: true,
				data: stats,
				message: `Found ${stats.formattableFiles} formattable files out of ${stats.totalFiles} total files`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}
}