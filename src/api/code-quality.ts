import { randomUUID } from 'node:crypto';
import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Code Quality API endpoints
 */

// Request/Response schemas
const CodeQualityRequest = z.object({
	checkTypes: z.array(z.enum(['lint', 'format', 'typecheck', 'test'])).default(['lint', 'format']),
	fix: z.boolean().default(false),
	frameworks: z.array(z.string()).default(['vitest', 'svelte-check']),
	skip: z.array(z.string()).default([])
});

const TypeCheckRequest = z.object({
	strict: z.boolean().default(true),
	paths: z.array(z.string()).default(['src'])
});

const TestRequest = z.object({
	suite: z.string().optional(),
	coverage: z.boolean().default(false),
	watch: z.boolean().default(false),
	ui: z.boolean().default(false)
});

type CodeQualityRequest = z.infer<typeof CodeQualityRequest>;
type TypeCheckRequest = z.infer<typeof TypeCheckRequest>;
type TestRequest = z.infer<typeof TestRequest>;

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
 * Code Quality API class
 */
export class CodeQualityAPI {
	constructor(private readonly projectRoot: string = process.cwd()) {}

	/**
	 * POST /projects/{id}/code-quality - Run code quality checks
	 */
	async runCodeQualityChecks(projectId: string, request: CodeQualityRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = CodeQualityRequest.parse(request);

			const results = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				checks: {},
				summary: {
					total: 0,
					passed: 0,
					failed: 0,
					warnings: 0
				}
			};

			// Run requested checks
			for (const checkType of validated.checkTypes) {
				if (!validated.skip.includes(checkType)) {
					switch (checkType) {
						case 'lint':
							results.checks.lint = await this.runLintCheck(validated.fix);
							break;
						case 'format':
							results.checks.format = await this.runFormatCheck(validated.fix);
							break;
						case 'typecheck':
							results.checks.typecheck = await this.runTypeCheck({ strict: true });
							break;
						case 'test':
							results.checks.test = await this.runTests({});
							break;
					}
				}
			}

			// Calculate summary
			for (const [type, result] of Object.entries(results.checks)) {
				results.summary.total++;
				if (result.success) {
					results.summary.passed++;
				} else {
					results.summary.failed++;
				}
				if (result.warnings) {
					results.summary.warnings += result.warnings;
				}
			}

