import { z } from "zod";

// Import related types
type ProjectConfiguration = import("./project-config").ProjectConfiguration;
type PackageManagerConfig = import("../models/package-manager-config").PackageManagerConfig;

/**
 * AssumedDefaults represents the default configuration values for the project
 */
export class AssumedDefaults {
	private defaults: DefaultConfiguration;
	private environmentDefaults: EnvironmentDefaults;

	/**
	 * Create a new AssumedDefaults instance
	 * @param customDefaults Optional custom defaults to override system defaults
	 */
	constructor(customDefaults?: Partial<DefaultConfiguration>) {
		this.environmentDefaults = this.getEnvironmentDefaults();
		this.defaults = this.mergeWithSystemDefaults(customDefaults || {});
	}

	/**
	 * Apply defaults to a configuration object
	 * @param config Configuration object to apply defaults to
	 * @returns Configuration with defaults applied
	 */
	applyTo<T extends Record<string, any>>(config: T): T {
		return this.deepMerge(this.defaults, config);
	}

	/**
	 * Merge dependencies with defaults
	 * @param dependencies Dependencies to merge with defaults
	 * @returns Merged dependencies
	 */
	mergeDependencies(dependencies: Record<string, string>): Record<string, string> {
		const merged = { ...this.defaults.dependencies, ...dependencies };

		// Remove duplicates and ensure latest versions
		return Object.keys(merged).reduce((acc, key) => {
			acc[key] = merged[key];
			return acc;
		}, {} as Record<string, string>);
	}

	/**
	 * Validate the defaults configuration
	 * @returns Validation result
	 */
	validate(): ValidationResult {
		try {
			DefaultConfigurationSchema.parse(this.defaults);
			return { isValid: true, errors: [] };
		} catch (error) {
			if (error instanceof z.ZodError) {
				return {
					isValid: false,
					errors: error.errors.map(err => ({
						field: err.path.join('.'),
						message: err.message,
						suggestion: this.getSuggestion(err)
					}))
				};
			}
			return {
				isValid: false,
				errors: [{ field: 'unknown', message: 'Unknown validation error', suggestion: null }]
			};
		}
	}

	/**
	 * Get environment-specific defaults
	 * @returns Environment defaults
	 */
	getEnvironmentDefaults(): EnvironmentDefaults {
		const nodeEnv = process.env.NODE_ENV || 'development';

		return {
			development: {
				port: 3000,
				environment: 'development',
				sourceMap: true,
				minify: false,
				optimize: false,
				cache: true,
				watch: true
			},
			production: {
				port: 80,
				environment: 'production',
				sourceMap: false,
				minify: true,
				optimize: true,
				cache: true,
				watch: false
			},
			test: {
				port: 3001,
				environment: 'test',
				sourceMap: true,
				minify: false,
				optimize: false,
				cache: false,
				watch: false
			}
		}[nodeEnv] || this.environmentDefaults.development;
	}

	/**
	 * Get current environment-specific defaults
	 * @returns Current environment defaults
	 */
	getCurrentEnvironmentDefaults(): EnvironmentDefaultConfig {
		return this.getEnvironmentDefaults();
	}

	/**
	 * Override defaults programmatically
	 * @param overrides Default overrides to apply
	 * @returns Updated AssumedDefaults instance
	 */
	override(overrides: Partial<DefaultConfiguration>): AssumedDefaults {
		const mergedDefaults = this.deepMerge(this.defaults, overrides);
		return new AssumedDefaults(mergedDefaults);
	}

	/**
	 * Get all defaults
	 * @returns Complete defaults configuration
	 */
	getDefaults(): DefaultConfiguration {
		return { ...this.defaults };
	}

	/**
	 * Get specific default value by path
	 * @param path Dot-separated path to the default value
	 * @returns Default value or undefined if not found
	 */
	getDefault(path: string): any {
		return this.getNestedValue(this.defaults, path);
	}

