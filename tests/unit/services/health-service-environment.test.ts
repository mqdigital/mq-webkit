import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { HealthService } from '../../../src/services/health-service.js';
import { ProjectConfiguration } from '../../../src/cli/enhanced/project-config.js';

// Mock Node.js process and file system
const mockProcess = {
  version: 'v20.10.0',
  env: {
    NODE_ENV: 'development',
    HOME: '/home/user',
    PATH: '/usr/local/bin:/usr/bin',
    USER: 'testuser',
    SHELL: '/bin/bash'
  },
  platform: 'darwin',
  arch: 'arm64',
  memoryUsage: () => ({
    heapUsed: 50 * 1024 * 1024 // 50MB
  })
};

vi.mock('child_process', () => ({
  execSync: vi.fn((command: string) => {
    if (command.includes('node --version')) return 'v20.10.0';
    if (command.includes('npm --version')) return '10.0.0';
    if (command.includes('git --version')) return 'git version 2.40.0';
    throw new Error('Command not found');
  })
}));

vi.mock('fs', () => ({
  existsSync: vi.fn((path: string) => {
    return path === 'package-lock.json'; // Simulate npm lock file
  })
}));

describe('HealthService - Environment Detection', () => {
  let healthService: HealthService;
  let originalProcess: typeof process;

  beforeEach(() => {
    healthService = new HealthService();
    originalProcess = global.process;
    // @ts-ignore - Mocking global process
    global.process = mockProcess as any;
  });

  afterEach(() => {
    global.process = originalProcess;
    vi.clearAllMocks();
  });

  describe('Environment Health Check', () => {
    it('should detect Node.js version correctly', async () => {
      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.category).toBe('Environment');
      expect(healthCheck.details.nodeVersion).toBe('v20.10.0');
      expect(healthCheck.details.environment).toBe('development');
      expect(healthCheck.details.platform).toBe('darwin (arm64)');
    });

    it('should warn about outdated Node.js version', async () => {
      // @ts-ignore - Override version for testing
      global.process.version = 'v16.15.0';

      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.status).toBe('error');
      expect(healthCheck.details.issues).toContain('Node.js version v16.15.0 is outdated');
    });

    it('should detect package manager correctly', async () => {
      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.details.packageManager).toBe('npm');
    });

    it('should detect missing development tools', async () => {
      // Mock missing git
      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockImplementation((command: string) => {
        if (command.includes('git --version')) {
          throw new Error('git not found');
        }
        return 'version output';
      });

      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.details.missingDevTools).toContain('git');
    });

    it('should detect memory usage issues', async () => {
      // @ts-ignore - Override memory usage for testing
      global.process.memoryUsage = () => ({
        heapUsed: 1200 * 1024 * 1024 // 1200MB
      });

      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.details.warnings).toContain('High memory usage detected');
    });

    it('should validate environment compatibility', async () => {
      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        },
        environments: {
          development: {
            apiUrl: 'http://localhost:3001/api',
            requiredNodeVersion: 20
          }
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.status).toBe('healthy');
    });

    it('should detect environment compatibility issues', async () => {
      // @ts-ignore - Override version for testing
      global.process.version = 'v18.15.0';

      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        },
        environments: {
          development: {
            apiUrl: 'http://localhost:3001/api',
            requiredNodeVersion: 20
          }
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.status).toBe('error');
      expect(healthCheck.details.issues).toContain('Environment compatibility issue: Node.js v18.15.0 is below required version 20');
    });

    it('should detect WebKit-specific environment variables', async () => {
      // @ts-ignore - Add WebKit environment variables
      global.process.env = {
        ...mockProcess.env,
        WEBKIT_DEBUG: 'true',
        WEBKIT_CONFIG_PATH: '/custom/config'
      };

      const config: ProjectConfiguration = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [],
        modules: [],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      };

      const healthCheck = await healthService.checkEnvironmentHealth(config);

      expect(healthCheck.details.webkitConfig).toBeDefined();
      expect(healthCheck.details.webkitConfig.configured).toBe(true);
      expect(healthCheck.details.webkitConfig.variables).toContain('WEBKIT_DEBUG');
      expect(healthCheck.details.webkitConfig.variables).toContain('WEBKIT_CONFIG_PATH');
    });
  });

  describe('Command Availability Detection', () => {
    it('should detect available commands correctly', async () => {
      const result = await healthService['checkDevToolsAvailability'](['node', 'npm']);

      expect(result).toEqual([]);
    });

    it('should detect missing commands correctly', async () => {
      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockImplementation((command: string) => {
        if (command.includes('missing-tool')) {
          throw new Error('Command not found');
        }
        return 'version output';
      });

      const result = await healthService['checkDevToolsAvailability'](['node', 'missing-tool']);

      expect(result).toContain('missing-tool');
    });
  });

  describe('Package Manager Detection', () => {
    it('should detect npm from package-lock.json', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockImplementation((path: string) => {
        return path === 'package-lock.json';
      });

      const result = healthService['detectPackageManager']();
      expect(result).toBe('npm');
    });

    it('should detect yarn from yarn.lock', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockImplementation((path: string) => {
        return path === 'yarn.lock';
      });

      const result = healthService['detectPackageManager']();
      expect(result).toBe('yarn');
    });

    it('should detect pnpm from pnpm-lock.yaml', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockImplementation((path: string) => {
        return path === 'pnpm-lock.yaml';
      });

      const result = healthService['detectPackageManager']();
      expect(result).toBe('pnpm');
    });

    it('should detect bun from bun.lockb', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockImplementation((path: string) => {
        return path === 'bun.lockb';
      });

      const result = healthService['detectPackageManager']();
      expect(result).toBe('bun');
    });

    it('should fallback to command detection when no lock files exist', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockReturnValue(false);

      const result = healthService['detectPackageManager']();
      expect(result).toBe('npm'); // Falls back to npm from PATH
    });

    it('should return unknown when no package manager is found', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockReturnValue(false);

      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockImplementation(() => {
        throw new Error('Command not found');
      });

      const result = healthService['detectPackageManager']();
      expect(result).toBe('unknown');
    });
  });
});