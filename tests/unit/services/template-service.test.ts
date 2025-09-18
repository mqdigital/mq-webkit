import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { TemplateService } from '../../../src/services/template-service';
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'fs-extra';
import { join } from 'path';

// Mock child_process
const mockSpawn = vi.fn();
vi.mock('child_process', () => ({
	spawn: (...args: any[]) => mockSpawn(...args)
}));

describe('TemplateService', () => {
	let templateService: TemplateService;
	let testDir: string;
	let mockSpawnInstance: any;

	beforeEach(() => {
		// Create test directory
		testDir = join(process.cwd(), 'test-template-' + Date.now());
		mkdirSync(testDir, { recursive: true });

		// Mock spawn instance
		mockSpawnInstance = {
			stdout: { on: vi.fn(), destroy: vi.fn() },
			stderr: { on: vi.fn() },
			on: vi.fn()
		};
		mockSpawn.mockReturnValue(mockSpawnInstance);

		templateService = new TemplateService();
	});

	afterEach(() => {
		// Clean up test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		vi.clearAllMocks();
	});

	describe('constructor', () => {
		it('should create template service with default options', () => {
			const service = new TemplateService();
			expect(service).toBeDefined();
		});

		it('should create template service with custom options', () => {
			const service = new TemplateService({ templateDir: testDir });
			expect(service).toBeDefined();
		});
	});

	describe('createProject', () => {
		it('should create a project successfully', async () => {
			const options = {
				projectName: 'test-project',
				template: 'minimal',
				features: ['typescript'],
				packageManager: 'bun'
			};

			// Mock successful spawn
			mockSpawnInstance.on.mockImplementation((event: string, callback: Function) => {
				if (event === 'close') {
					callback(0); // Exit code 0 = success
				}
				return mockSpawnInstance;
			});

			const result = await templateService.createProject(options);

			expect(result.success).toBe(true);
			expect(result.projectPath).toContain('test-project');
			expect(mockSpawn).toHaveBeenCalledWith('bunx', ['sv', 'create', 'test-project', '--template', 'minimal', '--types', 'ts', '--no-install', '--no-add-ons'], expect.any(Object));
		});

		it('should handle spawn error', async () => {
			const options = {
				projectName: 'test-project',
				template: 'minimal',
				features: ['typescript'],
				packageManager: 'bun'
			};

			// Mock spawn error
			mockSpawn.mockImplementationOnce(() => {
				throw new Error('Spawn failed');
			});

			const result = await templateService.createProject(options);

			expect(result.success).toBe(false);
			expect(result.error).toContain('Failed to create project: Spawn failed');
		});

		it('should handle non-zero exit code', async () => {
			const options = {
				projectName: 'test-project',
				template: 'minimal',
				features: ['typescript'],
				packageManager: 'bun'
			};

			// Mock non-zero exit code
			mockSpawnInstance.on.mockImplementation((event: string, callback: Function) => {
				if (event === 'close') {
					callback(1); // Exit code 1 = error
				}
				return mockSpawnInstance;
			});

			const result = await templateService.createProject(options);

			expect(result.success).toBe(false);
			expect(result.error).toContain('Failed to create project');
		});

		it('should install WebKit package after successful creation', async () => {
			const options = {
				projectName: 'test-project',
				template: 'minimal',
				features: ['typescript'],
				packageManager: 'bun'
			};

			// Mock successful spawn
			mockSpawnInstance.on.mockImplementation((event: string, callback: Function) => {
				if (event === 'close') {
					callback(0);
				}
				return mockSpawnInstance;
			});

			const result = await templateService.createProject(options);

			expect(result.success).toBe(true);
			// Should have spawned bun add command
			expect(mockSpawn).toHaveBeenCalledTimes(2);
			expect(mockSpawn).toHaveBeenNthCalledWith(2, 'bun', ['add', '@webkit/cli', '--dev'], expect.any(Object));
		});
	});

	describe('listTemplates', () => {
		it('should return available templates', () => {
			const templates = templateService.listTemplates();

			expect(templates).toBeInstanceOf(Array);
			expect(templates.length).toBeGreaterThan(0);
			expect(templates[0]).toHaveProperty('name');
			expect(templates[0]).toHaveProperty('description');
		});

		it('should include SvelteKit templates', () => {
			const templates = templateService.listTemplates();

			const svelteKitTemplate = templates.find(t => t.id === 'minimal');
			expect(svelteKitTemplate).toBeDefined();
			expect(svelteKitTemplate?.name).toContain('SvelteKit');
		});
	});

	describe('validateTemplate', () => {
		it('should validate existing template', () => {
			const isValid = templateService.validateTemplate('minimal');

			expect(isValid).toBe(true);
		});

		it('should reject invalid template', () => {
			const isValid = templateService.validateTemplate('non-existent');

			expect(isValid).toBe(false);
		});
	});

	describe('getTemplateConfig', () => {
		it('should return template configuration', () => {
			const config = templateService.getTemplateConfig('minimal');

			expect(config).toBeDefined();
			expect(config).toHaveProperty('name');
			expect(config).toHaveProperty('features');
			expect(config).toHaveProperty('dependencies');
		});

		it('should return null for invalid template', () => {
			const config = templateService.getTemplateConfig('non-existent');

			expect(config).toBeNull();
		});
	});

	describe('getProjectTemplate', () => {
		it('should detect template from existing project', () => {
			// Create a mock project with svelte.config.js
			const projectPath = join(testDir, 'mock-project');
			mkdirSync(projectPath, { recursive: true });
			writeFileSync(join(projectPath, 'svelte.config.js'), 'export default {}');

			const template = templateService.getProjectTemplate(projectPath);

			expect(template).toBe('minimal');
		});

		it('should return null for non-existent project', () => {
			const template = templateService.getProjectTemplate('/non/existent/path');

			expect(template).toBeNull();
		});
	});

	describe('updateTemplate', () => {
		it('should update template files', async () => {
			const projectPath = join(testDir, 'test-project');
			mkdirSync(projectPath, { recursive: true });

			// Create some test files
			writeFileSync(join(projectPath, 'package.json'), JSON.stringify({
				name: 'test-project',
				dependencies: {}
			}));

			const result = await templateService.updateTemplate(projectPath, 'minimal');

			expect(result.success).toBe(true);
		});

		it('should handle non-existent project path', async () => {
			const result = await templateService.updateTemplate('/non/existent/path', 'minimal');

			expect(result.success).toBe(false);
			expect(result.error).toContain('Project path does not exist');
		});
	});
});