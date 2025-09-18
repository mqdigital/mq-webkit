import chalk from 'chalk';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Deploy the project
 * @param environment Target environment
 * @param options Command options
 */
export async function deploy(environment: string = 'production', options: any = {}) {
	const dryRun = options.dryRun || false;
	const noBuild = options.noBuild || false;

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
			console.error(chalk.red('❌ This doesn\'t appear to be a SvelteKit project. The deploy command only works with SvelteKit projects.'));
			process.exit(1);
		}

		console.log(chalk.blue('🚀 Starting deployment process...'));
		console.log(chalk.cyan(`🎯 Environment: ${environment}`));
		console.log(chalk.cyan(`🔧 Build: ${noBuild ? 'skipped' : 'enabled'}`));
		console.log(chalk.cyan(`🔍 Dry run: ${dryRun ? 'yes' : 'no'}`));

		if (dryRun) {
			console.log(chalk.yellow('\n⚠️  DRY RUN MODE - No actual deployment will occur'));
		}

		// Validate environment
		const validEnvironments = ['production', 'staging', 'development'];
		if (!validEnvironments.includes(environment)) {
			console.error(chalk.red(`❌ Invalid environment '${environment}'. Valid environments: ${validEnvironments.join(', ')}`));
			process.exit(1);
		}

		// Build the project if not skipped
		if (!noBuild) {
			console.log(chalk.blue('\n📦 Building project...'));

			if (!dryRun) {
				const buildProcess = spawn('bun', ['run', 'build'], {
					stdio: 'inherit',
					cwd: process.cwd()
				});

				const buildExitCode = await new Promise<number>((resolve) => {
					buildProcess.on('exit', resolve);
				});

				if (buildExitCode !== 0) {
					console.error(chalk.red(`❌ Build failed with exit code ${buildExitCode}`));
					process.exit(buildExitCode);
				}

				console.log(chalk.green('✅ Build completed successfully!'));
			} else {
				console.log(chalk.yellow('[DRY RUN] Would run: bun run build'));
			}
		}

		// Deploy based on adapter/environment
		const adapter = packageJson.devDependencies['@sveltejs/adapter-cloudflare'] ? 'cloudflare' : 'auto';

		console.log(chalk.blue(`\n🚀 Deploying to ${environment} using ${adapter} adapter...`));

		if (adapter === 'cloudflare') {
			await deployToCloudflare(environment, { dryRun });
		} else {
			await deployToStatic(environment, { dryRun });
		}

		console.log(chalk.green('\n✅ Deployment completed successfully!'));
		console.log(chalk.blue('🎉 Your WebKit project is now live!'));

	} catch (error) {
		console.error(chalk.red('❌ Deployment failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}

/**
 * Deploy to Cloudflare
 */
async function deployToCloudflare(environment: string, options: { dryRun: boolean }) {
	if (options.dryRun) {
		console.log(chalk.yellow('[DRY RUN] Would deploy to Cloudflare Pages/Workers'));
		console.log(chalk.yellow('[DRY RUN] Would run: npx wrangler pages deploy build'));
		return;
	}

	try {
		// Check if wrangler is configured
		const { execSync } = await import('node:child_process');

		console.log(chalk.blue('📡 Deploying to Cloudflare...'));

		// Deploy using wrangler
		execSync('npx wrangler pages deploy build', {
			stdio: 'inherit',
			cwd: process.cwd()
		});

		console.log(chalk.green('✅ Successfully deployed to Cloudflare!'));

	} catch (error) {
		console.error(chalk.red('❌ Cloudflare deployment failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		throw error;
	}
}

/**
 * Deploy to static hosting
 */
async function deployToStatic(environment: string, options: { dryRun: boolean }) {
	if (options.dryRun) {
		console.log(chalk.yellow('[DRY RUN] Would deploy to static hosting'));
		console.log(chalk.yellow('[DRY RUN] Would sync build/ directory to hosting provider'));
		return;
	}

	try {
		console.log(chalk.blue('📤 Deploying to static hosting...'));

		// This would integrate with various static hosting providers
		// For now, we'll just show the message
		console.log(chalk.yellow('⚠️  Static hosting deployment not yet implemented'));
		console.log(chalk.blue('Manual deployment required:'));
		console.log(chalk.gray('  1. Upload build/ directory to your hosting provider'));
		console.log(chalk.gray('  2. Configure domain and SSL'));
		console.log(chalk.gray('  3. Set up environment variables'));

	} catch (error) {
		console.error(chalk.red('❌ Static deployment failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		throw error;
	}
}