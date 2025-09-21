import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { health } from '../../../src/cli/commands/health.js';
import { HealthService } from '../../../src/services/health-service.js';
import { ConfigurationService } from '../../../src/services/config-service.js';

// Mock file system and modules
vi.mock('fs', () => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn()
}));

vi.mock('child_process', () => ({
  execSync: vi.fn()
}));

describe('Health Command', () => {
  let consoleSpy: any;

  beforeEach(() => {
    consoleSpy = {
      log: vi.spyOn(console, 'log').mockImplementation(() => {}),
      error: vi.spyOn(console, 'error').mockImplementation(() => {}),
      warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
      info: vi.spyOn(console, 'info').mockImplementation(() => {})
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  describe('Command Execution', () => {
    it('should execute basic health check', async () => {
      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [
          {
            category: 'Environment',
            status: 'healthy',
            message: 'Environment is properly configured',
            details: { nodeVersion: 'v20.10.0' }
          }
        ],
        summary: {
          total: 1,
          healthy: 1,
          warnings: 0,
          errors: 0,
          unknown: 0
        },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('🔍 Checking project health...')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: HEALTHY')
      );
    });

    it('should handle JSON output format', async () => {
      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 0, errors: 0, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({ json: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('"overall":"healthy"')
      );
    });

    it('should handle detailed output format', async () => {
      const mockHealthReport = {
        overall: 'warning',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [
          {
            category: 'Performance',
            status: 'warning',
            message: 'Found performance warnings',
            details: {
              warnings: ['High component count']
            },
            suggestions: ['Consider reducing component count']
          }
        ],
        summary: {
          total: 1,
          healthy: 0,
          warnings: 1,
          errors: 0,
          unknown: 0
        },
        recommendations: ['Consider reducing component count']
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({ detailed: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('⚠️  Warnings: 1')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('💡 Consider reducing component count')
      );
    });

    it('should handle error conditions gracefully', async () => {
      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockRejectedValue(
        new Error('Health check failed')
      );

      await health({});

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('❌ Health check failed')
      );
    });

    it('should exit with appropriate error codes', async () => {
      const mockErrorReport = {
        overall: 'error',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 0, errors: 1, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockErrorReport);

      const processExitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {});

      await health({});

      expect(processExitSpy).toHaveBeenCalledWith(1);
    });
  });

  describe('Configuration Loading', () => {
    it('should load existing webkit.config.js when available', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockReturnValue(true);

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      vi.doMock('/current/dir/webkit.config.js', () => ({
        default: mockConfig
      }));

      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 0, errors: 0, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📋 Loading existing project configuration...')
      );
    });

    it('should create configuration from package.json when webkit.config.js is not available', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockImplementation((path: string) => {
        return path === 'package.json';
      });

      const { readFileSync } = await import('fs');
      vi.mocked(readFileSync).mockReturnValue(JSON.stringify({
        name: 'test-project',
        dependencies: { 'svelte': '^4.0.0' }
      }));

      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 0, errors: 0, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📋 Creating configuration from package.json...')
      );
    });

    it('should use default configuration when no configuration files are found', async () => {
      const { existsSync } = await import('fs');
      vi.mocked(existsSync).mockReturnValue(false);

      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 0, errors: 0, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('⚠️  No project configuration found')
      );
    });
  });

  describe('Output Formatting', () => {
    it('should display health status with appropriate colors', async () => {
      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [
          {
            category: 'Environment',
            status: 'healthy',
            message: 'Environment is properly configured'
          }
        ],
        summary: {
          total: 1,
          healthy: 1,
          warnings: 0,
          errors: 0,
          unknown: 0
        },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: HEALTHY')
      );
    });

    it('should display warnings in yellow', async () => {
      const mockHealthReport = {
        overall: 'warning',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 1, errors: 0, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: WARNING')
      );
    });

    it('should display errors in red', async () => {
      const mockHealthReport = {
        overall: 'error',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [],
        summary: { total: 0, healthy: 0, warnings: 0, errors: 1, unknown: 0 },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: ERROR')
      );
    });

    it('should display detailed check information when requested', async () => {
      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [
          {
            category: 'Environment',
            status: 'healthy',
            message: 'Environment is properly configured',
            details: {
              nodeVersion: 'v20.10.0',
              packageManager: 'npm',
              platform: 'darwin (arm64)'
            }
          }
        ],
        summary: {
          total: 1,
          healthy: 1,
          warnings: 0,
          errors: 0,
          unknown: 0
        },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({ detailed: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('nodeVersion: "v20.10.0"')
      );
    });
  });

  describe('Environment Focus Option', () => {
    it('should prioritize environment checks when environment option is set', async () => {
      const mockHealthReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [
          {
            category: 'Environment',
            status: 'healthy',
            message: 'Environment is properly configured',
            details: {
              nodeVersion: 'v20.10.0',
              environment: 'development'
            }
          }
        ],
        summary: {
          total: 1,
          healthy: 1,
          warnings: 0,
          errors: 0,
          unknown: 0
        },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockHealthReport);

      await health({ environment: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('🔍 Checking project health...')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: HEALTHY')
      );
    });
  });

  describe('CLI Diagnostics Option', () => {
    it('should run CLI-specific diagnostics when cli option is set', async () => {
      const mockCLIHealth = {
        category: 'CLI Diagnostics',
        status: 'healthy',
        message: 'CLI diagnostics are healthy',
        details: {
          cliVersion: '2.0.0',
          cacheSize: '10MB',
          configValid: true
        },
        suggestions: []
      };

      vi.spyOn(HealthService.prototype, 'checkCLIDiagnostics').mockResolvedValue(mockCLIHealth);

      await health({ cli: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('🔍 Running CLI diagnostics...')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: HEALTHY')
      );
    });
  });

  describe('Network Connectivity Option', () => {
    it('should check network connectivity when network option is set', async () => {
      const mockNetworkHealth = {
        category: 'Network Connectivity',
        status: 'warning',
        message: 'Found network warnings',
        details: {
          internetConnectivity: true,
          npmRegistry: false,
          dnsResolution: true
        },
        suggestions: ['Check npm registry configuration']
      };

      vi.spyOn(HealthService.prototype, 'checkNetworkConnectivity').mockResolvedValue(mockNetworkHealth);

      await health({ network: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('🔍 Checking network connectivity...')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: WARNING')
      );
    });
  });

  describe('Build System Option', () => {
    it('should check build system health when build option is set', async () => {
      const mockBuildHealth = {
        category: 'Build System',
        status: 'healthy',
        message: 'Build system is healthy',
        details: {
          buildCommand: 'npm run build',
          buildSize: '25MB',
          environment: 'production'
        },
        suggestions: []
      };

      vi.spyOn(HealthService.prototype, 'checkBuildSystemHealth').mockResolvedValue(mockBuildHealth);

      await health({ build: true });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('🔍 Checking build system health...')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: HEALTHY')
      );
    });
  });

  describe('Comprehensive Health Check', () => {
    it('should run all health checks when no specific option is set', async () => {
      const mockComprehensiveReport = {
        overall: 'healthy',
        timestamp: '2024-01-15T10:30:00Z',
        checks: [
          {
            category: 'Environment',
            status: 'healthy',
            message: 'Environment is properly configured'
          },
          {
            category: 'Dependencies',
            status: 'healthy',
            message: 'All dependencies are up to date'
          },
          {
            category: 'CLI Diagnostics',
            status: 'healthy',
            message: 'CLI diagnostics are healthy'
          },
          {
            category: 'Network Connectivity',
            status: 'healthy',
            message: 'Network connectivity is healthy'
          },
          {
            category: 'Build System',
            status: 'healthy',
            message: 'Build system is healthy'
          }
        ],
        summary: {
          total: 5,
          healthy: 5,
          warnings: 0,
          errors: 0,
          unknown: 0
        },
        recommendations: []
      };

      vi.spyOn(HealthService.prototype, 'checkProjectHealth').mockResolvedValue(mockComprehensiveReport);

      await health({});

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('🔍 Running comprehensive health check...')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📊 Overall Health: HEALTHY')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('📈 Summary:')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('✅ Healthy: 5')
      );
    });
  });
});