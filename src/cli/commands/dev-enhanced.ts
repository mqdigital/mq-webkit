import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BaseCommand, CommandOptions } from '../base-command.js';

export interface DevOptions extends CommandOptions {
	port?: string | number;
	host?: string;
	open?: boolean;
	hmr?: boolean;
	inspect?: boolean;
	inspectBrk?: boolean;
	https?: boolean;
	mode?: 'development' | 'test';
}

export class DevCommand extends BaseCommand {
	private devProcess: any = null;

	async execute(options: DevOptions): Promise<void> {
		this.validateProject();
		this.isWebKitProject();

		const projectRoot = this.context.projectRoot;
		const packageJson = this.loadPackageJson(join(projectRoot, 'package.json'));

		// Validate project type
		this.validateSvelteKitProject(packageJson);

		// Parse and validate options
		const devConfig = await this.parseDevOptions(options, packageJson);

		// Start development server
		await this.startDevServer(devConfig, projectRoot);
	}

	private loadPackageJson(packageJsonPath: string): any {
		try {
			const content = readFileSync(packageJsonPath, 'utf8');
			return JSON.parse(content);
		} catch (error) {
			throw new Error(`Failed to read package.json: ${error}`);
		}
	}

	private validateSvelteKitProject(packageJson: any): void {
		const hasSvelteKit = packageJson.dependencies?.['@sveltejs/kit'] ||
		                   packageJson.devDependencies?.['@sveltejs/kit'];

		if (!hasSvelteKit) {
			throw new Error('This doesn\'t appear to be a SvelteKit project. The dev command only works with SvelteKit projects.');
		}
	}

	private async parseDevOptions(options: DevOptions, packageJson: any): Promise<{
		port: number;
		host: string;
		open: boolean;
		hmr: boolean;
		inspect: boolean;
		inspectBrk: boolean;
		https: boolean;
		mode: string;
		command: string;
		env: Record<string, string>;
	}> {
		const port = parseInt(options.port?.toString() || '3000');
		const host = options.host || 'localhost';

		// Validate port
		if (port < 1 || port > 65535) {
			throw new Error('Port must be between 1 and 65535');
		}

		// Check if port is available
		if (!await this.isPortAvailable(port)) {
			this.warn(`Port ${port} is already in use. Trying alternative ports...`);
			const availablePort = await this.findAvailablePort(port, port + 10);
			if (availablePort !== port) {
				this.info(`Using port ${availablePort} instead`);
			}
		}

		// Determine dev command
		let command = 'bun run dev';
		if (packageJson.scripts?.['dev:custom']) {
			command = 'npm run dev:custom';
		} else if (packageJson.scripts?.['dev:https']) {
			command = options.https ? 'npm run dev:https' : 'npm run dev';
		}

		// Build environment variables
		const env = {
			...process.env,
			PORT: port.toString(),
			HOST: host,
			NODE_ENV: options.mode || 'development',
			DEV_MODE: 'true'
		};

		if (options.https) {
			env.HTTPS = 'true';
		}

		if (options.hmr !== false) {
			env.HMR = 'true';
		}

		return {
			port,
			host,
			open: options.open || false,
			hmr: options.hmr !== false,
			inspect: options.inspect || false,
			inspectBrk: options.inspectBrk || false,
			https: options.https || false,
			mode: options.mode || 'development',
			command,
			env
		};
	}

	private async isPortAvailable(port: number): Promise<boolean> {
		return new Promise((resolve) => {
			const net = require('net');
			const server = net.createServer();

			server.listen(port, () => {
				server.once('close', () => resolve(true));
				server.close();
			});

			server.on('error', () => resolve(false));
		});
	}

	private async findAvailablePort(startPort: number, endPort: number): Promise<number> {
		for (let port = startPort; port <= endPort; port++) {
			if (await this.isPortAvailable(port)) {
				return port;
			}
		}
		throw new Error(`No available ports found between ${startPort} and ${endPort}`);
	}

