import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { vi } from 'vitest';
import { HealthService } from '../../../src/services/health-service.js';

describe('Health Service Enhanced Features', () => {
  let healthService: HealthService;

  beforeEach(() => {
    healthService = new HealthService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Directory Size Calculation', () => {
    it('should calculate directory size correctly when directory exists', () => {
      const mockFs = {
        existsSync: vi.fn().mockReturnValue(true),
        readdirSync: vi.fn().mockReturnValue(['file1.txt', 'file2.txt']),
        statSync: vi.fn().mockImplementation((path: string) => ({
          isDirectory: () => false,
          size: 1024
        }))
      };

      // Mock require to return our mock fs
      vi.doMock('fs', () => mockFs);

      const size = (healthService as any).getDirectorySize('/test/path');

      expect(size).toBe(2048); // 2 files * 1024 bytes each
    });

    it('should handle non-existent directories', () => {
      const mockFs = {
        existsSync: vi.fn().mockReturnValue(false)
      };

      vi.doMock('fs', () => mockFs);

      const size = (healthService as any).getDirectorySize('/nonexistent/path');

      expect(size).toBe(0);
    });
  });

  describe('CLI Diagnostics', () => {
    it('should return basic CLI diagnostics structure', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Mock the checkDevToolsAvailability method
      vi.spyOn(healthService as any, 'checkDevToolsAvailability').mockResolvedValue([]);

      const result = await (healthService as any).checkCLIDiagnostics(mockProjectConfig);

      expect(result.category).toBe('CLI Diagnostics');
      expect(result.status).toBe('healthy');
      expect(result.details.cliVersion).toBeDefined();
      expect(result.details.configPath).toBeDefined();
    });
  });

  describe('Network Connectivity', () => {
    it('should return network connectivity structure', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Mock child_process.execSync to simulate successful network checks
      vi.doMock('child_process', () => ({
        execSync: vi.fn().mockReturnValue('')
      }));

      const result = await (healthService as any).checkNetworkConnectivity(mockProjectConfig);

      expect(result.category).toBe('Network Connectivity');
      expect(result.details).toBeDefined();
    });
  });

  describe('Build System Health', () => {
    it('should return build system health structure', async () => {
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

      // Mock command availability check
      vi.spyOn(healthService as any, 'isCommandAvailable').mockReturnValue(true);

      const result = await (healthService as any).checkBuildSystemHealth(mockProjectConfig);

      expect(result.category).toBe('Build System');
      expect(result.details.buildCommand).toBe('npm run build');
      expect(result.details.environment).toBe('production');
    });

    it('should detect missing build command', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'missing-command',
          outputDir: './dist',
          environment: 'production'
        }
      };

      // Mock command availability check to return false
      vi.spyOn(healthService as any, 'isCommandAvailable').mockReturnValue(false);

      const result = await (healthService as any).checkBuildSystemHealth(mockProjectConfig);

      expect(result.status).toBe('error');
      expect(result.suggestions).toContain('Install missing-command or update build command');
    });
  });

  describe('Security Health', () => {
    it('should detect sensitive environment variables', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      // Set sensitive environment variables
      process.env.API_KEY = 'test-secret';
      process.env.DATABASE_URL = 'test-url';

      const result = await healthService.checkSecurityHealth(mockProjectConfig);

      expect(result.details.sensitiveVariables).toContain('API_KEY');
      expect(result.details.sensitiveVariables).toContain('DATABASE_URL');

      // Clean up
      delete process.env.API_KEY;
      delete process.env.DATABASE_URL;
    });

    it('should detect hardcoded API keys in configuration', async () => {
      const mockProjectConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          apiUrl: 'https://api.example.com?api_key=secret123',
          environment: 'production'
        }
      };

      const result = await healthService.checkSecurityHealth(mockProjectConfig);

      expect(result.status).toBe('error');
      expect(result.suggestions).toContain('Move API keys to environment variables');
    });
  });
});