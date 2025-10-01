/**
 * CLI Command Execution Service
 *
 * Provides comprehensive command execution capabilities with advanced features
 * including parallel execution, retry logic, performance monitoring, and detailed reporting.
 */

import { spawn, execSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { CommandResult } from '../models/command-result.js';
import { ValidationResult } from '../models/validation-result.js';
import fs from 'fs';
import path from 'path';

/**
 * CLI Command Execution Service
 *
 * Advanced command execution service with comprehensive monitoring,
 * retry logic, parallel execution, and detailed result collection.
 */
export class CLICommandExecutor {
  constructor(options = {}) {
    this.executorId = options.executorId || `executor_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.workingDirectory = options.workingDirectory || process.cwd();
    this.defaultTimeout = options.defaultTimeout || 30000;
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.enableParallel = options.enableParallel !== false;
    this.maxParallelCommands = options.maxParallelCommands || 5;
    this.enablePerformanceMonitoring = options.enablePerformanceMonitoring !== false;
    this.enableFileTracking = options.enableFileTracking !== false;
    this.environment = options.environment || {};
    this.logLevel = options.logLevel || 'info';

    // Execution state
    this.activeCommands = new Map();
    this.executionHistory = [];
    this.performanceMetrics = {
      totalCommands: 0,
      successfulCommands: 0,
      failedCommands: 0,
      averageExecutionTime: 0,
      totalExecutionTime: 0
    };

    // File tracking
    this.fileSnapshots = new Map();

    // Event handlers
    this.eventHandlers = {};
  }

  /**
   * Execute a single command
   */
  async executeCommand(command, args = [], options = {}) {
    const executionId = uuidv4();
    const startTime = Date.now();
    const startMemory = process.memoryUsage();

    try {
      // Take file snapshot before execution if enabled
      let beforeSnapshot = null;
      if (this.enableFileTracking) {
        beforeSnapshot = await this.takeFileSnapshot(this.workingDirectory);
      }

      // Setup execution options
      const execOptions = {
        cwd: options.workingDirectory || this.workingDirectory,
        timeout: options.timeout || this.defaultTimeout,
        env: { ...process.env, ...this.environment, ...options.environment },
        ...options
      };

      // Log execution start
      this.logExecution('start', executionId, { command, args, options: execOptions });

      // Execute command
      const result = await this.executeCommandInternal(command, args, execOptions, executionId);

      // Take file snapshot after execution if enabled
      let afterSnapshot = null;
      let fileChanges = null;
      if (this.enableFileTracking && beforeSnapshot) {
        afterSnapshot = await this.takeFileSnapshot(this.workingDirectory);
        fileChanges = this.calculateFileChanges(beforeSnapshot, afterSnapshot);
      }

      // Calculate performance metrics
      const executionTime = Date.now() - startTime;
      const memoryDelta = this.calculateMemoryDelta(startMemory, process.memoryUsage());

      // Create enhanced result
      const enhancedResult = new CommandResult({
        executionId,
        command,
        args,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        executionTime,
        success: result.exitCode === 0,
        workingDirectory: execOptions.cwd,
        environment: execOptions.env,
        filesCreated: fileChanges?.created || [],
        filesModified: fileChanges?.modified || [],
        filesDeleted: fileChanges?.deleted || [],
        performanceMetrics: {
          memory: { start: startMemory, end: process.memoryUsage(), delta: memoryDelta },
          cpu: process.cpuUsage()
        },
        metadata: {
          executorId: this.executorId,
          timestamp: new Date().toISOString(),
          options: execOptions
        }
      });

      // Update performance metrics
      this.updatePerformanceMetrics(enhancedResult);

      // Log execution completion
      this.logExecution('complete', executionId, { result: enhancedResult });

      // Trigger event handlers
      this.triggerEvent('commandExecuted', enhancedResult);

      return enhancedResult;

    } catch (error) {
      const executionTime = Date.now() - startTime;
      const errorResult = CommandResult.fromError(command, args, error, {
        executionId,
        workingDirectory: options.workingDirectory || this.workingDirectory,
        executionTime,
        metadata: {
          executorId: this.executorId,
          timestamp: new Date().toISOString()
        }
      });

      // Update performance metrics
      this.updatePerformanceMetrics(errorResult);

      // Log execution error
      this.logExecution('error', executionId, { error: error.message });

      // Trigger event handlers
      this.triggerEvent('commandError', errorResult);

      return errorResult;
    }
  }

  /**
   * Execute multiple commands in parallel
   */
  async executeCommands(commands, options = {}) {
    const batchId = uuidv4();
    const maxConcurrency = options.maxConcurrency || this.maxParallelCommands;
    const results = [];
    const errors = [];

    // Group commands for parallel execution
    const commandGroups = [];
    for (let i = 0; i < commands.length; i += maxConcurrency) {
      commandGroups.push(commands.slice(i, i + maxConcurrency));
    }

    // Execute each group in parallel
    for (const group of commandGroups) {
      const groupPromises = group.map(cmd =>
        this.executeCommand(cmd.command, cmd.args, { ...options, batchId })
      );

      try {
        const groupResults = await Promise.all(groupPromises);
        results.push(...groupResults);
      } catch (error) {
        errors.push(error);
        this.log('error', `Parallel execution error: ${error.message}`);
      }
    }

    const successfulResults = results.filter(r => r.success);
    const failedResults = results.filter(r => !r.success);

    return {
      batchId,
      totalCommands: commands.length,
      successfulCommands: successfulResults.length,
      failedCommands: failedResults.length,
      results,
      errors,
      executionTime: results.reduce((sum, r) => sum + r.executionTime, 0)
    };
  }

  /**
   * Execute command with retry logic
   */
  async executeCommandWithRetry(command, args = [], options = {}) {
    const maxRetries = options.maxRetries || this.maxRetries;
    const retryDelay = options.retryDelay || this.retryDelay;
    let lastResult = null;
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        const result = await this.executeCommand(command, args, {
          ...options,
          attempt,
          maxRetries
        });

        if (result.success || attempt === maxRetries + 1) {
          // Add retry metadata
          result.metadata.retryAttempt = attempt;
          result.metadata.maxRetries = maxRetries;
          return result;
        }

        lastResult = result;
        this.log('warn', `Command failed on attempt ${attempt}/${maxRetries + 1}, retrying...`);

        // Wait before retry
        if (attempt < maxRetries + 1) {
          await this.delay(retryDelay);
        }

      } catch (error) {
        lastError = error;
        this.log('warn', `Command error on attempt ${attempt}/${maxRetries + 1}: ${error.message}`);

        if (attempt === maxRetries + 1) {
          return CommandResult.fromError(command, args, error, {
            executionId: uuidv4(),
            metadata: {
              retryAttempt: attempt,
              maxRetries,
              executorId: this.executorId
            }
          });
        }

        await this.delay(retryDelay);
      }
    }

    return lastResult || CommandResult.fromError(command, args, lastError || new Error('Unknown error'));
  }

  /**
   * Execute command sequence (sequential execution)
   */
  async executeCommandSequence(sequence, options = {}) {
    const sequenceId = uuidv4();
    const results = [];
    let sequenceSuccess = true;
    const startTime = Date.now();

    this.log('info', `Starting command sequence ${sequenceId} with ${sequence.length} commands`);

    for (let i = 0; i < sequence.length; i++) {
      const command = sequence[i];
      const commandId = `${sequenceId}_cmd${i + 1}`;

      try {
        this.log('info', `Executing command ${i + 1}/${sequence.length}: ${command.command} ${command.args.join(' ')}`);

        const result = await this.executeCommand(
          command.command,
          command.args,
          {
            ...options,
            sequenceId,
            commandId,
            stopOnFailure: options.stopOnFailure !== false
          }
        );

        results.push(result);

        // Check if command failed and stopOnFailure is enabled
        if (!result.success && options.stopOnFailure !== false) {
          sequenceSuccess = false;
          this.log('error', `Command sequence stopped due to failure: ${command.command} ${command.args.join(' ')}`);
          break;
        }

      } catch (error) {
        const errorResult = CommandResult.fromError(command.command, command.args, error, {
          sequenceId,
          commandId,
          metadata: {
            executorId: this.executorId,
            sequencePosition: i + 1
          }
        });

        results.push(errorResult);
        sequenceSuccess = false;

        if (options.stopOnFailure !== false) {
          this.log('error', `Command sequence stopped due to error: ${error.message}`);
          break;
        }
      }
    }

    const executionTime = Date.now() - startTime;

    return {
      sequenceId,
      totalCommands: sequence.length,
      executedCommands: results.length,
      successfulCommands: results.filter(r => r.success).length,
      failedCommands: results.filter(r => !r.success).length,
      sequenceSuccess,
      executionTime,
      results,
      averageExecutionTime: results.length > 0 ? executionTime / results.length : 0
    };
  }

  /**
   * Execute command and validate result
   */
  async executeAndValidate(command, args = [], validationRules, options = {}) {
    const result = await this.executeCommand(command, args, options);

    const validations = validationRules.map(rule =>
      ValidationResult.fromCommandResult(result, rule)
    ).flat();

    result.addValidationResults(validations);

    return {
      result,
      validations,
      validationPassed: validations.every(v => v.passed)
    };
  }

  /**
   * Internal command execution
   */
  async executeCommandInternal(command, args, options, executionId) {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: options.cwd,
        env: options.env,
        timeout: options.timeout,
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        resolve({
          exitCode: code,
          stdout,
          stderr
        });
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  /**
   * Take file system snapshot
   */
  async takeFileSnapshot(directory) {
    const snapshot = { files: [], directories: [] };

    try {
      const scanDirectory = (dir, relativePath = '') => {
        const items = fs.readdirSync(dir);

        items.forEach(item => {
          const fullPath = path.join(dir, item);
          const relativeItemPath = path.join(relativePath, item);
          const stats = fs.statSync(fullPath);

          if (stats.isFile()) {
            snapshot.files.push({
              path: relativeItemPath,
              size: stats.size,
              mtime: stats.mtime.getTime()
            });
          } else if (stats.isDirectory()) {
            snapshot.directories.push(relativeItemPath);
            scanDirectory(fullPath, relativeItemPath);
          }
        });
      };

      scanDirectory(directory);
      return snapshot;

    } catch (error) {
      this.log('error', `Failed to take file snapshot: ${error.message}`);
      return { files: [], directories: [] };
    }
  }

  /**
   * Calculate file changes between snapshots
   */
  calculateFileChanges(before, after) {
    const changes = {
      created: [],
      modified: [],
      deleted: []
    };

    // Check for created files
    after.files.forEach(afterFile => {
      const beforeFile = before.files.find(f => f.path === afterFile.path);
      if (!beforeFile) {
        changes.created.push(afterFile.path);
      } else if (beforeFile.mtime !== afterFile.mtime || beforeFile.size !== afterFile.size) {
        changes.modified.push(afterFile.path);
      }
    });

    // Check for deleted files
    before.files.forEach(beforeFile => {
      const afterFile = after.files.find(f => f.path === beforeFile.path);
      if (!afterFile) {
        changes.deleted.push(beforeFile.path);
      }
    });

    return changes;
  }

  /**
   * Calculate memory delta
   */
  calculateMemoryDelta(before, after) {
    return {
      heapUsed: after.heapUsed - before.heapUsed,
      heapTotal: after.heapTotal - before.heapTotal,
      external: after.external - before.external,
      rss: after.rss - before.rss
    };
  }

  /**
   * Update performance metrics
   */
  updatePerformanceMetrics(result) {
    this.performanceMetrics.totalCommands++;
    this.performanceMetrics.totalExecutionTime += result.executionTime;

    if (result.success) {
      this.performanceMetrics.successfulCommands++;
    } else {
      this.performanceMetrics.failedCommands++;
    }

    this.performanceMetrics.averageExecutionTime =
      this.performanceMetrics.totalExecutionTime / this.performanceMetrics.totalCommands;

    // Add to execution history
    this.executionHistory.push({
      timestamp: new Date().toISOString(),
      command: result.command,
      args: result.args,
      success: result.success,
      executionTime: result.executionTime
    });

    // Keep only recent history (last 1000 executions)
    if (this.executionHistory.length > 1000) {
      this.executionHistory = this.executionHistory.slice(-1000);
    }
  }

  /**
   * Get execution statistics
   */
  getStatistics() {
    const recentHistory = this.executionHistory.slice(-100); // Last 100 executions

    return {
      executorId: this.executorId,
      performance: { ...this.performanceMetrics },
      recent: {
        totalCommands: recentHistory.length,
        averageExecutionTime: recentHistory.length > 0
          ? recentHistory.reduce((sum, h) => sum + h.executionTime, 0) / recentHistory.length
          : 0,
        successRate: recentHistory.length > 0
          ? (recentHistory.filter(h => h.success).length / recentHistory.length) * 100
          : 0
      },
      uptime: process.uptime(),
      activeCommands: this.activeCommands.size
    };
  }

  /**
   * Get command execution history
   */
  getExecutionHistory(options = {}) {
    let history = [...this.executionHistory];

    // Apply filters
    if (options.command) {
      history = history.filter(h => h.command === options.command);
    }

    if (options.success !== undefined) {
      history = history.filter(h => h.success === options.success);
    }

    if (options.limit) {
      history = history.slice(-options.limit);
    }

    return history;
  }

  /**
   * Delay execution
   */
  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Log execution event
   */
  logExecution(event, executionId, data) {
    if (this.logLevel === 'debug' || event === 'error') {
      this.log(event, `Execution ${event}: ${executionId}`, data);
    }
  }

  /**
   * Log message
   */
  log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      executorId: this.executorId,
      data
    };

    console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data);

    // Trigger log event
    this.triggerEvent('log', logEntry);
  }

  /**
   * Trigger event handlers
   */
  triggerEvent(eventName, data) {
    const handlers = this.eventHandlers[eventName];
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Event handler error for ${eventName}:`, error);
        }
      });
    }
  }

  /**
   * Register event handler
   */
  on(eventName, handler) {
    if (!this.eventHandlers[eventName]) {
      this.eventHandlers[eventName] = [];
    }
    this.eventHandlers[eventName].push(handler);
  }

  /**
   * Remove event handler
   */
  off(eventName, handler) {
    if (this.eventHandlers[eventName]) {
      const index = this.eventHandlers[eventName].indexOf(handler);
      if (index > -1) {
        this.eventHandlers[eventName].splice(index, 1);
      }
    }
  }

  /**
   * Execute WebKit command specifically
   */
  async executeWebKitCommand(args = [], options = {}) {
    // Try different ways to execute WebKit CLI
    const commands = [
      { command: 'npx', args: ['webkit', ...args] },
      { command: 'node', args: ['src/cli/index.js', ...args] },
      { command: 'bun', args: ['run', 'src/cli/index.js', ...args] }
    ];

    let lastError = null;

    for (const cmd of commands) {
      try {
        return await this.executeCommand(cmd.command, cmd.args, {
          ...options,
          commandType: 'webkit'
        });
      } catch (error) {
        lastError = error;
        this.log('warn', `WebKit command failed with ${cmd.command}: ${error.message}`);
      }
    }

    throw lastError || new Error('All WebKit command execution methods failed');
  }

  /**
   * Health check
   */
  async healthCheck() {
    const health = {
      executorId: this.executorId,
      status: 'healthy',
      checks: {},
      timestamp: new Date().toISOString()
    };

    // Check working directory
    try {
      const stats = fs.statSync(this.workingDirectory);
      health.checks.workingDirectory = {
        exists: true,
        writable: stats.mode & 0o200
      };
    } catch (error) {
      health.checks.workingDirectory = {
        exists: false,
        error: error.message
      };
      health.status = 'unhealthy';
    }

    // Check environment variables
    health.checks.environment = {
      nodeVersion: process.version,
      platform: process.platform,
      envVarsSet: Object.keys(this.environment).length
    };

    // Check performance metrics
    health.checks.performance = {
      totalCommands: this.performanceMetrics.totalCommands,
      successRate: this.performanceMetrics.totalCommands > 0
        ? (this.performanceMetrics.successfulCommands / this.performanceMetrics.totalCommands) * 100
        : 0,
      averageExecutionTime: this.performanceMetrics.averageExecutionTime
    };

    return health;
  }

  /**
   * Reset executor state
   */
  reset() {
    this.activeCommands.clear();
    this.executionHistory = [];
    this.performanceMetrics = {
      totalCommands: 0,
      successfulCommands: 0,
      failedCommands: 0,
      averageExecutionTime: 0,
      totalExecutionTime: 0
    };
    this.fileSnapshots.clear();

    this.log('info', 'Executor state reset');
  }
}

/**
 * CLICommandExecutor Factory
 */
export function createCommandExecutor(options = {}) {
  return new CLICommandExecutor(options);
}

// Export for use as module
export default CLICommandExecutor;