	private async startDevServer(config: any, projectRoot: string): Promise<void> {
		this.info('🚀 Starting development server...');
		this.info(`📡 Port: ${config.port}`);
		this.info(`🌐 Host: ${config.host}`);
		this.info(`🔥 Mode: ${config.mode}`);

		// Build command arguments
		const args = config.command.split(' ');
		const command = args.shift();

		// Add debugging options if requested
		if (config.inspect) {
			args.unshift('--inspect');
		} else if (config.inspectBrk) {
			args.unshift('--inspect-brk');
		}

		// Start the development server
		this.devProcess = spawn(command, args, {
			stdio: 'inherit',
			env: config.env,
			cwd: projectRoot
		});

		// Handle process events
		this.devProcess.on('error', (error: any) => {
			this.error('Failed to start development server:', error);
			process.exit(1);
		});

		this.devProcess.on('exit', (code: number) => {
			if (code !== 0) {
				this.error(`Development server exited with code ${code}`);
				process.exit(code || 1);
			}
		});

		// Setup graceful shutdown
		this.setupGracefulShutdown();

		// Open browser if requested
		if (config.open) {
			await this.openBrowser(config.host, config.port);
		}

		// Show success message
		this.success('Development server started successfully!');
		this.info(`📍 Local: ${config.https ? 'https' : 'http'}://${config.host}:${config.port}`);
		this.info('Press Ctrl+C to stop');

		// Log additional info
		if (config.hmr) {
			this.info('🔄 Hot Module Replacement enabled');
		}

		if (config.inspect) {
			this.info('🔍 Debug mode enabled - Chrome DevTools can connect');
		}
	}

	private setupGracefulShutdown(): void {
		const shutdown = (signal: string) => {
			this.info(`\n🛑 Stopping development server (${signal})...`);
			if (this.devProcess) {
				this.devProcess.kill(signal);
			}
			process.exit(0);
		};

		process.on('SIGINT', () => shutdown('SIGINT'));
		process.on('SIGTERM', () => shutdown('SIGTERM'));
		process.on('SIGHUP', () => shutdown('SIGHUP'));
	}

	private async openBrowser(host: string, port: number, https = false): Promise<void> {
		try {
			const url = `${https ? 'https' : 'http'}://${host}:${port}`;

			// Try to import 'open' package
			let openFn;
			try {
				const openModule = await import('open');
				openFn = openModule.default;
			} catch {
				// Fallback to child_process for systems without 'open' package
				const { spawn } = await import('node:child_process');
				const platform = process.platform;

				if (platform === 'darwin') {
					spawn('open', [url]);
				} else if (platform === 'win32') {
					spawn('cmd', ['/c', 'start', url]);
				} else {
					spawn('xdg-open', [url]);
				}
				return;
			}

			// Wait a bit for server to start
			setTimeout(async () => {
				try {
					await openFn(url);
				} catch (error) {
					this.warn('Could not open browser automatically');
					this.info(`Please open: ${url}`);
				}
			}, 2000);

		} catch (error) {
			this.warn('Could not open browser automatically');
		}
	}

	async executeInspect(options: DevOptions): Promise<void> {
		this.validateProject();
		this.isWebKitProject();

		const projectRoot = this.context.projectRoot;
		const packageJson = this.loadPackageJson(join(projectRoot, 'package.json'));

		// Start with inspect mode
		options.inspect = true;
		const devConfig = await this.parseDevOptions(options, packageJson);

		this.info('🔍 Starting development server with debug mode...');
		this.info('💡 Chrome DevTools can connect to inspect the application');
		this.info('📍 Open Chrome DevTools > More Tools > Remote devices');

		await this.startDevServer(devConfig, projectRoot);
	}
}

/**
 * Legacy function for backward compatibility
 */
export async function dev(options: DevOptions = {}): Promise<void> {
	const command = new DevCommand();
	await command.run(options);
}