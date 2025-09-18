import { randomUUID } from "crypto";
import { z } from "zod";

// Import related types
type ComponentMetadata = import("./component").ComponentMetadata;

/**
 * Template represents a project template that can be used to scaffold new projects.
 * Templates contain pre-configured files, dependencies, and settings.
 */
export class Template {
	public readonly id: string;
	public name: string;
	public description: string;
	public version: string;
	public readonly createdAt: Date;
	public updatedAt: Date;
	public type: TemplateType;
	public framework: TemplateFramework;
	public files: TemplateFile[];
	public dependencies: TemplateDependency[];
	public config: any;
	public metadata: TemplateMetadata;
	public supportedFeatures: TemplateFeature[];

	/**
	 * Create a new Template
	 * @param data Template data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: TemplateData) {
		const validatedData = TemplateSchema.parse(data);

		this.id = validatedData.id || randomUUID();
		this.name = validatedData.name;
		this.description = validatedData.description;
		this.version = validatedData.version;
		this.createdAt = validatedData.createdAt
			? new Date(validatedData.createdAt)
			: new Date();
		this.updatedAt = validatedData.updatedAt
			? new Date(validatedData.updatedAt)
			: new Date();
		this.type = validatedData.type;
		this.framework = validatedData.framework;
		this.files = validatedData.files || [];
		this.dependencies = validatedData.dependencies || [];
		this.config = validatedData.config;
		this.metadata = validatedData.metadata;
		this.supportedFeatures = validatedData.supportedFeatures || [];
	}

	/**
	 * Update template information
	 * @param updates Fields to update
	 * @returns Updated template
	 */
	update(updates: Partial<TemplateUpdateData>): Template {
		const validatedUpdates = TemplateUpdateSchema.parse(updates);

		if (validatedUpdates.name) this.name = validatedUpdates.name;
		if (validatedUpdates.description !== undefined)
			this.description = validatedUpdates.description;
		if (validatedUpdates.version) this.version = validatedUpdates.version;
		if (validatedUpdates.type) this.type = validatedUpdates.type;
		if (validatedUpdates.framework) this.framework = validatedUpdates.framework;
		if (validatedUpdates.config) this.config = validatedUpdates.config;
		if (validatedUpdates.metadata)
			this.metadata = { ...this.metadata, ...validatedUpdates.metadata };
		if (validatedUpdates.supportedFeatures)
			this.supportedFeatures = validatedUpdates.supportedFeatures;

		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a file to the template
	 * @param file File to add
	 * @returns Updated template
	 */
	addFile(file: TemplateFile): Template {
		const exists = this.files.some((f) => f.path === file.path);
		if (exists) {
			throw new Error(`File ${file.path} already exists in template`);
		}

		this.files.push(file);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a file from the template
	 * @param filePath File path to remove
	 * @returns Updated template
	 */
	removeFile(filePath: string): Template {
		this.files = this.files.filter((f) => f.path !== filePath);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a dependency to the template
	 * @param dependency Dependency to add
	 * @returns Updated template
	 */
	addDependency(dependency: TemplateDependency): Template {
		const exists = this.dependencies.some((d) => d.name === dependency.name);
		if (exists) {
			throw new Error(
				`Dependency ${dependency.name} already exists in template`,
			);
		}

		this.dependencies.push(dependency);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a dependency from the template
	 * @param dependencyName Dependency name to remove
	 * @returns Updated template
	 */
	removeDependency(dependencyName: string): Template {
		this.dependencies = this.dependencies.filter(
			(d) => d.name !== dependencyName,
		);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a supported feature to the template
	 * @param feature Feature to add
	 * @returns Updated template
	 */
	addFeature(feature: TemplateFeature): Template {
		const exists = this.supportedFeatures.includes(feature);
		if (exists) {
			throw new Error(`Feature ${feature} is already supported by template`);
		}

		this.supportedFeatures.push(feature);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a supported feature from the template
	 * @param feature Feature to remove
	 * @returns Updated template
	 */
	removeFeature(feature: TemplateFeature): Template {
		this.supportedFeatures = this.supportedFeatures.filter(
			(f) => f !== feature,
		);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Get template statistics
	 * @returns Template statistics
	 */
	getStats(): TemplateStats {
		return {
			fileCount: this.files.length,
			dependencyCount: this.dependencies.length,
			totalFileSize: this.files.reduce((sum, file) => sum + file.size, 0),
			daysSinceCreation: Math.floor(
				(Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24),
			),
			lastUpdated: this.updatedAt,
			supportedFeaturesCount: this.supportedFeatures.length,
			hasCustomConfig: Object.keys(this.config).length > 0,
			isProductionReady: this.metadata.productionReady || false,
		};
	}

	/**
	 * Convert template to JSON
	 * @returns JSON representation
	 */
	toJSON(): TemplateJSON {
		return {
			id: this.id,
			name: this.name,
			description: this.description,
			version: this.version,
			createdAt: this.createdAt.toISOString(),
			updatedAt: this.updatedAt.toISOString(),
			type: this.type,
			framework: this.framework,
			files: this.files,
			dependencies: this.dependencies,
			config: this.config,
			metadata: this.metadata,
			supportedFeatures: this.supportedFeatures,
		};
	}

	/**
	 * Create template from JSON
	 * @param json JSON representation
	 * @returns Template instance
	 */
	static fromJSON(json: TemplateJSON): Template {
		return new Template({
			...json,
			createdAt: new Date(json.createdAt),
			updatedAt: new Date(json.updatedAt),
		});
	}
}

/**
 * TemplateRef represents a lightweight reference to a template
 */
export class TemplateRef {
	public readonly id: string;
	public name: string;
	public version: string;
	public type: TemplateType;
	public framework: TemplateFramework;

	constructor(data: TemplateRefData) {
		const validatedData = TemplateRefSchema.parse(data);

		this.id = validatedData.id;
		this.name = validatedData.name;
		this.version = validatedData.version;
		this.type = validatedData.type;
		this.framework = validatedData.framework;
	}

	/**
	 * Convert template reference to JSON
	 * @returns JSON representation
	 */
	toJSON(): TemplateRefJSON {
		return {
			id: this.id,
			name: this.name,
			version: this.version,
			type: this.type,
			framework: this.framework,
		};
	}

	/**
	 * Create template reference from JSON
	 * @param json JSON representation
	 * @returns TemplateRef instance
	 */
	static fromJSON(json: TemplateRefJSON): TemplateRef {
		return new TemplateRef(json);
	}
}

// Type definitions
export interface TemplateData {
	id?: string;
	name: string;
	description: string;
	version: string;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	type: TemplateType;
	framework: TemplateFramework;
	files?: TemplateFile[];
	dependencies?: TemplateDependency[];
	config: any;
	metadata: TemplateMetadata;
	supportedFeatures?: TemplateFeature[];
}

export interface TemplateUpdateData {
	name?: string;
	description?: string;
	version?: string;
	type?: TemplateType;
	framework?: TemplateFramework;
	config?: TemplateConfig;
	metadata?: Partial<TemplateMetadata>;
	supportedFeatures?: TemplateFeature[];
}

export interface TemplateJSON {
	id: string;
	name: string;
	description: string;
	version: string;
	createdAt: string;
	updatedAt: string;
	type: TemplateType;
	framework: TemplateFramework;
	files: TemplateFile[];
	dependencies: TemplateDependency[];
	config: any;
	metadata: TemplateMetadata;
	supportedFeatures: TemplateFeature[];
}

export interface TemplateRefData {
	id: string;
	name: string;
	version: string;
	type: TemplateType;
	framework: TemplateFramework;
}

export interface TemplateRefJSON {
	id: string;
	name: string;
	version: string;
	type: TemplateType;
	framework: TemplateFramework;
}

export interface TemplateStats {
	fileCount: number;
	dependencyCount: number;
	totalFileSize: number;
	daysSinceCreation: number;
	lastUpdated: Date;
	supportedFeaturesCount: number;
	hasCustomConfig: boolean;
	isProductionReady: boolean;
}

export interface TemplateFile {
	path: string;
	content: string;
	size: number;
	encoding: "utf-8" | "base64";
	type: "source" | "style" | "config" | "asset" | "template";
	template?: string;
}

export interface TemplateDependency {
	name: string;
	version: string;
	type: "runtime" | "dev" | "peer" | "optional";
	optional?: boolean;
}

export interface TemplateConfig {
	[key: string]: any;
	build?: TemplateBuildConfig;
	deploy?: TemplateDeployConfig;
	test?: TemplateTestConfig;
	custom?: Record<string, any>;
}

export interface TemplateBuildConfig {
	command?: string;
	output?: string;
	environment?: Record<string, string>;
}

export interface TemplateDeployConfig {
	provider?: string;
	environment?: Record<string, string>;
	settings?: Record<string, any>;
}

export interface TemplateTestConfig {
	framework?: string;
	command?: string;
	coverage?: boolean;
}

export interface TemplateMetadata extends ComponentMetadata {
	author?: string;
	repository?: string;
	homepage?: string;
	keywords?: string[];
	license?: string;
	tags?: string[];
	compatibility?: string[];
	productionReady?: boolean;
	minimalVersion?: string;
	recommendedVersion?: string;
	custom?: Record<string, any>;
}

export enum TemplateType {
	WEBSITE = "website",
	WEBAPP = "webapp",
	API = "api",
	MICROSERVICE = "microservice",
	LIBRARY = "library",
	COMPONENT_LIBRARY = "component-library",
	STATIC_SITE = "static-site",
	FULL_STACK = "full-stack",
}

export enum TemplateFramework {
	SVELTEKIT = "sveltekit",
	NEXTJS = "nextjs",
	NUXT = "nuxt",
	REMIX = "remix",
	EXPRESS = "express",
	FASTIFY = "fastify",
	NESTJS = "nestjs",
	VANILLA = "vanilla",
	UNIVERSAL = "universal",
}

export enum TemplateFeature {
	SSR = "ssr",
	SSG = "ssg",
	CSR = "csr",
	RSC = "rsc",
	TYPESCRIPT = "typescript",
	JAVASCRIPT = "javascript",
	STYLING = "styling",
	TESTING = "testing",
	CI_CD = "ci-cd",
	DEPLOYMENT = "deployment",
	CMS = "cms",
	DATABASE = "database",
	AUTH = "auth",
	INTERNATIONALIZATION = "i18n",
	SEO = "seo",
	ANALYTICS = "analytics",
	PERFORMANCE = "performance",
	SECURITY = "security",
	ACCESSIBILITY = "accessibility",
}

// Zod schemas
const TemplateFileSchema = z.object({
	path: z.string().min(1, "File path is required"),
	content: z.string().min(1, "File content is required"),
	size: z.number().min(0, "File size must be non-negative"),
	encoding: z.enum(["utf-8", "base64"]),
	type: z.enum(["source", "style", "config", "asset", "template"]),
	template: z.string().optional(),
});

const TemplateDependencySchema = z.object({
	name: z.string().min(1, "Dependency name is required"),
	version: z.string().min(1, "Dependency version is required"),
	type: z.enum(["runtime", "dev", "peer", "optional"]),
	optional: z.boolean().optional(),
});

const TemplateBuildConfigSchema = z.object({
	command: z.string().optional(),
	output: z.string().optional(),
	environment: z.record(z.string()).optional(),
});

const TemplateDeployConfigSchema = z.object({
	provider: z.string().optional(),
	environment: z.record(z.string()).optional(),
	settings: z.record(z.any()).optional(),
});

const TemplateTestConfigSchema = z.object({
	framework: z.string().optional(),
	command: z.string().optional(),
	coverage: z.boolean().optional(),
});

const TemplateConfigSchema = z.object({
	build: TemplateBuildConfigSchema.optional(),
	deploy: TemplateDeployConfigSchema.optional(),
	test: TemplateTestConfigSchema.optional(),
	custom: z.record(z.any()).optional(),
});

const TemplateMetadataSchema = z.object({
	author: z.string().optional(),
	repository: z.string().url().optional(),
	homepage: z.string().url().optional(),
	keywords: z.array(z.string()).optional(),
	license: z.string().optional(),
	tags: z.array(z.string()).optional(),
	compatibility: z.array(z.string()).optional(),
	productionReady: z.boolean().optional(),
	minimalVersion: z.string().optional(),
	recommendedVersion: z.string().optional(),
	custom: z.record(z.any()).optional(),
});

const TemplateSchema = z.object({
	id: z.string().uuid().optional(),
	name: z
		.string()
		.min(3, "Template name must be at least 3 characters long")
		.max(50, "Template name must be less than 50 characters")
		.regex(
			/^[a-zA-Z][a-zA-Z0-9-]*$/,
			"Template name must start with a letter and contain only alphanumeric characters and hyphens",
		),
	description: z
		.string()
		.max(200, "Description must be less than 200 characters"),
	version: z
		.string()
		.regex(
			/^\d+\.\d+\.\d+$/,
			"Version must be in semantic version format (x.y.z)",
		),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
	type: z.nativeEnum(TemplateType),
	framework: z.nativeEnum(TemplateFramework),
	files: z.array(TemplateFileSchema).optional(),
	dependencies: z.array(TemplateDependencySchema).optional(),
	config: TemplateConfigSchema,
	metadata: TemplateMetadataSchema,
	supportedFeatures: z.array(z.nativeEnum(TemplateFeature)).optional(),
});

const TemplateUpdateSchema = z.object({
	name: z
		.string()
		.min(3, "Template name must be at least 3 characters long")
		.max(50, "Template name must be less than 50 characters")
		.regex(
			/^[a-zA-Z][a-zA-Z0-9-]*$/,
			"Template name must start with a letter and contain only alphanumeric characters and hyphens",
		)
		.optional(),
	description: z
		.string()
		.max(200, "Description must be less than 200 characters")
		.optional(),
	version: z
		.string()
		.regex(
			/^\d+\.\d+\.\d+$/,
			"Version must be in semantic version format (x.y.z)",
		)
		.optional(),
	type: z.nativeEnum(TemplateType).optional(),
	framework: z.nativeEnum(TemplateFramework).optional(),
	config: TemplateConfigSchema.optional(),
	metadata: TemplateMetadataSchema.partial().optional(),
	supportedFeatures: z.array(z.nativeEnum(TemplateFeature)).optional(),
});

const TemplateRefSchema = z.object({
	id: z.string().uuid(),
	name: z.string().min(1, "Template name is required"),
	version: z.string().min(1, "Template version is required"),
	type: z.nativeEnum(TemplateType),
	framework: z.nativeEnum(TemplateFramework),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
