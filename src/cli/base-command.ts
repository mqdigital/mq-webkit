import chalk from 'chalk';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ConfigManager } from '../utils/config.js';
import { LoggingService, LogCategory } from '../services/logging.service.js';

export interface CommandOptions {
	debug?: boolean;
	verbose?: boolean;
	quiet?: boolean;
	noColor?: boolean;
	[key: string]: any;
}

export interface CommandContext {
	projectRoot: string;
	config: ConfigManager;
	logging: LoggingService;
	options: CommandOptions;
	args: string[];
}

export abstract class BaseCommand {
	protected config: ConfigManager;
	protected logging: LoggingService;
	protected context: CommandContext;

	constructor() {
		this.config = new ConfigManager('webkit', {}, {
			env: 'WEBKIT',
			configDir: join(process.cwd(), '.config')
		});

		this.logging = new LoggingService({
			enableStructured: true,
			enablePerformanceTracking: true,
			environment: process.env.NODE_ENV || 'development'
		});
	}

	/**
	 * Initialize command context
	 */
	protected async initializeContext(options: CommandOptions, args: string[] = []): Promise<CommandContext> {
		const projectRoot = this.findProjectRoot();

		this.context = {
			projectRoot,
			config: this.config,
			logging: this.logging,
			options,
			args
		};

		return this.context;
	}

	/**
	 * Find the project root directory
	 */
	protected findProjectRoot(): string {
		let currentDir = process.cwd();

		while (currentDir !== '/') {
			if (existsSync(join(currentDir, 'package.json'))) {
				return currentDir;
			}
			currentDir = join(currentDir, '..');
		}

		return process.cwd();
	}

	/**
	 * Check if we're in a WebKit project
	 */
	protected isWebKitProject(projectRoot?: string): boolean {
		const root = projectRoot || this.context.projectRoot;
		const packageJsonPath = join(root, 'package.json');

		if (!existsSync(packageJsonPath)) {
			return false;
		}

		try {
			const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
			return packageJson.dependencies?.webkit || packageJson.devDependencies?.webkit;
		} catch {
			return false;
		}
	}

	/**
	 * Validate project requirements
	 */
	protected validateProject(): void {
		if (!this.isWebKitProject()) {
			this.error('❌ Not a WebKit project. Please run this command from a WebKit project directory.');
			process.exit(1);
		}
	}

	/**
	 * Log success message
	 */
	protected success(message: string): void {
		if (this.context.options.quiet) return;
		this.logging.info(chalk.green(`✅ ${message}`), {
			category: LogCategory.COMMAND,
			metadata: { command: this.constructor.name }
		});
	}

	/**
	 * Log error message
	 */
	protected error(message: string, error?: Error): void {
		this.logging.error(chalk.red(`❌ ${message}`), {
			category: LogCategory.COMMAND,
			metadata: {
				command: this.constructor.name,
				error: error?.message
			}
		});

		if (error && this.context.options.debug) {
			console.error(error);
		}
	}

	/**
	 * Log warning message
	 */
	protected warn(message: string): void {
		if (this.context.options.quiet) return;
		this.logging.warn(chalk.yellow(`⚠️ ${message}`), {
			category: LogCategory.COMMAND,
			metadata: { command: this.constructor.name }
		});
	}

	/**
	 * Log info message
	 */
	protected info(message: string): void {
		if (this.context.options.quiet) return;
		this.logging.info(chalk.blue(`ℹ️ ${message}`), {
			category: LogCategory.COMMAND,
			metadata: { command: this.constructor.name }
		});
	}

	/**
	 * Log debug message
	 */
	protected debug(message: string, metadata?: any): void {
		if (!this.context.options.debug && !this.context.options.verbose) return;
		this.logging.debug(chalk.gray(`🔍 ${message}`), {
			category: LogCategory.COMMAND,
			metadata: {
				command: this.constructor.name,
				...metadata
			}
		});
	}

	/**
	 * Log step message
	 */
	protected step(step: number, total: number, message: string): void {
		if (this.context.options.quiet) return;
		this.logging.info(chalk.cyan(`[${step}/${total}] ${message}`), {
			category: LogCategory.COMMAND,
			metadata: { command: this.constructor.name }
		});
	}

	/**
	 * Execute command with error handling
	 */
	protected async executeCommand(fn: () => Promise<void>): Promise<void> {
		const startTime = Date.now();

		try {
			this.debug(`Starting ${this.constructor.name}`, {
				options: this.context.options,
				args: this.context.args
			});

			await fn();

			const duration = Date.now() - startTime;
			this.debug(`Completed ${this.constructor.name}`, { duration });

		} catch (error) {
			const duration = Date.now() - startTime;
			this.error(`Command failed: ${error instanceof Error ? error.message : 'Unknown error'}`, error as Error);
			this.debug(`Failed ${this.constructor.name}`, {
				duration,
				error: error instanceof Error ? error.message : error
			});

			if (this.context.options.debug) {
				throw error;
			}

			process.exit(1);
		}
	}

	/**
	 * Abstract method that must be implemented by subclasses
	 */
	abstract execute(options: CommandOptions, ...args: string[]): Promise<void>;

	/**
	 * Optional pre-execute hook
	 */
	protected async preExecute(): Promise<void> {
		// Override in subclasses if needed
	}

	/**
	 * Optional post-execute hook
	 */
	protected async postExecute(): Promise<void> {
		// Override in subclasses if needed
	}

	/**
	 * Main entry point for command execution
	 */
	async run(options: CommandOptions, ...args: string[]): Promise<void> {
		await this.initializeContext(options, args);

		await this.executeCommand(async () => {
			await this.preExecute();
			await this.execute(options, ...args);
			await this.postExecute();
		});
	}
}