	/**
	 * Set a specific default value
	 * @param path Dot-separated path to the default value
	 * @param value Value to set
	 * @returns Updated AssumedDefaults instance
	 */
	setDefault(path: string, value: any): AssumedDefaults {
		const newDefaults = { ...this.defaults };
		this.setNestedValue(newDefaults, path, value);
		return new AssumedDefaults(newDefaults);
	}

	/**
	 * Merge custom defaults with system defaults
	 * @param customDefaults Custom defaults to merge
	 * @returns Merged defaults
	 */
	private mergeWithSystemDefaults(customDefaults: Partial<DefaultConfiguration>): DefaultConfiguration {
		const systemDefaults: DefaultConfiguration = {
			projectName: 'my-project',
			template: 'base',
			theme: 'light',
			components: [],
			modules: [],
			dependencies: {
				'@sveltejs/kit': '^2.0.0',
				'svelte': '^4.0.0',
				'typescript': '^5.0.0',
				'tailwindcss': '^3.0.0',
				'daisyui': '^4.0.0',
				'@sveltejs/adapter-auto': '^3.0.0',
				'@sveltejs/adapter-cloudflare': '^4.0.0',
				'vite': '^5.0.0',
				'autoprefixer': '^10.0.0'
			},
			paths: {
				source: './src',
				public: './public',
				output: './dist',
				assets: './src/assets',
				components: './src/components',
				templates: './src/templates'
			},
			build: {
				command: 'npm run build',
				outputDir: './dist',
				environment: 'development',
				sourceDir: './src',
				publicDir: './public',
				assetsDir: './src/assets',
				minify: false,
				sourceMap: true,
				optimize: false,
				cache: true,
				watch: true,
				devServer: {
					port: 3000,
					host: 'localhost',
					https: false
				}
			},
			port: 3000,
			packageManager: {
				type: 'npm',
				version: 'latest',
				commands: {
					install: 'npm install',
					build: 'npm run build',
					dev: 'npm run dev',
					test: 'npm test'
				}
			}
		};

		return this.deepMerge(systemDefaults, customDefaults);
	}

	/**
	 * Deep merge two objects
	 * @param target Target object
	 * @param source Source object to merge
	 * @returns Merged object
	 */
	private deepMerge(target: any, source: any): any {
		if (typeof target !== 'object' || target === null) return source;
		if (typeof source !== 'object' || source === null) return target;

		const output = { ...target };

		for (const key in source) {
			if (source.hasOwnProperty(key)) {
				if (typeof source[key] === 'object' && source[key] !== null) {
					output[key] = this.deepMerge(target[key], source[key]);
				} else {
					output[key] = source[key];
				}
			}
		}

		return output;
	}

	/**
	 * Get nested value from object using dot notation
	 * @param obj Object to get value from
	 * @param path Dot-separated path
	 * @returns Value or undefined
	 */
	private getNestedValue(obj: any, path: string): any {
		return path.split('.').reduce((current, key) => {
			return current && current[key] !== undefined ? current[key] : undefined;
		}, obj);
	}

	/**
	 * Set nested value in object using dot notation
	 * @param obj Object to set value in
	 * @param path Dot-separated path
	 * @param value Value to set
	 */
	private setNestedValue(obj: any, path: string, value: any): void {
		const keys = path.split('.');
		const lastKey = keys.pop();

		if (!lastKey) return;

		const target = keys.reduce((current, key) => {
			if (current[key] === undefined) {
				current[key] = {};
			}
			return current[key];
		}, obj);

		target[lastKey] = value;
	}

