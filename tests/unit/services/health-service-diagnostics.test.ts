import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { vi } from 'vitest';
import { HealthService } from '../../../src/services/health-service.js';
import { ConfigurationService } from '../../../src/services/config-service.js';

// Mock file system and child_process
vi.mock('fs', () => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
  statSync: vi.fn(),
  readdirSync: vi.fn()
}));

vi.mock('child_process', () => ({
  execSync: vi.fn()
}));

vi.mock('path', () => ({
  join: vi.fn((...args) => args.join('/')),
  resolve: vi.fn((path) => path)
}));

describe('Health Service Enhanced Diagnostics', () => {
  let healthService: HealthService;
  let configService: ConfigurationService;

  beforeEach(() => {
    configService = new ConfigurationService();
    healthService = new HealthService(configService);
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('CLI Diagnostics', () => {
    it('should check CLI version and configuration', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const cliHealth = await healthService.checkCLIDiagnostics(mockProjectConfig);

      expect(cliHealth.category).toBe('CLI Diagnostics');
      expect(cliHealth.status).toBe('healthy');
      expect(cliHealth.details.cliVersion).toBeDefined();
      expect(cliHealth.details.configPath).toBeDefined();
    });

    it('should detect missing CLI tools', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Mock missing CLI tools
      vi.spyOn(healthService as any, 'checkDevToolsAvailability').mockResolvedValue(['webkit']);

      const cliHealth = await healthService.checkCLIDiagnostics(mockProjectConfig);

      expect(cliHealth.status).toBe('error');
      expect(cliHealth.details.missingCliTools).toContain('webkit');
      expect(cliHealth.suggestions).toContain('Install missing CLI tools');
    });

    it('should check CLI cache directory size', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const { existsSync, statSync, readdirSync } = await import('fs');

      // Mock large cache directory
      vi.mocked(existsSync).mockReturnValue(true);
      vi.mocked(statSync).mockReturnValue({ isDirectory: () => true } as any);
      vi.mocked(readdirSync).mockReturnValue(['file1', 'file2']);

      // Mock directory size calculation
      vi.spyOn(healthService as any, 'getDirectorySize').mockReturnValue(150 * 1024 * 1024); // 150MB

      const cliHealth = await healthService.checkCLIDiagnostics(mockProjectConfig);

      expect(cliHealth.details.cacheSize).toBe('150MB');
      expect(cliHealth.details.warnings).toContain('CLI cache directory is large');
    });

    it('should validate CLI configuration', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Mock configuration validation failure
      vi.spyOn(configService, 'validateConfiguration').mockResolvedValue({
        valid: false,
        errors: ['Configuration is invalid']
      });

      const cliHealth = await healthService.checkCLIDiagnostics(mockProjectConfig);

      expect(cliHealth.details.configValid).toBe(false);
      expect(cliHealth.suggestions).toContain('Review CLI configuration');
    });
  });

  describe('Network Connectivity', () => {
    it('should check internet connectivity', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockReturnValue('');

      const networkHealth = await healthService.checkNetworkConnectivity(mockProjectConfig);

      expect(networkHealth.category).toBe('Network Connectivity');
      expect(networkHealth.details.internetConnectivity).toBe(true);
    });

    it('should handle network connectivity failures', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockImplementation(() => {
        throw new Error('Network error');
      });

      const networkHealth = await healthService.checkNetworkConnectivity(mockProjectConfig);

      expect(networkHealth.status).toBe('warning');
      expect(networkHealth.details.internetConnectivity).toBe(false);
      expect(networkHealth.suggestions).toContain('Check network connection for package installation');
    });

    it('should check npm registry connectivity', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockReturnValue('');

      const networkHealth = await healthService.checkNetworkConnectivity(mockProjectConfig);

      expect(networkHealth.details.npmRegistry).toBe(true);
    });

    it('should check DNS resolution', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockReturnValue('');

      const networkHealth = await healthService.checkNetworkConnectivity(mockProjectConfig);

      expect(networkHealth.details.dnsResolution).toBe(true);
    });

    it('should detect proxy configuration', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Set proxy environment variables
      process.env.HTTP_PROXY = 'http://proxy.example.com:8080';

      const { execSync } = await import('child_process');
      vi.mocked(execSync).mockReturnValue('');

      const networkHealth = await healthService.checkNetworkConnectivity(mockProjectConfig);

      expect(networkHealth.details.proxyConfigured).toBe(true);
      expect(networkHealth.details.proxyVariables).toContain('HTTP_PROXY');

      // Clean up
      delete process.env.HTTP_PROXY;
    });
  });

  describe('Build System Health', () => {
    it('should check build command availability', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'production'
        }
      };

      vi.spyOn(healthService as any, 'isCommandAvailable').mockReturnValue(true);

      const buildHealth = await healthService.checkBuildSystemHealth(mockProjectConfig);

      expect(buildHealth.category).toBe('Build System');
      expect(buildHealth.details.buildCommand).toBe('npm run build');
    });

    it('should detect missing build command', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'missing-build-command',
          outputDir: './dist',
          environment: 'production'
        }
      };

      vi.spyOn(healthService as any, 'isCommandAvailable').mockReturnValue(false);

      const buildHealth = await healthService.checkBuildSystemHealth(mockProjectConfig);

      expect(buildHealth.status).toBe('error');
      expect(buildHealth.suggestions).toContain('Install missing-build-command or update build command');
    });

    it('should check build output directory', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'production'
        }
      };

      const { existsSync, statSync } = await import('fs');
      vi.mocked(existsSync).mockReturnValue(true);
      vi.mocked(statSync).mockReturnValue({ isDirectory: () => true } as any);

      vi.spyOn(healthService as any, 'getDirectorySize').mockReturnValue(50 * 1024 * 1024); // 50MB

      const buildHealth = await healthService.checkBuildSystemHealth(mockProjectConfig);

      expect(buildHealth.details.buildSize).toBe('50MB');
    });

    it('should warn about large build output', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'production'
        }
      };

      const { existsSync, statSync } = await import('fs');
      vi.mocked(existsSync).mockReturnValue(true);
      vi.mocked(statSync).mockReturnValue({ isDirectory: () => true } as any);

      vi.spyOn(healthService as any, 'getDirectorySize').mockReturnValue(600 * 1024 * 1024); // 600MB

      const buildHealth = await healthService.checkBuildSystemHealth(mockProjectConfig);

      expect(buildHealth.status).toBe('warning');
      expect(buildHealth.details.warnings).toContain('Build output is large');
    });

    it('should validate production build configuration', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'production',
          minify: false,
          sourceMap: true
        }
      };

      const buildHealth = await healthService.checkBuildSystemHealth(mockProjectConfig);

      expect(buildHealth.status).toBe('warning');
      expect(buildHealth.details.warnings).toContain('Minification disabled in production');
      expect(buildHealth.details.warnings).toContain('Source maps enabled in production');
    });

    it('should check build optimization settings', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          optimize: false,
          cache: false
        }
      };

      const buildHealth = await healthService.checkBuildSystemHealth(mockProjectConfig);

      expect(buildHealth.status).toBe('warning');
      expect(buildHealth.details.warnings).toContain('Build optimization disabled');
      expect(buildHealth.details.warnings).toContain('Build caching disabled');
    });
  });

  describe('Security Enhancements', () => {
    it('should detect sensitive environment variables', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Set sensitive environment variables
      process.env.API_KEY = 'secret-api-key';
      process.env.DATABASE_URL = 'postgresql://localhost/db';

      const securityHealth = await healthService.checkSecurityHealth(mockProjectConfig);

      expect(securityHealth.details.sensitiveVariables).toContain('API_KEY');
      expect(securityHealth.details.sensitiveVariables).toContain('DATABASE_URL');
      expect(securityHealth.details.warnings).toContain('Sensitive environment variables detected');

      // Clean up
      delete process.env.API_KEY;
      delete process.env.DATABASE_URL;
    });

    it('should detect hardcoded secrets in configuration', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          apiUrl: 'https://api.example.com?api_key=secret123',
          environment: 'production'
        }
      };

      const securityHealth = await healthService.checkSecurityHealth(mockProjectConfig);

      expect(securityHealth.status).toBe('error');
      expect(securityHealth.suggestions).toContain('Move API keys to environment variables');
    });
  });

  describe('Directory Size Calculation', () => {
    it('should calculate directory size correctly', () => {
      const { existsSync, statSync, readdirSync } = require('fs');

      // Mock file system
      vi.mocked(existsSync).mockReturnValue(true);
      vi.mocked(readdirSync).mockReturnValue(['file1.txt', 'file2.txt', 'subdir']);

      // Mock file and directory stats
      vi.mocked(statSync).mockImplementation((path: string) => {
        if (path.includes('subdir')) {
          return { isDirectory: () => true } as any;
        } else {
          return { isDirectory: () => false, size: 1024 } as any;
        }
      });

      const size = (healthService as any).getDirectorySize('/test/path');

      expect(size).toBe(2048); // 2 files * 1024 bytes each
    });

    it('should handle non-existent directories', () => {
      const { existsSync } = require('fs');
      vi.mocked(existsSync).mockReturnValue(false);

      const size = (healthService as any).getDirectorySize('/nonexistent/path');

      expect(size).toBe(0);
    });
  });
});