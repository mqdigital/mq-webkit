/**
 * Test Execution Engine
 * Core engine for managing and executing test workflows with comprehensive functionality
 */

import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';
import { TestSuite } from '../models/test-suite.js';
import { TestCase } from '../models/test-case.js';
import { TestBatch } from '../models/test-batch.js';
import { TestExecution } from '../models/test-execution.js';
import { TestResult } from '../test-result.js';
import { TestSession } from '../test-session.js';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

export class TestExecutionEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.id = options.id || uuidv4();
    this.name = options.name || 'Test Execution Engine';
    this.maxConcurrentExecutions = options.maxConcurrentExecutions || 4;
    this.defaultTimeout = options.defaultTimeout || 30000;
    this.retryPolicy = options.retryPolicy || { maxRetries: 0, retryDelay: 1000 };
    this.executionHistory = [];
    this.activeExecutions = new Map();
    this.executionQueue = [];
    this.isRunning = false;
    this.statistics = {
      totalExecutions: 0,
      successfulExecutions: 0,
      failedExecutions: 0,
      averageExecutionTime: 0,
      lastExecutionTime: null
    };
    this.plugins = new Map();
    this.hooks = {
      beforeExecution: [],
      afterExecution: [],
      onError: []
    };
    this.configuration = options.configuration || {};
    this.environment = options.environment || {};
    this.resourceMonitor = options.resourceMonitor || null;
    this.performanceMonitor = options.performanceMonitor || null;
  }

  // Plugin Management
  registerPlugin(name, plugin) {
    if (typeof plugin.initialize === 'function') {
      plugin.initialize(this);
    }
    this.plugins.set(name, plugin);
    return this;
  }

  unregisterPlugin(name) {
    const plugin = this.plugins.get(name);
    if (plugin && typeof plugin.cleanup === 'function') {
      plugin.cleanup();
    }
    this.plugins.delete(name);
    return this;
  }

  getPlugin(name) {
    return this.plugins.get(name);
  }

  // Hook Management
  addHook(event, hook) {
    if (this.hooks[event]) {
      this.hooks[event].push(hook);
    }
    return this;
  }

  removeHook(event, hook) {
    if (this.hooks[event]) {
      const index = this.hooks[event].indexOf(hook);
      if (index !== -1) {
        this.hooks[event].splice(index, 1);
      }
    }
    return this;
  }

  async executeHooks(event, context) {
    if (this.hooks[event]) {
      for (const hook of this.hooks[event]) {
        try {
          await hook(context);
        } catch (error) {
          console.warn(`Hook execution failed for ${event}:`, error);
        }
      }
    }
  }

  // Execution Management
  async execute(testEntity, context = {}) {
    const executionId = uuidv4();
    const execution = this.createExecution(testEntity, executionId, context);

    this.activeExecutions.set(executionId, execution);
    this.emit('executionStarted', { executionId, testEntity });

    try {
      // Execute before hooks
      await this.executeHooks('beforeExecution', { execution, context });

      // Check resource availability
      await this.checkResourceAvailability();

      // Execute based on entity type
      let result;
      if (testEntity instanceof TestSuite) {
        result = await this.executeSuite(testEntity, execution, context);
      } else if (testEntity instanceof TestBatch) {
        result = await this.executeBatch(testEntity, execution, context);
      } else if (testEntity instanceof TestCase) {
        result = await this.executeCase(testEntity, execution, context);
      } else {
        throw new Error('Unsupported test entity type');
      }

      // Execute after hooks
      await this.executeHooks('afterExecution', { execution, result, context });

      this.updateStatistics(true, result.duration);
      this.emit('executionCompleted', { executionId, result });

      return result;

    } catch (error) {
      // Execute error hooks
      await this.executeHooks('onError', { execution, error, context });

      this.updateStatistics(false, 0);
      this.emit('executionFailed', { executionId, error });

      throw error;
    } finally {
      this.activeExecutions.delete(executionId);
    }
  }

  async executeSuite(suite, execution, context) {
    const results = [];
    const startTime = Date.now();

    for (const testCase of suite.testCases) {
      if (execution.stopOnFailure && results.some(r => !r.passed)) {
        break;
      }

      const caseResult = await this.executeCase(testCase, execution, context);
      results.push(caseResult);
    }

    const suiteResult = new TestResult({
      id: `suite-${suite.id}`,
      name: `Suite: ${suite.name}`,
      category: suite.category,
      priority: suite.priority,
      status: results.every(r => r.passed) ? TestStatus.PASSED : TestStatus.FAILED,
      passed: results.every(r => r.passed),
      duration: Date.now() - startTime,
      metadata: {
        suiteId: suite.id,
        executionId: execution.id,
        testCount: suite.testCases.length,
        context
      }
    });

    results.forEach(result => suiteResult.addChildResult(result));

    return suiteResult;
  }

  async executeBatch(batch, execution, context) {
    const startTime = Date.now();
    let results = [];

    switch (batch.executionMode) {
      case 'sequential':
        results = await this.executeBatchSequential(batch, execution, context);
        break;
      case 'parallel':
        results = await this.executeBatchParallel(batch, execution, context);
        break;
      case 'mixed':
        results = await this.executeBatchMixed(batch, execution, context);
        break;
      default:
        throw new Error(`Unknown execution mode: ${batch.executionMode}`);
    }

    const batchResult = new TestResult({
      id: `batch-${batch.id}`,
      name: `Batch: ${batch.name}`,
      category: TestCategory.INTEGRATION,
      priority: batch.priority || TestPriority.MEDIUM,
      status: results.every(r => r.passed) ? TestStatus.PASSED : TestStatus.FAILED,
      passed: results.every(r => r.passed),
      duration: Date.now() - startTime,
      metadata: {
        batchId: batch.id,
        executionId: execution.id,
        testCount: batch.testCases.length,
        executionMode: batch.executionMode,
        context
      }
    });

    results.forEach(result => batchResult.addChildResult(result));

    return batchResult;
  }

  async executeBatchSequential(batch, execution, context) {
    const results = [];

    for (const testCase of batch.testCases) {
      if (execution.stopOnFailure && results.some(r => !r.passed)) {
        break;
      }

      const result = await this.executeCase(testCase, execution, context);
      results.push(result);
    }

    return results;
  }

  async executeBatchParallel(batch, execution, context) {
    const chunks = this.chunkArray(batch.testCases, this.maxConcurrentExecutions);
    const results = [];

    for (const chunk of chunks) {
      const chunkPromises = chunk.map(testCase =>
        this.executeCase(testCase, execution, context)
      );
      const chunkResults = await Promise.all(chunkPromises);
      results.push(...chunkResults);
    }

    return results;
  }

  async executeBatchMixed(batch, execution, context) {
    const priorityGroups = this.groupByPriority(batch.testCases);
    const results = [];

    for (const priority of [TestPriority.CRITICAL, TestPriority.HIGH, TestPriority.MEDIUM, TestPriority.LOW]) {
      const group = priorityGroups[priority];
      if (group && group.length > 0) {
        const groupResults = await this.executeBatchParallel(
          { ...batch, testCases: group },
          execution,
          context
        );
        results.push(...groupResults);
      }
    }

    return results;
  }

  async executeCase(testCase, execution, context) {
    const startTime = Date.now();
    let attempt = 0;
    let lastError = null;

    while (attempt <= this.retryPolicy.maxRetries) {
      try {
        // Execute test case setup
        if (testCase.setup && typeof testCase.setup === 'function') {
          await testCase.setup(context);
        }

        // Execute test case
        const testContext = {
          ...context,
          executionId: execution.id,
          attempt: attempt + 1
        };

        const result = await testCase.execute(testContext);

        // Execute test case cleanup
        if (testCase.cleanup && typeof testCase.cleanup === 'function') {
          await testCase.cleanup(context);
        }

        return {
          ...result,
          duration: Date.now() - startTime,
          attempt: attempt + 1
        };

      } catch (error) {
        lastError = error;
        attempt++;

        if (attempt <= this.retryPolicy.maxRetries) {
          const delay = this.retryPolicy.retryDelay * Math.pow(this.retryPolicy.backoffMultiplier || 1, attempt - 1);
          await this.sleep(delay);
        }
      }
    }

    throw lastError;
  }

  // Queue Management
  addToQueue(testEntity, priority = TestPriority.MEDIUM, context = {}) {
    const queueItem = {
      id: uuidv4(),
      testEntity,
      priority,
      context,
      timestamp: new Date()
    };

    this.executionQueue.push(queueItem);
    this.executionQueue.sort((a, b) => {
      const priorityOrder = {
        [TestPriority.CRITICAL]: 0,
        [TestPriority.HIGH]: 1,
        [TestPriority.MEDIUM]: 2,
        [TestPriority.LOW]: 3
      };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    this.emit('queueUpdated', { queueLength: this.executionQueue.length });

    return queueItem.id;
  }

  async processQueue() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.emit('queueProcessingStarted');

    try {
      while (this.executionQueue.length > 0) {
        const availableSlots = this.maxConcurrentExecutions - this.activeExecutions.size;
        if (availableSlots <= 0) {
          await this.sleep(100);
          continue;
        }

        const itemsToProcess = this.executionQueue.splice(0, availableSlots);

        const promises = itemsToProcess.map(item =>
          this.execute(item.testEntity, item.context)
            .catch(error => ({ error, item }))
        );

        await Promise.all(promises);
      }
    } finally {
      this.isRunning = false;
      this.emit('queueProcessingCompleted');
    }
  }

  // Resource Management
  async checkResourceAvailability() {
    if (this.resourceMonitor) {
      const resources = await this.resourceMonitor.getResources();

      if (resources.memory && resources.memory.usage > 90) {
        throw new Error('Insufficient memory available');
      }

      if (resources.cpu && resources.cpu.usage > 90) {
        throw new Error('Insufficient CPU available');
      }
    }
  }

  // Statistics Management
  updateStatistics(successful, duration) {
    this.statistics.totalExecutions++;
    if (successful) {
      this.statistics.successfulExecutions++;
    } else {
      this.statistics.failedExecutions++;
    }

    const totalDuration = this.statistics.averageExecutionTime * (this.statistics.totalExecutions - 1) + duration;
    this.statistics.averageExecutionTime = totalDuration / this.statistics.totalExecutions;
    this.statistics.lastExecutionTime = new Date();
  }

  getStatistics() {
    return {
      ...this.statistics,
      activeExecutions: this.activeExecutions.size,
      queueLength: this.executionQueue.length,
      isRunning: this.isRunning,
      pluginCount: this.plugins.size
    };
  }

  // Utility Methods
  createExecution(testEntity, executionId, context) {
    return new TestExecution({
      id: executionId,
      testEntity,
      timeout: this.defaultTimeout,
      retryPolicy: this.retryPolicy,
      context
    });
  }

  chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  groupByPriority(testCases) {
    const groups = {};
    [TestPriority.CRITICAL, TestPriority.HIGH, TestPriority.MEDIUM, TestPriority.LOW].forEach(priority => {
      groups[priority] = testCases.filter(tc => tc.priority === priority);
    });
    return groups;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Control Methods
  async start() {
    await this.processQueue();
    this.emit('started');
  }

  async stop() {
    this.isRunning = false;

    // Wait for active executions to complete
    while (this.activeExecutions.size > 0) {
      await this.sleep(100);
    }

    this.emit('stopped');
  }

  pause() {
    this.isRunning = false;
    this.emit('paused');
  }

  resume() {
    this.processQueue().catch(error => {
      console.error('Error resuming queue processing:', error);
    });
    this.emit('resumed');
  }

  // Export/Import
  exportState() {
    return {
      id: this.id,
      name: this.name,
      configuration: this.configuration,
      environment: this.environment,
      statistics: this.statistics,
      executionHistory: this.executionHistory.slice(-1000) // Last 1000 executions
    };
  }

  importState(state) {
    this.configuration = state.configuration || {};
    this.environment = state.environment || {};
    this.statistics = state.statistics || {};
    this.executionHistory = state.executionHistory || [];
  }

  // Cleanup
  async cleanup() {
    await this.stop();

    // Cleanup plugins
    for (const [name, plugin] of this.plugins) {
      if (typeof plugin.cleanup === 'function') {
        try {
          plugin.cleanup();
        } catch (error) {
          console.warn(`Error cleaning up plugin ${name}:`, error);
        }
      }
    }

    this.plugins.clear();
    this.removeAllListeners();
  }
}

export default TestExecutionEngine;