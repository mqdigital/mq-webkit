import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ProjectConfig } from '../models/project-config.js';
import { z } from 'zod';

/**
 * Projects API endpoints
 */

// Request/Response schemas
const CreateProjectRequest = z.object({
	name: z.string().min(1).max(100),
	description: z.string().optional(),
	template: z.string().optional(),
	settings: z.object({
		devServer: z.object({
			port: z.number().min(1).max(65535).optional(),
			host: z.string().optional()
		}).optional(),
		build: z.object({
			outputDir: z.string().optional(),
			assetsDir: z.string().optional()
		}).optional()
	}).optional()
});

const UpdateProjectRequest = z.object({
	name: z.string().min(1).max(100).optional(),
	description: z.string().optional(),
	settings: z.object({
		devServer: z.object({
			port: z.number().min(1).max(65535).optional(),
			host: z.string().optional()
		}).optional(),
		build: z.object({
			outputDir: z.string().optional(),
			assetsDir: z.string().optional()
		}).optional()
	}).optional()
});

type CreateProjectRequest = z.infer<typeof CreateProjectRequest>;
type UpdateProjectRequest = z.infer<typeof UpdateProjectRequest>;

/**
 * API response wrapper
 */
interface ApiResponse<T = any> {
	success: boolean;
	data?: T;
	project?: T;
	projects?: T[];
	components?: T;
	component?: T;
	dependencies?: T;
	dependency?: T;
	update?: T;
	vulnerabilities?: T;
	outdated?: T;
	error?: string;
	message?: string;
}

/**
 * Projects API class
 */
// Export the listProjects function that tests expect
export function listProjects(): Promise<any> {
	const api = new ProjectsAPI();
	return api.listProjects();
}

// Export the deleteProject function that tests expect
export function deleteProject(projectId: string): Promise<any> {
	const api = new ProjectsAPI();
	return api.deleteProject(projectId);
}

// Export the createProject function that tests expect
export function createProject(projectData: any): Promise<any> {
	const api = new ProjectsAPI();
	return api.createProject(projectData);
}

// Export the getProject function that tests expect
export function getProject(projectId: string): Promise<any> {
	const api = new ProjectsAPI();
	return api.getProject(projectId);
}

// Export the updateProject function that tests expect
export function updateProject(projectId: string, updateData: any): Promise<any> {
	const api = new ProjectsAPI();
	return api.updateProject(projectId, updateData);
}

export class ProjectsAPI {
	private readonly projectsDir: string;
	private readonly projects: Map<string, ProjectConfig> = new Map();

	constructor(baseDir: string = process.cwd()) {
		this.projectsDir = join(baseDir, '.webkit', 'projects');
		this.loadProjects();
	}

	/**
	 * Load projects from storage
	 */
	private loadProjects(): void {
		try {
			if (!existsSync(this.projectsDir)) {
				mkdirSync(this.projectsDir, { recursive: true });
				return;
			}

			const files = require('node:fs').readdirSync(this.projectsDir);
			for (const file of files) {
				if (file.endsWith('.json')) {
					const content = readFileSync(join(this.projectsDir, file), 'utf8');
					const project = JSON.parse(content);
					this.projects.set(project.id, project);
				}
			}
		} catch (error) {
			console.error('Failed to load projects:', error);
		}
	}

	/**
	 * Save project to storage
	 */
	private saveProject(project: ProjectConfig): void {
		try {
			if (!existsSync(this.projectsDir)) {
				mkdirSync(this.projectsDir, { recursive: true });
			}

			const filePath = join(this.projectsDir, `${project.id}.json`);
			writeFileSync(filePath, JSON.stringify(project, null, 2));
		} catch (error) {
			console.error('Failed to save project:', error);
		}
	}

	/**
	 * POST /projects - Create a new project
	 */
	async createProject(request: CreateProjectRequest): Promise<ApiResponse<ProjectConfig>> {
		try {
			// Validate request
			const validated = CreateProjectRequest.parse(request);

			// Create project config
			const project: ProjectConfig = {
				id: randomUUID(),
				name: validated.name,
				version: '0.1.0',
				description: validated.description || '',
				template: validated.template || 'base',
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				settings: {
					devServer: {
						port: validated.settings?.devServer?.port || 3000,
						host: validated.settings?.devServer?.host || 'localhost'
					},
					build: {
						outputDir: validated.settings?.build?.outputDir || 'build',
						assetsDir: validated.settings?.build?.assetsDir || 'assets'
					},
					deploy: {
						provider: 'local',
						config: {}
					}
				},
				features: [],
				components: [],
				dependencies: {
					production: [],
					development: []
				},
				codeQuality: {
					linting: {
						tool: 'ultracite',
						config: {}
					},
					formatting: {
						tool: 'ultracite',
						config: {}
					},
					testing: {
						framework: 'vitest',
						config: {}
					}
				}
			};

			// Save project
			this.projects.set(project.id, project);
			this.saveProject(project);

			return {
				success: true,
				project,
				message: 'Project created successfully'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * GET /projects/{id} - Get project by ID
	 */
	async getProject(projectId: string): Promise<ApiResponse<ProjectConfig>> {
		try {
			const project = this.projects.get(projectId);
			if (!project) {
				return {
					success: false,
					error: 'Project not found'
				};
			}

			return {
				success: true,
				project
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * PUT /projects/{id} - Update project
	 */
	async updateProject(projectId: string, request: UpdateProjectRequest): Promise<ApiResponse<ProjectConfig>> {
		try {
			// Validate request
			const validated = UpdateProjectRequest.parse(request);

			const project = this.projects.get(projectId);
			if (!project) {
				return {
					success: false,
					error: 'Project not found'
				};
			}

			// Update project fields
			if (validated.name !== undefined) project.name = validated.name;
			if (validated.description !== undefined) project.description = validated.description;
			if (validated.settings) {
				if (validated.settings.devServer) {
					project.settings.devServer = { ...project.settings.devServer, ...validated.settings.devServer };
				}
				if (validated.settings.build) {
					project.settings.build = { ...project.settings.build, ...validated.settings.build };
				}
			}

			project.updatedAt = new Date().toISOString();

			// Save updated project
			this.projects.set(projectId, project);
			this.saveProject(project);

			return {
				success: true,
				project,
				message: 'Project updated successfully'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * GET /projects - List all projects
	 */
	async listProjects(): Promise<ApiResponse<ProjectConfig[]>> {
		try {
			const projects = Array.from(this.projects.values());
			return {
				success: true,
				projects
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * DELETE /projects/{id} - Delete project
	 */
	async deleteProject(projectId: string): Promise<ApiResponse<{ success: boolean }>> {
		try {
			const project = this.projects.get(projectId);
			if (!project) {
				return {
					success: false,
					error: 'Project not found'
				};
			}

			// Remove from memory
			this.projects.delete(projectId);

			// Remove from storage
			const filePath = join(this.projectsDir, `${projectId}.json`);
			if (existsSync(filePath)) {
				require('node:fs').unlinkSync(filePath);
			}

			return {
				success: true,
				data: { success: true },
				message: 'Project deleted successfully'
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}
}