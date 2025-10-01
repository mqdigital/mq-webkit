/**
 * Test Parallel Execution Engine
 * Specialized engine for high-performance parallel test execution with advanced features
 */

import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';
import { TestExecutionEngine } from './execution-engine.js';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';

export class TestParallelExecutionEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.id = options.id || uuidv4();
    this.name = options.name || 'Test Parallel Execution Engine';
    this.maxConcurrency = options.maxConcurrency || 8;
    this.maxMemoryUsage = options.maxMemoryUsage || '2GB';
    this.maxCpuUsage = options.maxCpuUsage || '80%';
    this.chunkSize = options.chunkSize || 4;
    this.loadBalancingStrategy = options.loadBalancingStrategy || 'round-robin';
    this.resourceMonitor = options.resourceMonitor || null;
    this.executionEngine = options.executionEngine || new TestExecutionEngine(options);
    this.taskQueue = [];
    this.activeWorkers = new Map();
    this.workerPools = new Map();
    this.resourcePools = new Map();
    this.statistics = {
      totalTasks: 0,
      completedTasks: 0,
      failedTasks: 0,
      averageExecutionTime: 0,
      throughput: 0,
      resourceUtilization: {
        memory: 0,
        cpu: 0,
        network: 0
      }
    };
    this.isRunning = false;
    this.loadBalancer = null;
    this.resourceManager = null;
    this.performanceOptimizer = null;
  }

  // Resource Management
  async initializeResources() {
    // Initialize resource pools
    this.resourcePools.set('memory', {
      total: this.parseMemoryLimit(this.maxMemoryUsage),
      used: 0,
      allocated: new Map()
    });

    this.resourcePools.set('cpu', {
      total: this.parseCpuLimit(this.maxCpuUsage),
      used: 0,
      allocated: new Map()
    });

    // Initialize worker pools
    this.workerPools.set('default', {
      workers: [],
      available: [],
      busy: new Map()
    });

    // Initialize resource monitor
    if (this.resourceMonitor) {
      await this.resourceMonitor.initialize();
      this.resourceMonitor.on('resourceUpdate', (metrics) => {
        this.updateResourceMetrics(metrics);
      });
    }

    // Initialize load balancer
    this.loadBalancer = new LoadBalancer({
      strategy: this.loadBalancingStrategy,
      engine: this
    });

    // Initialize resource manager
    this.resourceManager = new ResourceManager({
      engine: this,
      pools: this.resourcePools
    });

    // Initialize performance optimizer
    this.performanceOptimizer = new PerformanceOptimizer({
      engine: this,
      chunkSize: this.chunkSize
    });
  }

  // Task Execution
  async executeTasks(tasks, options = {}) {
    if (!this.isRunning) {
      await this.start();
    }

    const taskGroup = new TaskGroup({
      id: uuidv4(),
      tasks,
      options
    });

    this.emit('taskGroupStarted', { groupId: taskGroup.id, taskCount: tasks.length });

    try {
      const results = await this.executeTaskGroup(taskGroup);

      this.emit('taskGroupCompleted', {
        groupId: taskGroup.id,
        results,
        duration: Date.now() - taskGroup.startTime
      });

      return results;

    } catch (error) {
      this.emit('taskGroupFailed', { groupId: taskGroup.id, error });
      throw error;
    }
  }

  async executeTaskGroup(taskGroup) {
    const { tasks, options } = taskGroup;
    const optimizedTasks = this.performanceOptimizer.optimizeTasks(tasks);

    // Divide tasks into chunks based on resource availability
    const chunks = await this.createOptimalChunks(optimizedTasks);

    const results = [];
    const chunkPromises = chunks.map(async (chunk, index) => {
      const chunkResults = await this.executeChunk(chunk, {
        ...options,
        chunkIndex: index
      });
      results.push(...chunkResults);
    });

    await Promise.all(chunkPromises);

    return results;
  }

  async executeChunk(chunk, options = {}) {
    const workers = await this.allocateWorkers(chunk.length);
    const workerTasks = this.distributeTasks(workers, chunk);

    const promises = workerTasks.map(async ({ worker, tasks }) => {
      try {
        const results = await worker.executeTasks(tasks, options);
        this.releaseWorker(worker);
        return results;
      } catch (error) {
        this.releaseWorker(worker);
        throw error;
      }
    });

    const chunkResults = await Promise.all(promises);
    return chunkResults.flat();
  }

  async allocateWorkers(count) {
    const workers = [];
    const availableWorkers = this.getAvailableWorkers();

    for (let i = 0; i < Math.min(count, availableWorkers.length); i++) {
      const worker = availableWorkers[i];
      workers.push(worker);
      this.markWorkerBusy(worker);
    }

    // If we need more workers, create new ones
    while (workers.length < count) {
      const worker = await this.createWorker();
      workers.push(worker);
      this.markWorkerBusy(worker);
    }

    return workers;
  }

  distributeTasks(workers, tasks) {
    return this.loadBalancer.distribute(workers, tasks);
  }

  releaseWorker(worker) {
    worker.busy = false;
    worker.lastUsed = Date.now();
    this.activeWorkers.delete(worker.id);
  }

  markWorkerBusy(worker) {
    worker.busy = true;
    worker.lastUsed = Date.now();
    this.activeWorkers.set(worker.id, worker);
  }

  // Worker Management
  async createWorker(config = {}) {
    const worker = new ParallelWorker({
      id: uuidv4(),
      engine: this.executionEngine,
      config,
      resourceMonitor: this.resourceMonitor
    });

    await worker.initialize();
    return worker;
  }

  getAvailableWorkers() {
    return Array.from(this.workerPools.get('default').workers)
      .filter(worker => !worker.busy);
  }

  getAllWorkers() {
    return Array.from(this.workerPools.get('default').workers);
  }

  // Resource Management
  async allocateResources(task) {
    const memoryRequirements = task.resourceRequirements?.memory || '100MB';
    const cpuRequirements = task.resourceRequirements?.cpu || '10%';

    const memoryNeeded = this.parseMemoryLimit(memoryRequirements);
    const cpuNeeded = this.parseCpuLimit(cpuRequirements);

    const canAllocate = await this.resourceManager.canAllocate({
      memory: memoryNeeded,
      cpu: cpuNeeded
    });

    if (!canAllocate) {
      throw new Error('Insufficient resources available');
    }

    return await this.resourceManager.allocate({
      memory: memoryNeeded,
      cpu: cpuNeeded,
      taskId: task.id
    });
  }

  async releaseResources(allocation) {
    await this.resourceManager.release(allocation);
  }

  // Chunk Optimization
  async createOptimalChunks(tasks) {
    const systemResources = await this.getSystemResources();
    const chunks = [];

    let currentChunk = [];
    let currentMemory = 0;
    let currentCpu = 0;

    for (const task of tasks) {
      const taskMemory = this.parseMemoryLimit(task.resourceRequirements?.memory || '100MB');
      const taskCpu = this.parseCpuLimit(task.resourceRequirements?.cpu || '10%');

      if (currentMemory + taskMemory > systemResources.memory ||
          currentCpu + taskCpu > systemResources.cpu ||
          currentChunk.length >= this.chunkSize) {
        if (currentChunk.length > 0) {
          chunks.push(currentChunk);
          currentChunk = [];
          currentMemory = 0;
          currentCpu = 0;
        }
      }

      currentChunk.push(task);
      currentMemory += taskMemory;
      currentCpu += taskCpu;
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }

    return chunks;
  }

  // System Monitoring
  async getSystemResources() {
    if (this.resourceMonitor) {
      return await this.resourceMonitor.getCurrentResources();
    }

    // Fallback to basic resource pools
    const memoryPool = this.resourcePools.get('memory');
    const cpuPool = this.resourcePools.get('cpu');

    return {
      memory: memoryPool.total - memoryPool.used,
      cpu: cpuPool.total - cpuPool.used
    };
  }

  updateResourceMetrics(metrics) {
    this.statistics.resourceUtilization = {
      memory: metrics.memory || 0,
      cpu: metrics.cpu || 0,
      network: metrics.network || 0
    };

    this.emit('resourceMetricsUpdated', this.statistics.resourceUtilization);
  }

  // Performance Monitoring
  updateTaskStatistics(result) {
    this.statistics.totalTasks++;
    this.statistics.completedTasks++;

    if (!result.passed) {
      this.statistics.failedTasks++;
    }

    const totalDuration = this.statistics.averageExecutionTime * (this.statistics.completedTasks - 1) + result.duration;
    this.statistics.averageExecutionTime = totalDuration / this.statistics.completedTasks;

    // Calculate throughput (tasks per second)
    const runningTime = (Date.now() - this.startTime) / 1000;
    this.statistics.throughput = this.statistics.completedTasks / runningTime;
  }

  // Control Methods
  async start() {
    if (this.isRunning) return;

    await this.initializeResources();
    this.isRunning = true;
    this.startTime = Date.now();
    this.emit('started');

    // Start background monitoring
    this.startMonitoring();
  }

  async stop() {
    if (!this.isRunning) return;

    this.isRunning = false;

    // Wait for active tasks to complete
    while (this.activeWorkers.size > 0) {
      await this.sleep(100);
    }

    // Cleanup resources
    await this.cleanupResources();

    this.emit('stopped');
  }

  startMonitoring() {
    if (!this.isRunning) return;

    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
    }, 1000);
  }

  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  collectMetrics() {
    const metrics = {
      activeWorkers: this.activeWorkers.size,
      totalWorkers: this.getAllWorkers().length,
      queueLength: this.taskQueue.length,
      resourceUtilization: this.statistics.resourceUtilization,
      throughput: this.statistics.throughput,
      averageExecutionTime: this.statistics.averageExecutionTime
    };

    this.emit('metricsCollected', metrics);
  }

  async cleanupResources() {
    this.stopMonitoring();

    // Cleanup workers
    for (const worker of this.getAllWorkers()) {
      await worker.cleanup();
    }

    // Cleanup resource monitor
    if (this.resourceMonitor) {
      await this.resourceMonitor.cleanup();
    }

    // Clear pools
    this.workerPools.clear();
    this.resourcePools.clear();
    this.activeWorkers.clear();
  }

  // Utility Methods
  parseMemoryLimit(limit) {
    if (typeof limit === 'number') return limit;

    const units = { 'B': 1, 'KB': 1024, 'MB': 1024 * 1024, 'GB': 1024 * 1024 * 1024 };
    const match = limit.match(/^(\d+)(B|KB|MB|GB)$/i);

    if (match) {
      return parseInt(match[1]) * units[match[2].toUpperCase()];
    }

    return 100 * 1024 * 1024; // Default 100MB
  }

  parseCpuLimit(limit) {
    if (typeof limit === 'number') return limit;

    if (typeof limit === 'string' && limit.endsWith('%')) {
      return parseInt(limit) / 100;
    }

    return 0.1; // Default 10%
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getStatistics() {
    return {
      ...this.statistics,
      isRunning: this.isRunning,
      activeWorkers: this.activeWorkers.size,
      totalWorkers: this.getAllWorkers().length,
      queueLength: this.taskQueue.length,
      uptime: this.startTime ? Date.now() - this.startTime : 0
    };
  }

  // Export/Import
  exportState() {
    return {
      id: this.id,
      name: this.name,
      configuration: {
        maxConcurrency: this.maxConcurrency,
        maxMemoryUsage: this.maxMemoryUsage,
        maxCpuUsage: this.maxCpuUsage,
        chunkSize: this.chunkSize,
        loadBalancingStrategy: this.loadBalancingStrategy
      },
      statistics: this.statistics
    };
  }
}

