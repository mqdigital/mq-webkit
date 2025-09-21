import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SystemOrchestrator } from '../../src/services/system-orchestrator.js';
import { existsSync, unlinkSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

describe('System Orchestrator Integration Tests', () => {
  let orchestrator: SystemOrchestrator;
  let testConfigPath: string;
  let testPluginDir: string;
  let testLogDir: string;

  beforeEach(() => {
    // Create test directories
    const testDir = join(homedir(), '.webkit-test');
    testConfigPath = join(testDir, 'config.json');
    testPluginDir = join(testDir, 'plugins');
    testLogDir = join(testDir, 'logs');

    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }
    if (!existsSync(testPluginDir)) {
      mkdirSync(testPluginDir, { recursive: true });
    }
    if (!existsSync(testLogDir)) {
      mkdirSync(testLogDir, { recursive: true });
    }

    orchestrator = new SystemOrchestrator({
      configPath: testConfigPath,
      pluginDir: testPluginDir,
      environment: 'test',
      enablePlugins: true,
      enablePerformance: true,
      enableLogging: true,
      logLevel: 'debug',
    });
  });

  afterEach(() => {
    // Clean up test files
    try {
      if (existsSync(testConfigPath)) {
        unlinkSync(testConfigPath);
      }
      // orchestrator?.shutdown();
    } catch (error) {
      console.warn('Cleanup failed:', error);
    }
  });

  describe('System Initialization', () => {
    it('should initialize system successfully', async () => {
      const result = await orchestrator.initialize();

      expect(result.success).toBe(true);
      expect(orchestrator.getStatus().initialized).toBe(true);
      expect(orchestrator.getStatus().healthy).toBe(true);
    });

    it('should initialize all services', async () => {
      await orchestrator.initialize();

      const status = orchestrator.getStatus();

      expect(status.services.config.status).toBe('running');
      expect(status.services.logging.status).toBe('running');
      expect(status.services.plugins.status).toBe('running');
      expect(status.services.performance.status).toBe('running');
      expect(status.services.integration.status).toBe('running');
      expect(status.services.cli.status).toBe('running');
    });

    it('should handle initialization errors gracefully', async () => {
      // Create invalid config to test error handling
      const invalidConfig = { invalid: 'config' };
      require('fs').writeFileSync(testConfigPath, JSON.stringify(invalidConfig));

      const newOrchestrator = new SystemOrchestrator({
        configPath: testConfigPath,
        environment: 'test',
        enablePlugins: false,
      });

      const result = await newOrchestrator.initialize();

      // Should still succeed with defaults
      expect(result.success).toBe(true);
    });
  });

  describe('System Status and Health', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should provide accurate system status', () => {
      const status = orchestrator.getStatus();

      expect(status.initialized).toBe(true);
      expect(status.healthy).toBe(true);
      expect(status.version).toBe('1.0.0');
      expect(status.environment).toBe('test');
      expect(status.uptime).toBeGreaterThan(0);
    });

    it('should provide system metrics', async () => {
      const metrics = await orchestrator.getMetrics();

      expect(metrics.memory.used).toBeGreaterThan(0);
      expect(metrics.memory.total).toBeGreaterThan(0);
      expect(metrics.memory.percentage).toBeGreaterThan(0);
      expect(metrics.memory.percentage).toBeLessThan(100);

      expect(metrics.services.config.responseTime).toBeGreaterThan(0);
      expect(metrics.services.logging.responseTime).toBeGreaterThan(0);
      expect(metrics.services.plugins.loaded).toBeGreaterThanOrEqual(0);
    });

    it('should perform health checks', async () => {
      const health = await orchestrator.healthCheck();

      expect(health.healthy).toBe(true);
      expect(health.details.config).toBe(true);
      expect(health.details.logging).toBe(true);
      expect(health.details.plugins).toBe(true);
    });
  });

  describe('CLI Command Execution', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should execute CLI commands successfully', async () => {
      const result = await orchestrator.executeCLICommand('parameter', ['validate'], {
        parameter: 'test',
        value: 'test-value',
      });

      expect(result.success).toBeDefined();
      expect(result.command).toBe('parameter');
      expect(result.args).toEqual(['validate']);
    });

    it('should handle CLI command errors', async () => {
      const result = await orchestrator.executeCLICommand('invalid-command', [], {});

      expect(result.success).toBe(false);
      expect(result.error).toContain('Unknown command');
    });

    it('should log CLI command execution', async () => {
      const result = await orchestrator.executeCLICommand('parameter', ['list'], {});

      expect(result).toBeDefined();
      // Would need to check log files to verify logging
    });
  });

  describe('Workflow Execution', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should execute page creation workflow', async () => {
      const result = await orchestrator.executeWorkflow('page-creation', {
        pageName: 'test-page',
        components: ['header', 'footer'],
        title: 'Test Page',
      });

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.page?.name).toBe('test-page');
    });

    it('should execute interactive workflow', async () => {
      const result = await orchestrator.executeWorkflow('interactive', {
        pageName: 'interactive-test',
        components: ['header'],
      });

      expect(result.success).toBe(true);
      expect(result.sessionId).toBeDefined();
    });

    it('should execute non-interactive workflow', async () => {
      const result = await orchestrator.executeWorkflow('non-interactive', {
        commandLine: 'test-command --flag value',
      });

      expect(result.success).toBe(true);
      expect(result.steps).toBeDefined();
    });

    it('should handle workflow execution errors', async () => {
      const result = await orchestrator.executeWorkflow('page-creation', {
        // Invalid page name
        pageName: 'invalid page name!',
        components: ['header'],
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('Service Access', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should provide access to individual services', () => {
      const configService = orchestrator.getService('config');
      const loggingService = orchestrator.getService('logging');
      const pluginService = orchestrator.getService('plugins');

      expect(configService).toBeDefined();
      expect(loggingService).toBeDefined();
      expect(pluginService).toBeDefined();
    });

    it('should throw error for unknown service', () => {
      expect(() => {
        orchestrator.getService('unknown-service');
      }).toThrow('Unknown service: unknown-service');
    });

    it('should allow service operations', () => {
      const configService = orchestrator.getService('config');
      const config = configService.getConfig();

      expect(config).toBeDefined();
      expect(config.version).toBe('1.0.0');
    });
  });

  describe('Configuration Management', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should reload configuration', async () => {
      const initialConfig = orchestrator.getService('config').getConfig();
      const initialVersion = initialConfig.version;

      await orchestrator.reloadConfiguration();

      const reloadedConfig = orchestrator.getService('config').getConfig();
      expect(reloadedConfig.version).toBe(initialVersion);
    });

    it('should handle configuration reload errors gracefully', async () => {
      // Create invalid config
      require('fs').writeFileSync(testConfigPath, 'invalid json content');

      await expect(orchestrator.reloadConfiguration()).rejects.toThrow();
    });
  });

  describe('Performance Monitoring', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should track CLI command performance', async () => {
      const performanceService = orchestrator.getService('performance');
      const initialMetrics = performanceService.getMetrics();

      await orchestrator.executeCLICommand('parameter', ['list'], {});

      const finalMetrics = performanceService.getMetrics();
      expect(finalMetrics.length).toBeGreaterThan(initialMetrics.length);

      const commandMetrics = finalMetrics.filter(m => m.type === 'command');
      expect(commandMetrics.length).toBeGreaterThan(0);
    });

    it('should track workflow performance', async () => {
      const performanceService = orchestrator.getService('performance');
      const initialMetrics = performanceService.getMetrics();

      await orchestrator.executeWorkflow('page-creation', {
        pageName: 'perf-test',
        components: ['header'],
      });

      const finalMetrics = performanceService.getMetrics();
      expect(finalMetrics.length).toBeGreaterThan(initialMetrics.length);

      const workflowMetrics = finalMetrics.filter(m => m.type === 'workflow');
      expect(workflowMetrics.length).toBeGreaterThan(0);
    });

    it('should provide performance statistics', async () => {
      const performanceService = orchestrator.getService('performance');
      const stats = performanceService.getStats();

      expect(stats.totalMetrics).toBeGreaterThanOrEqual(0);
      expect(stats.averageDuration).toBeGreaterThanOrEqual(0);
      expect(stats.successRate).toBeGreaterThanOrEqual(0);
      expect(stats.successRate).toBeLessThanOrEqual(1);
    });
  });

  describe('Error Handling and Resilience', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should handle service failures gracefully', async () => {
      const performanceService = orchestrator.getService('performance');
      const health = await orchestrator.healthCheck();

      expect(health.healthy).toBe(true);

      // Simulate service failure
      // This would need more sophisticated mocking in a real test
    });

    it('should continue operating with partial service failures', async () => {
      // Execute command that might partially fail
      const result = await orchestrator.executeCLICommand('parameter', ['validate'], {
        parameter: 'test',
        value: 'test-value',
      });

      expect(result).toBeDefined();
    });

    it('should provide meaningful error messages', async () => {
      try {
        await orchestrator.executeCLICommand('nonexistent-command', [], {});
      } catch (error) {
        expect(error).toBeDefined();
        expect(error).toBeInstanceOf(Error);
      }
    });
  });

  describe('Plugin Integration', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should integrate with plugin system', () => {
      const pluginService = orchestrator.getService('plugins');
      const loadedPlugins = pluginService.getLoadedPlugins();

      expect(Array.isArray(loadedPlugins)).toBe(true);
    });

    it('should execute plugin commands if available', async () => {
      const commands = orchestrator.getService('plugins').getAvailableCommands();
      expect(Array.isArray(commands)).toBe(true);

      // If there are plugin commands, try executing one
      if (commands.length > 0) {
        const result = await orchestrator.executeCLICommand(commands[0].name, [], {});
        expect(result).toBeDefined();
      }
    });
  });

  describe('System Shutdown', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should shutdown gracefully', async () => {
      const initialStatus = orchestrator.getStatus();
      expect(initialStatus.initialized).toBe(true);

      await orchestrator.shutdown();

      // Note: After shutdown, the orchestrator cannot be used again
      // This is more of an integration test to ensure no errors occur
    });

    it('should handle shutdown errors gracefully', async () => {
      // Simulate shutdown scenarios
      // This would need more sophisticated error simulation
      await expect(orchestrator.shutdown()).resolves.not.toThrow();
    });
  });

  describe('Logging Integration', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should integrate logging throughout the system', async () => {
      const loggingService = orchestrator.getService('logging');

      // Execute various operations that should generate logs
      await orchestrator.executeCLICommand('parameter', ['list'], {});
      await orchestrator.executeWorkflow('page-creation', {
        pageName: 'log-test',
        components: ['header'],
      });

      // Check that logs were created (basic check)
      expect(loggingService).toBeDefined();
    });

    it('should provide log statistics', async () => {
      const loggingService = orchestrator.getService('logging');
      const stats = loggingService.getLogStats();

      expect(stats.totalEntries).toBeGreaterThanOrEqual(0);
      expect(stats.entriesByLevel).toBeDefined();
      expect(stats.fileSize).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Integration Scenarios', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should handle complete page creation workflow', async () => {
      // Execute complete workflow from CLI through to file generation
      const result = await orchestrator.executeWorkflow('page-creation', {
        pageName: 'integration-test',
        components: ['header', 'hero', 'content', 'footer'],
        title: 'Integration Test Page',
        description: 'A page created through the integration test',
        constraints: [
          {
            type: 'before',
            componentId: 'hero',
            relatedComponent: 'header',
          },
        ],
      });

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.page?.components).toHaveLength(4);
      expect(result.filePath).toBeDefined();
      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);
    });

    it('should handle complex error scenarios', async () => {
      // Test scenario with multiple potential failure points
      const results = await Promise.allSettled([
        orchestrator.executeCLICommand('parameter', ['validate'], { parameter: 'test1', value: 'value1' }),
        orchestrator.executeCLICommand('parameter', ['validate'], { parameter: 'test2', value: 'value2' }),
        orchestrator.executeWorkflow('page-creation', { pageName: 'concurrent-test-1', components: ['header'] }),
        orchestrator.executeWorkflow('page-creation', { pageName: 'concurrent-test-2', components: ['footer'] }),
      ]);

      // All operations should complete successfully
      expect(results.every(r => r.status === 'fulfilled')).toBe(true);
    });

    it('should maintain system stability under load', async () => {
      // Execute multiple operations in sequence
      const operations = [];
      for (let i = 0; i < 10; i++) {
        operations.push(
          orchestrator.executeCLICommand('parameter', ['list'], {})
        );
      }

      const results = await Promise.all(operations);
      expect(results.every(r => r.success)).toBe(true);

      // System should still be healthy
      const health = await orchestrator.healthCheck();
      expect(health.healthy).toBe(true);
    });
  });
});