			return {
				success: results.summary.failed === 0,
				data: results,
				message: `Code quality checks completed: ${results.summary.passed}/${results.summary.total} passed`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/code-quality/typecheck - Run type checking
	 */
	async runTypeCheck(projectId: string, request: TypeCheckRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = TypeCheckRequest.parse(request);

			console.log(chalk.blue('🔍 Running type checking...'));

			const result = {
				id: randomUUID(),
				type: 'typecheck',
				success: true,
				errors: [],
				warnings: [],
				duration: 0,
				startTime: new Date().toISOString(),
				endTime: new Date().toISOString()
			};

			try {
				const startTime = Date.now();

				// Run svelte-check
				const svelteCheckOutput = execSync('svelte-kit sync && svelte-check --tsconfig ./tsconfig.json', {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				// Parse output for errors and warnings
				result.errors = this.parseTypeCheckOutput(svelteCheckOutput, 'error');
				result.warnings = this.parseTypeCheckOutput(svelteCheckOutput, 'warning');

				result.duration = Date.now() - startTime;
				result.success = result.errors.length === 0;
				result.endTime = new Date().toISOString();

			} catch (error: any) {
				result.success = false;
				result.errors = [
					{
						message: error.message || 'Type checking failed',
						file: 'unknown',
						line: 0,
						column: 0
					}
				];
			}

			return {
				success: result.success,
				data: result,
				message: result.success ? 'Type checking passed' : `Type checking failed with ${result.errors.length} errors`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/code-quality/test - Run tests
	 */
	async runTests(projectId: string, request: TestRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = TestRequest.parse(request);

			console.log(chalk.blue('🧪 Running tests...'));

			const result = {
				id: randomUUID(),
				type: 'test',
				success: true,
				suite: validated.suite || 'all',
				coverage: validated.coverage,
				stats: {
					total: 0,
					passed: 0,
					failed: 0,
					skipped: 0
				},
				tests: [],
				duration: 0,
				startTime: new Date().toISOString(),
				endTime: new Date().toISOString()
			};

			try {
				const startTime = Date.now();

				// Build vitest command
				const args = ['vitest', 'run'];
				if (validated.coverage) args.push('--coverage');
				if (validated.suite) args.push('--dir', validated.suite);
				if (validated.ui) args.push('--ui');
				if (validated.watch) args.push('--watch');

				const testOutput = execSync(args.join(' '), {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				// Parse test output
				result.stats = this.parseTestOutput(testOutput);
				result.success = result.stats.failed === 0;
				result.duration = Date.now() - startTime;
				result.endTime = new Date().toISOString();

			} catch (error: any) {
				result.success = false;
				result.stats.failed = 1;
			}

			return {
				success: result.success,
				data: result,
				message: result.success ? `Tests passed: ${result.stats.passed}/${result.stats.total}` : `Tests failed: ${result.stats.failed} failures`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * Run lint check
	 */
	private async runLintCheck(fix: boolean): Promise<any> {
		try {
			console.log(chalk.blue('🔍 Running linting...'));

			const result = {
				type: 'lint',
				success: true,
				issues: [],
				fixed: 0,
				duration: 0
			};

			const startTime = Date.now();

			try {
				// Run ultracite lint
				const cmd = fix ? 'npx ultracite --fix' : 'npx ultracite --check';
				const output = execSync(cmd, {
					cwd: this.projectRoot,
					encoding: 'utf8',
					stdio: 'pipe'
				});

				result.success = true;
			} catch (error: any) {
				result.success = false;
				result.issues = this.parseLintOutput(error.stdout || error.message);
				if (fix) {
					result.fixed = result.issues.length;
					result.issues = [];
					result.success = true;
				}
			}

			result.duration = Date.now() - startTime;
			return result;
		} catch (error) {
			return {
				type: 'lint',
				success: false,
				issues: [{ message: 'Linting failed to run' }],
				fixed: 0,
				duration: 0
			};
		}
	}

	/**
	 * Run format check
	 */
	private async runFormatCheck(fix: boolean): Promise<any> {
		try {
			console.log(chalk.blue('🎨 Running formatting check...'));

			const result = {
				type: 'format',
				success: true,
				files: [],
				duration: 0
			};

			const startTime = Date.now();

			try {
				// Run ultracite format check
				const cmd = fix ? 'npx ultracite --write' : 'npx ultracite --check';
				execSync(cmd, {
					cwd: this.projectRoot,
					stdio: 'pipe'
				});

				result.success = true;
			} catch (error: any) {
				result.success = false;
				result.files = this.parseFormatOutput(error.stdout || error.message);
				if (fix) {
					result.files = [];
					result.success = true;
				}
			}

			result.duration = Date.now() - startTime;
			return result;
		} catch (error) {
			return {
				type: 'format',
				success: false,
				files: [{ path: 'unknown', message: 'Formatting failed to run' }],
				duration: 0
			};
		}
	}

	/**
	 * Parse type check output
	 */
	private parseTypeCheckOutput(output: string, severity: 'error' | 'warning'): any[] {
		const issues: any[] = [];
		const lines = output.split('\n');

		for (const line of lines) {
			if (line.toLowerCase().includes(severity)) {
				const match = line.match(/^(.+):(\d+):(\d+):\s+(.+)$/);
				if (match) {
					issues.push({
						file: match[1],
						line: parseInt(match[2]),
						column: parseInt(match[3]),
						message: match[4],
						severity
					});
				}
			}
		}

		return issues;
	}

	/**
	 * Parse test output
	 */
	private parseTestOutput(output: string): any {
		const stats = {
			total: 0,
			passed: 0,
			failed: 0,
			skipped: 0
		};

		const lines = output.split('\n');
		for (const line of lines) {
			if (line.includes('Test Files')) {
				const match = line.match(/(\d+)\spassed/);
				if (match) stats.passed = parseInt(match[1]);

				const failedMatch = line.match(/(\d+)\sfailed/);
				if (failedMatch) stats.failed = parseInt(failedMatch[1]);

				const totalMatch = line.match(/(\d+)\stotal/);
				if (totalMatch) stats.total = parseInt(totalMatch[1]);
			}
		}

		return stats;
	}

	/**
	 * Parse lint output
	 */
	private parseLintOutput(output: string): any[] {
		const issues: any[] = [];
		const lines = output.split('\n');

		for (const line of lines) {
			if (line.includes('error') || line.includes('warning')) {
				const match = line.match(/^(.+):(\d+):(\d+):\s+(error|warning)\s+(.+)$/);
				if (match) {
					issues.push({
						file: match[1],
						line: parseInt(match[2]),
						column: parseInt(match[3]),
						severity: match[4],
						message: match[5]
					});
				}
			}
		}

		return issues;
	}

	/**
	 * Parse format output
	 */
	private parseFormatOutput(output: string): any[] {
		const files: any[] = [];
		const lines = output.split('\n');

		for (const line of lines) {
			if (line.includes('would be formatted')) {
				const match = line.match(/^(.+)\swould\sbe\sformatted$/);
				if (match) {
					files.push({
						path: match[1],
						message: 'File would be formatted'
					});
				}
			}
		}

		return files;
	}
}