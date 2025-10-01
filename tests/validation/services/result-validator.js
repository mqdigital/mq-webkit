/**
 * Result Validation Service
 *
 * Provides comprehensive validation capabilities for command results with
 * advanced rule evaluation, severity assessment, and recommendation generation.
 */

import { v4 as uuidv4 } from 'uuid';
import { ValidationResult } from '../models/validation-result.js';
import { CommandResult } from '../models/command-result.js';

/**
 * Result Validation Service
 *
 * Advanced validation service for command results with comprehensive rule evaluation,
 * severity assessment, and recommendation generation.
 */
export class ResultValidator {
  constructor(options = {}) {
    this.validatorId = options.validatorId || `validator_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.rules = options.rules || this.getDefaultRules();
    this.customRules = options.customRules || [];
    this.enableRecommendations = options.enableRecommendations !== false;
    this.enableSeverityAssessment = options.enableSeverityAssessment !== false;
    this.enablePerformanceValidation = options.enablePerformanceValidation !== false;
    this.enableContentValidation = options.enableContentValidation !== false;
    this.enableFileSystemValidation = options.enableFileSystemValidation !== false;
    this.maxValidationResults = options.maxValidationResults || 100;
    this.logLevel = options.logLevel || 'info';

    // Validation state
    this.validationHistory = [];
    this.validationMetrics = {
      totalValidations: 0,
      passedValidations: 0,
      failedValidations: 0,
      averageValidationTime: 0,
      totalValidationTime: 0
    };

    // Event handlers
    this.eventHandlers = {};
  }

  /**
   * Get default validation rules
   */
  getDefaultRules() {
    return [
      {
        id: 'exit_code_success',
        name: 'Exit Code Success',
        type: 'exit_code',
        description: 'Validate that command exits with code 0',
        expected: '0',
        severity: 'error',
        validator: 'system',
        tags: ['critical', 'execution']
      },
      {
        id: 'execution_time_threshold',
        name: 'Execution Time Threshold',
        type: 'execution_time',
        description: 'Validate command execution time is within acceptable limits',
        threshold: { max: 30000 }, // 30 seconds
        severity: 'warning',
        validator: 'performance',
        tags: ['performance', 'timing']
      },
      {
        id: 'memory_usage_threshold',
        name: 'Memory Usage Threshold',
        type: 'memory_usage',
        description: 'Validate memory usage is within acceptable limits',
        threshold: { max: 100 * 1024 * 1024 }, // 100MB
        severity: 'warning',
        validator: 'performance',
        tags: ['performance', 'memory']
      },
      {
        id: 'output_not_empty',
        name: 'Output Not Empty',
        type: 'output_contains',
        description: 'Validate that command produces some output',
        expected: '',
        severity: 'info',
        validator: 'system',
        tags: ['output', 'basic']
      },
      {
        id: 'no_critical_errors',
        name: 'No Critical Errors',
        type: 'output_contains',
        description: 'Validate that no critical error messages appear in output',
        expected: 'Error|Exception|Failed',
        expectedInverse: true,
        severity: 'error',
        validator: 'error',
        tags: ['critical', 'error']
      }
    ];
  }

  /**
   * Validate a command result
   */
  async validateCommandResult(commandResult, customRules = []) {
    const validationId = `val_${Date.now()}_${uuidv4().slice(0, 8)}`;
    const startTime = Date.now();

    try {
      // Combine default rules with custom rules
      const allRules = [...this.rules, ...this.customRules, ...customRules];

      // Execute all validation rules
      const validationPromises = allRules.map(rule =>
        this.executeValidationRule(rule, commandResult)
      );

      const validationResults = await Promise.all(validationPromises);

      // Create aggregated validation result
      const aggregatedResult = this.aggregateValidationResults(
        validationId,
        commandResult,
        validationResults
      );

      // Update metrics
      this.updateValidationMetrics(aggregatedResult, Date.now() - startTime);

      // Trigger event handlers
      this.triggerEvent('validationCompleted', aggregatedResult);

      return aggregatedResult;

    } catch (error) {
      const errorResult = this.createErrorValidationResult(
        validationId,
        commandResult,
        error
      );

      this.updateValidationMetrics(errorResult, Date.now() - startTime);
      this.triggerEvent('validationError', errorResult);

      return errorResult;
    }
  }

  /**
   * Execute a single validation rule
   */
  async executeValidationRule(rule, commandResult) {
    const startTime = Date.now();

    try {
      let actual, expected, passed;

      switch (rule.type) {
        case 'exit_code':
          actual = commandResult.exitCode?.toString() || '';
          expected = rule.expected?.toString() || '0';
          passed = this.validateExitCode(actual, expected);
          break;

        case 'execution_time':
          actual = commandResult.executionTime || 0;
          expected = rule.threshold || { max: 30000 };
          passed = this.validateExecutionTime(actual, expected);
          break;

        case 'memory_usage':
          actual = commandResult.performanceMetrics?.memory?.delta?.heapUsed || 0;
          expected = rule.threshold || { max: 100 * 1024 * 1024 };
          passed = this.validateMemoryUsage(actual, expected);
          break;

        case 'output_contains':
          actual = commandResult.stdout || '';
          expected = rule.expected || '';
          passed = this.validateOutputContains(actual, expected, rule.expectedInverse);
          break;

        case 'output_matches':
          actual = commandResult.stdout || '';
          expected = rule.expected || '';
          passed = this.validateOutputMatches(actual, expected, rule.flags);
          break;

        case 'file_exists':
          actual = commandResult.filesCreated?.length > 0;
          expected = true;
          passed = this.validateFileExists(actual, expected);
          break;

        case 'success_status':
          actual = commandResult.success;
          expected = rule.expected !== false;
          passed = this.validateSuccessStatus(actual, expected);
          break;

        case 'custom':
          passed = await this.executeCustomValidation(rule, commandResult);
          actual = rule.customActual || 'custom';
          expected = rule.customExpected || 'custom';
          break;

        default:
          passed = false;
          actual = 'unknown';
          expected = 'unknown';
      }

      // Create validation result
      const validationResult = new ValidationResult({
        validationId: uuidv4(),
        type: rule.type,
        target: `${commandResult.command} ${commandResult.args.join(' ')} - ${rule.name}`,
        expected: expected.toString(),
        actual: actual.toString(),
        passed,
        severity: rule.severity || 'info',
        message: this.generateValidationMessage(rule, commandResult, actual, passed),
        validator: rule.validator || 'system',
        validationRule: rule,
        context: {
          commandResult: commandResult.toJSON(),
          ruleId: rule.id,
          ruleName: rule.name,
          executionTime: Date.now() - startTime
        }
      });

      // Add recommendations if enabled
      if (this.enableRecommendations && !passed) {
        const recommendations = this.generateRecommendations(rule, commandResult, actual);
        validationResult.recommendations = recommendations;
      }

      return validationResult;

    } catch (error) {
      return new ValidationResult({
        validationId: uuidv4(),
        type: rule.type,
        target: `${commandResult.command} ${commandResult.args.join(' ')} - ${rule.name}`,
        expected: rule.expected?.toString() || '',
        actual: 'error',
        passed: false,
        severity: 'error',
        message: `Validation rule execution failed: ${error.message}`,
        validator: rule.validator || 'system',
        validationRule: rule,
        context: {
          commandResult: commandResult.toJSON(),
          ruleId: rule.id,
          ruleName: rule.name,
          error: error.message
        }
      });
    }
  }

  /**
   * Validate exit code
   */
  validateExitCode(actual, expected) {
    return parseInt(actual) === parseInt(expected);
  }

  /**
   * Validate execution time
   */
  validateExecutionTime(actual, threshold) {
    if (typeof threshold === 'object') {
      if (threshold.max !== undefined) {
        return actual <= threshold.max;
      }
      if (threshold.min !== undefined) {
        return actual >= threshold.min;
      }
      if (threshold.equals !== undefined) {
        return actual === threshold.equals;
      }
    }
    return actual <= threshold;
  }

  /**
   * Validate memory usage
   */
  validateMemoryUsage(actual, threshold) {
    if (typeof threshold === 'object') {
      if (threshold.max !== undefined) {
        return actual <= threshold.max;
      }
      if (threshold.min !== undefined) {
        return actual >= threshold.min;
      }
      if (threshold.equals !== undefined) {
        return actual === threshold.equals;
      }
    }
    return actual <= threshold;
  }

  /**
   * Validate output contains
   */
  validateOutputContains(actual, expected, inverse = false) {
    if (!expected) {
      return actual.length > 0;
    }

    const contains = actual.includes(expected);
    return inverse ? !contains : contains;
  }

  /**
   * Validate output matches
   */
  validateOutputMatches(actual, expected, flags = 'i') {
    try {
      const regex = new RegExp(expected, flags);
      return regex.test(actual);
    } catch (error) {
      return false;
    }
  }

  /**
   * Validate file exists
   */
  validateFileExists(actual, expected) {
    return actual === expected;
  }

  /**
   * Validate success status
   */
  validateSuccessStatus(actual, expected) {
    return actual === expected;
  }

  /**
   * Execute custom validation
   */
  async executeCustomValidation(rule, commandResult) {
    if (typeof rule.validator === 'function') {
      return await rule.validator(commandResult, rule);
    }

    if (rule.customLogic) {
      return this.executeCustomLogic(rule.customLogic, commandResult);
    }

    return false;
  }

  /**
   * Execute custom logic
   */
  async executeCustomLogic(logic, commandResult) {
    // Create a safe execution context
    const context = {
      result: commandResult,
      stdout: commandResult.stdout,
      stderr: commandResult.stderr,
      exitCode: commandResult.exitCode,
      executionTime: commandResult.executionTime,
      filesCreated: commandResult.filesCreated,
      filesModified: commandResult.filesModified,
      performance: commandResult.performanceMetrics
    };

    try {
      // Use Function constructor for safe execution
      const func = new Function('context', logic);
      return await func(context);
    } catch (error) {
      this.log('error', `Custom logic execution failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Generate validation message
   */
  generateValidationMessage(rule, commandResult, actual, passed) {
    const action = passed ? 'passed' : 'failed';
    const commandString = `${commandResult.command} ${commandResult.args.join(' ')}`;

    switch (rule.type) {
      case 'exit_code':
        return `Exit code validation ${action}: expected ${rule.expected}, got ${actual} for ${commandString}`;

      case 'execution_time':
        const thresholdStr = typeof rule.threshold === 'object'
          ? JSON.stringify(rule.threshold)
          : rule.threshold.toString();
        return `Execution time validation ${action}: ${actual}ms vs threshold ${thresholdStr} for ${commandString}`;

      case 'memory_usage':
        const memoryThresholdStr = typeof rule.threshold === 'object'
          ? JSON.stringify(rule.threshold)
          : rule.threshold.toString();
        return `Memory usage validation ${action}: ${actual} bytes vs threshold ${memoryThresholdStr} for ${commandString}`;

      case 'output_contains':
        return `Output contains validation ${action}: expected to ${rule.expectedInverse ? 'not contain' : 'contain'} "${rule.expected}" for ${commandString}`;

      case 'output_matches':
        return `Output pattern validation ${action}: expected to match "${rule.expected}" for ${commandString}`;

      case 'file_exists':
        return `File existence validation ${action}: expected ${rule.expected}, got ${actual} for ${commandString}`;

      case 'success_status':
        return `Success status validation ${action}: expected ${rule.expected}, got ${actual} for ${commandString}`;

      case 'custom':
        return `Custom validation ${action}: ${rule.name} for ${commandString}`;

      default:
        return `Validation ${action}: ${rule.type} - ${rule.name} for ${commandString}`;
    }
  }

  /**
   * Generate recommendations
   */
  generateRecommendations(rule, commandResult, actual) {
    const recommendations = [];

    switch (rule.type) {
      case 'exit_code':
        recommendations.push({
          type: 'investigation',
          message: 'Investigate command failure and check error logs for details',
          priority: 'high'
        });
        break;

      case 'execution_time':
        recommendations.push({
          type: 'optimization',
          message: 'Consider optimizing command performance or adjusting timeout thresholds',
          priority: 'medium'
        });
        break;

      case 'memory_usage':
        recommendations.push({
          type: 'optimization',
          message: 'Consider optimizing memory usage or checking for memory leaks',
          priority: 'medium'
        });
        break;

      case 'output_contains':
        recommendations.push({
          type: 'verification',
          message: 'Verify expected output content and command behavior',
          priority: 'low'
        });
        break;

      case 'file_exists':
        recommendations.push({
          type: 'investigation',
          message: 'Check file creation process and permissions',
          priority: 'high'
        });
        break;

      case 'custom':
        if (rule.recommendations) {
          recommendations.push(...rule.recommendations);
        }
        break;
    }

    return recommendations;
  }

  /**
   * Aggregate validation results
   */
  aggregateValidationResults(validationId, commandResult, validationResults) {
    const passedValidations = validationResults.filter(v => v.passed);
    const failedValidations = validationResults.filter(v => !v.passed);
    const errorValidations = validationResults.filter(v => v.severity === 'error' && !v.passed);
    const warningValidations = validationResults.filter(v => v.severity === 'warning' && !v.passed);

    return {
      validationId,
      commandResult,
      validationResults,
      summary: {
        total: validationResults.length,
        passed: passedValidations.length,
        failed: failedValidations.length,
        errors: errorValidations.length,
        warnings: warningValidations.length,
        successRate: (passedValidations.length / validationResults.length) * 100
      },
      overallSuccess: errorValidations.length === 0,
      timestamp: new Date().toISOString(),
      validatorId: this.validatorId
    };
  }

  /**
   * Create error validation result
   */
  createErrorValidationResult(validationId, commandResult, error) {
    return {
      validationId,
      commandResult,
      validationResults: [],
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        errors: 0,
        warnings: 0,
        successRate: 0
      },
      overallSuccess: false,
      error: error.message,
      timestamp: new Date().toISOString(),
      validatorId: this.validatorId
    };
  }

