import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawn, ChildProcess } from 'child_process';
import { existsSync, mkdirSync, rmSync } from 'fs';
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

    it('should execute version command within acceptable time', async () => {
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
      const executionTime = endTime - startTime;

      console.log(`Version command execution time: ${executionTime}ms`);
      expect(executionTime).toBeLessThan(2000); // 2 seconds
    });

    it('should execute init command within acceptable time', async () => {
      const projectName = 'perf-test-project';
      const startTime = performance.now();

      await new Promise<void>((resolve, reject) => {
        const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'base', '--theme', 'light', '--port', '3000', '--non-interactive'], {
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

    it('should execute config command within acceptable time', async () => {
      const projectName = 'config-test-project';
      const projectPath = join(testDir, projectName);

      // Create project first
      await new Promise<void>((resolve, reject) => {
        const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'base', '--theme', 'light', '--port', '3000', '--non-interactive'], {
          cwd: testDir,
          stdio: 'pipe'
        });

        cliProcess.on('close', (code) => {
          expect(code).toBe(0);
          resolve();
        });

        cliProcess.on('error', reject);
      });

      // Test config command performance
      const startTime = performance.now();

      await new Promise<void>((resolve, reject) => {
        const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'config', 'show'], {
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

      console.log(`Config command execution time: ${executionTime}ms`);
      expect(executionTime).toBeLessThan(5000); // 5 seconds
    });
  });

  describe('Startup Time', () => {
    it('should have fast CLI startup time', async () => {
      const iterations = 3;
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
      const projectNames = ['concurrent-1', 'concurrent-2'];
      const startTime = performance.now();

      const promises = projectNames.map(projectName =>
        new Promise<void>((resolve, reject) => {
          const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'base', '--theme', 'light', '--port', '3000', '--non-interactive'], {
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
    it('should handle configuration operations efficiently', async () => {
      const projectName = 'large-config-project';
      const projectPath = join(testDir, projectName);

      // Create project
      await new Promise<void>((resolve, reject) => {
        const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'init', projectName, '--template', 'base', '--theme', 'light', '--port', '3000', '--non-interactive'], {
          cwd: testDir,
          stdio: 'pipe'
        });

        cliProcess.on('close', (code) => {
          expect(code).toBe(0);
          resolve();
        });

        cliProcess.on('error', reject);
      });

      // Test multiple config operations
      const startTime = performance.now();

      const configPromises = Array.from({ length: 10 }, (_, i) =>
        new Promise<void>((resolve, reject) => {
          const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'config', 'set', `test.key.${i}`, `value-${i}`], {
            cwd: projectPath,
            stdio: 'pipe'
          });

          cliProcess.on('close', (code) => {
            if (code === 0) {
              resolve();
            } else {
              reject(new Error(`Config set failed with code ${code}`));
            }
          });

          cliProcess.on('error', reject);
        })
      );

      await Promise.all(configPromises);

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      console.log(`Multiple config operations execution time: ${executionTime}ms`);
      expect(executionTime).toBeLessThan(10000); // 10 seconds
    });
  });

  describe('Error Handling Performance', () => {
    it('should handle invalid commands efficiently', async () => {
      const startTime = performance.now();

      await new Promise<void>((resolve, reject) => {
        const cliProcess = spawn('npx', ['tsx', join(originalCwd, 'src/cli/index.ts'), 'invalid-command'], {
          cwd: testDir,
          stdio: 'pipe'
        });

        cliProcess.on('close', (code) => {
          expect(code).toBe(1); // Should fail gracefully
          resolve();
        });

        cliProcess.on('error', reject);
      });

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      console.log(`Invalid command handling time: ${executionTime}ms`);
      expect(executionTime).toBeLessThan(2000); // 2 seconds
    });
  });
});