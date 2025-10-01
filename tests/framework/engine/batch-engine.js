/**
 * Test Batch Execution Engine
 * Specialized engine for efficient batch processing of tests with advanced queuing and scheduling
 */

import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';
import { TestExecutionEngine } from './execution-engine.js';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

export class TestBatchExecutionEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.id = options.id || uuidv4();
    this.name = options.name || 'Test Batch Execution Engine';
    this.executionEngine = options.executionEngine || new TestExecutionEngine(options);
    this.maxBatchSize = options.maxBatchSize || 50;
    this.maxConcurrentBatches = options.maxConcurrentBatches || 4;
    this.batchTimeout = options.batchTimeout || 300000; // 5 minutes
    this.schedulingStrategy = options.schedulingStrategy || 'priority-based';
    this.batchingStrategy = options.batchingStrategy || 'time-based';
    this.batchWindow = options.batchWindow || 5000; // 5 seconds
    this.resourceManager = options.resourceManager || null;
    this.batchQueue = [];
    this.activeBatches = new Map();
    this.batchHistory = [];
    this.batchTemplates = new Map();
    this.statistics = {
      totalBatches: 0,
      completedBatches: 0,
      failedBatches: 0,
      averageBatchSize: 0,
      averageBatchDuration: 0,
      throughput: 0,
      queueLength: 0
    };
    this.isRunning = false;
    this.scheduler = null;
    this.batcher = null;
    this.monitor = null;
  }

  // Batch Management
  createBatch(config = {}) {
    const batch = new TestBatch({
      id: config.id || uuidv4(),
      name: config.name || `Batch ${Date.now()}`,
      testCases: config.testCases || [],
      executionMode: config.executionMode || 'sequential',
      maxConcurrent: config.maxConcurrent || 4,
      timeout: config.timeout || this.batchTimeout,
      retryPolicy: config.retryPolicy || { maxRetries: 0, retryDelay: 1000 },
      dependencies: config.dependencies || [],
      tags: config.tags || [],
      metadata: config.metadata || {}
    });

    this.emit('batchCreated', { batchId: batch.id, config });
    return batch;
  }

  addBatchToQueue(batch, priority = TestPriority.MEDIUM) {
    const queueItem = {
      id: uuidv4(),
      batch,
      priority,
      timestamp: new Date(),
      estimatedDuration: this.estimateBatchDuration(batch),
      resourceRequirements: this.calculateBatchRequirements(batch)
    };

    this.batchQueue.push(queueItem);
    this.sortBatchQueue();

    this.statistics.queueLength = this.batchQueue.length;
    this.emit('batchQueued', { queueItemId: queueItem.id, batchId: batch.id });

    return queueItem.id;
  }

  sortBatchQueue() {
    switch (this.schedulingStrategy) {
      case 'priority-based':
        this.batchQueue.sort((a, b) => {
          const priorityOrder = {
            [TestPriority.CRITICAL]: 0,
            [TestPriority.HIGH]: 1,
            [TestPriority.MEDIUM]: 2,
            [TestPriority.LOW]: 3
          };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
        break;
      case 'shortest-job-first':
        this.batchQueue.sort((a, b) => a.estimatedDuration - b.estimatedDuration);
        break;
      case 'round-robin':
        // Round-robin is handled by the scheduler
        break;
      case 'fair-share':
        this.batchQueue.sort((a, b) => {
          const aShare = this.calculateFairShare(a.batch);
          const bShare = this.calculateFairShare(b.batch);
          return aShare - bShare;
        });
        break;
    }
  }

  // Batch Execution
  async executeBatch(batch, context = {}) {
    const executionId = uuidv4();
    const execution = new TestBatchExecution({
      id: executionId,
      batch,
      context,
      startTime: Date.now()
    });

    this.activeBatches.set(executionId, execution);
    this.emit('batchExecutionStarted', { executionId, batchId: batch.id });

    try {
      // Check resource availability
      await this.checkBatchResources(batch);

      // Execute batch
      const result = await this.executionEngine.execute(batch, context);

      // Update statistics
      this.updateBatchStatistics(true, result.duration, batch.testCases.length);

      execution.endTime = Date.now();
      execution.result = result;
      execution.status = 'completed';

      this.emit('batchExecutionCompleted', { executionId, result });

      return { execution, result };

    } catch (error) {
      // Update statistics
      this.updateBatchStatistics(false, 0, batch.testCases.length);

      execution.endTime = Date.now();
      execution.error = error.message;
      execution.status = 'failed';

      this.emit('batchExecutionFailed', { executionId, error });

      throw error;
    } finally {
      this.activeBatches.delete(executionId);
      this.addToBatchHistory(execution);
    }
  }

  // Batch Processing
  async processBatchQueue() {
    if (!this.isRunning) return;

    const availableSlots = this.maxConcurrentBatches - this.activeBatches.size;
    if (availableSlots <= 0) {
      await this.sleep(100);
      return;
    }

    const batchesToProcess = this.batchQueue.splice(0, availableSlots);

    const promises = batchesToProcess.map(async (queueItem) => {
      try {
        await this.executeBatch(queueItem.batch, queueItem.context);
      } catch (error) {
        console.error(`Batch execution failed: ${error.message}`);
      }
    });

    await Promise.all(promises);
  }

  // Auto-batching
  async startAutoBatching() {
    if (this.batchingStrategy === 'time-based') {
      this.startTimeBasedBatching();
    } else if (this.batchingStrategy === 'size-based') {
      this.startSizeBasedBatching();
    } else if (this.batchingStrategy === 'hybrid') {
      this.startHybridBatching();
    }
  }

  startTimeBasedBatching() {
    this.batchingInterval = setInterval(async () => {
      if (this.batchQueue.length >= 2) {
        const itemsToBatch = this.batchQueue.splice(0, Math.min(this.maxBatchSize, this.batchQueue.length));
        const combinedBatch = this.createCombinedBatch(itemsToBatch);

        if (combinedBatch) {
          await this.executeBatch(combinedBatch);
        }
      }
    }, this.batchWindow);
  }

  startSizeBasedBatching() {
    // Size-based batching is handled in the addBatchToQueue method
  }

  startHybridBatching() {
    this.startTimeBasedBatching();
    // Size-based batching will also be checked
  }

  createCombinedBatch(queueItems) {
    if (queueItems.length === 0) return null;

    const allTestCases = queueItems.flatMap(item => item.batch.testCases);
    const combinedBatch = this.createBatch({
      name: `Combined Batch ${Date.now()}`,
      testCases: allTestCases,
      executionMode: 'parallel',
      maxConcurrent: Math.min(8, queueItems.length * 2),
      tags: ['auto-batched', 'combined'],
      metadata: {
        sourceBatches: queueItems.map(item => item.batch.id),
        originalCount: queueItems.length
      }
    });

    return combinedBatch;
  }

  // Resource Management
  async checkBatchResources(batch) {
    if (this.resourceManager) {
      const requirements = this.calculateBatchRequirements(batch);
      const canAllocate = await this.resourceManager.canAllocate(requirements);

      if (!canAllocate) {
        throw new Error('Insufficient resources for batch execution');
      }

      await this.resourceManager.allocate(requirements);
    }
  }

  calculateBatchRequirements(batch) {
    const baseMemory = 100 * 1024 * 1024; // 100MB base
    const baseCpu = 0.1; // 10% base CPU
    const perTestMemory = 10 * 1024 * 1024; // 10MB per test
    const perTestCpu = 0.05; // 5% CPU per test

    const testCases = batch.testCases || [];
    const totalMemory = baseMemory + (testCases.length * perTestMemory);
    const totalCpu = baseCpu + (testCases.length * perTestCpu);

    return {
      memory: totalMemory,
      cpu: totalCpu,
      network: 0.1, // 10% network
      disk: 50 * 1024 * 1024 // 50MB disk
    };
  }

  estimateBatchDuration(batch) {
    const avgTestDuration = 5000; // 5 seconds average
    const testCases = batch.testCases || [];

    if (batch.executionMode === 'parallel') {
      return avgTestDuration / Math.min(batch.maxConcurrent || 4, testCases.length);
    } else {
      return avgTestDuration * testCases.length;
    }
  }

  // Template Management
  createBatchTemplate(name, template) {
    const batchTemplate = {
      id: uuidv4(),
      name,
      template,
      createdAt: new Date(),
      usageCount: 0
    };

    this.batchTemplates.set(name, batchTemplate);
    this.emit('batchTemplateCreated', { name, template });

    return batchTemplate;
  }

  createBatchFromTemplate(templateName, variables = {}) {
    const template = this.batchTemplates.get(templateName);
    if (!template) {
      throw new Error(`Batch template not found: ${templateName}`);
    }

    const batch = this.createBatch(this.interpolateTemplate(template.template, variables));
    template.usageCount++;

    this.emit('batchCreatedFromTemplate', { templateName, batchId: batch.id });

    return batch;
  }

  interpolateTemplate(template, variables) {
    const interpolated = JSON.parse(JSON.stringify(template));

    const interpolate = (obj) => {
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'string') {
          obj[key] = value.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
            return variables[varName] !== undefined ? variables[varName] : match;
          });
        } else if (typeof value === 'object' && value !== null) {
          interpolate(value);
        }
      }
    };

    interpolate(interpolated);
    return interpolated;
  }

  // Statistics and Monitoring
  updateBatchStatistics(successful, duration, batchSize) {
    this.statistics.totalBatches++;

    if (successful) {
      this.statistics.completedBatches++;
    } else {
      this.statistics.failedBatches++;
    }

    // Update average batch size
    const totalSize = this.statistics.averageBatchSize * (this.statistics.totalBatches - 1) + batchSize;
    this.statistics.averageBatchSize = totalSize / this.statistics.totalBatches;

    // Update average batch duration
    const totalDuration = this.statistics.averageBatchDuration * (this.statistics.totalBatches - 1) + duration;
    this.statistics.averageBatchDuration = totalDuration / this.statistics.totalBatches;

    // Calculate throughput (batches per minute)
    const runningTime = (Date.now() - this.startTime) / 1000 / 60; // minutes
    this.statistics.throughput = this.statistics.completedBatches / runningTime;
  }

  addToBatchHistory(execution) {
    const historyEntry = {
      id: execution.id,
      batchId: execution.batch.id,
      startTime: execution.startTime,
      endTime: execution.endTime,
      duration: execution.endTime - execution.startTime,
      status: execution.status,
      result: execution.result,
      error: execution.error,
      batchSize: execution.batch.testCases.length,
      context: execution.context
    };

    this.batchHistory.push(historyEntry);

    // Keep only last 1000 entries
    if (this.batchHistory.length > 1000) {
      this.batchHistory = this.batchHistory.slice(-1000);
    }
  }

  getBatchHistory(batchId, limit = 50) {
    return this.batchHistory
      .filter(entry => !batchId || entry.batchId === batchId)
      .sort((a, b) => new Date(b.endTime) - new Date(a.endTime))
      .slice(0, limit);
  }

  // Control Methods
  async start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.startTime = Date.now();

    // Start scheduler
    this.scheduler = new BatchScheduler({
      engine: this,
      strategy: this.schedulingStrategy
    });

    // Start batcher
    this.batcher = new BatchProcessor({
      engine: this,
      strategy: this.batchingStrategy
    });

    // Start monitor
    this.monitor = new BatchMonitor({
      engine: this
    });

    // Start auto-batching
    await this.startAutoBatching();

    this.emit('started');
  }

  async stop() {
    if (!this.isRunning) return;

    this.isRunning = false;

    // Stop auto-batching
    if (this.batchingInterval) {
      clearInterval(this.batchingInterval);
      this.batchingInterval = null;
    }

    // Wait for active batches to complete
    while (this.activeBatches.size > 0) {
      await this.sleep(100);
    }

    // Cleanup components
    if (this.scheduler) {
      await this.scheduler.cleanup();
    }
    if (this.batcher) {
      await this.batcher.cleanup();
    }
    if (this.monitor) {
      await this.monitor.cleanup();
    }

    this.emit('stopped');
  }

  pause() {
    this.isRunning = false;
    this.emit('paused');
  }

  resume() {
    this.isRunning = true;
    this.emit('resumed');
  }

  // Utility Methods
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  calculateFairShare(batch) {
    // Simple fair share calculation based on batch age and size
    const age = Date.now() - batch.createdAt;
    const size = batch.testCases.length;
    return age / (size * 1000); // Age in seconds per test case
  }

  getStatistics() {
    return {
      ...this.statistics,
      isRunning: this.isRunning,
      activeBatches: this.activeBatches.size,
      queueLength: this.batchQueue.length,
      templateCount: this.batchTemplates.size,
      uptime: this.startTime ? Date.now() - this.startTime : 0
    };
  }

  getQueueStatus() {
    return {
      length: this.batchQueue.length,
      priorities: {
        critical: this.batchQueue.filter(item => item.priority === TestPriority.CRITICAL).length,
        high: this.batchQueue.filter(item => item.priority === TestPriority.HIGH).length,
        medium: this.batchQueue.filter(item => item.priority === TestPriority.MEDIUM).length,
        low: this.batchQueue.filter(item => item.priority === TestPriority.LOW).length
      },
      estimatedTotalDuration: this.batchQueue.reduce((sum, item) => sum + item.estimatedDuration, 0)
    };
  }

  // Export/Import
  exportState() {
    return {
      id: this.id,
      name: this.name,
      configuration: {
        maxBatchSize: this.maxBatchSize,
        maxConcurrentBatches: this.maxConcurrentBatches,
        batchTimeout: this.batchTimeout,
        schedulingStrategy: this.schedulingStrategy,
        batchingStrategy: this.batchingStrategy,
        batchWindow: this.batchWindow
      },
      statistics: this.statistics,
      batchHistory: this.batchHistory.slice(-100)
    };
  }
}

// Supporting Classes
class TestBatchExecution {
  constructor({ id, batch, context, startTime }) {
    this.id = id;
    this.batch = batch;
    this.context = context;
    this.startTime = startTime;
    this.endTime = null;
    this.status = 'running';
    this.result = null;
    this.error = null;
  }
}

class BatchScheduler {
  constructor({ engine, strategy }) {
    this.engine = engine;
    this.strategy = strategy;
  }

  async cleanup() {
    // Scheduler cleanup
  }
}

class BatchProcessor {
  constructor({ engine, strategy }) {
    this.engine = engine;
    this.strategy = strategy;
  }

  async cleanup() {
    // Processor cleanup
  }
}

class BatchMonitor {
  constructor({ engine }) {
    this.engine = engine;
    this.monitoringInterval = null;
  }

  startMonitoring() {
    this.monitoringInterval = setInterval(() => {
      this.engine.emit('batchMetrics', {
        queueStatus: this.engine.getQueueStatus(),
        statistics: this.engine.getStatistics(),
        activeBatches: Array.from(this.engine.activeBatches.values())
      });
    }, 5000);
  }

  async cleanup() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }
}

export default TestBatchExecutionEngine;