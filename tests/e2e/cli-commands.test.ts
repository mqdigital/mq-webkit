import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { test as setup, chromium } from '@playwright/test';
import { spawn, ChildProcess } from 'child_process';
import { existsSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'fs-extra';
import { join } from 'path';

describe('CLI Commands E2E Tests', () => {
	let browser: any;
	let context: any;
	let testDir: string;
	let originalCwd: string;
	let cliProcess: ChildProcess | null = null;

	beforeAll(async () => {
		// Launch browser
		browser = await chromium.launch();
	});

	afterAll(async () => {
		await browser.close();
	});

	beforeEach(() => {
		originalCwd = process.cwd();
		testDir = join(process.cwd(), 'test-cli-e2e-' + Date.now());
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);
	});

	afterEach(() => {
		process.chdir(originalCwd);
		if (cliProcess) {
			cliProcess.kill();
			cliProcess = null;
		}
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	describe('CLI Command Execution', () => {
		it('should execute webkit init command successfully', async () => {
			return new Promise((resolve, reject) => {
				const projectName = 'e2e-test-project';

				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				let stdout = '';
				let stderr = '';

				cliProcess.stdout?.on('data', (data) => {
					stdout += data.toString();
				});

				cliProcess.stderr?.on('data', (data) => {
					stderr += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					expect(stdout).toContain('Project created successfully');
					expect(existsSync(join(testDir, projectName))).toBe(true);
					resolve(null);
				});

				cliProcess.on('error', (error) => {
					reject(error);
				});
			});
		});

		it('should display help for webkit --help', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), '--help'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				let stdout = '';

				cliProcess.stdout?.on('data', (data) => {
					stdout += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					expect(stdout).toContain('WebKit CLI');
					expect(stdout).toContain('init');
					expect(stdout).toContain('add');
					expect(stdout).toContain('build');
					expect(stdout).toContain('serve');
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});

		it('should handle invalid command gracefully', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'invalid-command'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				let stderr = '';

				cliProcess.stderr?.on('data', (data) => {
					stderr += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(1);
					expect(stderr).toContain('unknown command');
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});
	});

	describe('Interactive Mode', () => {
		it('should handle interactive project creation', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				// Mock stdin input
				cliProcess.stdin?.write('interactive-project\n'); // Project name
				cliProcess.stdin?.write('\n'); // Default template
				cliProcess.stdin?.write('\n'); // Default features
				cliProcess.stdin?.write('\n'); // Default package manager

				let stdout = '';

				cliProcess.stdout?.on('data', (data) => {
					stdout += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					expect(stdout).toContain('Project name:');
					expect(existsSync(join(testDir, 'interactive-project'))).toBe(true);
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});
	});

	describe('Project Templates', () => {
		it('should create project with minimal template', async () => {
			const projectName = 'minimal-template-project';

			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					const projectPath = join(testDir, projectName);
					expect(existsSync(projectPath)).toBe(true);
					expect(existsSync(join(projectPath, 'package.json'))).toBe(true);
					expect(existsSync(join(projectPath, 'svelte.config.js'))).toBe(true);
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});

		it('should create project with demo template', async () => {
			const projectName = 'demo-template-project';

			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'demo', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					const projectPath = join(testDir, projectName);
					expect(existsSync(projectPath)).toBe(true);
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});
	});

	describe('Component Management', () => {
		let projectPath: string;

		beforeEach(async () => {
			// Create a project for component tests
			projectPath = join(testDir, 'component-project');

			await new Promise<void>((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', 'component-project', '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});
		});

		it('should add component to project', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'add', 'button', '--category', 'ui'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					const registryPath = join(projectPath, '.webkit', 'component-registry.json');
					expect(existsSync(registryPath)).toBe(true);
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});

		it('should list available components', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'list', '--components'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				let stdout = '';

				cliProcess.stdout?.on('data', (data) => {
					stdout += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					expect(stdout).toContain('Available Components');
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});
	});

	describe('Build and Serve', () => {
		let projectPath: string;

		beforeEach(async () => {
			// Create a project for build tests
			projectPath = join(testDir, 'build-project');

			await new Promise<void>((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', 'build-project', '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});
		});

		it('should build project successfully', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'build'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				let stdout = '';

				cliProcess.stdout?.on('data', (data) => {
					stdout += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					expect(stdout).toContain('Building project');
					expect(stdout).toContain('Build completed');
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});

		it('should start development server', async () => {
			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'serve', '--port', '3001'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				let stdout = '';

				cliProcess.stdout?.on('data', (data) => {
					stdout += data.toString();
					if (stdout.includes('Development server started') || stdout.includes('listening on port')) {
						cliProcess.kill();
						expect(stdout).toContain('Development server');
						resolve(null);
					}
				});

				cliProcess.on('close', () => {
					// Server closed
				});

				cliProcess.on('error', reject);

				// Timeout after 5 seconds
				setTimeout(() => {
					cliProcess?.kill();
					reject(new Error('Server did not start within timeout'));
				}, 5000);
			});
		});
	});

	describe('Error Scenarios', () => {
		it('should handle existing directory without force flag', async () => {
			const projectName = 'existing-project';
			const projectPath = join(testDir, projectName);
			mkdirSync(projectPath, { recursive: true });

			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName], {
					cwd: testDir,
					stdio: 'pipe'
				});

				let stderr = '';

				cliProcess.stderr?.on('data', (data) => {
					stderr += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(1);
					expect(stderr).toContain('already exists');
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});

		it('should handle invalid template', async () => {
			const projectName = 'invalid-template-project';

			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'invalid-template'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				let stderr = '';

				cliProcess.stderr?.on('data', (data) => {
					stderr += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(1);
					expect(stderr).toContain('Invalid template');
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});

		it('should handle missing dependencies', async () => {
			const projectName = 'missing-deps-project';
			const projectPath = join(testDir, projectName);
			mkdirSync(projectPath, { recursive: true });

			return new Promise((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'build'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				let stderr = '';

				cliProcess.stderr?.on('data', (data) => {
					stderr += data.toString();
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(1);
					expect(stderr).toBeDefined();
					resolve(null);
				});

				cliProcess.on('error', reject);
			});
		});
	});

	describe('Configuration Files', () => {
		it('should create .webkit configuration directory', async () => {
			const projectName = 'config-test-project';

			await new Promise<void>((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			const projectPath = join(testDir, projectName);
			const webkitDir = join(projectPath, '.webkit');

			expect(existsSync(webkitDir)).toBe(true);
			expect(existsSync(join(webkitDir, 'project.json'))).toBe(true);
			expect(existsSync(join(webkitDir, 'component-registry.json'))).toBe(true);
		});

		it('should generate proper package.json with WebKit dependencies', async () => {
			const projectName = 'package-json-test-project';

			await new Promise<void>((resolve, reject) => {
				cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

		 const packageJsonPath = join(testDir, projectName, 'package.json');
			expect(existsSync(packageJsonPath)).toBe(true);

			const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
			expect(packageJson.name).toBe(projectName);
			expect(packageJson.dependencies).toBeDefined();
			expect(packageJson.devDependencies).toBeDefined();
		});
	});
});