// Supporting Classes
class TaskGroup {
  constructor({ id, tasks, options }) {
    this.id = id;
    this.tasks = tasks;
    this.options = options;
    this.startTime = Date.now();
  }
}

class ParallelWorker {
  constructor({ id, engine, config, resourceMonitor }) {
    this.id = id;
    this.engine = engine;
    this.config = config;
    this.resourceMonitor = resourceMonitor;
    this.busy = false;
    this.lastUsed = null;
    this.taskCount = 0;
    this.totalExecutionTime = 0;
  }

  async initialize() {
    // Worker initialization logic
  }

  async executeTasks(tasks, options = {}) {
    const startTime = Date.now();
    const results = [];

    for (const task of tasks) {
      const result = await this.engine.execute(task, options);
      results.push(result);
    }

    this.taskCount += tasks.length;
    this.totalExecutionTime += Date.now() - startTime;
    this.lastUsed = Date.now();

    return results;
  }

  async cleanup() {
    // Worker cleanup logic
  }
}

class LoadBalancer {
  constructor({ strategy, engine }) {
    this.strategy = strategy;
    this.engine = engine;
  }

  distribute(workers, tasks) {
    switch (this.strategy) {
      case 'round-robin':
        return this.roundRobinDistribution(workers, tasks);
      case 'least-busy':
        return this.leastBusyDistribution(workers, tasks);
      case 'resource-aware':
        return this.resourceAwareDistribution(workers, tasks);
      default:
        return this.roundRobinDistribution(workers, tasks);
    }
  }

