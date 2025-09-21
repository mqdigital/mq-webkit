import { describe, it, expect, beforeEach, vi } from 'vitest';
import { performance } from 'perf_hooks';
import { PerformanceOptimizer } from '../../src/utils/performance-optimizer.js';
import { ConfigurationManager } from '../../src/services/configuration.service.js';
import { DaisyUIService } from '../../src/services/daisyui-service.js';
import { HealthService } from '../../src/services/health-service.js';

// Mock services
vi.mock('../../src/services/configuration.service.js');
vi.mock('../../src/services/daisyui-service.js');
vi.mock('../../src/services/health-service.js');

describe('Performance Optimization Tests', () => {
  let optimizer: PerformanceOptimizer;
  let mockConfigService: ConfigurationManager;
  let mockDaisyUIService: DaisyUIService;
  let mockHealthService: HealthService;

  beforeEach(() => {
    optimizer = new PerformanceOptimizer({
      enableCaching: true,
      enableConcurrency: true,
      enableLazyLoading: true,
      cacheTimeout: 1000, // Short timeout for testing
      maxConcurrentOperations: 3
    });

    mockConfigService = new ConfigurationManager();
    mockDaisyUIService = new DaisyUIService(mockConfigService);
    mockHealthService = new HealthService(mockConfigService, mockDaisyUIService);
  });

  describe('PerformanceOptimizer', () => {
    it('should measure operation performance', async () => {
      const mockFn = async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return 'result';
      };

      const result = await optimizer.measure('test-operation', mockFn);

      expect(result).toBe('result');
      expect(optimizer.getCacheStats().metricsCount).toBe(1);
    });

    it('should cache function results', async () => {
      const mockFn = vi.fn().mockResolvedValue('cached-result');

      // First call should execute function
      const result1 = await optimizer.withCache('test-key', mockFn);
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(result1).toBe('cached-result');

      // Second call should use cache
      const result2 = await optimizer.withCache('test-key', mockFn);
      expect(mockFn).toHaveBeenCalledTimes(1); // Still called only once
      expect(result2).toBe('cached-result');
    });

    it('should respect cache timeout', async () => {
      const mockFn = vi.fn().mockResolvedValue('result');

      // First call
      await optimizer.withCache('test-key', mockFn, 100); // 100ms timeout
      expect(mockFn).toHaveBeenCalledTimes(1);

      // Wait for cache to expire
      await new Promise(resolve => setTimeout(resolve, 150));

      // Second call should execute function again
      await optimizer.withCache('test-key', mockFn, 100);
      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    it('should execute operations concurrently', async () => {
      const mockFn = vi.fn().mockImplementation((delay: number) =>
        new Promise(resolve => setTimeout(resolve, delay, `result-${delay}`))
      );

      const operations = [
        () => mockFn(100),
        () => mockFn(100),
        () => mockFn(100)
      ];

      const startTime = performance.now();
      const results = await optimizer.concurrent(operations);
      const endTime = performance.now();

      expect(results).toHaveLength(3);
      expect(results).toContain('result-100');

      // Should complete in roughly 100ms (not 300ms) due to concurrency
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(200); // Allow some overhead
    });

    it('should handle concurrent operation failures gracefully', async () => {
      const mockFn = vi.fn()
        .mockResolvedValueOnce('success')
        .mockRejectedValueOnce(new Error('failed'))
        .mockResolvedValueOnce('success');

      const operations = [
        () => mockFn(),
        () => mockFn(),
        () => mockFn()
      ];

      const results = await optimizer.concurrent(operations);

      expect(results).toHaveLength(3);
      expect(results).toContain('success');
      expect(mockFn).toHaveBeenCalledTimes(3);
    });

    it('should provide lazy loading', async () => {
      const mockFn = vi.fn().mockReturnValue('lazy-result');
      const lazyFn = optimizer.lazy(mockFn);

      // First call should execute function
      const result1 = lazyFn();
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(result1).toBe('lazy-result');

      // Second call should use cached result
      const result2 = lazyFn();
      expect(mockFn).toHaveBeenCalledTimes(1); // Still called only once
      expect(result2).toBe('lazy-result');
    });

    it('should implement rate limiting', async () => {
      const mockFn = vi.fn().mockResolvedValue('rate-limited-result');

      // First call should succeed
      await expect(optimizer.rateLimit(mockFn, {
        key: 'test',
        limit: 1,
        interval: 1000
      })).resolves.toBe('rate-limited-result');

      // Second call should be rate limited
      await expect(optimizer.rateLimit(mockFn, {
        key: 'test',
        limit: 1,
        interval: 1000
      })).rejects.toThrow('Rate limit exceeded');
    });

    it('should provide memory usage statistics', () => {
      const memoryUsage = optimizer.getMemoryUsage();

      expect(memoryUsage).toHaveProperty('rss');
      expect(memoryUsage).toHaveProperty('heapTotal');
      expect(memoryUsage).toHaveProperty('heapUsed');
      expect(memoryUsage).toHaveProperty('external');
      expect(memoryUsage).toHaveProperty('percentage');
      expect(memoryUsage.percentage).toBeGreaterThan(0);
      expect(memoryUsage.percentage).toBeLessThan(100);
    });

    it('should analyze performance metrics', async () => {
      // Add some test metrics
      await optimizer.measure('fast-op', async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });

      await optimizer.measure('slow-op', async () => {
        await new Promise(resolve => setTimeout(resolve, 200));
      });

      await optimizer.measure('failed-op', async () => {
        throw new Error('failed');
      });

      const analysis = optimizer.analyzeMetrics();

      expect(analysis.totalOperations).toBe(3);
      expect(analysis.averageDuration).toBeGreaterThan(0);
      expect(analysis.slowestOperation).toBe('slow-op');
      expect(analysis.fastestOperation).toBe('fast-op');
      expect(analysis.successRate).toBeLessThan(100); // One failed operation
    });

    it('should generate performance recommendations', async () => {
      // Add slow operations to trigger recommendations
      await optimizer.measure('slow-operation-1', async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
      });

      await optimizer.measure('slow-operation-2', async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
      });

      const analysis = optimizer.analyzeMetrics();
      expect(analysis.recommendations.length).toBeGreaterThan(0);
      expect(analysis.recommendations.some(rec => rec.includes('optimizing'))).toBe(true);
    });

    it('should clear cache and metrics', async () => {
      await optimizer.withCache('test-key', async () => 'result');
      await optimizer.measure('test-operation', async () => 'result');

      expect(optimizer.getCacheStats().cacheSize).toBeGreaterThan(0);
      expect(optimizer.getCacheStats().metricsCount).toBeGreaterThan(0);

      optimizer.clear();

      expect(optimizer.getCacheStats().cacheSize).toBe(0);
      expect(optimizer.getCacheStats().metricsCount).toBe(0);
    });

    it('should handle caching when disabled', async () => {
      const disabledOptimizer = new PerformanceOptimizer({
        enableCaching: false,
        enableConcurrency: false,
        enableLazyLoading: false
      });

      const mockFn = vi.fn().mockResolvedValue('result');

      // Both calls should execute the function since caching is disabled
      await disabledOptimizer.withCache('test-key', mockFn);
      await disabledOptimizer.withCache('test-key', mockFn);

      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    it('should handle concurrency when disabled', async () => {
      const disabledOptimizer = new PerformanceOptimizer({
        enableCaching: false,
        enableConcurrency: false,
        enableLazyLoading: false
      });

      const mockFn = vi.fn().mockImplementation((delay: number) =>
        new Promise(resolve => setTimeout(resolve, delay, `result-${delay}`))
      );

      const operations = [
        () => mockFn(100),
        () => mockFn(100)
      ];

      const startTime = performance.now();
      const results = await disabledOptimizer.concurrent(operations);
      const endTime = performance.now();

      expect(results).toHaveLength(2);

      // Should complete in roughly 200ms (not 100ms) since concurrency is disabled
      const duration = endTime - startTime;
      expect(duration).toBeGreaterThan(150);
    });

    it('should debounce function calls', async () => {
      const mockFn = vi.fn();
      const debouncedFn = optimizer.debounce(mockFn, 100);

      // Call multiple times quickly
      debouncedFn('call1');
      debouncedFn('call2');
      debouncedFn('call3');

      // Wait for debounce to complete
      await new Promise(resolve => setTimeout(resolve, 150));

      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith('call3');
    });
  });

  describe('Configuration Service Performance', () => {
    it('should handle configuration operations efficiently', async () => {
      const configOperations = [
        () => mockConfigService.get('test.path'),
        () => mockConfigService.set('test.path', 'value'),
        () => mockConfigService.validate()
      ];

      const startTime = performance.now();
      await optimizer.concurrent(configOperations);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(1000); // Should complete quickly
    });
  });

  describe('Daisy UI Service Performance', () => {
    it('should handle Daisy UI operations efficiently', async () => {
      const daisyUIOperations = [
        () => mockDaisyUIService.generateConfiguration({
          projectName: 'test',
          theme: 'light',
          components: ['navigation', 'hero']
        }),
        () => mockDaisyUIService.validateTheme('light'),
        () => mockDaisyUIService.getAvailableThemes()
      ];

      const startTime = performance.now();
      await optimizer.concurrent(daisyUIOperations);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(1000);
    });
  });

  describe('Health Service Performance', () => {
    it('should handle health checks efficiently', async () => {
      const healthOperations = [
        () => mockHealthService.checkProjectHealth({
          projectName: 'test',
          theme: 'light',
          components: ['navigation', 'hero']
        })
      ];

      const startTime = performance.now();
      const results = await optimizer.concurrent(healthOperations);
      const endTime = performance.now();

      expect(results).toHaveLength(1);
      expect(endTime - startTime).toBeLessThan(2000);
    });
  });

  describe('Integration Performance Tests', () => {
    it('should measure complete project initialization performance', async () => {
      const projectConfig = {
        projectName: 'performance-test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const initOperations = [
        () => mockConfigService.set('project.name', projectConfig.projectName),
        () => mockDaisyUIService.generateConfiguration(projectConfig),
        () => mockDaisyUIService.validateTheme(projectConfig.theme),
        () => mockHealthService.checkProjectHealth(projectConfig)
      ];

      const startTime = performance.now();
      const results = await optimizer.concurrent(initOperations, {
        maxConcurrent: 4
      });
      const endTime = performance.now();

      expect(results).toHaveLength(4);
      expect(endTime - startTime).toBeLessThan(3000); // Should complete in under 3 seconds

      const analysis = optimizer.analyzeMetrics();
      expect(analysis.totalOperations).toBeGreaterThan(0);
      expect(analysis.successRate).toBe(100);
    });

    it('should handle large component sets efficiently', async () => {
      const largeComponentSet = Array.from({ length: 50 }, (_, i) => `component-${i}`);

      const startTime = performance.now();
      const config = await mockDaisyUIService.generateConfiguration({
        projectName: 'large-project',
        theme: 'light',
        components: largeComponentSet
      });
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(1000);
    });
  });

  describe('Memory Usage Tests', () => {
    it('should monitor memory usage during operations', async () => {
      const initialMemory = optimizer.getMemoryUsage();

      // Perform memory-intensive operations
      await Promise.all(Array.from({ length: 10 }, () =>
        optimizer.measure('memory-test', async () => {
          const largeArray = Array.from({ length: 100000 }, (_, i) => i);
          return largeArray.length;
        })
      ));

      const finalMemory = optimizer.getMemoryUsage();

      // Memory usage should be reasonable
      expect(finalMemory.percentage).toBeLessThan(90); // Should not use 90%+ of memory
      expect(finalMemory.heapUsed - initialMemory.heapUsed).toBeLessThan(100 * 1024 * 1024); // Less than 100MB growth
    });

    it('should provide memory usage warnings', async () => {
      const consoleSpy = vi.spyOn(console, 'warn');

      // Simulate a memory-intensive operation
      await optimizer.measure('memory-heavy', async () => {
        // Simulate memory allocation
        const largeArray = Array.from({ length: 1000000 }, (_, i) => i);
        await new Promise(resolve => setTimeout(resolve, 100));
        return largeArray.length;
      });

      // Check if memory warnings were logged
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[Performance]')
      );
    });
  });
});