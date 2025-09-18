import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { init } from '../../../src/cli/commands/init';
import { TemplateService } from '../../../src/services/template-service';
import { ProjectService } from '../../../src/services/project-service';
import { existsSync, mkdirSync, rmSync } from 'fs-extra';
import { join } from 'path';

// Mock services
vi.mock('../../../src/services/template-service');
vi.mock('../../../src/services/project-service');

describe('init command', () => {
	let mockTemplateService: any;
	let mockProjectService: any;
	let testDir: string;

	beforeEach(() => {
		// Create test directory
		testDir = join(process.cwd(), 'test-init-' + Date.now());
		mkdirSync(testDir, { recursive: true });

		// Mock service instances
		mockTemplateService = {
			createProject: vi.fn(),
			listTemplates: vi.fn(),
			validateTemplate: vi.fn(),
			getTemplateConfig: vi.fn()
		};

		mockProjectService = {
			createProject: vi.fn(),
			updateProject: vi.fn(),
			getProject: vi.fn()
		};

		vi.mocked(TemplateService).mockImplementation(() => mockTemplateService);
		vi.mocked(ProjectService).mockImplementation(() => mockProjectService);
	});

	afterEach(() => {
		// Clean up test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		vi.clearAllMocks();
	});

	describe('init function', () => {
		it('should initialize a new project successfully', async () => {
			const options = {
				template: 'minimal',
				packageManager: 'bun',
				install: false,
				git: true
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: join(testDir, 'test-project'),
				template: 'minimal'
			});

			mockProjectService.createProject.mockResolvedValue({
				success: true,
				project: {
					id: 'test-project',
					name: 'Test Project',
					template: 'minimal',
					createdAt: new Date().toISOString()
				}
			});

			const result = await init('test-project', options);

			expect(result.success).toBe(true);
			expect(result.projectPath).toContain('test-project');
			expect(mockTemplateService.createProject).toHaveBeenCalledWith({
				projectName: 'test-project',
				template: 'minimal',
				features: ['typescript'],
				packageManager: 'bun'
			});
			expect(mockProjectService.createProject).toHaveBeenCalled();
		});

		it('should handle missing project name', async () => {
			const options = {
				template: 'minimal',
				packageManager: 'bun'
			};

			// Mock inquirer to get project name
			vi.doMock('inquirer', () => ({
				prompt: vi.fn().mockResolvedValue({ projectName: 'interactive-project' })
			}));

			const { default: inquirer } = await import('inquirer');
			vi.mocked(inquirer.prompt).mockResolvedValue({ projectName: 'interactive-project' });

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: join(testDir, 'interactive-project'),
				template: 'minimal'
			});

			const result = await init(undefined, options);

			expect(result.success).toBe(true);
			expect(inquirer.prompt).toHaveBeenCalledWith([
				expect.objectContaining({
					name: 'projectName',
					type: 'input',
					message: 'Project name:'
				})
			]);
		});

		it('should handle template selection interactively', async () => {
			const options = {
				packageManager: 'bun'
			};

			const { default: inquirer } = await import('inquirer');
			vi.mocked(inquirer.prompt).mockResolvedValue({
				template: 'minimal',
				packageManager: 'bun'
			});

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' },
				{ id: 'demo', name: 'Demo Template', description: 'Demo template with examples' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: join(testDir, 'test-project'),
				template: 'minimal'
			});

			const result = await init('test-project', options);

			expect(result.success).toBe(true);
			expect(inquirer.prompt).toHaveBeenCalledWith([
				expect.objectContaining({
					name: 'template',
					type: 'list',
					message: 'Choose a template:'
				})
			]);
		});

		it('should handle template creation failure', async () => {
			const options = {
				template: 'minimal',
				packageManager: 'bun'
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: false,
				error: 'Template creation failed'
			});

			const result = await init('test-project', options);

			expect(result.success).toBe(false);
			expect(result.error).toBe('Template creation failed');
		});

		it('should handle project service failure', async () => {
			const options = {
				template: 'minimal',
				packageManager: 'bun'
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: join(testDir, 'test-project'),
				template: 'minimal'
			});

			mockProjectService.createProject.mockResolvedValue({
				success: false,
				error: 'Project creation failed'
			});

			const result = await init('test-project', options);

			expect(result.success).toBe(false);
			expect(result.error).toBe('Project creation failed');
		});

		it('should validate template exists', async () => {
			const options = {
				template: 'non-existent',
				packageManager: 'bun'
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.validateTemplate.mockReturnValue(false);

			const result = await init('test-project', options);

			expect(result.success).toBe(false);
			expect(result.error).toContain('Invalid template');
		});

		it('should handle existing directory', async () => {
			const projectPath = join(testDir, 'existing-project');
			mkdirSync(projectPath, { recursive: true });

			const options = {
				template: 'minimal',
				packageManager: 'bun',
				force: false
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			const result = await init('existing-project', options);

			expect(result.success).toBe(false);
			expect(result.error).toContain('already exists');
		});

		it('should overwrite existing directory with force flag', async () => {
			const projectPath = join(testDir, 'existing-project');
			mkdirSync(projectPath, { recursive: true });

			const options = {
				template: 'minimal',
				packageManager: 'bun',
				force: true
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: projectPath,
				template: 'minimal'
			});

			mockProjectService.createProject.mockResolvedValue({
				success: true,
				project: {
					id: 'existing-project',
					name: 'Existing Project',
					template: 'minimal',
					createdAt: new Date().toISOString()
				}
			});

			const result = await init('existing-project', options);

			expect(result.success).toBe(true);
		});

		it('should configure features based on template', async () => {
			const options = {
				template: 'minimal',
				packageManager: 'bun',
				features: ['typescript', 'tailwind']
			};

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: join(testDir, 'test-project'),
				template: 'minimal'
			});

			mockProjectService.createProject.mockResolvedValue({
				success: true,
				project: {
					id: 'test-project',
					name: 'Test Project',
					template: 'minimal',
					features: ['typescript', 'tailwind'],
					createdAt: new Date().toISOString()
				}
			});

			const result = await init('test-project', options);

			expect(result.success).toBe(true);
			expect(mockTemplateService.createProject).toHaveBeenCalledWith({
				projectName: 'test-project',
				template: 'minimal',
				features: ['typescript', 'tailwind'],
				packageManager: 'bun'
			});
		});

		it('should handle interactive feature selection', async () => {
			const options = {
				template: 'minimal',
				packageManager: 'bun'
			};

			const { default: inquirer } = await import('inquirer');
			vi.mocked(inquirer.prompt).mockResolvedValue({
				template: 'minimal',
				features: ['typescript', 'tailwind'],
				packageManager: 'bun'
			});

			mockTemplateService.listTemplates.mockReturnValue([
				{ id: 'minimal', name: 'Minimal SvelteKit', description: 'Basic SvelteKit setup' }
			]);

			mockTemplateService.createProject.mockResolvedValue({
				success: true,
				projectPath: join(testDir, 'test-project'),
				template: 'minimal'
			});

			mockProjectService.createProject.mockResolvedValue({
				success: true,
				project: {
					id: 'test-project',
					name: 'Test Project',
					template: 'minimal',
					features: ['typescript', 'tailwind'],
					createdAt: new Date().toISOString()
				}
			});

			const result = await init('test-project', options);

			expect(result.success).toBe(true);
			expect(inquirer.prompt).toHaveBeenCalledWith(
				expect.arrayContaining([
					expect.objectContaining({
						name: 'features',
						type: 'checkbox',
						message: 'Select features:'
					})
				])
			);
		});
	});
});