  roundRobinDistribution(workers, tasks) {
    const workerTasks = workers.map(worker => ({ worker, tasks: [] }));

    tasks.forEach((task, index) => {
      workerTasks[index % workers.length].tasks.push(task);
    });

    return workerTasks;
  }

  leastBusyDistribution(workers, tasks) {
    const workerTasks = workers.map(worker => ({ worker, tasks: [] }));

    tasks.forEach(task => {
      const leastBusy = workerTasks.reduce((min, current) =>
        current.tasks.length < min.tasks.length ? current : min
      );
      leastBusy.tasks.push(task);
    });

    return workerTasks;
  }

  resourceAwareDistribution(workers, tasks) {
    const workerTasks = workers.map(worker => ({ worker, tasks: [] }));

    tasks.forEach(task => {
      const bestWorker = workerTasks.reduce((best, current) => {
        const bestLoad = this.calculateWorkerLoad(best.worker);
        const currentLoad = this.calculateWorkerLoad(current.worker);
        return currentLoad < bestLoad ? current : best;
      });
      bestWorker.tasks.push(task);
    });

    return workerTasks;
  }

  calculateWorkerLoad(worker) {
    // Simple load calculation based on task count and execution time
    return worker.taskCount + (worker.totalExecutionTime / 1000);
  }
}

