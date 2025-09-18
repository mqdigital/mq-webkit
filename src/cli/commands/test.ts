import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Run tests
 * @param options Command options
 */
export async function test(options: any = {}) {
	try {
		console.log(chalk.blue('🧪 Running tests...'));

		const args = ['vitest'];

		if (options.watch) {
			args.push('--watch');
		}

		if (options.coverage) {
			args.push('--coverage');
		}

		if (options.reporter && options.reporter !== 'spec') {
			args.push('--reporter', options.reporter);
		}

		execSync(args.join(' '), {
			cwd: process.cwd(),
			stdio: 'inherit'
		});

		console.log(chalk.green('✅ Tests completed!'));

	} catch (error) {
		console.error(chalk.red('❌ Tests failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}