  /**
   * Update validation metrics
   */
  updateValidationMetrics(result, validationTime) {
    this.validationMetrics.totalValidations++;
    this.validationMetrics.totalValidationTime += validationTime;

    if (result.overallSuccess) {
      this.validationMetrics.passedValidations++;
    } else {
      this.validationMetrics.failedValidations++;
    }

    this.validationMetrics.averageValidationTime =
      this.validationMetrics.totalValidationTime / this.validationMetrics.totalValidations;

    // Add to history
    this.validationHistory.push({
      timestamp: new Date().toISOString(),
      validationId: result.validationId,
      overallSuccess: result.overallSuccess,
      validationTime,
      summary: result.summary
    });

    // Keep only recent history
    if (this.validationHistory.length > this.maxValidationResults) {
      this.validationHistory = this.validationHistory.slice(-this.maxValidationResults);
    }
  }

  /**
   * Validate multiple command results
   */
  async validateMultipleResults(commandResults, options = {}) {
    const batchId = uuidv4();
    const results = [];
    const errors = [];

    // Determine concurrency level
    const maxConcurrency = options.maxConcurrency || 5;
    const batches = [];

    for (let i = 0; i < commandResults.length; i += maxConcurrency) {
      batches.push(commandResults.slice(i, i + maxConcurrency));
    }

    // Process batches
    for (const batch of batches) {
      const batchPromises = batch.map(result =>
        this.validateCommandResult(result, options.customRules)
      );

      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        errors.push(error);
        this.log('error', `Batch validation error: ${error.message}`);
      }
    }

