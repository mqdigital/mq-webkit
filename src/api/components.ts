import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Component } from '../models/component.js';
import { z } from 'zod';

/**
 * Components API endpoints
 */

// Request/Response schemas
const AddComponentRequest = z.object({
	componentId: z.string(),
	variant: z.string().optional(),
	force: z.boolean().default(false),
	skipDependencies: z.boolean().default(false)
});

const UpdateComponentRequest = z.object({
	toVersion: z.string().optional(),
	preserveCustomizations: z.boolean().default(false),
	dryRun: z.boolean().default(false)
});

const RemoveComponentRequest = z.object({
	force: z.boolean().default(false),
	cleanDeps: z.boolean().default(false)
});

type AddComponentRequest = z.infer<typeof AddComponentRequest>;
type UpdateComponentRequest = z.infer<typeof UpdateComponentRequest>;
type RemoveComponentRequest = z.infer<typeof RemoveComponentRequest>;

/**
 * API response wrapper
 */
interface ApiResponse<T = any> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
}

/**
 * Components API class
 */
// Export the addComponent function that tests expect
export function addComponent(projectId: string, componentId: string, options: any = {}): Promise<any> {
	const api = new ComponentsAPI();
	return api.addComponent(projectId, {
		componentId,
		...options
	});
}

// Export the removeComponent function that tests expect
export function removeComponent(projectId: string, componentId: string, options: any = {}): Promise<any> {
	const api = new ComponentsAPI();
	return api.removeComponent(projectId, componentId, options);
}

// Export the listProjectComponents function that tests expect
export function listProjectComponents(projectId: string): Promise<any> {
	const api = new ComponentsAPI();
	return api.listProjectComponents(projectId);
}

// Export the updateComponent function that tests expect
export function updateComponent(projectId: string, componentId: string, options: any = {}): Promise<any> {
	const api = new ComponentsAPI();
	return api.updateComponent(componentId, options);
}

export class ComponentsAPI {
	private readonly componentsDir: string;
	private readonly projectComponents: Map<string, Component[]> = new Map();

	constructor(baseDir: string = process.cwd()) {
		this.componentsDir = join(baseDir, '.webkit', 'components');
		this.loadComponents();
	}

	/**
	 * Load components from storage
	 */
	private loadComponents(): void {
		try {
			if (!existsSync(this.componentsDir)) {
				mkdirSync(this.componentsDir, { recursive: true });
				return;
			}

			const files = require('node:fs').readdirSync(this.componentsDir);
			for (const file of files) {
				if (file.endsWith('.json')) {
					const content = readFileSync(join(this.componentsDir, file), 'utf8');
					const data = JSON.parse(content);
					this.projectComponents.set(data.projectId, data.components);
				}
			}
		} catch (error) {
			console.error('Failed to load components:', error);
		}
	}

	/**
	 * Save project components to storage
	 */
	private saveProjectComponents(projectId: string, components: Component[]): void {
		try {
			if (!existsSync(this.componentsDir)) {
				mkdirSync(this.componentsDir, { recursive: true });
			}

			const filePath = join(this.componentsDir, `${projectId}.json`);
			const data = {
				projectId,
				components,
				updatedAt: new Date().toISOString()
			};
			writeFileSync(filePath, JSON.stringify(data, null, 2));
		} catch (error) {
			console.error('Failed to save project components:', error);
		}
	}

	/**
	 * Get available components from registry
	 */
	private getAvailableComponents(): Component[] {
		// This would integrate with the component registry service
		// For now, return a mock list
		return [
			{
				id: 'navigation',
				name: 'Navigation',
				description: 'Responsive navigation component',
				version: '1.0.0',
				type: 'ui',
				category: 'layout',
				dependencies: [],
				files: [],
				config: {},
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString()
			}
		];
	}

