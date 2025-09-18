import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
	createProject,
	getProject,
	updateProject,
	deleteProject,
	listProjects
} from '../../src/api/projects';
import {
	addComponent,
	listProjectComponents,
	updateComponent,
	removeComponent
} from '../../src/api/components';
import {
	addDependency,
	updateDependencies,
	checkSecurity,
	getOutdatedDependencies
} from '../../src/api/dependencies';
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'fs-extra';
import { join } from 'path';

describe('API Endpoints Contract Tests', () => {
	let testDir: string;
	let projectDir: string;

	beforeEach(() => {
		testDir = join(process.cwd(), 'test-api-contract-' + Date.now());
		projectDir = join(testDir, '.webkit');
		mkdirSync(testDir, { recursive: true });
		mkdirSync(projectDir, { recursive: true });
	});

	afterEach(() => {
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	describe('Projects API', () => {
		describe('createProject', () => {
			it('should create a project with valid data', async () => {
				const projectData = {
					name: 'Test Project',
					description: 'A test project',
					template: 'minimal',
					path: testDir
				};

				const result = await createProject(projectData);

				expect(result.success).toBe(true);
				expect(result.project).toBeDefined();
				expect(result.project.name).toBe('Test Project');
				expect(result.project.id).toBeDefined();
				expect(result.project.createdAt).toBeDefined();

				// Verify file was created
				const projectFile = join(projectDir, 'projects', 'test-project.json');
				expect(existsSync(projectFile)).toBe(true);
			});

			it('should reject project creation without name', async () => {
				const projectData = {
					description: 'A test project',
					template: 'minimal'
				};

				const result = await createProject(projectData);

				expect(result.success).toBe(false);
				expect(result.error).toContain('name is required');
			});

			it('should handle file system errors', async () => {
				const projectData = {
					name: 'Test Project',
					template: 'minimal',
					path: '/invalid/path/that/does/not/exist'
				};

				const result = await createProject(projectData);

				expect(result.success).toBe(false);
				expect(result.error).toBeDefined();
			});
		});

		describe('getProject', () => {
			it('should retrieve existing project', async () => {
				// Create project first
				const projectData = {
					name: 'Test Project',
					description: 'A test project',
					template: 'minimal'
				};

				const createResult = await createProject(projectData);
				const projectId = createResult.project.id;

				// Retrieve project
				const getResult = await getProject(projectId);

				expect(getResult.success).toBe(true);
				expect(getResult.project).toBeDefined();
				expect(getResult.project.name).toBe('Test Project');
			});

			it('should return error for non-existent project', async () => {
				const result = await getProject('non-existent-id');

				expect(result.success).toBe(false);
				expect(result.error).toContain('not found');
			});
		});

		describe('updateProject', () => {
			it('should update existing project', async () => {
				// Create project first
				const projectData = {
					name: 'Test Project',
					description: 'A test project',
					template: 'minimal'
				};

				const createResult = await createProject(projectData);
				const projectId = createResult.project.id;

				// Update project
				const updateData = {
					name: 'Updated Project',
					description: 'Updated description'
				};

				const updateResult = await updateProject(projectId, updateData);

				expect(updateResult.success).toBe(true);
				expect(updateResult.project.name).toBe('Updated Project');
				expect(updateResult.project.description).toBe('Updated description');
			});

			it('should return error for non-existent project', async () => {
				const updateData = {
					name: 'Updated Project'
				};

				const result = await updateProject('non-existent-id', updateData);

				expect(result.success).toBe(false);
				expect(result.error).toContain('not found');
			});
		});

		describe('deleteProject', () => {
			it('should delete existing project', async () => {
				// Create project first
				const projectData = {
					name: 'Test Project',
					description: 'A test project',
					template: 'minimal'
				};

				const createResult = await createProject(projectData);
				const projectId = createResult.project.id;

				// Delete project
				const deleteResult = await deleteProject(projectId);

				expect(deleteResult.success).toBe(true);

				// Verify project was deleted
				const getResult = await getProject(projectId);
				expect(getResult.success).toBe(false);
			});

			it('should return error for non-existent project', async () => {
				const result = await deleteProject('non-existent-id');

				expect(result.success).toBe(false);
				expect(result.error).toContain('not found');
			});
		});

		describe('listProjects', () => {
			it('should list all projects', async () => {
				// Create multiple projects
				const projects = [
					{ name: 'Project 1', template: 'minimal' },
					{ name: 'Project 2', template: 'demo' },
					{ name: 'Project 3', template: 'minimal' }
				];

				for (const project of projects) {
					await createProject(project);
				}

				const result = await listProjects();

				expect(result.success).toBe(true);
				expect(result.projects).toHaveLength(3);
				expect(result.projects.map(p => p.name)).toEqual(['Project 1', 'Project 2', 'Project 3']);
			});

			it('should return empty array when no projects exist', async () => {
				const result = await listProjects();

				expect(result.success).toBe(true);
				expect(result.projects).toHaveLength(0);
			});
		});
	});

	describe('Components API', () => {
		let projectId: string;

		beforeEach(async () => {
			// Create a project for component tests
		 const projectData = {
				name: 'Component Test Project',
				template: 'minimal'
			};

			const result = await createProject(projectData);
			projectId = result.project.id;
		});

		describe('addComponent', () => {
			it('should add component to project', async () => {
				const componentData = {
					name: 'Button',
					category: 'ui',
					description: 'A button component',
					props: {
						onClick: { type: 'function' },
						variant: { type: 'string', default: 'primary' }
					}
				};

				const result = await addComponent(projectId, componentData);

				expect(result.success).toBe(true);
				expect(result.component).toBeDefined();
				expect(result.component.name).toBe('Button');
				expect(result.component.category).toBe('ui');
			});

			it('should validate required fields', async () => {
				const componentData = {
					category: 'ui',
					description: 'A button component'
				};

				const result = await addComponent(projectId, componentData);

				expect(result.success).toBe(false);
				expect(result.error).toContain('name is required');
			});
		});

		describe('listProjectComponents', () => {
			it('should list project components', async () => {
				// Add components first
				const components = [
					{ name: 'Button', category: 'ui' },
					{ name: 'Input', category: 'forms' },
					{ name: 'Card', category: 'layout' }
				];

				for (const component of components) {
					await addComponent(projectId, component);
				}

				const result = await listProjectComponents(projectId);

				expect(result.success).toBe(true);
				expect(result.components).toHaveLength(3);
				expect(result.components.map(c => c.name)).toEqual(['Button', 'Input', 'Card']);
			});

			it('should return empty array for project with no components', async () => {
				const result = await listProjectComponents(projectId);

				expect(result.success).toBe(true);
				expect(result.components).toHaveLength(0);
			});
		});

		describe('updateComponent', () => {
			it('should update existing component', async () => {
				// Add component first
				const componentData = {
					name: 'Button',
					category: 'ui',
					description: 'A button component'
				};

				const addResult = await addComponent(projectId, componentData);
				const componentId = addResult.component.id;

				// Update component
				const updateData = {
					description: 'An updated button component',
					props: {
						size: { type: 'string', default: 'medium' }
					}
				};

				const updateResult = await updateComponent(projectId, componentId, updateData);

				expect(updateResult.success).toBe(true);
				expect(updateResult.component.description).toBe('An updated button component');
				expect(updateResult.component.props.size).toBeDefined();
			});
		});

		describe('removeComponent', () => {
			it('should remove component from project', async () => {
				// Add component first
				const componentData = {
					name: 'Button',
					category: 'ui',
					description: 'A button component'
				};

				const addResult = await addComponent(projectId, componentData);
				const componentId = addResult.component.id;

				// Remove component
				const removeResult = await removeComponent(projectId, componentId);

				expect(removeResult.success).toBe(true);

				// Verify component was removed
				const listResult = await listProjectComponents(projectId);
				expect(listResult.components).toHaveLength(0);
			});
		});
	});

	describe('Dependencies API', () => {
		let projectId: string;

		beforeEach(async () => {
			// Create a project for dependency tests
			const projectData = {
				name: 'Dependency Test Project',
				template: 'minimal'
			};

			const result = await createProject(projectData);
			projectId = result.project.id;
		});

		describe('addDependency', () => {
			it('should add dependency to project', async () => {
				const dependencyData = {
					name: 'lodash',
					version: '^4.17.21',
					type: 'production'
				};

				const result = await addDependency(projectId, dependencyData);

				expect(result.success).toBe(true);
				expect(result.dependency).toBeDefined();
				expect(result.dependency.name).toBe('lodash');
				expect(result.dependency.version).toBe('^4.17.21');
			});

			it('should validate dependency data', async () => {
				const dependencyData = {
					version: '^4.17.21',
					type: 'production'
				};

				const result = await addDependency(projectId, dependencyData);

				expect(result.success).toBe(false);
				expect(result.error).toContain('name is required');
			});
		});

		describe('updateDependencies', () => {
			it('should update project dependencies', async () => {
				// Add dependencies first
				const dependencies = [
					{ name: 'lodash', version: '^4.17.21', type: 'production' },
					{ name: 'axios', version: '^1.6.0', type: 'production' }
				];

				for (const dep of dependencies) {
					await addDependency(projectId, dep);
				}

				// Update dependencies
				const updates = {
					lodash: '^4.17.22',
					axios: '^1.6.1'
				};

				const result = await updateDependencies(projectId, updates);

				expect(result.success).toBe(true);
				expect(result.updated).toHaveLength(2);
			});
		});

		describe('checkSecurity', () => {
			it('should check dependency security', async () => {
				// Add dependency first
				await addDependency(projectId, {
					name: 'lodash',
					version: '^4.17.21',
					type: 'production'
				});

				const result = await checkSecurity(projectId);

				expect(result.success).toBe(true);
				expect(result.vulnerabilities).toBeDefined();
				expect(Array.isArray(result.vulnerabilities)).toBe(true);
			});
		});

		describe('getOutdatedDependencies', () => {
			it('should get outdated dependencies', async () => {
				// Add dependency first
				await addDependency(projectId, {
					name: 'lodash',
					version: '^4.17.21',
					type: 'production'
				});

				const result = await getOutdatedDependencies(projectId);

				expect(result.success).toBe(true);
				expect(result.outdated).toBeDefined();
				expect(Array.isArray(result.outdated)).toBe(true);
			});
		});
	});

	describe('Error Handling', () => {
		it('should handle invalid JSON data', async () => {
			// Create invalid JSON file
			const invalidJsonPath = join(projectDir, 'projects', 'invalid.json');
			mkdirSync(join(projectDir, 'projects'), { recursive: true });
			writeFileSync(invalidJsonPath, 'invalid json content {');

			const result = await getProject('invalid');

			expect(result.success).toBe(false);
			expect(result.error).toBeDefined();
		});

		it('should handle missing directories', async () => {
			// Remove project directory
			rmSync(projectDir, { recursive: true, force: true });

			const result = await listProjects();

			expect(result.success).toBe(false);
			expect(result.error).toBeDefined();
		});

		it('should handle permission errors', async () => {
			// This test would need actual file permission setup
			// For now, we'll test the error handling structure
			const projectData = {
				name: 'Permission Test Project',
				template: 'minimal',
				path: '/root/no-permission' // Typically requires root access
			};

			const result = await createProject(projectData);

			expect(result.success).toBe(false);
			expect(result.error).toBeDefined();
		});
	});

	describe('Response Format', () => {
		it('should maintain consistent response format', async () => {
			const projectData = {
				name: 'Format Test Project',
				template: 'minimal'
			};

			const result = await createProject(projectData);

			// Check response structure
			expect(result).toHaveProperty('success');
			expect(result).toHaveProperty('project');
			expect(typeof result.success).toBe('boolean');

			if (result.success) {
				expect(result.project).toHaveProperty('id');
				expect(result.project).toHaveProperty('name');
				expect(result.project).toHaveProperty('createdAt');
			} else {
				expect(result).toHaveProperty('error');
				expect(typeof result.error).toBe('string');
			}
		});
	});
});