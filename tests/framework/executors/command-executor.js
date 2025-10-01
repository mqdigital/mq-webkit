/**
 * Command Executor
 *
 * Executes CLI commands for testing in the WebKit CLI testing framework.
 * Manages command execution, output capture, and result validation.
 *
 * This executor is part of the test execution engine and provides
 * comprehensive CLI command testing capabilities.
 */

import { spawn } from 'child_process';
import { promisify } from 'util';
import { TestStatus } from '../enums/test-status.js';
import CommandTestDefinition from '../models/test-definition.js';

const setTimeoutPromise = promisify(setTimeout);

/**
 * CommandExecutor class for managing CLI command execution
 */
export class CommandExecutor {
  /**
   * Create a new CommandExecutor instance
   * @param {Object} options - Executor options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   * @param {number} options.timeout - Default execution timeout in ms
   */
  constructor({ logger = console, config = {}, timeout = 30000 } = {}) {
    this.logger = logger;
    this.config = config;
    this.timeout = timeout;
    this.executionHistory = [];
  }

  /**
   * Execute a CLI command test
   * @param {CommandTestDefinition} testDefinition - Test definition
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Execution result
   */
  async executeCommand(testDefinition, options = {}) {
    const startTime = Date.now();
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      // Validate test definition
      const validation = testDefinition.validate();
      if (!validation.isValid) {
        throw new Error(`Invalid test definition: ${validation.errors.join(', ')}`);
      }

      this.logger.info(`Executing command: ${testDefinition.getFullCommand()}`);

      // Prepare execution environment
      const executionEnv = this.prepareExecutionEnvironment(testDefinition, options);

      // Execute the command
      const executionResult = await this.executeCommandProcess(
        testDefinition.command,
        testDefinition.arguments,
        testDefinition.options,
        executionEnv
      );

      // Validate results against expectations
      const validationResult = this.validateResults(executionResult, testDefinition);

      // Calculate execution metrics
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      const result = {
        executionId,
        testId: testDefinition.id,
        testName: testDefinition.name,
        command: testDefinition.getFullCommand(),
        status: validationResult.isValid ? TestStatus.PASSED : TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        result: executionResult,
        validation: validationResult,
        metrics: {
          exitCode: executionResult.exitCode,
          executionTime,
          memoryUsage: executionResult.memoryUsage,
          timeout: executionResult.timeout
        }
      };

      // Store in history
      this.executionHistory.push(result);

      this.logger.info(`Command execution completed: ${testDefinition.name} (${executionTime}ms)`);

      return result;

    } catch (error) {
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      const errorResult = {
        executionId,
        testId: testDefinition.id,
        testName: testDefinition.name,
        command: testDefinition.getFullCommand(),
        status: TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        error: error.message,
        result: null,
        validation: {
          isValid: false,
          errors: [error.message]
        },
        metrics: {
          exitCode: null,
          executionTime,
          memoryUsage: 0,
          timeout: false
        }
      };

      this.executionHistory.push(errorResult);
      this.logger.error(`Command execution failed: ${testDefinition.name} - ${error.message}`);

      return errorResult;
    }
  }

  /**
   * Execute a command process
   * @param {string} command - Command to execute
   * @param {Array<string>} args - Command arguments
   * @param {Object} options - Command options
   * @param {Object} executionEnv - Execution environment
   * @returns {Promise<Object>} Process execution result
   */
  async executeCommandProcess(command, args, options, executionEnv) {
    return new Promise((resolve, reject) => {
      const timeout = executionEnv.timeout || this.timeout;
      let stdout = '';
      let stderr = '';
      let timedOut = false;

      // Build the full command array
      const commandArray = [command, ...args];

      // Add options to command array
      Object.entries(options).forEach(([key, value]) => {
        if (value === true) {
          commandArray.push(`--${key}`);
        } else if (value === false) {
          commandArray.push(`--no-${key}`);
        } else if (value !== null && value !== undefined) {
          commandArray.push(`--${key}`, value.toString());
        }
      });

      this.logger.debug(`Executing: ${commandArray.join(' ')}`);

      // Spawn the process
      const child = spawn(commandArray[0], commandArray.slice(1), {
        cwd: executionEnv.workingDirectory,
        env: { ...process.env, ...executionEnv.environment },
        stdio: 'pipe'
      });

      // Set up timeout
      const timeoutId = setTimeout(() => {
        timedOut = true;
        child.kill('SIGTERM');

        // Force kill after additional timeout
        setTimeout(() => {
          if (!child.killed) {
            child.kill('SIGKILL');
          }
        }, 5000);
      }, timeout);

      // Capture stdout
      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      // Capture stderr
      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      // Handle process completion
      child.on('close', (exitCode) => {
        clearTimeout(timeoutId);

        const memoryUsage = process.memoryUsage();

        resolve({
          exitCode,
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          timeout: timedOut,
          memoryUsage: memoryUsage.heapUsed,
          signal: child.signalCode
        });
      });

      // Handle process error
      child.on('error', (error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
    });
  }

  /**
   * Prepare execution environment
   * @param {CommandTestDefinition} testDefinition - Test definition
   * @param {Object} options - Execution options
   * @returns {Object} Execution environment
   */
  prepareExecutionEnvironment(testDefinition, options = {}) {
    return {
      workingDirectory: options.workingDirectory || process.cwd(),
      environment: {
        ...testDefinition.metadata.environment,
        ...options.environment,
        TEST_MODE: 'true',
        TEST_ID: testDefinition.id
      },
      timeout: options.timeout || this.timeout,
      cleanup: options.cleanup !== false
    };
  }

  /**
   * Validate execution results against expectations
   * @param {Object} executionResult - Command execution result
   * @param {CommandTestDefinition} testDefinition - Test definition
   * @returns {Object} Validation result
   */
  validateResults(executionResult, testDefinition) {
    const errors = [];
    const warnings = [];

    const expectations = testDefinition.expectations;
    const validation = testDefinition.validation;

    // Validate exit code
    if (expectations.exitCode !== undefined) {
      if (executionResult.exitCode !== expectations.exitCode) {
        errors.push(`Expected exit code ${expectations.exitCode}, got ${executionResult.exitCode}`);
      }
    }

    // Validate stdout
    if (expectations.stdout !== undefined) {
      if (typeof expectations.stdout === 'string') {
        if (!executionResult.stdout.includes(expectations.stdout)) {
          errors.push(`Expected stdout to contain "${expectations.stdout}"`);
        }
      } else if (expectations.stdout instanceof RegExp) {
        if (!expectations.stdout.test(executionResult.stdout)) {
          errors.push(`Expected stdout to match pattern ${expectations.stdout}`);
        }
      }
    }

    // Validate stderr
    if (expectations.stderr !== undefined) {
      if (typeof expectations.stderr === 'string') {
        if (!executionResult.stderr.includes(expectations.stderr)) {
          errors.push(`Expected stderr to contain "${expectations.stderr}"`);
        }
      } else if (expectations.stderr instanceof RegExp) {
        if (!expectations.stderr.test(executionResult.stderr)) {
          errors.push(`Expected stderr to match pattern ${expectations.stderr}`);
        }
      }
    }

    // Validate execution time
    if (expectations.executionTime !== undefined) {
      if (typeof expectations.executionTime === 'number') {
        if (executionResult.executionTime > expectations.executionTime) {
          warnings.push(`Execution time ${executionResult.executionTime}ms exceeds expected ${expectations.executionTime}ms`);
        }
      }
    }

    // Validate against validation rules
    if (validation.maxExecutionTime && executionResult.executionTime > validation.maxExecutionTime) {
      errors.push(`Execution time ${executionResult.executionTime}ms exceeds maximum ${validation.maxExecutionTime}ms`);
    }

    if (validation.maxMemoryUsage && executionResult.memoryUsage > validation.maxMemoryUsage) {
      warnings.push(`Memory usage ${executionResult.memoryUsage} bytes exceeds maximum ${validation.maxMemoryUsage} bytes`);
    }

    // Check for timeout
    if (executionResult.timeout) {
      errors.push('Command execution timed out');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Execute multiple command tests
   * @param {Array<CommandTestDefinition>} testDefinitions - Array of test definitions
   * @param {Object} options - Execution options
   * @returns {Promise<Array>} Array of execution results
   */
  async executeCommands(testDefinitions, options = {}) {
    const results = [];

    for (const testDefinition of testDefinitions) {
      try {
        const result = await this.executeCommand(testDefinition, options);
        results.push(result);
      } catch (error) {
        const errorResult = {
          testId: testDefinition.id,
          testName: testDefinition.name,
          command: testDefinition.getFullCommand(),
          status: TestStatus.FAILED,
          error: error.message,
          executionTime: 0
        };
        results.push(errorResult);
      }
    }

    return results;
  }

  /**
   * Execute commands in parallel
   * @param {Array<CommandTestDefinition>} testDefinitions - Array of test definitions
   * @param {number} concurrency - Maximum concurrent executions
   * @param {Object} options - Execution options
   * @returns {Promise<Array>} Array of execution results
   */
  async executeCommandsParallel(testDefinitions, concurrency = 4, options = {}) {
    const results = [];
    const chunks = this.chunkArray(testDefinitions, concurrency);

    for (const chunk of chunks) {
      const chunkResults = await Promise.allSettled(
        chunk.map(testDefinition => this.executeCommand(testDefinition, options))
      );

      chunkResults.forEach(result => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            status: TestStatus.FAILED,
            error: result.reason.message,
            executionTime: 0
          });
        }
      });
    }

    return results;
  }

  /**
   * Get execution history
   * @param {number} limit - Maximum number of history items
   * @returns {Array} Execution history
   */
  getExecutionHistory(limit = 100) {
    return this.executionHistory.slice(-limit);
  }

  /**
   * Get execution statistics
   * @returns {Object} Execution statistics
   */
  getStatistics() {
    const totalExecutions = this.executionHistory.length;
    const successfulExecutions = this.executionHistory.filter(r => r.status === TestStatus.PASSED).length;
    const failedExecutions = this.executionHistory.filter(r => r.status === TestStatus.FAILED).length;

    const averageExecutionTime = totalExecutions > 0
      ? this.executionHistory.reduce((sum, r) => sum + r.executionTime, 0) / totalExecutions
      : 0;

    const averageMemoryUsage = totalExecutions > 0
      ? this.executionHistory.reduce((sum, r) => sum + (r.metrics.memoryUsage || 0), 0) / totalExecutions
      : 0;

    return {
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      successRate: totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0,
      averageExecutionTime,
      averageMemoryUsage
    };
  }

  /**
   * Clear execution history
   */
  clearHistory() {
    this.executionHistory = [];
    this.logger.info('Cleared execution history');
  }

  /**
   * Split array into chunks
   * @param {Array} array - Array to split
   * @param {number} size - Chunk size
   * @returns {Array} Array of chunks
   */
  chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Create a command test for basic success validation
   * @param {string} command - Command to test
   * @param {Array<string>} args - Command arguments
   * @param {string} name - Test name
   * @returns {CommandTestDefinition} Test definition
   */
  static createSuccessTest(command, args = [], name = null) {
    return CommandTestDefinition.createSuccessTest(command, args, name);
  }

  /**
   * Create a command test for error validation
   * @param {string} command - Command to test
   * @param {Array<string>} args - Command arguments
   * @param {number} expectedExitCode - Expected exit code
   * @param {string} name - Test name
   * @returns {CommandTestDefinition} Test definition
   */
  static createErrorTest(command, args = [], expectedExitCode = 1, name = null) {
    return CommandTestDefinition.createErrorTest(command, args, expectedExitCode, name);
  }

  /**
   * Create a command test for performance validation
   * @param {string} command - Command to test
   * @param {Array<string>} args - Command arguments
   * @param {number} maxExecutionTime - Maximum execution time in ms
   * @param {string} name - Test name
   * @returns {CommandTestDefinition} Test definition
   */
  static createPerformanceTest(command, args = [], maxExecutionTime = 5000, name = null) {
    return CommandTestDefinition.createPerformanceTest(command, args, maxExecutionTime, name);
  }
}

export default CommandExecutor;