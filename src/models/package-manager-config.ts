import { z } from "zod";

/**
 * PackageManagerConfig represents the configuration for package management in a WebKit project.
 * This includes settings for dependency management, scripts, and package manager-specific options.
 */
export class PackageManagerConfig {
	public type: PackageManagerType;
	public config: PackageManagerSpecificConfig;
	public scripts: PackageManagerScripts;
	public registries: PackageManagerRegistries;
	public cache: PackageManagerCacheConfig;
	public security: PackageManagerSecurityConfig;

	/**
	 * Create a new PackageManagerConfig
	 * @param data Package manager config data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: PackageManagerConfigData) {
		const validatedData = PackageManagerConfigSchema.parse(data);

		this.type = validatedData.type;
		this.config = validatedData.config;
		this.scripts = { ...validatedData.scripts };
		this.registries = { ...validatedData.registries };
		this.cache = validatedData.cache;
		this.security = validatedData.security;
	}

	/**
	 * Update package manager configuration
	 * @param updates Fields to update
	 * @returns Updated package manager config
	 */
	update(
		updates: Partial<PackageManagerConfigUpdateData>,
	): PackageManagerConfig {
		const validatedUpdates = PackageManagerConfigUpdateSchema.parse(updates);

		if (validatedUpdates.type) this.type = validatedUpdates.type;
		if (validatedUpdates.config)
			this.config = { ...this.config, ...validatedUpdates.config };
		if (validatedUpdates.scripts)
			this.scripts = { ...this.scripts, ...validatedUpdates.scripts };
		if (validatedUpdates.registries)
			this.registries = { ...this.registries, ...validatedUpdates.registries };
		if (validatedUpdates.cache)
			this.cache = { ...this.cache, ...validatedUpdates.cache };
		if (validatedUpdates.security)
			this.security = { ...this.security, ...validatedUpdates.security };

		return this;
	}

	/**
	 * Update specific package manager configuration
	 * @param config Package manager specific configuration
	 * @returns Updated package manager config
	 */
	updateConfig(
		config: Partial<PackageManagerSpecificConfig>,
	): PackageManagerConfig {
		const validatedConfig =
			PackageManagerSpecificConfigSchema.partial().parse(config);
		this.config = { ...this.config, ...validatedConfig };
		return this;
	}

	/**
	 * Add a custom script
	 * @param name Script name
	 * @param command Script command
	 * @returns Updated package manager config
	 */
	addScript(name: string, command: string): PackageManagerConfig {
		if ((this.scripts as any)[name]) {
			throw new Error(`Script ${name} already exists`);
		}

		(this.scripts as any)[name] = command;
		return this;
	}

	/**
	 * Update a script
	 * @param name Script name
	 * @param command Script command
	 * @returns Updated package manager config
	 */
	updateScript(name: string, command: string): PackageManagerConfig {
		if (!(this.scripts as any)[name]) {
			throw new Error(`Script ${name} does not exist`);
		}

		(this.scripts as any)[name] = command;
		return this;
	}

	/**
	 * Remove a script
	 * @param name Script name
	 * @returns Updated package manager config
	 */
	removeScript(name: string): PackageManagerConfig {
		if (!(this.scripts as any)[name]) {
			throw new Error(`Script ${name} does not exist`);
		}

		delete (this.scripts as any)[name];
		return this;
	}

	/**
	 * Add a registry
	 * @param name Registry name
	 * @param url Registry URL
	 * @returns Updated package manager config
	 */
	addRegistry(name: string, url: string): PackageManagerConfig {
		if ((this.registries as any)[name]) {
			throw new Error(`Registry ${name} already exists`);
		}

		(this.registries as any)[name] = url;
		return this;
	}

	/**
	 * Remove a registry
	 * @param name Registry name
	 * @returns Updated package manager config
	 */
	removeRegistry(name: string): PackageManagerConfig {
		if (!(this.registries as any)[name]) {
			throw new Error(`Registry ${name} does not exist`);
		}

		delete (this.registries as any)[name];
		return this;
	}

	/**
	 * Get the appropriate install command for this package manager
	 * @returns Install command
	 */
	getInstallCommand(): string {
		switch (this.type) {
			case PackageManagerType.BUN:
				return "bun install";
			case PackageManagerType.NPM:
				return "npm install";
			case PackageManagerType.YARN:
				return "yarn install";
			case PackageManagerType.PNPM:
				return "pnpm install";
			default:
				return "npm install";
		}
	}

	/**
	 * Get the appropriate run command for this package manager
	 * @param scriptName Script name to run
	 * @returns Run command
	 */
	getRunCommand(scriptName: string): string {
		switch (this.type) {
			case PackageManagerType.BUN:
				return `bun run ${scriptName}`;
			case PackageManagerType.NPM:
				return `npm run ${scriptName}`;
			case PackageManagerType.YARN:
				return `yarn run ${scriptName}`;
			case PackageManagerType.PNPM:
				return `pnpm run ${scriptName}`;
			default:
				return `npm run ${scriptName}`;
		}
	}

