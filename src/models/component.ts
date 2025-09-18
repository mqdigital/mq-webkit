import { randomUUID } from "crypto";
import { z } from "zod";

/**
 * Component represents a reusable component within a WebKit project.
 * Components can be UI components, utility components, or business logic components.
 */
export class Component {
	public readonly id: string;
	public name: string;
	public description: string;
	public version: string;
	public type: ComponentType;
	public category: ComponentCategory;
	public readonly createdAt: Date;
	public updatedAt: Date;
	public files: ComponentFile[];
	public dependencies: ComponentDependency[];
	public config: any;
	public metadata: ComponentMetadata;
	public tags: string[];
	public isCustom: boolean;
	public template?: string;
	public preview?: ComponentPreview;

	/**
	 * Create a new Component
	 * @param data Component data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: ComponentData) {
		const validatedData = ComponentSchema.parse(data);

		this.id = validatedData.id || randomUUID();
		this.name = validatedData.name;
		this.description = validatedData.description;
		this.version = validatedData.version;
		this.type = validatedData.type;
		this.category = validatedData.category;
		this.createdAt = validatedData.createdAt
			? new Date(validatedData.createdAt)
			: new Date();
		this.updatedAt = validatedData.updatedAt
			? new Date(validatedData.updatedAt)
			: new Date();
		this.files = validatedData.files || [];
		this.dependencies = validatedData.dependencies || [];
		this.config = validatedData.config;
		this.metadata = validatedData.metadata;
		this.tags = validatedData.tags || [];
		this.isCustom = validatedData.isCustom || false;
		this.template = validatedData.template;
		this.preview = validatedData.preview;
	}

	/**
	 * Update component information
	 * @param updates Fields to update
	 * @returns Updated component
	 */
	update(updates: Partial<ComponentUpdateData>): Component {
		const validatedUpdates = ComponentUpdateSchema.parse(updates);

		if (validatedUpdates.name) this.name = validatedUpdates.name;
		if (validatedUpdates.description !== undefined)
			this.description = validatedUpdates.description;
		if (validatedUpdates.version) this.version = validatedUpdates.version;
		if (validatedUpdates.type) this.type = validatedUpdates.type;
		if (validatedUpdates.category) this.category = validatedUpdates.category;
		if (validatedUpdates.config) this.config = validatedUpdates.config;
		if (validatedUpdates.metadata)
			this.metadata = { ...this.metadata, ...validatedUpdates.metadata };
		if (validatedUpdates.tags) this.tags = validatedUpdates.tags;
		if (validatedUpdates.isCustom !== undefined)
			this.isCustom = validatedUpdates.isCustom;
		if (validatedUpdates.template) this.template = validatedUpdates.template;
		if (validatedUpdates.preview) this.preview = validatedUpdates.preview;

		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a file to the component
	 * @param file File to add
	 * @returns Updated component
	 */
	addFile(file: ComponentFile): Component {
		const exists = this.files.some((f) => f.path === file.path);
		if (exists) {
			throw new Error(`File ${file.path} already exists in component`);
		}

		this.files.push(file);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a file from the component
	 * @param filePath File path to remove
	 * @returns Updated component
	 */
	removeFile(filePath: string): Component {
		this.files = this.files.filter((f) => f.path !== filePath);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a dependency to the component
	 * @param dependency Dependency to add
	 * @returns Updated component
	 */
	addDependency(dependency: ComponentDependency): Component {
		const exists = this.dependencies.some((d) => d.name === dependency.name);
		if (exists) {
			throw new Error(
				`Dependency ${dependency.name} already exists in component`,
			);
		}

		this.dependencies.push(dependency);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a dependency from the component
	 * @param dependencyName Dependency name to remove
	 * @returns Updated component
	 */
	removeDependency(dependencyName: string): Component {
		this.dependencies = this.dependencies.filter(
			(d) => d.name !== dependencyName,
		);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a tag to the component
	 * @param tag Tag to add
	 * @returns Updated component
	 */
	addTag(tag: string): Component {
		if (this.tags.includes(tag)) {
			throw new Error(`Tag ${tag} already exists on component`);
		}

		this.tags.push(tag);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a tag from the component
	 * @param tag Tag to remove
	 * @returns Updated component
	 */
	removeTag(tag: string): Component {
		this.tags = this.tags.filter((t) => t !== tag);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Get component statistics
	 * @returns Component statistics
	 */
	getStats(): ComponentStats {
		return {
			fileCount: this.files.length,
			dependencyCount: this.dependencies.length,
			totalFileSize: this.files.reduce((sum, file) => sum + file.size, 0),
			daysSinceCreation: Math.floor(
				(Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24),
			),
			lastUpdated: this.updatedAt,
			tagCount: this.tags.length,
			isCustom: this.isCustom,
			hasTemplate: !!this.template,
			hasPreview: !!this.preview,
		};
	}

	/**
	 * Convert component to JSON
	 * @returns JSON representation
	 */
	toJSON(): ComponentJSON {
		return {
			id: this.id,
			name: this.name,
			description: this.description,
			version: this.version,
			type: this.type,
			category: this.category,
			createdAt: this.createdAt.toISOString(),
			updatedAt: this.updatedAt.toISOString(),
			files: this.files,
			dependencies: this.dependencies,
			config: this.config,
			metadata: this.metadata,
			tags: this.tags,
			isCustom: this.isCustom,
			template: this.template,
			preview: this.preview,
		};
	}

	/**
	 * Create component from JSON
	 * @param json JSON representation
	 * @returns Component instance
	 */
	static fromJSON(json: ComponentJSON): Component {
		return new Component({
			...json,
			createdAt: new Date(json.createdAt),
			updatedAt: new Date(json.updatedAt),
		});
	}
}

/**
 * ComponentRef represents a lightweight reference to a component
 */
export class ComponentRef {
	public readonly id: string;
	public name: string;
	public version: string;
	public type: ComponentType;
	public category: ComponentCategory;

	constructor(data: ComponentRefData) {
		const validatedData = ComponentRefSchema.parse(data);

		this.id = validatedData.id;
		this.name = validatedData.name;
		this.version = validatedData.version;
		this.type = validatedData.type;
		this.category = validatedData.category;
	}

	/**
	 * Convert component reference to JSON
	 * @returns JSON representation
	 */
	toJSON(): ComponentRefJSON {
		return {
			id: this.id,
			name: this.name,
			version: this.version,
			type: this.type,
			category: this.category,
		};
	}

	/**
	 * Create component reference from JSON
	 * @param json JSON representation
	 * @returns ComponentRef instance
	 */
	static fromJSON(json: ComponentRefJSON): ComponentRef {
		return new ComponentRef(json);
	}
}

// Type definitions
export interface ComponentData {
	id?: string;
	name: string;
	description: string;
	version: string;
	type: ComponentType;
	category: ComponentCategory;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	files?: ComponentFile[];
	dependencies?: ComponentDependency[];
	config: any;
	metadata: ComponentMetadata;
	tags?: string[];
	isCustom?: boolean;
	template?: string;
	preview?: ComponentPreview;
}

export interface ComponentUpdateData {
	name?: string;
	description?: string;
	version?: string;
	type?: ComponentType;
	category?: ComponentCategory;
	config?: any;
	metadata?: Partial<ComponentMetadata>;
	tags?: string[];
	isCustom?: boolean;
	template?: string;
	preview?: ComponentPreview;
}

export interface ComponentJSON {
	id: string;
	name: string;
	description: string;
	version: string;
	type: ComponentType;
	category: ComponentCategory;
	createdAt: string;
	updatedAt: string;
	files: ComponentFile[];
	dependencies: ComponentDependency[];
	config: any;
	metadata: ComponentMetadata;
	tags: string[];
	isCustom: boolean;
	template?: string;
	preview?: ComponentPreview;
}

export interface ComponentRefData {
	id: string;
	name: string;
	version: string;
	type: ComponentType;
	category: ComponentCategory;
}

export interface ComponentRefJSON {
	id: string;
	name: string;
	version: string;
	type: ComponentType;
	category: ComponentCategory;
}

export interface ComponentStats {
	fileCount: number;
	dependencyCount: number;
	totalFileSize: number;
	daysSinceCreation: number;
	lastUpdated: Date;
	tagCount: number;
	isCustom: boolean;
	hasTemplate: boolean;
	hasPreview: boolean;
}

export interface ComponentFile {
	path: string;
	content: string;
	size: number;
	encoding: "utf-8" | "base64";
	type: "source" | "style" | "config" | "asset" | "template";
	template?: string;
}

export interface ComponentDependency {
	name: string;
	version: string;
	type: "runtime" | "dev" | "peer" | "optional";
	optional?: boolean;
}

export interface ComponentConfig {
	[key: string]: any;
	build?: ComponentBuildConfig;
	deploy?: ComponentDeployConfig;
	test?: ComponentTestConfig;
	custom?: Record<string, any>;
}

export interface ComponentBuildConfig {
	command?: string;
	output?: string;
	environment?: Record<string, string>;
}

export interface ComponentDeployConfig {
	provider?: string;
	environment?: Record<string, string>;
	settings?: Record<string, any>;
}

export interface ComponentTestConfig {
	framework?: string;
	command?: string;
	coverage?: boolean;
}

export interface ComponentMetadata {
	author?: string;
	repository?: string;
	homepage?: string;
	keywords?: string[];
	license?: string;
	description?: string;
	category?: string;
	tags?: string[];
	compatibility?: string[];
	maintainers?: string[];
	contributors?: string[];
	custom?: Record<string, any>;
}

export interface ComponentPreview {
	url?: string;
	image?: string;
	description?: string;
	demo?: string;
}

export enum ComponentType {
	UI = "ui",
	UTILITY = "utility",
	BUSINESS_LOGIC = "business-logic",
	DATA = "data",
	SERVICE = "service",
	MIDDLEWARE = "middleware",
	HOOK = "hook",
	PROVIDER = "provider",
	CONTEXT = "context",
	LAYOUT = "layout",
	PAGE = "page",
	FORM = "form",
	TABLE = "table",
	CHART = "chart",
	MODAL = "modal",
	NAVIGATION = "navigation",
	HEADER = "header",
	FOOTER = "footer",
	SIDEBAR = "sidebar",
	CARD = "card",
	BUTTON = "button",
	INPUT = "input",
	SELECT = "select",
	TEXTAREA = "textarea",
	CHECKBOX = "checkbox",
	RADIO = "radio",
	SWITCH = "switch",
	SLIDER = "slider",
	DATE_PICKER = "date-picker",
	TIME_PICKER = "time-picker",
	COLOR_PICKER = "color-picker",
	FILE_UPLOAD = "file-upload",
	IMAGE_UPLOAD = "image-upload",
	VIDEO_PLAYER = "video-player",
	AUDIO_PLAYER = "audio-player",
	MAP = "map",
	CHART_JS = "chart-js",
	D3 = "d3",
	THREE_JS = "three-js",
	REACT = "react",
	VUE = "vue",
	SVELTE = "svelte",
	ANGULAR = "angular",
	NEXT_JS = "next-js",
	NUXT_JS = "nuxt-js",
	REMIX = "remix",
}

export enum ComponentCategory {
	LAYOUT = "layout",
	FORM = "form",
	DATA_DISPLAY = "data-display",
	NAVIGATION = "navigation",
	FEEDBACK = "feedback",
	SURFACE = "surface",
	OVERLAY = "overlay",
	TYPOGRAPHY = "typography",
	UTILITIES = "utilities",
	CHARTS = "charts",
	MAPS = "maps",
	MEDIA = "media",
	ANIMATION = "animation",
	THEME = "theme",
	ACCESSIBILITY = "accessibility",
	PERFORMANCE = "performance",
	SECURITY = "security",
	TESTING = "testing",
	DOCUMENTATION = "documentation",
	EXAMPLES = "examples",
	TEMPLATES = "templates",
	CUSTOM = "custom",
}

// Zod schemas
const ComponentFileSchema = z.object({
	path: z.string().min(1, "File path is required"),
	content: z.string().min(1, "File content is required"),
	size: z.number().min(0, "File size must be non-negative"),
	encoding: z.enum(["utf-8", "base64"]),
	type: z.enum(["source", "style", "config", "asset", "template"]),
	template: z.string().optional(),
});

const ComponentDependencySchema = z.object({
	name: z.string().min(1, "Dependency name is required"),
	version: z.string().min(1, "Dependency version is required"),
	type: z.enum(["runtime", "dev", "peer", "optional"]),
	optional: z.boolean().optional(),
});

const ComponentBuildConfigSchema = z.object({
	command: z.string().optional(),
	output: z.string().optional(),
	environment: z.record(z.string()).optional(),
});

const ComponentDeployConfigSchema = z.object({
	provider: z.string().optional(),
	environment: z.record(z.string()).optional(),
	settings: z.record(z.any()).optional(),
});

const ComponentTestConfigSchema = z.object({
	framework: z.string().optional(),
	command: z.string().optional(),
	coverage: z.boolean().optional(),
});

const ComponentConfigSchema = z.object({
	build: ComponentBuildConfigSchema.optional(),
	deploy: ComponentDeployConfigSchema.optional(),
	test: ComponentTestConfigSchema.optional(),
	custom: z.record(z.any()).optional(),
});

const ComponentMetadataSchema = z.object({
	author: z.string().optional(),
	repository: z.string().url().optional(),
	homepage: z.string().url().optional(),
	keywords: z.array(z.string()).optional(),
	license: z.string().optional(),
	description: z.string().optional(),
	category: z.string().optional(),
	tags: z.array(z.string()).optional(),
	compatibility: z.array(z.string()).optional(),
	maintainers: z.array(z.string()).optional(),
	contributors: z.array(z.string()).optional(),
	custom: z.record(z.any()).optional(),
});

const ComponentPreviewSchema = z.object({
	url: z.string().url().optional(),
	image: z.string().url().optional(),
	description: z.string().optional(),
	demo: z.string().url().optional(),
});

const ComponentSchema = z.object({
	id: z.string().uuid().optional(),
	name: z
		.string()
		.min(3, "Component name must be at least 3 characters long")
		.max(50, "Component name must be less than 50 characters")
		.regex(
			/^[a-zA-Z][a-zA-Z0-9-]*$/,
			"Component name must start with a letter and contain only alphanumeric characters and hyphens",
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
	type: z.nativeEnum(ComponentType),
	category: z.nativeEnum(ComponentCategory),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
	files: z.array(ComponentFileSchema).optional(),
	dependencies: z.array(ComponentDependencySchema).optional(),
	config: ComponentConfigSchema,
	metadata: ComponentMetadataSchema,
	tags: z.array(z.string()).optional(),
	isCustom: z.boolean().optional(),
	template: z.string().optional(),
	preview: ComponentPreviewSchema.optional(),
});

const ComponentUpdateSchema = z.object({
	name: z
		.string()
		.min(3, "Component name must be at least 3 characters long")
		.max(50, "Component name must be less than 50 characters")
		.regex(
			/^[a-zA-Z][a-zA-Z0-9-]*$/,
			"Component name must start with a letter and contain only alphanumeric characters and hyphens",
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
	type: z.nativeEnum(ComponentType).optional(),
	category: z.nativeEnum(ComponentCategory).optional(),
	config: ComponentConfigSchema.optional(),
	metadata: ComponentMetadataSchema.partial().optional(),
	tags: z.array(z.string()).optional(),
	isCustom: z.boolean().optional(),
	template: z.string().optional(),
	preview: ComponentPreviewSchema.optional(),
});

const ComponentRefSchema = z.object({
	id: z.string().uuid(),
	name: z.string().min(1, "Component name is required"),
	version: z.string().min(1, "Component version is required"),
	type: z.nativeEnum(ComponentType),
	category: z.nativeEnum(ComponentCategory),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
