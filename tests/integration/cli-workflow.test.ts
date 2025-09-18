import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { spawn } from 'child_process';
import { existsSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'fs-extra';
import { join } from 'path';

describe('CLI Workflow Integration Tests', () => {
	let testDir: string;
	let originalCwd: string;

	beforeEach(() => {
		originalCwd = process.cwd();
		testDir = join(process.cwd(), 'test-cli-workflow-' + Date.now());
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);
	});

	afterEach(() => {
		process.chdir(originalCwd);
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		vi.clearAllMocks();
	});

	describe('Full CLI Workflow', () => {
		it('should complete end-to-end project creation', async () => {
			// Test project creation
			const projectName = 'integration-test-project';
			const projectPath = join(testDir, projectName);

			// Mock CLI execution
			const mockSpawn = vi.fn().mockImplementation((command: string, args: string[]) => {
				if (command === 'bunx' && args[0] === 'sv') {
					// Mock SvelteKit create
					mkdirSync(projectPath, { recursive: true });
					writeFileSync(join(projectPath, 'package.json'), JSON.stringify({
						name: projectName,
						version: '1.0.0',
						scripts: {
							dev: 'vite dev',
							build: 'vite build'
						}
					}));
					writeFileSync(join(projectPath, 'svelte.config.js'), 'export default {}');
					writeFileSync(join(projectPath, 'vite.config.js'), 'export default {}');

					return {
						stdout: { on: vi.fn(), destroy: vi.fn() },
						stderr: { on: vi.fn() },
						on: vi.fn().mockImplementation((event: string, callback: Function) => {
							if (event === 'close') callback(0);
						})
					};
				}

				if (command === 'bun' && args[0] === 'add') {
					// Mock bun add
					return {
						stdout: { on: vi.fn(), destroy: vi.fn() },
						stderr: { on: vi.fn() },
						on: vi.fn().mockImplementation((event: string, callback: Function) => {
							if (event === 'close') callback(0);
						})
					};
				}

				return {
					stdout: { on: vi.fn(), destroy: vi.fn() },
					stderr: { on: vi.fn() },
					on: vi.fn()
				};
			});

			vi.mock('child_process', () => ({
				spawn: mockSpawn
			}));

			// Import and test init command
			const { init } = await import('../../src/cli/commands/init');

			const result = await init(projectName, {
				template: 'minimal',
				packageManager: 'bun',
				install: false,
				git: false
			});

			expect(result.success).toBe(true);
			expect(result.projectPath).toBe(projectPath);

			// Verify project structure
			expect(existsSync(projectPath)).toBe(true);
			expect(existsSync(join(projectPath, 'package.json'))).toBe(true);
			expect(existsSync(join(projectPath, 'svelte.config.js'))).toBe(true);

			// Verify .webkit directory was created
			const webkitDir = join(projectPath, '.webkit');
			expect(existsSync(webkitDir)).toBe(true);

			// Verify project configuration
			const projectConfigPath = join(webkitDir, 'project.json');
			if (existsSync(projectConfigPath)) {
				const projectConfig = JSON.parse(readFileSync(projectConfigPath, 'utf-8'));
				expect(projectConfig.name).toBe(projectName);
				expect(projectConfig.template).toBe('minimal');
			}
		});

		it('should handle project creation with additional features', async () => {
			const projectName = 'test-features-project';
			const projectPath = join(testDir, projectName);

			const mockSpawn = vi.fn().mockImplementation((command: string, args: string[]) => {
				if (command === 'bunx' && args[0] === 'sv') {
					mkdirSync(projectPath, { recursive: true });
					writeFileSync(join(projectPath, 'package.json'), JSON.stringify({
						name: projectName,
						version: '1.0.0',
						devDependencies: {}
					}));
					writeFileSync(join(projectPath, 'svelte.config.js'), 'export default {}');

					return {
						stdout: { on: vi.fn(), destroy: vi.fn() },
						stderr: { on: vi.fn() },
						on: vi.fn().mockImplementation((event: string, callback: Function) => {
							if (event === 'close') callback(0);
						})
					};
				}

				return {
					stdout: { on: vi.fn(), destroy: vi.fn() },
					stderr: { on: vi.fn() },
					on: vi.fn().mockImplementation((event: string, callback: Function) => {
						if (event === 'close') callback(0);
					})
				};
			});

			vi.mock('child_process', () => ({
				spawn: mockSpawn
			}));

			const { init } = await import('../../src/cli/commands/init');

			const result = await init(projectName, {
				template: 'minimal',
				features: ['typescript', 'tailwind'],
				packageManager: 'bun'
			});

			expect(result.success).toBe(true);
			expect(mockSpawn).toHaveBeenCalledWith(
				'bunx',
				['sv', 'create', projectName, '--template', 'minimal', '--types', 'ts', '--no-install', '--no-add-ons'],
				expect.any(Object)
			);
		});

		it('should handle existing directory with force flag', async () => {
			const projectName = 'existing-project';
			const projectPath = join(testDir, projectName);

			// Create existing directory
			mkdirSync(projectPath, { recursive: true });
			writeFileSync(join(projectPath, 'existing-file.txt'), 'existing content');

			const mockSpawn = vi.fn().mockImplementation((command: string, args: string[]) => {
				if (command === 'bunx' && args[0] === 'sv') {
					return {
						stdout: { on: vi.fn(), destroy: vi.fn() },
						stderr: { on: vi.fn() },
						on: vi.fn().mockImplementation((event: string, callback: Function) => {
							if (event === 'close') callback(0);
						})
					};
				}

				return {
					stdout: { on: vi.fn(), destroy: vi.fn() },
					stderr: { on: vi.fn() },
					on: vi.fn()
				};
			});

			vi.mock('child_process', () => ({
				spawn: mockSpawn
			}));

			const { init } = await import('../../src/cli/commands/init');

			const result = await init(projectName, {
				template: 'minimal',
				packageManager: 'bun',
				force: true
			});

			expect(result.success).toBe(true);
		});

		it('should reject creation in existing directory without force flag', async () => {
			const projectName = 'existing-project';
			const projectPath = join(testDir, projectName);

			// Create existing directory
			mkdirSync(projectPath, { recursive: true });

			const { init } = await import('../../src/cli/commands/init');

			const result = await init(projectName, {
				template: 'minimal',
				packageManager: 'bun',
				force: false
			});

			expect(result.success).toBe(false);
			expect(result.error).toContain('already exists');
		});
	});

	describe('Component Integration', () => {
		it('should add components to existing project', async () => {
			const projectName = 'component-test-project';
			const projectPath = join(testDir, projectName);

			// Create project structure
			mkdirSync(projectPath, { recursive: true });
			mkdirSync(join(projectPath, '.webkit'), { recursive: true });
			writeFileSync(join(projectPath, 'package.json'), JSON.stringify({
				name: projectName,
				version: '1.0.0'
			}));

			// Test component addition
			const { add } = await import('../../src/cli/commands/add');

			const result = await add('button', {
				projectPath,
				category: 'ui'
			});

			expect(result.success).toBe(true);
			expect(result.componentName).toBe('button');

			// Verify component was registered
			const registryPath = join(projectPath, '.webkit', 'component-registry.json');
			if (existsSync(registryPath)) {
				const registry = JSON.parse(readFileSync(registryPath, 'utf-8'));
				expect(registry.components).toHaveLength(1);
				expect(registry.components[0].id).toBe('button');
			}
		});
	});

	describe('Build Integration', () => {
		it('should build project successfully', async () => {
			const projectName = 'build-test-project';
			const projectPath = join(testDir, projectName);

			// Create project structure
			mkdirSync(projectPath, { recursive: true });
			mkdirSync(join(projectPath, '.webkit'), { recursive: true });
			writeFileSync(join(projectPath, 'package.json'), JSON.stringify({
				name: projectName,
				version: '1.0.0',
				scripts: {
					build: 'vite build'
				}
			}));

			// Mock build process
			const mockSpawn = vi.fn().mockImplementation((command: string, args: string[]) => {
				if (command === 'bun' && args[0] === 'run') {
					// Create dist directory to simulate successful build
					mkdirSync(join(projectPath, 'dist'), { recursive: true });
					writeFileSync(join(projectPath, 'dist', 'build.js'), '// built file');

					return {
						stdout: { on: vi.fn(), destroy: vi.fn() },
						stderr: { on: vi.fn() },
						on: vi.fn().mockImplementation((event: string, callback: Function) => {
							if (event === 'close') callback(0);
						})
					};
				}

				return {
					stdout: { on: vi.fn(), destroy: vi.fn() },
					stderr: { on: vi.fn() },
					on: vi.fn()
				};
			});

			vi.mock('child_process', () => ({
				spawn: mockSpawn
			}));

			const { build } = await import('../../src/cli/commands/build');

			const result = await build(projectName, {
				projectPath
			});

			expect(result.success).toBe(true);
			expect(existsSync(join(projectPath, 'dist'))).toBe(true);
		});
	});

	describe('Error Handling Integration', () => {
		it('should handle SvelteKit CLI errors gracefully', async () => {
			const projectName = 'error-test-project';

			const mockSpawn = vi.fn().mockImplementation((command: string, args: string[]) => {
				if (command === 'bunx' && args[0] === 'sv') {
					return {
						stdout: { on: vi.fn(), destroy: vi.fn() },
						stderr: { on: vi.fn() },
						on: vi.fn().mockImplementation((event: string, callback: Function) => {
							if (event === 'close') callback(1); // Error exit code
						})
					};
				}

				return {
					stdout: { on: vi.fn(), destroy: vi.fn() },
					stderr: { on: vi.fn() },
					on: vi.fn()
				};
			});

			vi.mock('child_process', () => ({
				spawn: mockSpawn
			}));

			const { init } = await import('../../src/cli/commands/init');

			const result = await init(projectName, {
				template: 'minimal',
				packageManager: 'bun'
			});

			expect(result.success).toBe(false);
			expect(result.error).toBeDefined();
		});
	});
});