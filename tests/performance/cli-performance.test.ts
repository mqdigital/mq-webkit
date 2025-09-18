import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawn, ChildProcess } from 'child_process';
import { existsSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'fs-extra';
import { join } from 'path';

describe('CLI Performance Tests', () => {
	let testDir: string;
	let originalCwd: string;

	beforeEach(() => {
		originalCwd = process.cwd();
		testDir = join(process.cwd(), 'test-cli-performance-' + Date.now());
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);
	});

	afterEach(() => {
		process.chdir(originalCwd);
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	describe('Command Execution Time', () => {
		it('should execute help command within acceptable time', async () => {
			const startTime = performance.now();

			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), '--help'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			const endTime = performance.now();
			const executionTime = endTime - startTime;

			console.log(`Help command execution time: ${executionTime}ms`);
			expect(executionTime).toBeLessThan(5000); // 5 seconds
		});

		it('should execute init command within acceptable time', async () => {
			const projectName = 'perf-test-project';
			const startTime = performance.now();

			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			const endTime = performance.now();
			const executionTime = endTime - startTime;

			console.log(`Init command execution time: ${executionTime}ms`);
			expect(executionTime).toBeLessThan(30000); // 30 seconds
		});

		it('should execute add command within acceptable time', async () => {
			// Create project first
			const projectName = 'perf-add-test-project';
			const projectPath = join(testDir, projectName);

			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			// Test add command performance
			const startTime = performance.now();

			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'add', 'button', '--category', 'ui'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			const endTime = performance.now();
			const executionTime = endTime - startTime;

			console.log(`Add command execution time: ${executionTime}ms`);
			expect(executionTime).toBeLessThan(5000); // 5 seconds
		});
	});

	describe('Memory Usage', () => {
		it('should have acceptable memory usage for help command', async () => {
			const initialMemory = process.memoryUsage();

			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), '--help'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			const finalMemory = process.memoryUsage();
			const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

			console.log(`Memory increase for help command: ${memoryIncrease} bytes`);
			expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // 50MB
		});
	});

	describe('Concurrent Operations', () => {
		it('should handle multiple init commands concurrently', async () => {
		 const projectNames = ['concurrent-1', 'concurrent-2', 'concurrent-3'];
			const startTime = performance.now();

			const promises = projectNames.map(projectName =>
				new Promise<void>((resolve, reject) => {
					const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
						cwd: testDir,
						stdio: 'pipe'
					});

					cliProcess.on('close', (code) => {
						if (code === 0) {
							resolve();
						} else {
							reject(new Error(`Command failed with code ${code}`));
						}
					});

					cliProcess.on('error', reject);
				})
			);

			await Promise.all(promises);

			const endTime = performance.now();
			const executionTime = endTime - startTime;

			console.log(`Concurrent init commands execution time: ${executionTime}ms`);
			expect(executionTime).toBeLessThan(60000); // 60 seconds

			// Verify all projects were created
			for (const projectName of projectNames) {
				expect(existsSync(join(testDir, projectName))).toBe(true);
			}
		});
	});

	describe('Large Project Performance', () => {
		it('should handle project with many components efficiently', async () => {
			const projectName = 'large-project';
			const projectPath = join(testDir, projectName);

			// Create project
			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			// Add many components
			const componentNames = Array.from({ length: 50 }, (_, i) => `component-${i}`);
			const startTime = performance.now();

			const addPromises = componentNames.map(componentName =>
				new Promise<void>((resolve, reject) => {
					const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'add', componentName, '--category', 'ui'], {
						cwd: projectPath,
						stdio: 'pipe'
					});

					cliProcess.on('close', (code) => {
						if (code === 0) {
							resolve();
						} else {
							reject(new Error(`Add command failed with code ${code}`));
						}
					});

					cliProcess.on('error', reject);
				})
			);

			await Promise.all(addPromises);

			const endTime = performance.now();
			const executionTime = endTime - startTime;

			console.log(`Adding 50 components execution time: ${executionTime}ms`);
			expect(executionTime).toBeLessThan(30000); // 30 seconds

			// Verify components were added
			const registryPath = join(projectPath, '.webkit', 'component-registry.json');
			expect(existsSync(registryPath)).toBe(true);

			const registry = JSON.parse(readFileSync(registryPath, 'utf-8'));
			expect(registry.components).toHaveLength(50);
		});
	});

	describe('File I/O Performance', () => {
		it('should handle large configuration files efficiently', async () => {
			const projectName = 'large-config-project';
			const projectPath = join(testDir, projectName);

			// Create project
			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			// Create large component registry
			const webkitDir = join(projectPath, '.webkit');
			const registryPath = join(webkitDir, 'component-registry.json');

			const largeRegistry = {
				components: Array.from({ length: 1000 }, (_, i) => ({
					id: `component-${i}`,
					name: `Component ${i}`,
					category: 'ui',
					description: `A test component ${i}`,
					filePath: `/src/components/Component${i}.svelte`,
					props: {
						prop1: { type: 'string' },
						prop2: { type: 'number' }
					},
					slots: ['default'],
					events: ['click'],
					examples: [],
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString()
				}))
			};

			writeFileSync(registryPath, JSON.stringify(largeRegistry, null, 2));

			// Test list command performance with large registry
			const startTime = performance.now();

			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'list', '--components'], {
					cwd: projectPath,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			const endTime = performance.now();
			const executionTime = endTime - startTime;

			console.log(`List command with 1000 components execution time: ${executionTime}ms`);
			expect(executionTime).toBeLessThan(10000); // 10 seconds
		});
	});

	describe('Startup Time', () => {
		it('should have fast CLI startup time', async () => {
			const iterations = 5;
			const times: number[] = [];

			for (let i = 0; i < iterations; i++) {
				const startTime = performance.now();

				await new Promise<void>((resolve, reject) => {
					const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), '--version'], {
						cwd: testDir,
						stdio: 'pipe'
					});

					cliProcess.on('close', (code) => {
						expect(code).toBe(0);
						resolve();
					});

					cliProcess.on('error', reject);
				});

				const endTime = performance.now();
				times.push(endTime - startTime);
			}

			const averageTime = times.reduce((sum, time) => sum + time, 0) / times.length;
			const maxTime = Math.max(...times);

			console.log(`Average startup time: ${averageTime}ms`);
			console.log(`Maximum startup time: ${maxTime}ms`);

			expect(averageTime).toBeLessThan(2000); // 2 seconds average
			expect(maxTime).toBeLessThan(5000); // 5 seconds maximum
		});
	});

	describe('Resource Cleanup', () => {
		it('should clean up resources properly after command execution', async () => {
			const initialMemory = process.memoryUsage();
			const projectName = 'cleanup-test-project';

			// Execute command
			await new Promise<void>((resolve, reject) => {
				const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'minimal', '--no-install'], {
					cwd: testDir,
					stdio: 'pipe'
				});

				cliProcess.on('close', (code) => {
					expect(code).toBe(0);
					resolve();
				});

				cliProcess.on('error', reject);
			});

			// Wait a bit for garbage collection
			await new Promise(resolve => setTimeout(resolve, 1000));

			const finalMemory = process.memoryUsage();
			const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

			console.log(`Memory increase after cleanup: ${memoryIncrease} bytes`);

			// Allow some memory increase but should be reasonable
			expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024); // 100MB
		});
	});
});