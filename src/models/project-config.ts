import { z } from "zod";

// Import related types
type ClientThemeConfig =
	import("../templates/base/theme.config").ClientThemeConfig;
type PackageManagerConfig =
	import("./package-manager-config").PackageManagerConfig;

/**
 * ProjectConfig represents the configuration for a WebKit project.
 * This includes build settings, deployment options, and project-specific configurations.
 */
export class ProjectConfig {
	public build: ProjectBuildConfig;
	public deploy: ProjectDeployConfig;
	public theme: ProjectThemeConfig;
	public packageManager: PackageManagerConfig;
	public features: ProjectFeatureConfig;
	public custom: Record<string, any>;

	/**
	 * Create a new ProjectConfig
	 * @param data Project config data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: ProjectConfigData) {
		const validatedData = ProjectConfigSchema.parse(data);

		this.build = validatedData.build;
		this.deploy = validatedData.deploy;
		this.theme = validatedData.theme;
		this.packageManager = validatedData.packageManager;
		this.features = validatedData.features;
		this.custom = validatedData.custom || {};
	}

	/**
	 * Update project configuration
	 * @param updates Fields to update
	 * @returns Updated project config
	 */
	update(updates: Partial<ProjectConfigUpdateData>): ProjectConfig {
		const validatedUpdates = ProjectConfigUpdateSchema.parse(updates);

		if (validatedUpdates.build)
			this.build = { ...this.build, ...validatedUpdates.build };
		if (validatedUpdates.deploy)
			this.deploy = { ...this.deploy, ...validatedUpdates.deploy };
		if (validatedUpdates.theme)
			this.theme = { ...this.theme, ...validatedUpdates.theme };
		if (validatedUpdates.packageManager)
			this.packageManager = {
				...this.packageManager,
				...validatedUpdates.packageManager,
			};
		if (validatedUpdates.features)
			this.features = { ...this.features, ...validatedUpdates.features };
		if (validatedUpdates.custom)
			this.custom = { ...this.custom, ...validatedUpdates.custom };

		return this;
	}

	/**
	 * Update build configuration
	 * @param config Build configuration to update
	 * @returns Updated project config
	 */
	updateBuild(config: Partial<ProjectBuildConfig>): ProjectConfig {
		const validatedConfig = ProjectBuildConfigSchema.partial().parse(config);
		this.build = { ...this.build, ...validatedConfig };
		return this;
	}

	/**
	 * Update deployment configuration
	 * @param config Deployment configuration to update
	 * @returns Updated project config
	 */
	updateDeploy(config: Partial<ProjectDeployConfig>): ProjectConfig {
		const validatedConfig = ProjectDeployConfigSchema.partial().parse(config);
		this.deploy = { ...this.deploy, ...validatedConfig };
		return this;
	}

	/**
	 * Update theme configuration
	 * @param config Theme configuration to update
	 * @returns Updated project config
	 */
	updateTheme(config: Partial<ProjectThemeConfig>): ProjectConfig {
		const validatedConfig = ProjectThemeConfigSchema.partial().parse(config);
		this.theme = { ...this.theme, ...validatedConfig };
		return this;
	}

	/**
	 * Update feature configuration
	 * @param config Feature configuration to update
	 * @returns Updated project config
	 */
	updateFeatures(config: Partial<ProjectFeatureConfig>): ProjectConfig {
		const validatedConfig = ProjectFeatureConfigSchema.partial().parse(config);
		this.features = { ...this.features, ...validatedConfig };
		return this;
	}

	/**
	 * Enable a feature
	 * @param feature Feature to enable
	 * @returns Updated project config
	 */
	enableFeature(feature: keyof ProjectFeatureConfig): ProjectConfig {
		if (feature in this.features) {
			(this.features as any)[feature] = true;
		}
		return this;
	}

	/**
	 * Disable a feature
	 * @param feature Feature to disable
	 * @returns Updated project config
	 */
	disableFeature(feature: keyof ProjectFeatureConfig): ProjectConfig {
		if (feature in this.features) {
			(this.features as any)[feature] = false;
		}
		return this;
	}

	/**
	 * Get configuration summary
	 * @returns Configuration summary
	 */
	getSummary(): ProjectConfigSummary {
		return {
			buildCommand: this.build.command,
			outputDir: this.build.outputDir,
			deployProvider: this.deploy.provider,
			themeName: this.theme.base,
			packageManager: this.packageManager.type,
			enabledFeatures: Object.entries(this.features)
				.filter(([_, enabled]) => enabled)
				.map(([feature, _]) => feature),
			customConfigCount: Object.keys(this.custom).length,
		};
	}

	/**
	 * Convert project config to JSON
	 * @returns JSON representation
	 */
	toJSON(): ProjectConfigJSON {
		return {
			build: this.build,
			deploy: this.deploy,
			theme: this.theme,
			packageManager: this.packageManager,
			features: this.features,
			custom: this.custom,
		};
	}

	/**
	 * Create project config from JSON
	 * @param json JSON representation
	 * @returns ProjectConfig instance
	 */
	static fromJSON(json: ProjectConfigJSON): ProjectConfig {
		return new ProjectConfig(json);
	}
}