	/**
	 * Get the appropriate add command for this package manager
	 * @param packageName Package name to add
	 * @param type Dependency type
	 * @returns Add command
	 */
	getAddCommand(
		packageName: string,
		type: "prod" | "dev" | "peer" | "optional" = "prod",
	): string {
		switch (this.type) {
			case PackageManagerType.BUN: {
				const bunFlag = type === "dev" ? "-d" : type === "optional" ? "-o" : "";
				return `bun add ${bunFlag} ${packageName}`;
			}
			case PackageManagerType.NPM: {
				const npmFlag =
					type === "dev"
						? "--save-dev"
						: type === "optional"
							? "--save-optional"
							: "--save";
				return `npm install ${npmFlag} ${packageName}`;
			}
			case PackageManagerType.YARN: {
				const yarnFlag =
					type === "dev" ? "--dev" : type === "optional" ? "--optional" : "";
				return `yarn add ${yarnFlag} ${packageName}`;
			}
			case PackageManagerType.PNPM: {
				const pnpmFlag =
					type === "dev" ? "-D" : type === "optional" ? "-O" : "";
				return `pnpm add ${pnpmFlag} ${packageName}`;
			}
			default:
				return `npm install --save ${packageName}`;
		}
	}

	/**
	 * Get the appropriate remove command for this package manager
	 * @param packageName Package name to remove
	 * @returns Remove command
	 */
	getRemoveCommand(packageName: string): string {
		switch (this.type) {
			case PackageManagerType.BUN:
				return `bun remove ${packageName}`;
			case PackageManagerType.NPM:
				return `npm uninstall ${packageName}`;
			case PackageManagerType.YARN:
				return `yarn remove ${packageName}`;
			case PackageManagerType.PNPM:
				return `pnpm remove ${packageName}`;
			default:
				return `npm uninstall ${packageName}`;
		}
	}

	/**
	 * Get configuration summary
	 * @returns Configuration summary
	 */
	getSummary(): PackageManagerConfigSummary {
		return {
			type: this.type,
			scriptCount: Object.keys(this.scripts).length,
			registryCount: Object.keys(this.registries).length,
			cacheEnabled: this.cache.enabled,
			securityEnabled: this.security.enabled,
			hasCustomConfig: Object.keys(this.config).length > 0,
		};
	}

	/**
	 * Convert package manager config to JSON
	 * @returns JSON representation
	 */
	toJSON(): PackageManagerConfigJSON {
		return {
			type: this.type,
			config: this.config,
			scripts: this.scripts,
			registries: this.registries,
			cache: this.cache,
			security: this.security,
		};
	}

	/**
	 * Create package manager config from JSON
	 * @param json JSON representation
	 * @returns PackageManagerConfig instance
	 */
	static fromJSON(json: PackageManagerConfigJSON): PackageManagerConfig {
		return new PackageManagerConfig(json);
	}
}

// Type definitions
export interface PackageManagerConfigData {
	type: PackageManagerType;
	config: PackageManagerSpecificConfig;
	scripts: PackageManagerScripts;
	registries: PackageManagerRegistries;
	cache: PackageManagerCacheConfig;
	security: PackageManagerSecurityConfig;
}

export interface PackageManagerConfigUpdateData {
	type?: PackageManagerType;
	config?: Partial<PackageManagerSpecificConfig>;
	scripts?: Partial<PackageManagerScripts>;
	registries?: Partial<PackageManagerRegistries>;
	cache?: Partial<PackageManagerCacheConfig>;
	security?: Partial<PackageManagerSecurityConfig>;
}

export interface PackageManagerConfigJSON {
	type: PackageManagerType;
	config: PackageManagerSpecificConfig;
	scripts: PackageManagerScripts;
	registries: PackageManagerRegistries;
	cache: PackageManagerCacheConfig;
	security: PackageManagerSecurityConfig;
}

export interface PackageManagerConfigSummary {
	type: PackageManagerType;
	scriptCount: number;
	registryCount: number;
	cacheEnabled: boolean;
	securityEnabled: boolean;
	hasCustomConfig: boolean;
}

export interface PackageManagerSpecificConfig {
	lockfile: boolean;
	nodeVersion?: string;
	engineStrict?: boolean;
	auditLevel?: "info" | "low" | "moderate" | "high" | "critical";
	fund?: boolean;
	workspace?: boolean;
	bun?: BunSpecificConfig;
	npm?: NpmSpecificConfig;
	yarn?: YarnSpecificConfig;
	pnpm?: PnpmSpecificConfig;
}

export interface PackageManagerScripts {
	dev: string;
	build: string;
	start: string;
	test: string;
	lint: string;
	format: string;
	preview?: string;
	deploy?: string;
	custom?: Record<string, string>;
}

export interface PackageManagerRegistries {
	default?: string;
	npm?: string;
	bun?: string;
	custom?: Record<string, string>;
}