class ResourceManager {
  constructor({ engine, pools }) {
    this.engine = engine;
    this.pools = pools;
  }

  async canAllocate(resources) {
    const memoryPool = this.pools.get('memory');
    const cpuPool = this.pools.get('cpu');

    return (memoryPool.total - memoryPool.used) >= resources.memory &&
           (cpuPool.total - cpuPool.used) >= resources.cpu;
  }

  async allocate(resources) {
    const memoryPool = this.pools.get('memory');
    const cpuPool = this.pools.get('cpu');

    memoryPool.used += resources.memory;
    cpuPool.used += resources.cpu;

    memoryPool.allocated.set(resources.taskId, resources.memory);
    cpuPool.allocated.set(resources.taskId, resources.cpu);

    return resources;
  }

  async release(allocation) {
    const memoryPool = this.pools.get('memory');
    const cpuPool = this.pools.get('cpu');

    memoryPool.used -= allocation.memory;
    cpuPool.used -= allocation.cpu;

    memoryPool.allocated.delete(allocation.taskId);
    cpuPool.allocated.delete(allocation.taskId);
  }
}

class PerformanceOptimizer {
  constructor({ engine, chunkSize }) {
    this.engine = engine;
    this.chunkSize = chunkSize;
  }

  optimizeTasks(tasks) {
    // Sort tasks by priority and resource requirements
    return tasks.sort((a, b) => {
      const priorityOrder = {
        [TestPriority.CRITICAL]: 0,
        [TestPriority.HIGH]: 1,
        [TestPriority.MEDIUM]: 2,
        [TestPriority.LOW]: 3
      };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }
}

export default TestParallelExecutionEngine;