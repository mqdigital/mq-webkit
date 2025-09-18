import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Format code using ultracite
 * @param path Path to format
 * @param options Command options
 */
export async function format(path: string = '.', options: any = {}) {
	try {
		console.log(chalk.blue('🎨 Formatting code...'));
		console.log(chalk.cyan(`📁 Path: ${path}`));

		const args = ['ultracite'];

		if (options.check) {
			args.push('check');
			if (path !== '.') {
				args.push(path);
			}
		} else {
			args.push('fix');
			if (path !== '.') {
				args.push(path);
			}
		}

		execSync(args.join(' '), {
			cwd: process.cwd(),
			stdio: 'inherit'
		});

		if (options.check) {
			console.log(chalk.green('✅ Code formatting check completed!'));
		} else {
			console.log(chalk.green('✅ Code formatting completed!'));
		}

	} catch (error) {
		console.error(chalk.red('❌ Code formatting failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}