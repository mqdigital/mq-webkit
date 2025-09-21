import { readJsonFile, writeJsonFile, exists, ensureDirectory, joinPath, getHomeDirectory } from './filesystem'
import { z } from 'zod'

export interface ConfigOptions {
	env?: string
	configDir?: string
	cascade?: boolean
}

export interface ConfigValue {
	value: any
	source: 'default' | 'env' | 'file' | 'cli'
	overridden: boolean
}

export interface ConfigSchema {
	[key: string]: z.ZodType<any>
}

/**
 * Configuration manager with environment variable support, file-based config, and CLI overrides
 */
export class ConfigManager {
	private config: Record<string, ConfigValue> = {}
	private defaults: Record<string, any> = {}
	private schema: ConfigSchema = {}
	private configPath: string
	private envPrefix: string

	constructor(
		configName: string,
		schema: ConfigSchema = {},
		options: ConfigOptions = {}
	) {
		this.schema = schema
		this.envPrefix = options.env?.toUpperCase() || 'APP'

		// Set config path
		const configDir = options.configDir || joinPath(getHomeDirectory(), '.config', 'webkit')
		this.configPath = joinPath(configDir, `${configName}.json`)

		// Load configuration
		this.loadConfig(options.cascade !== false)
	}

	/**
	 * Get a configuration value
	 */
	get<T = any>(key: string, defaultValue?: T): T {
		const configValue = this.config[key]

		if (configValue === undefined) {
			if (defaultValue !== undefined) {
				this.set(key, defaultValue, 'default')
				return defaultValue
			}
			throw new Error(`Configuration key not found: ${key}`)
		}

		return configValue.value
	}

	/**
	 * Set a configuration value
	 */
	set(key: string, value: any, source: 'default' | 'env' | 'file' | 'cli' = 'cli'): void {
		// Validate against schema if available
		if (this.schema[key]) {
			try {
				this.schema[key].parse(value)
			} catch (error) {
				throw new Error(`Invalid value for ${key}: ${error}`)
			}
		}

		// Mark existing value as overridden
		if (this.config[key] && this.config[key].source !== source) {
			this.config[key].overridden = true
		}

		this.config[key] = {
			value,
			source,
			overridden: false
		}
	}

	/**
	 * Check if a configuration key exists
	 */
	has(key: string): boolean {
		return this.config[key] !== undefined
	}

	/**
	 * Get all configuration values
	 */
	all(): Record<string, any> {
		const result: Record<string, any> = {}
		for (const [key, configValue] of Object.entries(this.config)) {
			result[key] = configValue.value
		}
		return result
	}

	/**
	 * Get configuration metadata
	 */
	getMeta(key: string): ConfigValue | undefined {
		return this.config[key]
	}

	/**
	 * Reset configuration to defaults
	 */
	reset(): void {
		this.config = {}
		this.loadConfig(true)
	}

	/**
	 * Save configuration to file
	 */
	save(): void {
		const configToSave: Record<string, any> = {}

		// Only save values that came from file or CLI (not env or defaults)
		for (const [key, configValue] of Object.entries(this.config)) {
			if (configValue.source === 'file' || configValue.source === 'cli') {
				configToSave[key] = configValue.value
			}
		}

		ensureDirectory(joinPath(this.configPath, '..'))
		writeJsonFile(this.configPath, configToSave, true)
	}

	/**
	 * Load configuration from defaults, environment, and file
	 */
	private loadConfig(includeDefaults: boolean = true): void {
		// Set defaults first
		if (includeDefaults && Object.keys(this.defaults).length > 0) {
			for (const [key, value] of Object.entries(this.defaults)) {
				this.set(key, value, 'default')
			}
		}

		// Load from environment variables
		this.loadFromEnvironment()

		// Load from file
		this.loadFromFile()
	}

	/**
	 * Load configuration from environment variables
	 */
	private loadFromEnvironment(): void {
		for (const [key, schema] of Object.entries(this.schema)) {
			const envKey = `${this.envPrefix}_${key.toUpperCase().replace(/\./g, '_')}`
			const envValue = process.env[envKey]

			if (envValue !== undefined) {
				// Convert environment string to appropriate type
				const convertedValue = this.convertEnvValue(envValue, schema)
				if (convertedValue !== null) {
					this.set(key, convertedValue, 'env')
				}
			}
		}
	}

	/**
	 * Load configuration from file
	 */
	private loadFromFile(): void {
		if (exists(this.configPath)) {
			try {
				const fileConfig = readJsonFile(this.configPath)
				for (const [key, value] of Object.entries(fileConfig)) {
					this.set(key, value, 'file')
				}
			} catch (error) {
				console.warn(`Failed to load config file ${this.configPath}:`, error)
			}
		}
	}