    return {
      batchId,
      totalResults: commandResults.length,
      successfulValidations: results.filter(r => r.overallSuccess).length,
      failedValidations: results.filter(r => !r.overallSuccess).length,
      results,
      errors,
      executionTime: results.reduce((sum, r) => sum + (r.validationTime || 0), 0)
    };
  }

  /**
   * Add custom validation rule
   */
  addCustomRule(rule) {
    if (!rule.id) {
      rule.id = `custom_${Date.now()}_${uuidv4().slice(0, 8)}`;
    }

    this.customRules.push(rule);
    this.log('info', `Added custom validation rule: ${rule.name || rule.id}`);
    return rule.id;
  }

  /**
   * Remove custom validation rule
   */
  removeCustomRule(ruleId) {
    const index = this.customRules.findIndex(r => r.id === ruleId);
    if (index > -1) {
      const removed = this.customRules.splice(index, 1)[0];
      this.log('info', `Removed custom validation rule: ${removed.name || removed.id}`);
      return true;
    }
    return false;
  }

  /**
   * Get validation statistics
   */
  getStatistics() {
    const recentHistory = this.validationHistory.slice(-100);

    return {
      validatorId: this.validatorId,
      metrics: { ...this.validationMetrics },
      recent: {
        totalValidations: recentHistory.length,
        averageValidationTime: recentHistory.length > 0
          ? recentHistory.reduce((sum, h) => sum + h.validationTime, 0) / recentHistory.length
          : 0,
        successRate: recentHistory.length > 0
          ? (recentHistory.filter(h => h.overallSuccess).length / recentHistory.length) * 100
          : 0
      },
      rules: {
        total: this.rules.length + this.customRules.length,
        default: this.rules.length,
        custom: this.customRules.length
      },
      uptime: process.uptime()
    };
  }

  /**
   * Get validation history
   */
  getValidationHistory(options = {}) {
    let history = [...this.validationHistory];

    // Apply filters
    if (options.overallSuccess !== undefined) {
      history = history.filter(h => h.overallSuccess === options.overallSuccess);
    }

    if (options.limit) {
      history = history.slice(-options.limit);
    }

    return history;
  }

  /**
   * Export validation results
   */
  exportValidationResults(results, format = 'json') {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(results, null, 2);

      case 'summary':
        return this.generateValidationSummary(results);

      case 'csv':
        return this.generateValidationCSV(results);

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Generate validation summary
   */
  generateValidationSummary(results) {
    const total = results.length;
    const successful = results.filter(r => r.overallSuccess).length;
    const failed = total - successful;
    const successRate = total > 0 ? (successful / total) * 100 : 0;

    return `
Validation Summary
===================

Total Validations: ${total}
Successful: ${successful}
Failed: ${failed}
Success Rate: ${successRate.toFixed(2)}%

Average Validation Time: ${this.validationMetrics.averageValidationTime.toFixed(2)}ms
Total Validations: ${this.validationMetrics.totalValidations}

Recent Performance (last 100):
- Success Rate: ${this.getStatistics().recent.successRate.toFixed(2)}%
- Avg Validation Time: ${this.getStatistics().recent.averageValidationTime.toFixed(2)}ms
    `.trim();
  }

  /**
   * Generate validation CSV
   */
  generateValidationCSV(results) {
    const headers = [
      'Validation ID',
      'Command',
      'Args',
      'Overall Success',
      'Total Rules',
      'Passed Rules',
      'Failed Rules',
      'Errors',
      'Warnings',
      'Success Rate',
      'Timestamp'
    ];

    const rows = results.map(result => [
      result.validationId,
      result.commandResult.command,
      result.commandResult.args.join(' '),
      result.overallSuccess,
      result.summary.total,
      result.summary.passed,
      result.summary.failed,
      result.summary.errors,
      result.summary.warnings,
      result.summary.successRate.toFixed(2),
      result.timestamp
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  /**
   * Health check
   */
  async healthCheck() {
    const health = {
      validatorId: this.validatorId,
      status: 'healthy',
      checks: {},
      timestamp: new Date().toISOString()
    };

    // Check validation metrics
    health.checks.metrics = {
      totalValidations: this.validationMetrics.totalValidations,
      successRate: this.validationMetrics.totalValidations > 0
        ? (this.validationMetrics.passedValidations / this.validationMetrics.totalValidations) * 100
        : 0,
      averageValidationTime: this.validationMetrics.averageValidationTime
    };

    // Check rules
    health.checks.rules = {
      total: this.rules.length + this.customRules.length,
      default: this.rules.length,
      custom: this.customRules.length
    };

    // Check performance
    health.checks.performance = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      validationHistorySize: this.validationHistory.length
    };

    return health;
  }

  /**
   * Reset validator state
   */
  reset() {
    this.validationHistory = [];
    this.validationMetrics = {
      totalValidations: 0,
      passedValidations: 0,
      failedValidations: 0,
      averageValidationTime: 0,
      totalValidationTime: 0
    };

    this.log('info', 'Validator state reset');
  }

  /**
   * Log message
   */
  log(level, message, data = {}) {
    if (this.logLevel === 'debug' || level === 'error') {
      const timestamp = new Date().toISOString();
      const logEntry = {
        timestamp,
        level,
        message,
        validatorId: this.validatorId,
        data
      };

      console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data);
      this.triggerEvent('log', logEntry);
    }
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
}

/**
 * ResultValidator Factory
 */
export function createResultValidator(options = {}) {
  return new ResultValidator(options);
}

// Export for use as module
export default ResultValidator;