	/**
	 * Get suggestion for validation error
	 * @param error Zod validation error
	 * @returns Suggestion string or null
	 */
	private getSuggestion(error: z.ZodIssue): string | null {
		switch (error.code) {
			case 'invalid_type':
				if (error.expected === 'string') return 'Please provide a valid string value';
				if (error.expected === 'number') return 'Please provide a valid number';
				if (error.expected === 'boolean') return 'Please provide true or false';
				return 'Please check the value type';
			case 'too_small':
				if (error.type === 'string') return 'Value must not be empty';
				if (error.type === 'number') return 'Value must be greater than 0';
				return 'Value is too small';
			case 'invalid_enum_value':
				return `Valid values are: ${error.options.join(', ')}`;
			default:
				return 'Please check the defaults configuration';
		}
	}

	/**
	 * Convert to JSON
	 * @returns JSON representation
	 */
	toJSON(): DefaultConfiguration {
		return { ...this.defaults };
	}

	/**
	 * Create from JSON
	 * @param json JSON representation
	 * @returns AssumedDefaults instance
	 */
	static fromJSON(json: DefaultConfiguration): AssumedDefaults {
		return new AssumedDefaults(json);
	}
}

// Type definitions
export interface DefaultConfiguration {
	projectName: string;
	template: string;
	theme: string;
	components: any[];
	modules: string[];
	dependencies: Record<string, string>;
	paths: ProjectPaths;
	build: ProjectBuildConfig;
	port: number;
	packageManager: PackageManagerConfig;
}

export interface ProjectPaths {
	source: string;
	public: string;
	output: string;
	assets: string;
	components: string;
	templates: string;
}

export interface ProjectBuildConfig {
	command: string;
	outputDir: string;
	environment: "development" | "production" | "test";
	sourceDir: string;
	publicDir?: string;
	assetsDir?: string;
	minify: boolean;
	sourceMap: boolean;
	optimize: boolean;
	cache: boolean;
	watch?: boolean;
	devServer?: {
		port: number;
		host: string;
		https: boolean;
	};
}

export interface EnvironmentDefaults {
	development: EnvironmentDefaultConfig;
	production: EnvironmentDefaultConfig;
	test: EnvironmentDefaultConfig;
}

export interface EnvironmentDefaultConfig {
	port: number;
	environment: "development" | "production" | "test";
	sourceMap: boolean;
	minify: boolean;
	optimize: boolean;
	cache: boolean;
	watch: boolean;
}

export interface ValidationResult {
	isValid: boolean;
	errors: ValidationError[];
}

export interface ValidationError {
	field: string;
	message: string;
	suggestion: string | null;
}

// Zod schemas
const ProjectPathsSchema = z.object({
	source: z.string().min(1),
	public: z.string().min(1),
	output: z.string().min(1),
	assets: z.string().min(1),
	components: z.string().min(1),
	templates: z.string().min(1),
});

const ProjectBuildConfigSchema = z.object({
	command: z.string().min(1),
	outputDir: z.string().min(1),
	environment: z.enum(["development", "production", "test"]),
	sourceDir: z.string().min(1),
	publicDir: z.string().optional(),
	assetsDir: z.string().optional(),
	minify: z.boolean(),
	sourceMap: z.boolean(),
	optimize: z.boolean(),
	cache: z.boolean(),
	watch: z.boolean().optional(),
	devServer: z.object({
		port: z.number().min(1).max(65535),
		host: z.string(),
		https: z.boolean(),
	}).optional(),
});

const EnvironmentDefaultConfigSchema = z.object({
	port: z.number().min(1).max(65535),
	environment: z.enum(["development", "production", "test"]),
	sourceMap: z.boolean(),
	minify: z.boolean(),
	optimize: z.boolean(),
	cache: z.boolean(),
	watch: z.boolean(),
});

const DefaultConfigurationSchema = z.object({
	projectName: z.string().min(1),
	template: z.string().min(1),
	theme: z.string().min(1),
	components: z.array(z.any()),
	modules: z.array(z.string()),
	dependencies: z.record(z.string()),
	paths: ProjectPathsSchema,
	build: ProjectBuildConfigSchema,
	port: z.number().min(1).max(65535),
	packageManager: z.any(), // PackageManagerConfig will be validated by its own schema
});

// Export error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}