	/**
	 * POST /projects/{id}/components - Add component to project
	 */
	async addComponent(projectId: string, request: AddComponentRequest): Promise<ApiResponse<Component>> {
		try {
			// Validate request
			const validated = AddComponentRequest.parse(request);

			// Get component from registry
			const availableComponents = this.getAvailableComponents();
			const componentTemplate = availableComponents.find(c => c.id === validated.componentId);

			if (!componentTemplate) {
				return {
					success: false,
					error: 'Component not found in registry'
				};
			}

			// Get project components
			const projectComponents = this.projectComponents.get(projectId) || [];

			// Check if component already exists
			const existingComponent = projectComponents.find(c => c.id === validated.componentId);
			if (existingComponent && !validated.force) {
				return {
					success: false,
					error: 'Component already exists in project. Use force to override.'
				};
			}

			// Create component instance
			const component: Component = {
				...componentTemplate,
				id: randomUUID(),
				templateId: validated.componentId,
				projectId,
				variant: validated.variant || 'default',
				installedAt: new Date().toISOString(),
				config: {
					...componentTemplate.config,
					variant: validated.variant
				}
			};

			// Add or update component
			if (existingComponent) {
				const index = projectComponents.findIndex(c => c.id === existingComponent.id);
				projectComponents[index] = component;
			} else {
				projectComponents.push(component);
			}

			// Save project components
			this.projectComponents.set(projectId, projectComponents);
			this.saveProjectComponents(projectId, projectComponents);

			return {
				success: true,
				component,
				message: 'Component added successfully'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * GET /projects/{id}/components - List project components
	 */
	async listProjectComponents(projectId: string): Promise<ApiResponse<Component[]>> {
		try {
			const components = this.projectComponents.get(projectId) || [];
			return {
				success: true,
				components
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * PUT /projects/{id}/components/{componentId} - Update component
	 */
	async updateComponent(projectId: string, componentId: string, request: UpdateComponentRequest): Promise<ApiResponse<Component>> {
		try {
			// Validate request
			const validated = UpdateComponentRequest.parse(request);

			const projectComponents = this.projectComponents.get(projectId) || [];
			const component = projectComponents.find(c => c.id === componentId);

			if (!component) {
				return {
					success: false,
					error: 'Component not found in project'
				};
			}

			// Update component
			if (validated.toVersion) {
				component.version = validated.toVersion;
			}
			if (validated.preserveCustomizations !== undefined) {
				component.preserveCustomizations = validated.preserveCustomizations;
			}

			component.updatedAt = new Date().toISOString();

			// Save project components
			this.saveProjectComponents(projectId, projectComponents);

			return {
				success: true,
				component,
				message: 'Component updated successfully'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * DELETE /projects/{id}/components/{componentId} - Remove component from project
	 */
	async removeComponent(projectId: string, componentId: string, request: RemoveComponentRequest): Promise<ApiResponse<{ success: boolean }>> {
		try {
			// Validate request
			const validated = RemoveComponentRequest.parse(request);

			const projectComponents = this.projectComponents.get(projectId) || [];
			const componentIndex = projectComponents.findIndex(c => c.id === componentId);

			if (componentIndex === -1) {
				return {
					success: false,
					error: 'Component not found in project'
				};
			}

			// Remove component
			projectComponents.splice(componentIndex, 1);

			// Save project components
			this.projectComponents.set(projectId, projectComponents);
			this.saveProjectComponents(projectId, projectComponents);

			return {
				success: true,
				data: { success: true },
				message: 'Component removed successfully'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * GET /components - List available components
	 */
	async listAvailableComponents(): Promise<ApiResponse<Component[]>> {
		try {
			const components = this.getAvailableComponents();
			return {
				success: true,
				components
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * GET /components/{componentId} - Get component details
	 */
	async getComponentDetails(componentId: string): Promise<ApiResponse<Component>> {
		try {
			const availableComponents = this.getAvailableComponents();
			const component = availableComponents.find(c => c.id === componentId);

			if (!component) {
				return {
					success: false,
					error: 'Component not found'
				};
			}

			return {
				success: true,
				component
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}
}