import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Lint code using ultracite
 * @param path Path to lint
 * @param options Command options
 */
export async function lint(path: string = '.', options: any = {}) {
	try {
		console.log(chalk.blue('🔍 Linting code...'));
		console.log(chalk.cyan(`📁 Path: ${path}`));

		const args = ['ultracite'];

		if (options.fix) {
			args.push('fix');
		} else {
			args.push('check');
		}

		if (path !== '.') {
			args.push(path);
		}

		execSync(args.join(' '), {
			cwd: process.cwd(),
			stdio: 'inherit'
		});

		console.log(chalk.green('✅ Code linting completed!'));

	} catch (error) {
		console.error(chalk.red('❌ Code linting failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}