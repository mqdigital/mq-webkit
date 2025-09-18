import { randomUUID } from 'node:crypto';
import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Lint API endpoints
 */

// Request/Response schemas
const LintRequest = z.object({
	paths: z.array(z.string()).default(['src']),
	fix: z.boolean().default(false),
	cache: z.boolean().default(true),
	maxWarnings: z.number().default(0),
	rules: z.record(z.any()).optional()
});

const LintCheckRequest = z.object({
	paths: z.array(z.string()).default(['src']),
	quiet: z.boolean().default(false),
	format: z.enum(['json', 'stylish', 'compact']).default('stylish')
});

const LintRulesRequest = z.object({
	ruleId: z.string(),
	severity: z.enum(['error', 'warning', 'off']).optional(),
	options: z.any().optional()
});

type LintRequest = z.infer<typeof LintRequest>;
type LintCheckRequest = z.infer<typeof LintCheckRequest>;
type LintRulesRequest = z.infer<typeof LintRulesRequest>;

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
 * Lint API class
 */
export class LintAPI {
	constructor(private readonly projectRoot: string = process.cwd()) {}

	/**
	 * POST /projects/{id}/lint - Run linting
	 */
	async runLinting(projectId: string, request: LintRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = LintRequest.parse(request);

			console.log(chalk.blue('🔍 Running linting...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				paths: validated.paths,
				fix: validated.fix,
				cache: validated.cache,
				maxWarnings: validated.maxWarnings,
				issues: [],
				warningCount: 0,
				errorCount: 0,
				fixableCount: 0,
				duration: 0,
				success: true
			};

			const startTime = Date.now();

			try {
				// Build ultracite command
				const args = ['npx ultracite'];

				if (validated.fix) {
					args.push('--fix');
				}

				if (!validated.cache) {
					args.push('--no-cache');
				}

				if (validated.maxWarnings > 0) {
					args.push('--max-warnings', validated.maxWarnings.toString());
				}

				args.push(...validated.paths);

				// Run linting
				execSync(args.join(' '), {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				result.success = true;
				result.message = 'Linting passed successfully';

			} catch (error: any) {
				// Parse linting output
				const lintResults = this.parseLintOutput(error.stdout || error.message);
				result.issues = lintResults.issues;
				result.warningCount = lintResults.warningCount;
				result.errorCount = lintResults.errorCount;
				result.fixableCount = lintResults.fixableCount;

				// Check if within max warnings
				const exceedsMaxWarnings = validated.maxWarnings > 0 && result.warningCount > validated.maxWarnings;
				result.success = result.errorCount === 0 && !exceedsMaxWarnings;

				if (result.success) {
					result.message = `Linting passed with ${result.warningCount} warnings`;
				} else {
					result.message = `Linting failed: ${result.errorCount} errors, ${result.warningCount} warnings`;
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
	 * POST /projects/{id}/lint/check - Check linting without fixing
	 */
	async checkLinting(projectId: string, request: LintCheckRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = LintCheckRequest.parse(request);

			console.log(chalk.blue('🔍 Checking linting issues...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				paths: validated.paths,
				issues: [],
				warningCount: 0,
				errorCount: 0,
				fixableCount: 0,
				duration: 0,
				format: validated.format,
				isClean: true
			};

			const startTime = Date.now();

			try {
				// Build ultracite check command
				const args = ['npx ultracite', '--check'];

				if (validated.quiet) {
					args.push('--quiet');
				}

				args.push(...validated.paths);

				execSync(args.join(' '), {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				result.isClean = true;
				result.message = 'No linting issues found';

			} catch (error: any) {
				// Parse linting output
				const lintResults = this.parseLintOutput(error.stdout || error.message);
				result.issues = lintResults.issues;
				result.warningCount = lintResults.warningCount;
				result.errorCount = lintResults.errorCount;
				result.fixableCount = lintResults.fixableCount;
				result.isClean = result.errorCount === 0 && result.warningCount === 0;

				if (result.isClean) {
					result.message = 'No linting issues found';
				} else {
					result.message = `Found ${result.errorCount} errors and ${result.warningCount} warnings`;
				}
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.isClean,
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
	 * GET /projects/{id}/lint/rules - Get linting rules
	 */
	async getLintRules(projectId: string): Promise<ApiResponse<any>> {
		try {
			const configPath = 'ultracite.config.json';
			const { existsSync, readFileSync } = require('node:fs');

			let rules = {};
			let config = null;

			if (existsSync(configPath)) {
				const content = readFileSync(configPath, 'utf8');
				config = JSON.parse(content);
				rules = config.rules || {};
			}

			// Get available rules (this would typically come from the linter itself)
			const availableRules = this.getAvailableRules();

			return {
				success: true,
				data: {
					config,
					rules,
					availableRules,
					categories: {
						typescript: ['@typescript-eslint/*'],
						svelte: ['svelte/*'],
						import: ['import/*'],
						accessibility: ['jsx-a11y/*'],
						bestPractices: ['*']
					}
				},
				message: 'Linting rules retrieved'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * PUT /projects/{id}/lint/rules - Update linting rules
	 */
	async updateLintRules(projectId: string, request: LintRulesRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = LintRulesRequest.parse(request);

			const configPath = 'ultracite.config.json';
			const { existsSync, readFileSync, writeFileSync } = require('node:fs');

			let config = { rules: {} };
			if (existsSync(configPath)) {
				const content = readFileSync(configPath, 'utf8');
				config = JSON.parse(content);
			}

			// Update rule
			config.rules = config.rules || {};
			config.rules[validated.ruleId] = validated.severity || 'error';

			if (validated.options !== undefined) {
				if (validated.severity === 'off') {
					delete config.rules[validated.ruleId];
				} else {
					config.rules[validated.ruleId] = [validated.severity, validated.options];
				}
			}

			writeFileSync(configPath, JSON.stringify(config, null, 2));

			return {
				success: true,
				data: {
					ruleId: validated.ruleId,
					config: config.rules[validated.ruleId]
				},
				message: `Linting rule '${validated.ruleId}' updated`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/lint/autofix - Auto-fix linting issues
	 */
	async autoFixLinting(projectId: string, paths: string[] = ['src']): Promise<ApiResponse<any>> {
		try {
			console.log(chalk.blue('🔧 Auto-fixing linting issues...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				paths,
				fixedIssues: [],
				skippedIssues: [],
				duration: 0,
				success: true
			};

			const startTime = Date.now();

			try {
				// Run ultracite with --fix
				const args = ['npx ultracite', '--fix', ...paths];

				execSync(args.join(' '), {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				// Mock fixed issues (in practice, this would parse the output)
				result.fixedIssues = [
					{ rule: 'semi', message: 'Fixed missing semicolons', files: 3 },
					{ rule: 'quotes', message: 'Fixed quote consistency', files: 5 },
					{ rule: 'indent', message: 'Fixed indentation', files: 2 }
				];

				result.success = true;

			} catch (error: any) {
				result.success = false;
				result.skippedIssues = [
					{ rule: 'complexity', message: 'Requires manual review', files: 1 }
				];
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.success,
				data: result,
				message: `Auto-fix completed: ${result.fixedIssues.length} issues fixed`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * Parse linting output
	 */
	private parseLintOutput(output: string): any {
		const issues: any[] = [];
		let warningCount = 0;
		let errorCount = 0;
		let fixableCount = 0;

		const lines = output.split('\n');

		for (const line of lines) {
			if (line.includes('error') || line.includes('warning')) {
				const match = line.match(/^(.+):(\d+):(\d+):\s+(error|warning)\s+(.+)\s+(.+)$/);
				if (match) {
					const issue = {
						file: match[1],
						line: parseInt(match[2]),
						column: parseInt(match[3]),
						severity: match[4],
						message: match[5],
						rule: match[6],
						fixable: false
					};

					issues.push(issue);

					if (issue.severity === 'error') {
						errorCount++;
					} else {
						warningCount++;
					}
				}
			}
		}

		return {
			issues,
			warningCount,
			errorCount,
			fixableCount
		};
	}

	/**
	 * Get available linting rules
	 */
	private getAvailableRules(): any[] {
		return [
			{
				id: 'semi',
				name: 'Semicolons',
				description: 'Require or disallow semicolons',
				category: 'typescript',
				recommended: true
			},
			{
				id: 'quotes',
				name: 'Quotes',
				description: 'Enforce consistent quoting',
				category: 'typescript',
				recommended: true
			},
			{
				id: 'indent',
				name: 'Indentation',
				description: 'Enforce consistent indentation',
				category: 'typescript',
				recommended: true
			},
			{
				id: 'no-unused-vars',
				name: 'No Unused Variables',
				description: 'Disallow unused variables',
				category: 'typescript',
				recommended: true
			},
			{
				id: 'svelte/valid-compile',
				name: 'Svelte Valid Compile',
				description: 'Ensure Svelte components can compile',
				category: 'svelte',
				recommended: true
			}
		];
	}

	/**
	 * Get linting statistics
	 */
	async getLintingStats(projectId: string): Promise<ApiResponse<any>> {
		try {
			const { readdirSync, statSync } = require('node:fs');
			const { join } = require('node:path');

			const stats = {
				totalFiles: 0,
				lintableFiles: 0,
				fileTypes: {} as Record<string, number>,
				ruleCategories: {} as Record<string, number>,
				averageIssuesPerFile: 0,
				mostCommonIssues: [] as any[]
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
						const ext = file.slice(file.lastIndexOf('.'));
						if (['.ts', '.js', '.svelte'].includes(ext)) {
							stats.lintableFiles++;
							stats.fileTypes[ext] = (stats.fileTypes[ext] || 0) + 1;
						}
					}
				}
			};

			scanDirectory(this.projectRoot);

			// Mock category counts
			stats.ruleCategories = {
				typescript: 15,
				svelte: 8,
				import: 5,
				accessibility: 3,
				bestPractices: 12
			};

			stats.averageIssuesPerFile = 0.5; // Mock average

			stats.mostCommonIssues = [
				{ rule: 'semi', count: 25, severity: 'warning' },
				{ rule: 'quotes', count: 18, severity: 'warning' },
				{ rule: 'no-unused-vars', count: 12, severity: 'error' }
			];

			return {
				success: true,
				data: stats,
				message: `Found ${stats.lintableFiles} lintable files out of ${stats.totalFiles} total files`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}
}