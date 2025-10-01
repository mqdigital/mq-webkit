import { v4 as uuidv4 } from 'uuid';
import { TestCase } from './test-case.js';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestExecution } from './test-execution.js';
import { TestMetrics } from './test-metrics.js';

/**
 * Test Batch Model
 *
 * Manages batch execution of test cases with comprehensive functionality:
 * - Batch creation and management
 * - Execution modes (sequential, parallel, mixed)
 * - Batch dependencies and prerequisites
 * - Resource management and optimization
 * - Batch-level statistics and reporting
 * - Batch templates and presets
 * - Batch configuration and validation
 * - Batch result aggregation
 */
export class TestBatch {
  constructor({
    id = uuidv4(),
    name,
    description = '',
    testCases = [],
    executionMode = 'sequential',
    maxConcurrent = 4,
    timeout = 30000,
    retryPolicy = {
      maxRetries: 0,
      retryDelay: 1000,
      backoffMultiplier: 2
    },
    dependencies = [],
    resourceLimits = {
      maxMemory: '1GB',
      maxCpu: '50%',
      maxDisk: '100MB'
    },
    tags = [],
    metadata = {},
    createdAt = new Date(),
    updatedAt = new Date()
  } = {}) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.testCases = testCases.map(tc =>
      tc instanceof TestCase ? tc : new TestCase(tc)
    );
    this.executionMode = executionMode; // sequential, parallel, mixed
    this.maxConcurrent = maxConcurrent;
    this.timeout = timeout;
    this.retryPolicy = retryPolicy;
    this.dependencies = dependencies; // Array of batch IDs this batch depends on
    this.resourceLimits = resourceLimits;
    this.tags = tags;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    // Runtime properties
    this.status = TestStatus.PENDING;
    this.results = [];
    this.execution = null;
    this.metrics = new TestMetrics();
    this.startTime = null;
    this.endTime = null;
    this.error = null;
    this.warnings = [];
  }

  /**
   * Add a test case to the batch
   */
  addTestCase(testCase) {
    if (testCase instanceof TestCase) {
      this.testCases.push(testCase);
    } else {
      this.testCases.push(new TestCase(testCase));
    }
    this.updatedAt = new Date();
    return this;
  }

  /**
   * Remove a test case from the batch
   */
  removeTestCase(testCaseId) {
    const index = this.testCases.findIndex(tc => tc.id === testCaseId);
    if (index !== -1) {
      this.testCases.splice(index, 1);
      this.updatedAt = new Date();
    }
    return this;
  }

  /**
   * Execute the batch
   */
  async execute(context = {}) {
    if (this.status === TestStatus.RUNNING) {
      throw new Error('Batch is already running');
    }

    this.status = TestStatus.RUNNING;
    this.startTime = new Date();
    this.results = [];
    this.execution = new TestExecution({
      testSuite: { name: this.name, testCases: this.testCases },
      maxConcurrent: this.maxConcurrent,
      timeout: this.timeout
    });

    try {
      // Collect metrics
      this.metrics.collectMetrics({
        batchId: this.id,
        testCount: this.testCases.length,
        executionMode: this.executionMode,
        startTime: this.startTime
      });

      // Check dependencies
      await this.checkDependencies(context);

      // Execute based on mode
      if (this.executionMode === 'sequential') {
        await this.executeSequential(context);
      } else if (this.executionMode === 'parallel') {
        await this.executeParallel(context);
      } else if (this.executionMode === 'mixed') {
        await this.executeMixed(context);
      }

      this.status = this.results.every(r => r.status === TestStatus.PASSED)
        ? TestStatus.PASSED
        : TestStatus.FAILED;
    } catch (error) {
      this.status = TestStatus.FAILED;
      this.error = error.message;
      this.warnings.push(`Batch execution failed: ${error.message}`);
    } finally {
      this.endTime = new Date();
      this.updatedAt = new Date();

      // Collect final metrics
      this.metrics.collectMetrics({
        batchId: this.id,
        endTime: this.endTime,
        duration: this.endTime - this.startTime,
        status: this.status,
        results: this.results
      });
    }

    return this.getResults();
  }

  /**
   * Execute tests sequentially
   */
  async executeSequential(context) {
    for (const testCase of this.testCases) {
      try {
        const result = await testCase.execute(context);
        this.results.push(result);
      } catch (error) {
        this.results.push({
          testCaseId: testCase.id,
          status: TestStatus.FAILED,
          error: error.message,
          duration: 0
        });

        if (testCase.stopOnFailure) {
          throw new Error(`Test case ${testCase.name} failed with stopOnFailure=true`);
        }
      }
    }
  }

  /**
   * Execute tests in parallel
   */
  async executeParallel(context) {
    const chunks = this.chunkArray(this.testCases, this.maxConcurrent);

    for (const chunk of chunks) {
      const promises = chunk.map(testCase =>
        testCase.execute(context).catch(error => ({
          testCaseId: testCase.id,
          status: TestStatus.FAILED,
          error: error.message,
          duration: 0
        }))
      );

      const chunkResults = await Promise.all(promises);
      this.results.push(...chunkResults);
    }
  }

  /**
   * Execute tests in mixed mode (priority-based parallel execution)
   */
  async executeMixed(context) {
    const sortedTests = [...this.testCases].sort((a, b) => {
      const priorityOrder = { [TestPriority.CRITICAL]: 0, [TestPriority.HIGH]: 1, [TestPriority.MEDIUM]: 2, [TestPriority.LOW]: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    const priorityGroups = this.groupByPriority(sortedTests);

    for (const priority of [TestPriority.CRITICAL, TestPriority.HIGH, TestPriority.MEDIUM, TestPriority.LOW]) {
      const group = priorityGroups[priority];
      if (group && group.length > 0) {
        await this.executeParallelGroup(group, context);
      }
    }
  }

  /**
   * Execute a group of tests in parallel
   */
  async executeParallelGroup(testCases, context) {
    const chunks = this.chunkArray(testCases, this.maxConcurrent);

    for (const chunk of chunks) {
      const promises = chunk.map(testCase =>
        testCase.execute(context).catch(error => ({
          testCaseId: testCase.id,
          status: TestStatus.FAILED,
          error: error.message,
          duration: 0
        }))
      );

      const chunkResults = await Promise.all(promises);
      this.results.push(...chunkResults);
    }
  }

  /**
   * Check batch dependencies
   */
  async checkDependencies(context) {
    if (!this.dependencies || this.dependencies.length === 0) {
      return true;
    }

    // This would typically check if dependent batches have completed
    // For now, we'll assume dependencies are managed externally
    return true;
  }

  /**
   * Get batch results
   */
  getResults() {
    return {
      batchId: this.id,
      name: this.name,
      status: this.status,
      startTime: this.startTime,
      endTime: this.endTime,
      duration: this.endTime ? this.endTime - this.startTime : 0,
      totalTests: this.testCases.length,
      passedTests: this.results.filter(r => r.status === TestStatus.PASSED).length,
      failedTests: this.results.filter(r => r.status === TestStatus.FAILED).length,
      skippedTests: this.results.filter(r => r.status === TestStatus.SKIPPED).length,
      results: this.results,
      error: this.error,
      warnings: this.warnings,
      metrics: this.metrics.getCurrentMetrics()
    };
  }

  /**
   * Get batch statistics
   */
  getStatistics() {
    const total = this.testCases.length;
    const passed = this.results.filter(r => r.status === TestStatus.PASSED).length;
    const failed = this.results.filter(r => r.status === TestStatus.FAILED).length;
    const skipped = this.results.filter(r => r.status === TestStatus.SKIPPED).length;

    return {
      total,
      passed,
      failed,
      skipped,
      successRate: total > 0 ? (passed / total) * 100 : 0,
      averageDuration: this.results.reduce((sum, r) => sum + (r.duration || 0), 0) / total || 0,
      status: this.status,
      executionMode: this.executionMode,
      tags: this.tags
    };
  }

  /**
   * Clone the batch
   */
  clone() {
    return new TestBatch({
      id: uuidv4(),
      name: `${this.name} (Clone)`,
      description: this.description,
      testCases: this.testCases.map(tc => tc.clone()),
      executionMode: this.executionMode,
      maxConcurrent: this.maxConcurrent,
      timeout: this.timeout,
      retryPolicy: { ...this.retryPolicy },
      dependencies: [...this.dependencies],
      resourceLimits: { ...this.resourceLimits },
      tags: [...this.tags],
      metadata: { ...this.metadata }
    });
  }

  /**
   * Validate batch configuration
   */
  validate() {
    const errors = [];

    if (!this.name || this.name.trim() === '') {
      errors.push('Batch name is required');
    }

    if (!this.testCases || this.testCases.length === 0) {
      errors.push('Batch must have at least one test case');
    }

    if (!['sequential', 'parallel', 'mixed'].includes(this.executionMode)) {
      errors.push('Invalid execution mode');
    }

    if (this.maxConcurrent < 1) {
      errors.push('Max concurrent must be at least 1');
    }

    if (this.timeout < 0) {
      errors.push('Timeout must be non-negative');
    }

    // Validate test cases
    this.testCases.forEach((testCase, index) => {
      const caseErrors = testCase.validate();
      if (caseErrors.length > 0) {
        errors.push(`Test case ${index} (${testCase.name}): ${caseErrors.join(', ')}`);
      }
    });

    return errors;
  }

  /**
   * Convert to JSON
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      testCases: this.testCases.map(tc => tc.toJSON()),
      executionMode: this.executionMode,
      maxConcurrent: this.maxConcurrent,
      timeout: this.timeout,
      retryPolicy: this.retryPolicy,
      dependencies: this.dependencies,
      resourceLimits: this.resourceLimits,
      tags: this.tags,
      metadata: this.metadata,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      statistics: this.getStatistics()
    };
  }

  /**
   * Create from JSON
   */
  static fromJSON(json) {
    return new TestBatch({
      id: json.id,
      name: json.name,
      description: json.description,
      testCases: json.testCases.map(tc => TestCase.fromJSON(tc)),
      executionMode: json.executionMode,
      maxConcurrent: json.maxConcurrent,
      timeout: json.timeout,
      retryPolicy: json.retryPolicy,
      dependencies: json.dependencies,
      resourceLimits: json.resourceLimits,
      tags: json.tags,
      metadata: json.metadata,
      createdAt: new Date(json.createdAt),
      updatedAt: new Date(json.updatedAt)
    });
  }

  /**
   * Create a batch template
   */
  static createTemplate(name, config = {}) {
    return new TestBatch({
      name,
      description: config.description || `Template: ${name}`,
      executionMode: config.executionMode || 'sequential',
      maxConcurrent: config.maxConcurrent || 4,
      timeout: config.timeout || 30000,
      retryPolicy: config.retryPolicy || { maxRetries: 0, retryDelay: 1000, backoffMultiplier: 2 },
      resourceLimits: config.resourceLimits || { maxMemory: '1GB', maxCpu: '50%', maxDisk: '100MB' },
      tags: ['template', ...config.tags],
      metadata: { template: true, ...config.metadata }
    });
  }

  /**
   * Get batch by priority
   */
  getTestsByPriority(priority) {
    return this.testCases.filter(tc => tc.priority === priority);
  }

  /**
   * Get batch by category
   */
  getTestsByCategory(category) {
    return this.testCases.filter(tc => tc.category === category);
  }

  /**
   * Utility: Chunk array
   */
  chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Utility: Group by priority
   */
  groupByPriority(testCases) {
    const groups = {};
    [TestPriority.CRITICAL, TestPriority.HIGH, TestPriority.MEDIUM, TestPriority.LOW].forEach(priority => {
      groups[priority] = testCases.filter(tc => tc.priority === priority);
    });
    return groups;
  }
}