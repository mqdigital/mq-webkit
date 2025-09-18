import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Preview build locally
 * @param options Command options
 */
export async function preview(options: any = {}) {
	try {
		console.log(chalk.blue('🔍 Starting preview server...'));

		const args = ['vite', 'preview'];

		if (options.port) {
			args.push('--port', options.port);
		}

		if (options.host) {
			args.push('--host', options.host);
		}

		if (options.open) {
			args.push('--open');
		}

		execSync(args.join(' '), {
			cwd: process.cwd(),
			stdio: 'inherit'
		});

	} catch (error) {
		console.error(chalk.red('❌ Preview failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}