	/**
	 * Convert environment variable string to appropriate type
	 */
	private convertEnvValue(value: string, schema: z.ZodType<any>): any {
		try {
			if (schema instanceof z.ZodBoolean) {
				return value.toLowerCase() === 'true' || value === '1'
			} else if (schema instanceof z.ZodNumber) {
				return Number(value)
			} else if (schema instanceof z.ZodArray) {
				return value.split(',').map(item => item.trim())
			} else {
				return value
			}
		} catch {
			return null
		}
	}

	/**
	 * Set default values
	 */
	setDefaults(defaults: Record<string, any>): void {
		this.defaults = { ...this.defaults, ...defaults }
		// Reload configuration to apply defaults
		this.loadConfig(true)
	}
}

/**
 * Create a configuration manager with common schemas
 */
export function createAppConfig(name: string, options: ConfigOptions = {}): ConfigManager {
	const schema: ConfigSchema = {
		// Core settings
		name: z.string().min(1),
		version: z.string().min(1),
		description: z.string().optional(),
		author: z.string().optional(),

		// Development settings
		dev: z.object({
			port: z.number().min(1).max(65535).default(3000),
			host: z.string().default('localhost'),
			https: z.boolean().default(false),
			open: z.boolean().default(false)
		}).optional(),

		// Build settings
		build: z.object({
			outDir: z.string().default('dist'),
			assetsDir: z.string().default('assets'),
			minify: z.boolean().default(true),
			sourcemap: z.boolean().default(false)
		}).optional(),

		// Logging settings
		logging: z.object({
			level: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
			file: z.string().optional(),
			maxSize: z.string().default('10MB'),
			maxFiles: z.number().default(5)
		}).optional()
	}

	return new ConfigManager(name, schema, options)
}

/**
 * Configuration utilities
 */
export const ConfigUtils = {
	/**
	 * Merge multiple configuration objects
	 */
	merge<T>(...configs: T[]): T {
		return configs.reduce((merged, config) => {
			return { ...merged, ...config }
		}, {} as T)
	},

	/**
	 * Get configuration value with fallback chain
	 */
	getWithFallback<T>(manager: ConfigManager, keys: string[], defaultValue?: T): T {
		for (const key of keys) {
			if (manager.has(key)) {
				return manager.get(key)
			}
		}
		if (defaultValue !== undefined) {
			return defaultValue
		}
		throw new Error(`None of the configuration keys found: ${keys.join(', ')}`)
	},

	/**
	 * Validate configuration against schema
	 */
	validate<T>(config: T, schema: z.ZodType<T>): { valid: boolean; errors?: string[] } {
		try {
			schema.parse(config)
			return { valid: true }
		} catch (error) {
			if (error instanceof z.ZodError) {
				return {
					valid: false,
					errors: error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
				}
			}
			return {
				valid: false,
				errors: [`Validation failed: ${error}`]
			}
		}
	},

	/**
	 * Get environment-specific configuration
	 */
	getEnvConfig<T>(manager: ConfigManager, env: string): T {
		const envKey = `env.${env}`
		if (manager.has(envKey)) {
			return manager.get(envKey)
		}
		throw new Error(`No configuration found for environment: ${env}`)
	},

	/**
	 * Watch configuration file for changes
	 */
	watchConfig(manager: ConfigManager, callback: () => void): () => void {
		// In a real implementation, this would use fs.watch
		// For now, return a no-op function
		console.warn('Config watching not implemented')
		return () => {}
	},

	/**
	 * Create configuration schema from object
	 */
	createSchema<T extends Record<string, any>>(defaults: T): ConfigSchema {
		const schema: ConfigSchema = {}

		for (const [key, value] of Object.entries(defaults)) {
			if (typeof value === 'string') {
				schema[key] = z.string()
			} else if (typeof value === 'number') {
				schema[key] = z.number()
			} else if (typeof value === 'boolean') {
				schema[key] = z.boolean()
			} else if (Array.isArray(value)) {
				schema[key] = z.array(z.any())
			} else if (value && typeof value === 'object') {
				schema[key] = z.record(z.any())
			} else {
				schema[key] = z.any()
			}
		}

		return schema
	}
}

/**
 * Configuration presets for common use cases
 */
export const ConfigPresets = {
	/**
	 * Development configuration preset
	 */
	development: {
		dev: {
			port: 3000,
			host: 'localhost',
			https: false,
			open: true
		},
		logging: {
			level: 'debug' as const
		},
		build: {
			minify: false,
			sourcemap: true
		}
	},

	/**
	 * Production configuration preset
	 */
	production: {
		dev: {
			port: 80,
			host: '0.0.0.0',
			https: true,
			open: false
		},
		logging: {
			level: 'warn' as const,
			file: 'logs/app.log'
		},
		build: {
			minify: true,
			sourcemap: false
		}
	},

	/**
	 * Testing configuration preset
	 */
	testing: {
		dev: {
			port: 3001,
			host: 'localhost',
			https: false,
			open: false
		},
		logging: {
			level: 'error' as const
		},
		build: {
			minify: false,
			sourcemap: true
		}
	}
}