export interface PackageManagerCacheConfig {
	enabled: boolean;
	location?: string;
	maxSize?: string;
	ttl?: number;
}

export interface PackageManagerSecurityConfig {
	enabled: boolean;
	audit: boolean;
	ignoreCves?: string[];
	licenseCheck?: boolean;
	allowedLicenses?: string[];
}

export interface BunSpecificConfig {
	smth?: boolean;
	installOptions?: {
		production?: boolean;
		dev?: boolean;
		optional?: boolean;
		peer?: boolean;
	};
}

export interface NpmSpecificConfig {
	packageLock?: boolean;
	shrinkwrap?: boolean;
	saveExact?: boolean;
	scriptShell?: string;
}

export interface YarnSpecificConfig {
	nmMode?: "classic" | "hardlinks-default" | "hardlinks-global";
	enableMirrors?: boolean;
	networkConcurrency?: number;
}

export interface PnpmSpecificConfig {
	hoist?: boolean;
	shamefullyHoist?: boolean;
	publicHoistPattern?: string[];
}

export enum PackageManagerType {
	BUN = "bun",
	NPM = "npm",
	YARN = "yarn",
	PNPM = "pnpm",
}

// Zod schemas
const BunSpecificConfigSchema = z.object({
	smth: z.boolean().optional(),
	installOptions: z
		.object({
			production: z.boolean().optional(),
			dev: z.boolean().optional(),
			optional: z.boolean().optional(),
			peer: z.boolean().optional(),
		})
		.optional(),
});

const NpmSpecificConfigSchema = z.object({
	packageLock: z.boolean().optional(),
	shrinkwrap: z.boolean().optional(),
	saveExact: z.boolean().optional(),
	scriptShell: z.string().optional(),
});

const YarnSpecificConfigSchema = z.object({
	nmMode: z
		.enum(["classic", "hardlinks-default", "hardlinks-global"])
		.optional(),
	enableMirrors: z.boolean().optional(),
	networkConcurrency: z.number().optional(),
});

const PnpmSpecificConfigSchema = z.object({
	hoist: z.boolean().optional(),
	shamefullyHoist: z.boolean().optional(),
	publicHoistPattern: z.array(z.string()).optional(),
});

const PackageManagerSpecificConfigSchema = z.object({
	lockfile: z.boolean(),
	nodeVersion: z.string().optional(),
	engineStrict: z.boolean().optional(),
	auditLevel: z
		.enum(["info", "low", "moderate", "high", "critical"])
		.optional(),
	fund: z.boolean().optional(),
	workspace: z.boolean().optional(),
	bun: BunSpecificConfigSchema.optional(),
	npm: NpmSpecificConfigSchema.optional(),
	yarn: YarnSpecificConfigSchema.optional(),
	pnpm: PnpmSpecificConfigSchema.optional(),
});

const PackageManagerScriptsSchema = z.object({
	dev: z.string().min(1, "Dev script is required"),
	build: z.string().min(1, "Build script is required"),
	start: z.string().min(1, "Start script is required"),
	test: z.string().min(1, "Test script is required"),
	lint: z.string().min(1, "Lint script is required"),
	format: z.string().min(1, "Format script is required"),
	preview: z.string().optional(),
	deploy: z.string().optional(),
	custom: z.record(z.string()).optional(),
});

const PackageManagerRegistriesSchema = z.object({
	default: z.string().url().optional(),
	npm: z.string().url().optional(),
	bun: z.string().url().optional(),
	custom: z.record(z.string()).optional(),
});

const PackageManagerCacheConfigSchema = z.object({
	enabled: z.boolean(),
	location: z.string().optional(),
	maxSize: z.string().optional(),
	ttl: z.number().optional(),
});

const PackageManagerSecurityConfigSchema = z.object({
	enabled: z.boolean(),
	audit: z.boolean(),
	ignoreCves: z.array(z.string()).optional(),
	licenseCheck: z.boolean().optional(),
	allowedLicenses: z.array(z.string()).optional(),
});

const PackageManagerConfigSchema = z.object({
	type: z.nativeEnum(PackageManagerType, {
		errorMap: () => ({ message: "Invalid package manager type" }),
	}),
	config: PackageManagerSpecificConfigSchema,
	scripts: PackageManagerScriptsSchema,
	registries: PackageManagerRegistriesSchema,
	cache: PackageManagerCacheConfigSchema,
	security: PackageManagerSecurityConfigSchema,
});

const PackageManagerConfigUpdateSchema = z.object({
	type: z
		.nativeEnum(PackageManagerType, {
			errorMap: () => ({ message: "Invalid package manager type" }),
		})
		.optional(),
	config: PackageManagerSpecificConfigSchema.partial().optional(),
	scripts: PackageManagerScriptsSchema.partial().optional(),
	registries: PackageManagerRegistriesSchema.partial().optional(),
	cache: PackageManagerCacheConfigSchema.partial().optional(),
	security: PackageManagerSecurityConfigSchema.partial().optional(),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
