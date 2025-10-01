/**
 * CommandResult Model
 *
 * Represents the result of a CLI command execution with detailed metrics,
 * file changes, and validation information.
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * CommandResult Model
 *
 * Comprehensive representation of a command execution result
 * with performance metrics, file system changes, and validation data.
 */
export class CommandResult {
  constructor(options = {}) {
    this.resultId = options.resultId || `result_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.sessionId = options.sessionId || null;
    this.command = options.command || '';
    this.args = options.args || [];
    this.exitCode = options.exitCode || null;
    this.stdout = options.stdout || '';
    this.stderr = options.stderr || '';
    this.executionTime = options.executionTime || 0;
    this.timestamp = options.timestamp || new Date().toISOString();
    this.success = options.success ?? (this.exitCode === 0);
    this.workingDirectory = options.workingDirectory || process.cwd();
    this.environment = options.environment || {};
    this.filesCreated = options.filesCreated || [];
    this.filesModified = options.filesModified || [];
    this.filesDeleted = options.filesDeleted || [];
    this.validationResults = options.validationResults || [];
    this.performanceMetrics = options.performanceMetrics || {};
    this.error = options.error || null;
    this.metadata = options.metadata || {};
    this.tags = options.tags || [];
  }

  /**
   * Create CommandResult from process execution
   */
  static fromProcessExecution(command, args, processResult, options = {}) {
    return new CommandResult({
      command,
      args,
      exitCode: processResult.exitCode,
      stdout: processResult.stdout || '',
      stderr: processResult.stderr || '',
      executionTime: processResult.executionTime || 0,
      success: processResult.success ?? (processResult.exitCode === 0),
      workingDirectory: options.workingDirectory || process.cwd(),
      filesCreated: processResult.filesCreated || [],
      filesModified: processResult.filesModified || [],
      filesDeleted: processResult.filesDeleted || [],
      error: processResult.error,
      ...options
    });
  }

  /**
   * Create CommandResult from error
   */
  static fromError(command, args, error, options = {}) {
    return new CommandResult({
      command,
      args,
      exitCode: -1,
      stdout: '',
      stderr: error.message || 'Unknown error',
      executionTime: 0,
      success: false,
      error: {
        message: error.message,
        stack: error.stack,
        code: error.code,
        type: error.constructor.name
      },
      ...options
    });
  }

  /**
   * Add file changes to the result
   */
  addFileChanges(changes) {
    if (changes.created) {
      this.filesCreated = [...new Set([...this.filesCreated, ...changes.created])];
    }
    if (changes.modified) {
      this.filesModified = [...new Set([...this.filesModified, ...changes.modified])];
    }
    if (changes.deleted) {
      this.filesDeleted = [...new Set([...this.filesDeleted, ...changes.deleted])];
    }
    return this;
  }

  /**
   * Add validation result
   */
  addValidationResult(validation) {
    this.validationResults.push(validation);
    return this;
  }

  /**
   * Add multiple validation results
   */
  addValidationResults(validations) {
    this.validationResults.push(...validations);
    return this;
  }

  /**
   * Add performance metrics
   */
  addPerformanceMetrics(metrics) {
    this.performanceMetrics = {
      ...this.performanceMetrics,
      ...metrics,
      timestamp: new Date().toISOString()
    };
    return this;
  }

  /**
   * Add tag to result
   */
  addTag(tag) {
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
    return this;
  }

  /**
   * Check if command was successful
   */
  isSuccessful() {
    return this.success === true;
  }

  /**
   * Check if command failed
   */
  isFailed() {
    return this.success === false;
  }

  /**
   * Check if command timed out
   */
  isTimeout() {
    return this.error?.type === 'TimeoutError' || this.exitCode === null;
  }

  /**
   * Check if validation passed
   */
  isValidationPassed() {
    if (this.validationResults.length === 0) return true; // No validation means passed
    return this.validationResults.every(v => v.passed);
  }

  /**
   * Get validation summary
   */
  getValidationSummary() {
    const total = this.validationResults.length;
    const passed = this.validationResults.filter(v => v.passed).length;
    const failed = total - passed;

    return {
      total,
      passed,
      failed,
      successRate: total > 0 ? Math.round((passed / total) * 100) : 100
    };
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary() {
    return {
      executionTime: this.executionTime,
      memoryUsage: this.performanceMetrics.memory,
      cpuUsage: this.performanceMetrics.cpu,
      timestamp: this.performanceMetrics.timestamp
    };
  }

  /**
   * Get file operations summary
   */
  getFileOperationsSummary() {
    return {
      created: this.filesCreated.length,
      modified: this.filesModified.length,
      deleted: this.filesDeleted.length,
      total: this.filesCreated.length + this.filesModified.length + this.filesDeleted.length
    };
  }

  /**
   * Get command string representation
   */
  getCommandString() {
    return `${this.command} ${this.args.join(' ')}`;
  }

  /**
   * Get status summary
   */
  getStatusSummary() {
    return {
      success: this.success,
      exitCode: this.exitCode,
      hasError: !!this.error,
      hasOutput: this.stdout.length > 0 || this.stderr.length > 0,
      validationPassed: this.isValidationPassed(),
      hasFileChanges: this.filesCreated.length > 0 || this.filesModified.length > 0 || this.filesDeleted.length > 0
    };
  }

  /**
   * Check if result matches criteria
   */
  matches(criteria) {
    if (criteria.command && !this.command.includes(criteria.command)) return false;
    if (criteria.success !== undefined && this.success !== criteria.success) return false;
    if (criteria.exitCode !== undefined && this.exitCode !== criteria.exitCode) return false;
    if (criteria.tags && !criteria.tags.some(tag => this.tags.includes(tag))) return false;
    if (criteria.minExecutionTime && this.executionTime < criteria.minExecutionTime) return false;
    if (criteria.maxExecutionTime && this.executionTime > criteria.maxExecutionTime) return false;

    return true;
  }

  /**
   * Export result data
   */
  export(format = 'json') {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(this.toJSON(), null, 2);

      case 'summary':
        return this.toSummary();

      case 'csv':
        return this.toCSV();

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Convert to JSON object
   */
  toJSON() {
    return {
      resultId: this.resultId,
      sessionId: this.sessionId,
      command: this.command,
      args: this.args,
      exitCode: this.exitCode,
      stdout: this.stdout,
      stderr: this.stderr,
      executionTime: this.executionTime,
      timestamp: this.timestamp,
      success: this.success,
      workingDirectory: this.workingDirectory,
      environment: this.environment,
      filesCreated: this.filesCreated,
      filesModified: this.filesModified,
      filesDeleted: this.filesDeleted,
      validationResults: this.validationResults,
      performanceMetrics: this.performanceMetrics,
      error: this.error,
      metadata: this.metadata,
      tags: this.tags
    };
  }

  /**
   * Generate summary text
   */
  toSummary() {
    const validationSummary = this.getValidationSummary();
    const fileSummary = this.getFileOperationsSummary();

    return `
# Command Result Summary

**Command**: ${this.getCommandString()}
**Status**: ${this.success ? '✅ SUCCESS' : '❌ FAILED'}
**Exit Code**: ${this.exitCode}
**Execution Time**: ${this.executionTime}ms
**Timestamp**: ${this.timestamp}

## Performance
- **Execution Time**: ${this.executionTime}ms
- **Memory Peak**: ${this.performanceMetrics.memory?.heapUsed || 'N/A'} bytes
- **CPU Usage**: ${this.performanceMetrics.cpu || 'N/A'}%

## File Operations
- **Files Created**: ${fileSummary.created}
- **Files Modified**: ${fileSummary.modified}
- **Files Deleted**: ${fileSummary.deleted}
- **Total Operations**: ${fileSummary.total}

## Validation
- **Total Validations**: ${validationSummary.total}
- **Passed**: ${validationSummary.passed}
- **Failed**: ${validationSummary.failed}
- **Success Rate**: ${validationSummary.successRate}%

## Output
${this.stdout ? `**STDOUT**:\n\`\`\`\n${this.stdout}\n\`\`\`` : 'No stdout output'}
${this.stderr ? `**STDERR**:\n\`\`\`\n${this.stderr}\n\`\`\`` : 'No stderr output'}

${this.error ? `## Error\n**Type**: ${this.error.type}\n**Message**: ${this.error.message}` : ''}
    `.trim();
  }

  /**
   * Generate CSV format
   */
  toCSV() {
    const headers = [
      'Result ID', 'Command', 'Args', 'Exit Code', 'Success',
      'Execution Time (ms)', 'Files Created', 'Files Modified', 'Files Deleted',
      'Validations Total', 'Validations Passed', 'Timestamp'
    ];

    const validationSummary = this.getValidationSummary();
    const fileSummary = this.getFileOperationsSummary();

    const row = [
      this.resultId,
      this.command,
      this.args.join(' '),
      this.exitCode,
      this.success,
      this.executionTime,
      fileSummary.created,
      fileSummary.modified,
      fileSummary.deleted,
      validationSummary.total,
      validationSummary.passed,
      this.timestamp
    ];

    return [headers, row]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Clone the result
   */
  clone() {
    return new CommandResult({
      resultId: this.resultId,
      sessionId: this.sessionId,
      command: this.command,
      args: [...this.args],
      exitCode: this.exitCode,
      stdout: this.stdout,
      stderr: this.stderr,
      executionTime: this.executionTime,
      timestamp: this.timestamp,
      success: this.success,
      workingDirectory: this.workingDirectory,
      environment: { ...this.environment },
      filesCreated: [...this.filesCreated],
      filesModified: [...this.filesModified],
      filesDeleted: [...this.filesDeleted],
      validationResults: [...this.validationResults],
      performanceMetrics: { ...this.performanceMetrics },
      error: this.error ? { ...this.error } : null,
      metadata: { ...this.metadata },
      tags: [...this.tags]
    });
  }

  /**
   * Validate result integrity
   */
  validate() {
    const errors = [];

    if (!this.resultId) {
      errors.push('Result ID is required');
    }

    if (!this.command) {
      errors.push('Command is required');
    }

    if (!Array.isArray(this.args)) {
      errors.push('Args must be an array');
    }

    if (typeof this.executionTime !== 'number' || this.executionTime < 0) {
      errors.push('Execution time must be a non-negative number');
    }

    if (!this.timestamp) {
      errors.push('Timestamp is required');
    }

    if (typeof this.success !== 'boolean') {
      errors.push('Success must be a boolean');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * CommandResult Factory
 * Provides utility methods for creating command results
 */
export class CommandResultFactory {
  /**
   * Create successful result
   */
  static success(command, args, stdout = '', options = {}) {
    return new CommandResult({
      command,
      args,
      exitCode: 0,
      stdout,
      stderr: '',
      success: true,
      ...options
    });
  }

  /**
   * Create failed result
   */
  static failure(command, args, exitCode, stderr = '', options = {}) {
    return new CommandResult({
      command,
      args,
      exitCode,
      stdout: '',
      stderr,
      success: false,
      ...options
    });
  }

  /**
   * Create timeout result
   */
  static timeout(command, args, timeoutMs, options = {}) {
    return new CommandResult({
      command,
      args,
      exitCode: null,
      stdout: '',
      stderr: `Command timed out after ${timeoutMs}ms`,
      success: false,
      error: {
        type: 'TimeoutError',
        message: `Command timed out after ${timeoutMs}ms`
      },
      executionTime: timeoutMs,
      ...options
    });
  }

  /**
   * Create validation-only result
   */
  static validation(command, args, validationResults, options = {}) {
    return new CommandResult({
      command,
      args,
      exitCode: 0,
      stdout: '',
      stderr: '',
      success: validationResults.every(v => v.passed),
      validationResults,
      ...options
    });
  }
}

// Export for use as module
export default CommandResult;