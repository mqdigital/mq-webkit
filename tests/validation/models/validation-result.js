/**
 * ValidationResult Model
 *
 * Represents the result of a validation operation with detailed information
 * about validation rules, outcomes, and recommendations.
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * ValidationResult Model
 *
 * Represents a single validation result with comprehensive information
 * about the validation process, outcome, and recommendations.
 */
export class ValidationResult {
  constructor(options = {}) {
    this.validationId = options.validationId || `val_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.type = options.type || 'unknown';
    this.target = options.target || '';
    this.expected = options.expected || '';
    this.actual = options.actual || '';
    this.passed = options.passed ?? false;
    this.severity = options.severity || 'info';
    this.message = options.message || '';
    this.errorMessage = options.errorMessage || '';
    this.timestamp = options.timestamp || new Date().toISOString();
    this.validator = options.validator || 'system';
    this.validationRule = options.validationRule || null;
    this.context = options.context || {};
    this.metadata = options.metadata || {};
    this.recommendations = options.recommendations || [];
    this.tags = options.tags || [];
    this.relatedValidations = options.relatedValidations || [];
  }

  /**
   * Create ValidationResult from validation rule execution
   */
  static fromRuleExecution(rule, target, actual, context = {}) {
    const passed = ValidationResult.evaluateRule(rule, target, actual);
    const severity = ValidationResult.determineSeverity(rule, passed);
    const message = ValidationResult.generateMessage(rule, target, actual, passed);
    const recommendations = ValidationResult.generateRecommendations(rule, target, actual, passed);

    return new ValidationResult({
      type: rule.type,
      target: `${rule.target} - ${target}`,
      expected: rule.expected,
      actual: ValidationResult.formatActual(actual),
      passed,
      severity,
      message,
      validator: rule.validator || 'rule-engine',
      validationRule: rule,
      context: {
        ...context,
        ruleId: rule.id,
        ruleName: rule.name
      },
      recommendations,
      tags: rule.tags || []
    });
  }

  /**
   * Create ValidationResult from command result validation
   */
  static fromCommandResult(commandResult, validationRules) {
    const results = [];

    validationRules.forEach(rule => {
      const result = ValidationResult.validateCommandResult(rule, commandResult);
      results.push(result);
    });

    return results;
  }

  /**
   * Create ValidationResult from file system validation
   */
  static fromFileSystemValidation(filePath, expectedState, actualState) {
    const passed = ValidationResult.compareFileSystemStates(expectedState, actualState);
    const severity = passed ? 'info' : 'error';
    const message = ValidationResult.generateFileSystemMessage(filePath, expectedState, actualState, passed);

    return new ValidationResult({
      type: 'file_system',
      target: filePath,
      expected: JSON.stringify(expectedState),
      actual: JSON.stringify(actualState),
      passed,
      severity,
      message,
      validator: 'file-system-validator',
      context: {
        filePath,
        expectedState,
        actualState
      }
    });
  }

  /**
   * Create ValidationResult from performance validation
   */
  static fromPerformanceValidation(metric, threshold, actualValue) {
    const passed = ValidationResult.evaluatePerformanceThreshold(metric, threshold, actualValue);
    const severity = passed ? 'info' : 'warning';
    const message = ValidationResult.generatePerformanceMessage(metric, threshold, actualValue, passed);

    return new ValidationResult({
      type: 'performance',
      target: metric,
      expected: JSON.stringify(threshold),
      actual: actualValue.toString(),
      passed,
      severity,
      message,
      validator: 'performance-validator',
      context: {
        metric,
        threshold,
        actualValue
      }
    });
  }

  /**
   * Create ValidationResult from content validation
   */
  static fromContentValidation(content, validationRules) {
    const results = [];

    validationRules.forEach(rule => {
      const result = ValidationResult.validateContent(rule, content);
      results.push(result);
    });

    return results;
  }

  /**
   * Evaluate a validation rule
   */
  static evaluateRule(rule, target, actual) {
    switch (rule.type) {
      case 'exit_code':
        return parseInt(actual) === parseInt(rule.expected);

      case 'output_contains':
        return actual.toString().includes(rule.expected.toString());

      case 'output_matches':
        const regex = new RegExp(rule.expected, rule.flags || 'i');
        return regex.test(actual.toString());

      case 'file_exists':
        return actual === true;

      case 'file_not_exists':
        return actual === false;

      case 'directory_exists':
        return actual === true;

      case 'performance_threshold':
        return ValidationResult.evaluatePerformanceThreshold(rule.metric, rule.threshold, actual);

      case 'custom':
        if (typeof rule.validator === 'function') {
          return rule.validator(target, actual, rule);
        }
        return false;

      default:
        return false;
    }
  }

  /**
   * Determine validation severity
   */
  static determineSeverity(rule, passed) {
    if (passed) {
      return 'info';
    }

    // Use rule-specific severity if provided
    if (rule.severity) {
      return rule.severity;
    }

    // Default severity based on rule type
    switch (rule.type) {
      case 'exit_code':
      case 'file_exists':
      case 'directory_exists':
        return 'error';

      case 'performance_threshold':
        return 'warning';

      case 'output_contains':
      case 'output_matches':
        return 'warning';

      default:
        return 'info';
    }
  }

  /**
   * Generate validation message
   */
  static generateMessage(rule, target, actual, passed) {
    const action = passed ? 'passed' : 'failed';

    switch (rule.type) {
      case 'exit_code':
        return `Exit code validation ${action}: expected ${rule.expected}, got ${actual}`;

      case 'output_contains':
        return `Output contains validation ${action}: expected to contain "${rule.expected}"`;

      case 'output_matches':
        return `Output pattern validation ${action}: expected to match "${rule.expected}"`;

      case 'file_exists':
        return `File existence validation ${action}: ${target}`;

      case 'directory_exists':
        return `Directory existence validation ${action}: ${target}`;

      case 'performance_threshold':
        return `Performance threshold validation ${action}: ${rule.metric} ${actual} vs threshold ${rule.threshold}`;

      default:
        return `Validation ${action}: ${rule.type} - ${target}`;
    }
  }

  /**
   * Generate recommendations based on validation result
   */
  static generateRecommendations(rule, target, actual, passed) {
    if (passed) {
      return [];
    }

    const recommendations = [];

    switch (rule.type) {
      case 'exit_code':
        recommendations.push({
          type: 'investigation',
          message: 'Investigate command failure and check error logs',
          priority: 'high'
        });
        break;

      case 'output_contains':
        recommendations.push({
          type: 'verification',
          message: 'Verify expected output content and command behavior',
          priority: 'medium'
        });
        break;

      case 'file_exists':
        recommendations.push({
          type: 'creation',
          message: 'Ensure file creation process is working correctly',
          priority: 'high'
        });
        break;

      case 'performance_threshold':
        recommendations.push({
          type: 'optimization',
          message: 'Consider optimizing performance or adjusting thresholds',
          priority: 'medium'
        });
        break;
    }

    // Add rule-specific recommendations
    if (rule.recommendations) {
      recommendations.push(...rule.recommendations);
    }

    return recommendations;
  }

  /**
   * Validate command result against rules
   */
  static validateCommandResult(rule, commandResult) {
    let actual, expected;

    switch (rule.type) {
      case 'exit_code':
        actual = commandResult.exitCode;
        expected = rule.expected;
        break;

      case 'output_contains':
        actual = commandResult.stdout;
        expected = rule.expected;
        break;

      case 'output_matches':
        actual = commandResult.stdout;
        expected = rule.expected;
        break;

      case 'execution_time':
        actual = commandResult.executionTime;
        expected = rule.threshold;
        break;

      case 'success_status':
        actual = commandResult.success;
        expected = rule.expected;
        break;

      default:
        actual = commandResult[rule.property];
        expected = rule.expected;
    }

    const passed = ValidationResult.evaluateRule(rule, rule.target, actual);
    const severity = ValidationResult.determineSeverity(rule, passed);
    const message = ValidationResult.generateMessage(rule, rule.target, actual, passed);
    const recommendations = ValidationResult.generateRecommendations(rule, rule.target, actual, passed);

    return new ValidationResult({
      type: rule.type,
      target: `${commandResult.command} ${commandResult.args.join(' ')} - ${rule.type}`,
      expected: expected?.toString() || '',
      actual: actual?.toString() || '',
      passed,
      severity,
      message,
      validator: 'command-validator',
      validationRule: rule,
      context: {
        commandResult,
        ruleId: rule.id,
        ruleName: rule.name
      },
      recommendations
    });
  }

  /**
   * Compare file system states
   */
  static compareFileSystemStates(expected, actual) {
    if (typeof expected === 'boolean' && typeof actual === 'boolean') {
      return expected === actual;
    }

    if (typeof expected === 'object' && typeof actual === 'object') {
      return JSON.stringify(expected) === JSON.stringify(actual);
    }

    return expected === actual;
  }

  /**
   * Generate file system validation message
   */
  static generateFileSystemMessage(filePath, expected, actual, passed) {
    const action = passed ? 'matches' : 'does not match';
    return `File system state for ${filePath} ${action} expected state`;
  }

  /**
   * Evaluate performance threshold
   */
  static evaluatePerformanceThreshold(metric, threshold, actual) {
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

    return actual <= threshold; // Default: actual should be <= threshold
  }

  /**
   * Generate performance validation message
   */
  static generatePerformanceMessage(metric, threshold, actual, passed) {
    const action = passed ? 'passed' : 'failed';
    const thresholdStr = typeof threshold === 'object' ? JSON.stringify(threshold) : threshold.toString();
    return `Performance validation ${action}: ${metric} = ${actual}, threshold = ${thresholdStr}`;
  }

  /**
   * Validate content against rules
   */
  static validateContent(rule, content) {
    let actual = content;

    switch (rule.type) {
      case 'content_exists':
        actual = !!content;
        break;

      case 'content_length':
        actual = content?.length || 0;
        break;

      case 'content_contains':
        actual = content?.includes(rule.expected) || false;
        break;

      case 'content_matches':
        const regex = new RegExp(rule.expected, rule.flags || 'i');
        actual = regex.test(content || '');
        break;

      default:
        actual = content;
    }

    const passed = ValidationResult.evaluateRule(rule, rule.target, actual);
    const severity = ValidationResult.determineSeverity(rule, passed);
    const message = ValidationResult.generateMessage(rule, rule.target, actual, passed);
    const recommendations = ValidationResult.generateRecommendations(rule, rule.target, actual, passed);

    return new ValidationResult({
      type: rule.type,
      target: rule.target,
      expected: rule.expected?.toString() || '',
      actual: actual?.toString() || '',
      passed,
      severity,
      message,
      validator: 'content-validator',
      validationRule: rule,
      context: {
        content,
        ruleId: rule.id,
        ruleName: rule.name
      },
      recommendations
    });
  }

  /**
   * Format actual value for display
   */
  static formatActual(actual) {
    if (actual === null || actual === undefined) {
      return 'null';
    }

    if (typeof actual === 'object') {
      return JSON.stringify(actual);
    }

    return actual.toString();
  }

  /**
   * Check if validation is successful
   */
  isSuccessful() {
    return this.passed === true;
  }

  /**
   * Check if validation failed
   */
  isFailed() {
    return this.passed === false;
  }

  /**
   * Check if validation has errors
   */
  hasErrors() {
    return this.severity === 'error' && !this.passed;
  }

  /**
   * Check if validation has warnings
   */
  hasWarnings() {
    return this.severity === 'warning' && !this.passed;
  }

  /**
   * Get validation summary
   */
  getSummary() {
    return {
      validationId: this.validationId,
      type: this.type,
      target: this.target,
      passed: this.passed,
      severity: this.severity,
      hasRecommendations: this.recommendations.length > 0,
      timestamp: this.timestamp
    };
  }

  /**
   * Add a recommendation
   */
  addRecommendation(recommendation) {
    this.recommendations.push({
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      ...recommendation
    });
    return this;
  }

  /**
   * Add a related validation
   */
  addRelatedValidation(validationId) {
    if (!this.relatedValidations.includes(validationId)) {
      this.relatedValidations.push(validationId);
    }
    return this;
  }

  /**
   * Add a tag
   */
  addTag(tag) {
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
    return this;
  }

  /**
   * Export validation result
   */
  export(format = 'json') {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(this.toJSON(), null, 2);

      case 'summary':
        return this.toSummary();

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Convert to JSON object
   */
  toJSON() {
    return {
      validationId: this.validationId,
      type: this.type,
      target: this.target,
      expected: this.expected,
      actual: this.actual,
      passed: this.passed,
      severity: this.severity,
      message: this.message,
      errorMessage: this.errorMessage,
      timestamp: this.timestamp,
      validator: this.validator,
      validationRule: this.validationRule,
      context: this.context,
      metadata: this.metadata,
      recommendations: this.recommendations,
      tags: this.tags,
      relatedValidations: this.relatedValidations
    };
  }

  /**
   * Generate summary text
   */
  toSummary() {
    const status = this.passed ? '✅ PASSED' : '❌ FAILED';
    const severityIcon = this.getSeverityIcon();

    return `
Validation Result Summary
========================

**ID**: ${this.validationId}
**Type**: ${this.type}
**Target**: ${this.target}
**Status**: ${status} ${severityIcon}
**Severity**: ${this.severity}
**Timestamp**: ${this.timestamp}

**Expected**: ${this.expected}
**Actual**: ${this.actual}

**Message**: ${this.message}

${this.errorMessage ? `**Error**: ${this.errorMessage}` : ''}

**Recommendations**: ${this.recommendations.length}
${this.recommendations.map(rec => `- ${rec.priority}: ${rec.message}`).join('\n')}

**Tags**: ${this.tags.join(', ') || 'none'}
    `.trim();
  }

  /**
   * Get severity icon
   */
  getSeverityIcon() {
    switch (this.severity) {
      case 'error':
        return '🔴';
      case 'warning':
        return '🟡';
      case 'info':
        return '🔵';
      default:
        return '⚪';
    }
  }

  /**
   * Clone the validation result
   */
  clone() {
    return new ValidationResult({
      validationId: this.validationId,
      type: this.type,
      target: this.target,
      expected: this.expected,
      actual: this.actual,
      passed: this.passed,
      severity: this.severity,
      message: this.message,
      errorMessage: this.errorMessage,
      timestamp: this.timestamp,
      validator: this.validator,
      validationRule: this.validationRule ? { ...this.validationRule } : null,
      context: { ...this.context },
      metadata: { ...this.metadata },
      recommendations: this.recommendations.map(rec => ({ ...rec })),
      tags: [...this.tags],
      relatedValidations: [...this.relatedValidations]
    });
  }

  /**
   * Validate result structure
   */
  validate() {
    const errors = [];

    if (!this.validationId) {
      errors.push('Validation ID is required');
    }

    if (!this.type) {
      errors.push('Validation type is required');
    }

    if (!this.target) {
      errors.push('Validation target is required');
    }

    if (this.passed === undefined || this.passed === null) {
      errors.push('Validation passed status is required');
    }

    if (!this.timestamp) {
      errors.push('Validation timestamp is required');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * ValidationResult Factory
 * Provides utility methods for creating validation results
 */
export class ValidationResultFactory {
  /**
   * Create successful result
   */
  static success(type, target, expected, actual, options = {}) {
    return new ValidationResult({
      type,
      target,
      expected,
      actual,
      passed: true,
      severity: 'info',
      ...options
    });
  }

  /**
   * Create failed result
   */
  static failure(type, target, expected, actual, options = {}) {
    return new ValidationResult({
      type,
      target,
      expected,
      actual,
      passed: false,
      severity: 'error',
      ...options
    });
  }

  /**
   * Create warning result
   */
  static warning(type, target, expected, actual, options = {}) {
    return new ValidationResult({
      type,
      target,
      expected,
      actual,
      passed: false,
      severity: 'warning',
      ...options
    });
  }

  /**
   * Create info result
   */
  static info(type, target, expected, actual, options = {}) {
    return new ValidationResult({
      type,
      target,
      expected,
      actual,
      passed: true,
      severity: 'info',
      ...options
    });
  }
}

// Export for use as module
export default ValidationResult;