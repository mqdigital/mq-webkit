/**
 * TestSession Model
 *
 * Represents a test session with metadata, results, and status tracking.
 * Provides structured data model for test session management.
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * TestSession Model
 *
 * Represents a complete test session with lifecycle management,
 * result tracking, and metadata collection.
 */
export class TestSession {
  constructor(options = {}) {
    this.sessionId = options.sessionId || `session_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.testProjectName = options.testProjectName || 'test-webkit-site';
    this.startTime = options.startTime || new Date().toISOString();
    this.endTime = options.endTime || null;
    this.status = options.status || 'running';
    this.testResults = options.testResults || [];
    this.metadata = this.initializeMetadata(options.metadata || {});
    this.summary = options.summary || null;
    this.recommendations = options.recommendations || [];
    this.sessionTags = options.sessionTags || [];
    this.environment = this.captureEnvironment();
  }

  /**
   * Initialize session metadata
   */
  initializeMetadata(customMetadata = {}) {
    return {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      userAgent: process.env.USER_AGENT || 'unknown',
      testRunner: 'vitest',
      createdAt: new Date().toISOString(),
      ...customMetadata
    };
  }

  /**
   * Capture environment information
   */
  captureEnvironment() {
    return {
      cwd: process.cwd(),
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      env: {
        NODE_ENV: process.env.NODE_ENV,
        CI: process.env.CI,
        GITHUB_ACTIONS: process.env.GITHUB_ACTIONS
      },
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage()
    };
  }

  /**
   * Add a test result to the session
   */
  addTestResult(result) {
    const testResult = {
      resultId: result.resultId || `result_${Date.now()}_${uuidv4().slice(0, 8)}`,
      sessionId: this.sessionId,
      timestamp: result.timestamp || new Date().toISOString(),
      command: result.command,
      args: result.args || [],
      exitCode: result.exitCode,
      stdout: result.stdout || '',
      stderr: result.stderr || '',
      executionTime: result.executionTime || 0,
      success: result.success || false,
      workingDirectory: result.workingDirectory || process.cwd(),
      filesCreated: result.filesCreated || [],
      filesModified: result.filesModified || [],
      validationResults: result.validationResults || [],
      performanceMetrics: result.performanceMetrics || {},
      error: result.error || null
    };

    this.testResults.push(testResult);
    this.updateProgress();

    return testResult;
  }

  /**
   * Update session progress based on results
   */
  updateProgress() {
    const totalCommands = this.testResults.length;
    const successfulCommands = this.testResults.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;

    this.progress = {
      totalCommands,
      successfulCommands,
      failedCommands,
      successRate: totalCommands > 0 ? Math.round((successfulCommands / totalCommands) * 100) : 0,
      currentCommand: totalCommands,
      percentage: 100 // Always 100% for in-progress sessions
    };
  }

  /**
   * Complete the session
   */
  complete(options = {}) {
    this.endTime = new Date().toISOString();
    this.status = this.testResults.every(r => r.success) ? 'completed' : 'completed_with_failures';
    this.summary = this.calculateSummary();
    this.recommendations = options.recommendations || this.generateRecommendations();
    this.sessionTags = options.sessionTags || this.sessionTags;

    return this;
  }

  /**
   * Calculate session summary statistics
   */
  calculateSummary() {
    const totalCommands = this.testResults.length;
    const successfulCommands = this.testResults.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;
    const successRate = totalCommands > 0 ? (successfulCommands / totalCommands) * 100 : 0;

    const totalExecutionTime = this.testResults.reduce((sum, r) => sum + (r.executionTime || 0), 0);
    const averageExecutionTime = totalCommands > 0 ? totalExecutionTime / totalCommands : 0;

    const totalFilesCreated = this.testResults.reduce((sum, r) => sum + (r.filesCreated?.length || 0), 0);
    const totalFilesModified = this.testResults.reduce((sum, r) => sum + (r.filesModified?.length || 0), 0);

    // Calculate validation statistics
    let totalValidations = 0;
    let successfulValidations = 0;

    this.testResults.forEach(result => {
      if (result.validationResults) {
        totalValidations += result.validationResults.length;
        successfulValidations += result.validationResults.filter(v => v.passed).length;
      }
    });

    const validationSuccessRate = totalValidations > 0 ? (successfulValidations / totalValidations) * 100 : 100;

    return {
      totalCommands,
      successfulCommands,
      failedCommands,
      successRate: Math.round(successRate * 100) / 100,
      totalExecutionTime,
      averageExecutionTime: Math.round(averageExecutionTime * 100) / 100,
      filesCreated: totalFilesCreated,
      filesModified: totalFilesModified,
      totalValidations,
      successfulValidations,
      validationSuccessRate: Math.round(validationSuccessRate * 100) / 100,
      duration: this.calculateDuration()
    };
  }

  /**
   * Calculate session duration
   */
  calculateDuration() {
    if (!this.startTime || !this.endTime) return null;

    const start = new Date(this.startTime);
    const end = new Date(this.endTime);
    const duration = end - start; // milliseconds

    return {
      milliseconds: duration,
      seconds: Math.floor(duration / 1000) % 60,
      minutes: Math.floor(duration / (1000 * 60)) % 60,
      hours: Math.floor(duration / (1000 * 60 * 60)),
      formatted: `${Math.floor(duration / (1000 * 60 * 60))}h ${Math.floor(duration / (1000 * 60)) % 60}m ${Math.floor(duration / 1000) % 60}s`
    };
  }

  /**
   * Generate recommendations based on test results
   */
  generateRecommendations() {
    const recommendations = [];

    const failedCommands = this.testResults.filter(r => !r.success);
    const slowCommands = this.testResults.filter(r => r.executionTime > 10000);
    const commandsWithErrors = this.testResults.filter(r => r.error);

    if (failedCommands.length > 0) {
      recommendations.push(`Investigate ${failedCommands.length} failed commands`);
    }

    if (slowCommands.length > 0) {
      recommendations.push(`Optimize ${slowCommands.length} slow commands (>10s)`);
    }

    if (commandsWithErrors.length > 0) {
      recommendations.push(`Review ${commandsWithErrors.length} commands with errors`);
    }

    if (this.testResults.length === 0) {
      recommendations.push('No commands were executed during testing');
    }

    if (this.summary?.successRate === 100 && this.testResults.length > 0) {
      recommendations.push('All commands executed successfully - consider expanding test coverage');
    }

    return recommendations;
  }

  /**
   * Get session status information
   */
  getStatus() {
    return {
      sessionId: this.sessionId,
      status: this.status,
      progress: this.progress || this.getCurrentProgress(),
      currentCommand: this.getCurrentCommand(),
      lastUpdate: this.testResults.length > 0 ?
        this.testResults[this.testResults.length - 1].timestamp :
        this.startTime
    };
  }

  /**
   * Get current progress (for in-progress sessions)
   */
  getCurrentProgress() {
    const totalCommands = this.testResults.length;
    const successfulCommands = this.testResults.filter(r => r.success).length;

    return {
      currentCommand: totalCommands,
      totalCommands: totalCommands + (this.status === 'running' ? 1 : 0), // Estimate
      percentage: Math.round((totalCommands / (totalCommands + 1)) * 100)
    };
  }

  /**
   * Get current command being executed
   */
  getCurrentCommand() {
    if (this.status !== 'running') return null;
    if (this.testResults.length === 0) return 'Initializing session...';
    return 'Processing next command...';
  }

  /**
   * Export session data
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
      sessionId: this.sessionId,
      testProjectName: this.testProjectName,
      startTime: this.startTime,
      endTime: this.endTime,
      status: this.status,
      testResults: this.testResults,
      metadata: this.metadata,
      environment: this.environment,
      summary: this.summary,
      recommendations: this.recommendations,
      sessionTags: this.sessionTags,
      progress: this.progress
    };
  }

  /**
   * Generate summary text
   */
  toSummary() {
    const summary = this.summary || {};
    const duration = this.calculateDuration();

    return `
# Test Session Summary

**Session ID**: ${this.sessionId}
**Test Project**: ${this.testProjectName}
**Status**: ${this.status}
**Duration**: ${duration?.formatted || 'N/A'}

## Results
- **Total Commands**: ${summary.totalCommands || 0}
- **Successful Commands**: ${summary.successfulCommands || 0}
- **Failed Commands**: ${summary.failedCommands || 0}
- **Success Rate**: ${summary.successRate || 0}%

## Performance
- **Total Execution Time**: ${summary.totalExecutionTime || 0}ms
- **Average Execution Time**: ${summary.averageExecutionTime || 0}ms

## File Operations
- **Files Created**: ${summary.filesCreated || 0}
- **Files Modified**: ${summary.filesModified || 0}

## Validation
- **Total Validations**: ${summary.totalValidations || 0}
- **Successful Validations**: ${summary.successfulValidations || 0}
- **Validation Success Rate**: ${summary.validationSuccessRate || 0}%

## Recommendations
${(this.recommendations || []).map(r => `- ${r}`).join('\n')}

---
*Generated at ${new Date().toISOString()}*
    `.trim();
  }

  /**
   * Generate CSV format
   */
  toCSV() {
    if (this.testResults.length === 0) {
      return 'No test results available';
    }

    const headers = [
      'Session ID', 'Command', 'Args', 'Exit Code', 'Success',
      'Execution Time (ms)', 'Files Created', 'Files Modified', 'Timestamp'
    ];

    const rows = this.testResults.map(result => [
      this.sessionId,
      result.command,
      result.args.join(' '),
      result.exitCode,
      result.success,
      result.executionTime,
      result.filesCreated?.length || 0,
      result.filesModified?.length || 0,
      result.timestamp
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Clone the session
   */
  clone() {
    return new TestSession({
      sessionId: this.sessionId,
      testProjectName: this.testProjectName,
      startTime: this.startTime,
      endTime: this.endTime,
      status: this.status,
      testResults: [...this.testResults],
      metadata: { ...this.metadata },
      summary: this.summary ? { ...this.summary } : null,
      recommendations: [...this.recommendations],
      sessionTags: [...this.sessionTags]
    });
  }

  /**
   * Validate session integrity
   */
  validate() {
    const errors = [];

    if (!this.sessionId) {
      errors.push('Session ID is required');
    }

    if (!this.testProjectName) {
      errors.push('Test project name is required');
    }

    if (!this.startTime) {
      errors.push('Start time is required');
    }

    if (!['running', 'completed', 'completed_with_failures', 'failed', 'cancelled'].includes(this.status)) {
      errors.push(`Invalid status: ${this.status}`);
    }

    if (this.endTime && new Date(this.endTime) < new Date(this.startTime)) {
      errors.push('End time cannot be before start time');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * Session Factory
 * Provides utility methods for creating sessions
 */
export class TestSessionFactory {
  /**
   * Create a new test session
   */
  static create(options = {}) {
    return new TestSession(options);
  }

  /**
   * Create session from JSON data
   */
  static fromJSON(data) {
    return new TestSession(data);
  }

  /**
   * Create session for specific test type
   */
  static forTestType(testType, options = {}) {
    const defaultOptions = {
      sessionTags: [testType],
      metadata: {
        testType,
        purpose: `Automated testing for ${testType}`
      }
    };

    return new TestSession({ ...defaultOptions, ...options });
  }
}

// Export for use as module
export default TestSession;