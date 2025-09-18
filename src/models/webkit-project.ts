import { randomUUID } from "crypto";
import { z } from "zod";

// Import related types (will be circular, so we'll use forward references)
type ProjectConfig = import("./project-config").ProjectConfig;
type Component = import("./component").Component;
type TemplateRef = import("./template").TemplateRef;
type ProjectDependency = import("./project-dependency").ProjectDependency;
type CodeQualityConfig = import("./code-quality-config").CodeQualityConfig;

/**
 * WebKitProject represents a client website project created with WebKit.
 * This is the core entity that manages all aspects of a client website.
 */
export class WebKitProject {
	public readonly id: string;
	public name: string;
	public description: string;
	public version: string;
	public readonly createdAt: Date;
	public updatedAt: Date;
	public config: ProjectConfig;
	public components: Component[];
	public template: TemplateRef;
	public dependencies: ProjectDependency[];
	public codeQuality: CodeQualityConfig;

	/**
	 * Create a new WebKitProject
	 * @param data Project data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: WebKitProjectData) {
		// Validate input data
		const validatedData = WebKitProjectSchema.parse(data);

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
		this.config = validatedData.config;
		this.components = validatedData.components || [];
		this.template = validatedData.template;
		this.dependencies = validatedData.dependencies || [];
		this.codeQuality = validatedData.codeQuality;
	}

	/**
	 * Update project information
	 * @param updates Fields to update
	 * @returns Updated project
	 */
	update(updates: Partial<WebKitProjectUpdateData>): WebKitProject {
		const validatedUpdates = WebKitProjectUpdateSchema.parse(updates);

		// Apply updates
		if (validatedUpdates.name) this.name = validatedUpdates.name;
		if (validatedUpdates.description !== undefined)
			this.description = validatedUpdates.description;
		if (validatedUpdates.version) this.version = validatedUpdates.version;
		if (validatedUpdates.config) this.config = validatedUpdates.config;

		// Update timestamp
		this.updatedAt = new Date();

		return this;
	}

	/**
	 * Add a component to the project
	 * @param component Component to add
	 * @returns Updated project
	 */
	addComponent(component: Component): WebKitProject {
		// Check if component already exists
		const exists = this.components.some((c) => c.id === component.id);
		if (exists) {
			throw new Error(`Component ${component.id} already exists in project`);
		}

		this.components.push(component);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a component from the project
	 * @param componentId Component ID to remove
	 * @returns Updated project
	 */
	removeComponent(componentId: string): WebKitProject {
		this.components = this.components.filter((c) => c.id !== componentId);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Add a dependency to the project
	 * @param dependency Dependency to add
	 * @returns Updated project
	 */
	addDependency(dependency: ProjectDependency): WebKitProject {
		// Check if dependency already exists
		const exists = this.dependencies.some((d) => d.id === dependency.id);
		if (exists) {
			throw new Error(`Dependency ${dependency.id} already exists in project`);
		}

		this.dependencies.push(dependency);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Remove a dependency from the project
	 * @param dependencyId Dependency ID to remove
	 * @returns Updated project
	 */
	removeDependency(dependencyId: string): WebKitProject {
		this.dependencies = this.dependencies.filter((d) => d.id !== dependencyId);
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Update project template
	 * @param template New template reference
	 * @returns Updated project
	 */
	updateTemplate(template: TemplateRef): WebKitProject {
		this.template = template;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Update code quality configuration
	 * @param codeQuality New code quality config
	 * @returns Updated project
	 */
	updateCodeQuality(codeQuality: CodeQualityConfig): WebKitProject {
		this.codeQuality = codeQuality;
		this.updatedAt = new Date();
		return this;
	}

	/**
	 * Get project statistics
	 * @returns Project statistics
	 */
	getStats(): WebKitProjectStats {
		return {
			componentCount: this.components.length,
			dependencyCount: this.dependencies.length,
			daysSinceCreation: Math.floor(
				(Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24),
			),
			lastUpdated: this.updatedAt,
			templateName: this.template.name,
			theme: this.config.theme.base,
			hasCodeQuality: this.codeQuality.enabled,
		};
	}

	/**
	 * Convert project to JSON
	 * @returns JSON representation
	 */
	toJSON(): WebKitProjectJSON {
		return {
			id: this.id,
			name: this.name,
			description: this.description,
			version: this.version,
			createdAt: this.createdAt.toISOString(),
			updatedAt: this.updatedAt.toISOString(),
			config: this.config,
			components: this.components,
			template: this.template,
			dependencies: this.dependencies,
			codeQuality: this.codeQuality,
		};
	}

	/**
	 * Create project from JSON
	 * @param json JSON representation
	 * @returns WebKitProject instance
	 */
	static fromJSON(json: WebKitProjectJSON): WebKitProject {
		return new WebKitProject({
			...json,
			createdAt: new Date(json.createdAt),
			updatedAt: new Date(json.updatedAt),
		});
	}
}

// Type definitions
export interface WebKitProjectData {
	id?: string;
	name: string;
	description: string;
	version: string;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	config: ProjectConfig;
	components?: Component[];
	template: TemplateRef;
	dependencies?: ProjectDependency[];
	codeQuality: CodeQualityConfig;
}

export interface WebKitProjectUpdateData {
	name?: string;
	description?: string;
	version?: string;
	config?: ProjectConfig;
}

export interface WebKitProjectJSON {
	id: string;
	name: string;
	description: string;
	version: string;
	createdAt: string;
	updatedAt: string;
	config: ProjectConfig;
	components: Component[];
	template: TemplateRef;
	dependencies: ProjectDependency[];
	codeQuality: CodeQualityConfig;
}

export interface WebKitProjectStats {
	componentCount: number;
	dependencyCount: number;
	daysSinceCreation: number;
	lastUpdated: Date;
	templateName: string;
	theme: string;
	hasCodeQuality: boolean;
}

// Zod schema for validation
const WebKitProjectSchema = z.object({
	id: z.string().uuid().optional(),
	name: z
		.string()
		.min(3, "Project name must be at least 3 characters long")
		.max(100, "Project name must be less than 100 characters")
		.regex(
			/^[a-zA-Z0-9-]+$/,
			"Project name can only contain alphanumeric characters and hyphens",
		),
	description: z
		.string()
		.max(500, "Description must be less than 500 characters"),
	version: z
		.string()
		.regex(
			/^\d+\.\d+\.\d+$/,
			"Version must be in semantic version format (x.y.z)",
		),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
	config: z.any(), // Will be validated by ProjectConfig schema
	components: z.array(z.any()).optional(), // Will be validated by Component schema
	template: z.any(), // Will be validated by TemplateRef schema
	dependencies: z.array(z.any()).optional(), // Will be validated by ProjectDependency schema
	codeQuality: z.any(), // Will be validated by CodeQualityConfig schema
});

const WebKitProjectUpdateSchema = z.object({
	name: z
		.string()
		.min(3, "Project name must be at least 3 characters long")
		.max(100, "Project name must be less than 100 characters")
		.regex(
			/^[a-zA-Z0-9-]+$/,
			"Project name can only contain alphanumeric characters and hyphens",
		)
		.optional(),
	description: z
		.string()
		.max(500, "Description must be less than 500 characters")
		.optional(),
	version: z
		.string()
		.regex(
			/^\d+\.\d+\.\d+$/,
			"Version must be in semantic version format (x.y.z)",
		)
		.optional(),
	config: z.any().optional(),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
