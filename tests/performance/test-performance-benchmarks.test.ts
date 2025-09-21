import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SystemOrchestrator } from '../../src/services/system-orchestrator.js';
import { PerformanceService } from '../../src/services/performance.service.js';
import { existsSync, unlinkSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

describe('Performance Benchmark Tests', () => {
  let orchestrator: SystemOrchestrator;
  let testConfigPath: string;
  let testPluginDir: string;
  let testLogDir: string;

  beforeEach(() => {
    // Create test directories
    const testDir = join(homedir(), '.webkit-perf-test');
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
      orchestrator?.shutdown();
    } catch (error) {
      console.warn('Cleanup failed:', error);
    }
  });

  describe('CLI Command Performance', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should benchmark parameter validation performance', async () => {
      const iterations = 1000;
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        await orchestrator.executeCLICommand('parameter', ['validate'], {
          parameter: 'test-param',
          value: `test-value-${i}`,
        });
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000; // Convert to milliseconds
      const avgDurationMs = durationMs / iterations;

      console.log(`Parameter validation: ${avgDurationMs.toFixed(3)}ms per operation (${iterations} iterations)`);

      // Should complete within reasonable time (less than 10ms per operation)
      expect(avgDurationMs).toBeLessThan(10);
    });

    it('should benchmark parameter list performance', async () => {
      const iterations = 100;
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        await orchestrator.executeCLICommand('parameter', ['list'], {});
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / iterations;

      console.log(`Parameter list: ${avgDurationMs.toFixed(3)}ms per operation (${iterations} iterations)`);

      // Should complete within reasonable time
      expect(avgDurationMs).toBeLessThan(5);
    });

    it('should benchmark concurrent command execution', async () => {
      const concurrency = 10;
      const iterations = 50;
      const startTime = process.hrtime.bigint();

      const promises = [];
      for (let i = 0; i < concurrency; i++) {
        for (let j = 0; j < iterations; j++) {
          promises.push(
            orchestrator.executeCLICommand('parameter', ['validate'], {
              parameter: `param-${i}-${j}`,
              value: `value-${i}-${j}`,
            })
          );
        }
      }

      await Promise.all(promises);

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const totalOperations = concurrency * iterations;
      const avgDurationMs = durationMs / totalOperations;

      console.log(`Concurrent commands: ${avgDurationMs.toFixed(3)}ms per operation (${totalOperations} operations, ${concurrency} concurrent)`);

      // Should handle concurrent load efficiently
      expect(avgDurationMs).toBeLessThan(20);
    });
  });

  describe('Workflow Performance', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should benchmark page creation workflow performance', async () => {
      const iterations = 20;
      const componentCount = 10;
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        const components = Array.from({ length: componentCount }, (_, j) => `component-${j}`);
        await orchestrator.executeWorkflow('page-creation', {
          pageName: `perf-test-${i}`,
          components,
          title: `Performance Test Page ${i}`,
        });
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / iterations;

      console.log(`Page creation workflow: ${avgDurationMs.toFixed(3)}ms per workflow (${iterations} iterations, ${componentCount} components each)`);

      // Should complete within reasonable time
      expect(avgDurationMs).toBeLessThan(100);
    });

    it('should benchmark workflow with constraints performance', async () => {
      const iterations = 10;
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        await orchestrator.executeWorkflow('page-creation', {
          pageName: `constraint-test-${i}`,
          components: ['header', 'hero', 'content', 'footer'],
          constraints: [
            {
              type: 'before',
              componentId: 'hero',
              relatedComponent: 'header',
            },
            {
              type: 'after',
              componentId: 'content',
              relatedComponent: 'hero',
            },
          ],
        });
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / iterations;

      console.log(`Workflow with constraints: ${avgDurationMs.toFixed(3)}ms per workflow (${iterations} iterations)`);

      // Should handle constraints efficiently
      expect(avgDurationMs).toBeLessThan(50);
    });

    it('should benchmark interactive workflow performance', async () => {
      const iterations = 15;
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        await orchestrator.executeWorkflow('interactive', {
          pageName: `interactive-test-${i}`,
          components: ['header', 'content'],
        });
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / iterations;

      console.log(`Interactive workflow: ${avgDurationMs.toFixed(3)}ms per workflow (${iterations} iterations)`);

      // Should complete within reasonable time
      expect(avgDurationMs).toBeLessThan(30);
    });
  });

  describe('Memory Usage Performance', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should monitor memory usage during heavy operations', async () => {
      const initialMemory = process.memoryUsage();

      // Execute memory-intensive operations
      const operations = [];
      for (let i = 0; i < 100; i++) {
        operations.push(
          orchestrator.executeWorkflow('page-creation', {
            pageName: `memory-test-${i}`,
            components: ['header', 'hero', 'content', 'sidebar', 'footer'],
            title: `Memory Test Page ${i}`,
          })
        );
      }

      await Promise.all(operations);

      const finalMemory = process.memoryUsage();
      const memoryIncreaseMB = (finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024;

      console.log(`Memory increase during heavy operations: ${memoryIncreaseMB.toFixed(2)}MB`);

      // Memory increase should be reasonable (less than 50MB for 100 operations)
      expect(memoryIncreaseMB).toBeLessThan(50);
    });

    it('should test memory cleanup after operations', async () => {
      // Execute operations
      for (let i = 0; i < 50; i++) {
        await orchestrator.executeWorkflow('page-creation', {
          pageName: `cleanup-test-${i}`,
          components: ['header', 'footer'],
        });
      }

      const afterOperationsMemory = process.memoryUsage().heapUsed;

      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      // Wait a bit for cleanup
      await new Promise(resolve => setTimeout(resolve, 100));

      const afterCleanupMemory = process.memoryUsage().heapUsed;
      const memoryReductionMB = (afterOperationsMemory - afterCleanupMemory) / 1024 / 1024;

      console.log(`Memory reduction after cleanup: ${memoryReductionMB.toFixed(2)}MB`);

      // Some memory should be freed (allowing for some overhead)
      expect(memoryReductionMB).toBeGreaterThan(0);
    });
  });

  describe('Service Performance', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should benchmark configuration service performance', async () => {
      const iterations = 1000;
      const configService = orchestrator.getService('config');
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        configService.getConfig();
        configService.get(`test.key.${i}`);
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / (iterations * 2);

      console.log(`Configuration service: ${avgDurationMs.toFixed(3)}ms per operation (${iterations * 2} operations)`);

      // Configuration access should be very fast
      expect(avgDurationMs).toBeLessThan(1);
    });

    it('should benchmark logging service performance', async () => {
      const iterations = 500;
      const loggingService = orchestrator.getService('logging');
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        loggingService.info(`Test log message ${i}`, { iteration: i });
        loggingService.debug(`Debug message ${i}`, { detail: `some-detail-${i}` });
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / (iterations * 2);

      console.log(`Logging service: ${avgDurationMs.toFixed(3)}ms per operation (${iterations * 2} operations)`);

      // Logging should be efficient
      expect(avgDurationMs).toBeLessThan(2);
    });

    it('should benchmark plugin service performance', async () => {
      const iterations = 100;
      const pluginService = orchestrator.getService('plugins');
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < iterations; i++) {
        pluginService.getLoadedPlugins();
        pluginService.getAvailableCommands();
      }

      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1000000;
      const avgDurationMs = durationMs / (iterations * 2);

      console.log(`Plugin service: ${avgDurationMs.toFixed(3)}ms per operation (${iterations * 2} operations)`);

      // Plugin operations should be efficient
      expect(avgDurationMs).toBeLessThan(5);
    });
  });

  describe('Performance Under Load', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should handle sustained load without degradation', async () => {
      const duration = 5000; // 5 seconds
      const startTime = Date.now();
      let operationsCount = 0;
      let errorsCount = 0;

      // Run operations for specified duration
      while (Date.now() - startTime < duration) {
        try {
          await orchestrator.executeCLICommand('parameter', ['validate'], {
            parameter: `load-test-${operationsCount}`,
            value: `value-${operationsCount}`,
          });
          operationsCount++;
        } catch (error) {
          errorsCount++;
        }
      }

      const actualDuration = Date.now() - startTime;
      const opsPerSecond = (operationsCount / actualDuration) * 1000;

      console.log(`Sustained load: ${opsPerSecond.toFixed(2)} operations/second (${operationsCount} operations in ${actualDuration}ms)`);
      console.log(`Errors during load test: ${errorsCount}`);

      // Should maintain good throughput with minimal errors
      expect(opsPerSecond).toBeGreaterThan(50);
      expect(errorsCount).toBeLessThan(operationsCount * 0.01); // Less than 1% error rate
    });

    it('should handle burst traffic patterns', async () => {
      const bursts = 5;
      const operationsPerBurst = 20;
      const results = [];

      for (let burst = 0; burst < bursts; burst++) {
        const burstStartTime = process.hrtime.bigint();

        const promises = [];
        for (let i = 0; i < operationsPerBurst; i++) {
          promises.push(
            orchestrator.executeCLICommand('parameter', ['validate'], {
              parameter: `burst-${burst}-${i}`,
              value: `value-${burst}-${i}`,
            })
          );
        }

        await Promise.all(promises);

        const burstEndTime = process.hrtime.bigint();
        const burstDurationMs = Number(burstEndTime - burstStartTime) / 1000000;

        results.push({
          burst: burst + 1,
          duration: burstDurationMs,
          opsPerSecond: (operationsPerBurst / burstDurationMs) * 1000,
        });

        // Small delay between bursts
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const avgOpsPerSecond = results.reduce((sum, r) => sum + r.opsPerSecond, 0) / results.length;

      console.log('Burst traffic results:');
      results.forEach(r => {
        console.log(`  Burst ${r.burst}: ${r.opsPerSecond.toFixed(2)} ops/sec (${r.duration.toFixed(2)}ms)`);
      });
      console.log(`Average: ${avgOpsPerSecond.toFixed(2)} ops/sec`);

      // Should handle bursts efficiently
      expect(avgOpsPerSecond).toBeGreaterThan(100);
    });
  });

  describe('Performance Metrics Collection', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should collect performance metrics efficiently', async () => {
      const iterations = 100;
      const performanceService = orchestrator.getService('performance');

      // Execute operations to generate metrics
      for (let i = 0; i < iterations; i++) {
        await orchestrator.executeCLICommand('parameter', ['validate'], {
          parameter: `metrics-test-${i}`,
          value: `value-${i}`,
        });
      }

      const metrics = performanceService.getMetrics();
      const stats = performanceService.getStats();

      console.log(`Performance metrics collected: ${metrics.length}`);
      console.log(`Performance stats:`, stats);

      // Should have collected metrics for all operations
      expect(metrics.length).toBeGreaterThanOrEqual(iterations);
      expect(stats.totalMetrics).toBeGreaterThanOrEqual(iterations);
      expect(stats.successRate).toBe(1); // All operations should succeed
    });

    it('should track performance trends over time', async () => {
      const performanceService = orchestrator.getService('performance');
      const measurements = [];

      // Take periodic measurements
      for (let i = 0; i < 10; i++) {
        await orchestrator.executeCLICommand('parameter', ['list'], {});

        const stats = performanceService.getStats();
        measurements.push({
          iteration: i,
          averageDuration: stats.averageDuration,
          totalMetrics: stats.totalMetrics,
        });

        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Calculate trends
      const durations = measurements.map(m => m.averageDuration);
      const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
      const durationVariance = durations.reduce((sum, d) => sum + Math.pow(d - avgDuration, 2), 0) / durations.length;

      console.log(`Performance trends:`);
      console.log(`  Average duration: ${avgDuration.toFixed(3)}ms`);
      console.log(`  Duration variance: ${durationVariance.toFixed(6)}`);
      console.log(`  Total metrics collected: ${measurements[measurements.length - 1].totalMetrics}`);

      // Performance should be consistent (low variance)
      expect(durationVariance).toBeLessThan(avgDuration * 0.1); // Variance less than 10% of average
    });
  });
});