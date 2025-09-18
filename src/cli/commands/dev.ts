import chalk from 'chalk';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Start development server
 * @param options Command options
 */
export async function dev(options: any = {}) {
	const port = options.port || 3000;
	const host = options.host || 'localhost';
	const open = options.open || false;

	try {
		// Check if we're in a WebKit project
		const packageJsonPath = join(process.cwd(), 'package.json');
		if (!existsSync(packageJsonPath)) {
			console.error(chalk.red('❌ No package.json found. Are you in a WebKit project directory?'));
			process.exit(1);
		}

		const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));

		// Check if this is a SvelteKit project
		if (!packageJson.devDependencies || !packageJson.devDependencies['@sveltejs/kit']) {
			console.error(chalk.red('❌ This doesn\'t appear to be a SvelteKit project. The dev command only works with SvelteKit projects.'));
			process.exit(1);
		}

		console.log(chalk.blue('🚀 Starting development server...'));
		console.log(chalk.cyan(`📡 Port: ${port}`));
		console.log(chalk.cyan(`🌐 Host: ${host}`));
		console.log(chalk.cyan(`🔥 Mode: development`));

		// Build environment variables
		const env = {
			...process.env,
			PORT: port.toString(),
			HOST: host,
			NODE_ENV: 'development'
		};

		// Start the development server
		const devProcess = spawn('bun', ['run', 'dev'], {
			stdio: 'inherit',
			env,
			cwd: process.cwd()
		});

		// Handle process events
		devProcess.on('error', (error) => {
			console.error(chalk.red('❌ Failed to start development server:'));
			console.error(chalk.red(error.message));
			process.exit(1);
		});

		devProcess.on('exit', (code) => {
			if (code !== 0) {
				console.error(chalk.red(`❌ Development server exited with code ${code}`));
				process.exit(code || 1);
			}
		});

		// Graceful shutdown
		process.on('SIGINT', () => {
			console.log(chalk.blue('\n🛑 Stopping development server...'));
			devProcess.kill('SIGINT');
			process.exit(0);
		});

		process.on('SIGTERM', () => {
			console.log(chalk.blue('\n🛑 Stopping development server...'));
			devProcess.kill('SIGTERM');
			process.exit(0);
		});

		// Open browser if requested
		if (open) {
			setTimeout(async () => {
				try {
					const { default: open } = await import('open');
					await open(`http://${host}:${port}`);
				} catch (error) {
					console.log(chalk.yellow('⚠️  Could not open browser automatically'));
					console.log(chalk.blue(`📍 Please open: http://${host}:${port}`));
				}
			}, 2000);
		}

		console.log(chalk.green('\n✅ Development server started successfully!'));
		console.log(chalk.blue(`📍 Local: http://${host}:${port}`));
		console.log(chalk.gray('Press Ctrl+C to stop'));

	} catch (error) {
		console.error(chalk.red('❌ Error starting development server:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}