// Type definitions
export interface ProjectConfigData {
	build: ProjectBuildConfig;
	deploy: ProjectDeployConfig;
	theme: ProjectThemeConfig;
	packageManager: PackageManagerConfig;
	features: ProjectFeatureConfig;
	custom?: Record<string, any>;
}

export interface ProjectConfigUpdateData {
	build?: Partial<ProjectBuildConfig>;
	deploy?: Partial<ProjectDeployConfig>;
	theme?: Partial<ProjectThemeConfig>;
	packageManager?: Partial<PackageManagerConfig>;
	features?: Partial<ProjectFeatureConfig>;
	custom?: Record<string, any>;
}

export interface ProjectConfigJSON {
	build: ProjectBuildConfig;
	deploy: ProjectDeployConfig;
	theme: ProjectThemeConfig;
	packageManager: PackageManagerConfig;
	features: ProjectFeatureConfig;
	custom: Record<string, any>;
}

export interface ProjectConfigSummary {
	buildCommand: string;
	outputDir: string;
	deployProvider: string;
	themeName: string;
	packageManager: string;
	enabledFeatures: string[];
	customConfigCount: number;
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

export interface ProjectDeployConfig {
	provider: DeployProvider;
	environment: Record<string, string>;
	settings: Record<string, any>;
	domains: string[];
	branch: string;
	autoDeploy: boolean;
}

export interface ProjectThemeConfig {
	base: string;
	clientTheme?: ClientThemeConfig;
	customTheme?: Record<string, any>;
	enableDarkMode: boolean;
	defaultTheme: "light" | "dark" | "auto";
	fonts: {
		primary: string;
		secondary?: string;
		mono?: string;
	};
	colors?: Record<string, string>;
}

export interface ProjectFeatureConfig {
	ssr: boolean;
	ssg: boolean;
	csr: boolean;
	typescript: boolean;
	testing: boolean;
	ciCd: boolean;
	deployment: boolean;
	cms: boolean;
	database: boolean;
	auth: boolean;
	internationalization: boolean;
	seo: boolean;
	analytics: boolean;
	performance: boolean;
	security: boolean;
	accessibility: boolean;
}

export enum DeployProvider {
	VERCEL = "vercel",
	NETLIFY = "netlify",
	CLOUDFLARE = "cloudflare",
	RAILWAY = "railway",
	HEROKU = "heroku",
	AWS = "aws",
	GCP = "gcp",
	AZURE = "azure",
	DIGITAL_OCEAN = "digital-ocean",
	CUSTOM = "custom",
}

// Zod schemas
const ProjectBuildConfigSchema = z.object({
	command: z.string().min(1, "Build command is required"),
	outputDir: z.string().min(1, "Output directory is required"),
	environment: z.enum(["development", "production", "test"]),
	sourceDir: z.string().min(1, "Source directory is required"),
	publicDir: z.string().optional(),
	assetsDir: z.string().optional(),
	minify: z.boolean(),
	sourceMap: z.boolean(),
	optimize: z.boolean(),
	cache: z.boolean(),
	watch: z.boolean().optional(),
	devServer: z
		.object({
			port: z.number().min(1).max(65535),
			host: z.string(),
			https: z.boolean(),
		})
		.optional(),
});

const ProjectDeployConfigSchema = z.object({
	provider: z.nativeEnum(DeployProvider),
	environment: z.record(z.string()),
	settings: z.record(z.any()),
	domains: z.array(z.string()),
	branch: z.string(),
	autoDeploy: z.boolean(),
});

const ProjectThemeConfigSchema = z.object({
	base: z.string().min(1, "Base theme is required"),
	clientTheme: z.any().optional(),
	customTheme: z.record(z.any()).optional(),
	enableDarkMode: z.boolean(),
	defaultTheme: z.enum(["light", "dark", "auto"]),
	fonts: z.object({
		primary: z.string().min(1, "Primary font is required"),
		secondary: z.string().optional(),
		mono: z.string().optional(),
	}),
	colors: z.record(z.string()).optional(),
});

const ProjectFeatureConfigSchema = z.object({
	ssr: z.boolean(),
	ssg: z.boolean(),
	csr: z.boolean(),
	typescript: z.boolean(),
	testing: z.boolean(),
	ciCd: z.boolean(),
	deployment: z.boolean(),
	cms: z.boolean(),
	database: z.boolean(),
	auth: z.boolean(),
	internationalization: z.boolean(),
	seo: z.boolean(),
	analytics: z.boolean(),
	performance: z.boolean(),
	security: z.boolean(),
	accessibility: z.boolean(),
});

const ProjectConfigSchema = z.object({
	build: ProjectBuildConfigSchema,
	deploy: ProjectDeployConfigSchema,
	theme: ProjectThemeConfigSchema,
	packageManager: z.any(),
	features: ProjectFeatureConfigSchema,
	custom: z.record(z.any()).optional(),
});

const ProjectConfigUpdateSchema = z.object({
	build: ProjectBuildConfigSchema.partial().optional(),
	deploy: ProjectDeployConfigSchema.partial().optional(),
	theme: ProjectThemeConfigSchema.partial().optional(),
	packageManager: z.any().optional(),
	features: ProjectFeatureConfigSchema.partial().optional(),
	custom: z.record(z.any()).optional(),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
