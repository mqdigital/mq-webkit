/**
 * CLI Validation Framework
 *
 * Comprehensive framework for validating WebKit CLI functionality through systematic testing.
 * Provides test orchestration, command execution, result validation, and reporting.
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * CLI Command Executor
 * Executes WebKit CLI commands and captures comprehensive results
 */
export class CLICommandExecutor {
  constructor(workingDirectory = process.cwd()) {
    this.workingDirectory = workingDirectory;
    this.defaultTimeout = 30000; // 30 seconds
    this.executionHistory = [];
  }

  /**
   * Execute a CLI command with arguments
   */
  async executeCommand(command, args = [], options = {}) {
    const {
      timeout = this.defaultTimeout,
      workingDirectory = this.workingDirectory,
      env = {},
      captureOutput = true,
      captureMetrics = true
    } = options;

    const executionId = uuidv4();
    const startTime = Date.now();
    const startMemory = process.memoryUsage();

    return new Promise((resolve, reject) => {
      console.log(`🚀 Executing: ${command} ${args.join(' ')}`);

      const child = spawn(command, args, {
        cwd: workingDirectory,
        env: { ...process.env, ...env },
        stdio: captureOutput ? 'pipe' : 'inherit'
      });

      let stdout = '';
      let stderr = '';
      const outputLines = [];

      if (captureOutput) {
        child.stdout?.on('data', (data) => {
          const output = data.toString();
          stdout += output;
          outputLines.push(...output.split('\n').filter(line => line.trim()));
        });

        child.stderr?.on('data', (data) => {
          const output = data.toString();
          stderr += output;
          outputLines.push(...output.split('\n').filter(line => line.trim()));
        });
      }

      const timeoutId = setTimeout(() => {
        child.kill('SIGTERM');
        const executionTime = Date.now() - startTime;
        reject(new Error(`Command timed out after ${timeout}ms`));
      }, timeout);

      child.on('close', (code) => {
        clearTimeout(timeoutId);
        const executionTime = Date.now() - startTime;
        const endMemory = process.memoryUsage();

        const result = {
          executionId,
          command,
          args,
          exitCode: code,
          stdout: captureOutput ? stdout : '',
          stderr: captureOutput ? stderr : '',
          executionTime,
          timestamp: new Date().toISOString(),
          success: code === 0,
          workingDirectory,
          outputLines: captureOutput ? outputLines : [],
          metrics: captureMetrics ? {
            memoryUsage: {
              start: startMemory,
              end: endMemory,
              delta: {
                heapUsed: endMemory.heapUsed - startMemory.heapUsed,
                heapTotal: endMemory.heapTotal - startMemory.heapTotal,
                external: endMemory.external - startMemory.external
              }
            },
            performance: {
              executionTime,
              throughput: outputLines.length / (executionTime / 1000), // lines per second
              efficiency: code === 0 ? 1 : 0 // success ratio
            }
          } : undefined
        };

        // Store in execution history
        this.executionHistory.push(result);

        console.log(`✅ Command completed in ${executionTime}ms with exit code ${code}`);
        resolve(result);
      });

      child.on('error', (error) => {
        clearTimeout(timeoutId);
        const executionTime = Date.now() - startTime;
        const errorResult = {
          executionId,
          command,
          args,
          exitCode: -1,
          stdout: '',
          stderr: error.message,
          executionTime,
          timestamp: new Date().toISOString(),
          success: false,
          workingDirectory,
          error: {
            type: error.constructor.name,
            message: error.message,
            stack: error.stack
          }
        };

        this.executionHistory.push(errorResult);
        reject(error);
      });
    });
  }

  /**
   * Execute a WebKit CLI command
   */
  async executeWebKitCommand(args, options = {}) {
    return this.executeCommand('webkit', args, options);
  }

  /**
   * Execute multiple commands in sequence
   */
  async executeCommands(commands) {
    const results = [];

    for (const command of commands) {
      try {
        const result = await this.executeCommand(command.command, command.args, command.options);
        results.push(result);
      } catch (error) {
        results.push({
          executionId: uuidv4(),
          command: command.command,
          args: command.args,
          exitCode: -1,
          stdout: '',
          stderr: error.message,
          executionTime: 0,
          timestamp: new Date().toISOString(),
          success: false,
          error: {
            type: error.constructor.name,
            message: error.message,
            stack: error.stack
          }
        });
      }
    }

    return results;
  }

  /**
   * Execute commands in parallel
   */
  async executeCommandsParallel(commands) {
    const promises = commands.map(async (command) => {
      try {
        return await this.executeCommand(command.command, command.args, command.options);
      } catch (error) {
        return {
          executionId: uuidv4(),
          command: command.command,
          args: command.args,
          exitCode: -1,
          stdout: '',
          stderr: error.message,
          executionTime: 0,
          timestamp: new Date().toISOString(),
          success: false,
          error: {
            type: error.constructor.name,
            message: error.message,
            stack: error.stack
          }
        };
      }
    });

    return Promise.all(promises);
  }

  /**
   * Get execution statistics
   */
  getExecutionStats() {
    if (this.executionHistory.length === 0) {
      return null;
    }

    const totalCommands = this.executionHistory.length;
    const successfulCommands = this.executionHistory.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;

    const totalExecutionTime = this.executionHistory.reduce((sum, r) => sum + r.executionTime, 0);
    const averageExecutionTime = totalExecutionTime / totalCommands;

    const commandsByType = {};
    this.executionHistory.forEach(result => {
      const commandKey = result.command;
      if (!commandsByType[commandKey]) {
        commandsByType[commandKey] = { count: 0, success: 0, totalTime: 0 };
      }
      commandsByType[commandKey].count++;
      if (result.success) commandsByType[commandKey].success++;
      commandsByType[commandKey].totalTime += result.executionTime;
    });

    return {
      totalCommands,
      successfulCommands,
      failedCommands,
      successRate: (successfulCommands / totalCommands) * 100,
      totalExecutionTime,
      averageExecutionTime,
      commandsByType,
      lastExecution: this.executionHistory[this.executionHistory.length - 1]?.timestamp
    };
  }

  /**
   * Clear execution history
   */
  clearHistory() {
    this.executionHistory = [];
  }
}

/**
 * File System Validator
 * Validates file creation and modification
 */
export class FileSystemValidator {
  constructor(baseDirectory = process.cwd()) {
    this.baseDirectory = baseDirectory;
    this.fileSnapshot = new Map();
  }

  /**
   * Take a snapshot of current file system state
   */
  async takeSnapshot() {
    console.log('📸 Taking file system snapshot...');

    const snapshot = new Map();

    const scanDirectory = async (dir) => {
      const items = await fs.promises.readdir(dir, { withFileTypes: true });

      for (const item of items) {
        const fullPath = path.join(dir, item.name);
        const relativePath = path.relative(this.baseDirectory, fullPath);

        if (item.isDirectory()) {
          await scanDirectory(fullPath);
        } else {
          const stats = await fs.promises.stat(fullPath);
          snapshot.set(relativePath, {
            size: stats.size,
            mtime: stats.mtime,
            exists: true
          });
        }
      }
    };

    try {
      await scanDirectory(this.baseDirectory);
      this.fileSnapshot = snapshot;
      console.log(`✅ Snapshot taken: ${snapshot.size} files`);
    } catch (error) {
      console.error('❌ Failed to take snapshot:', error.message);
    }
  }

  /**
   * Compare current state with snapshot to find changes
   */
  async getChanges() {
    console.log('🔍 Detecting file system changes...');

    const changes = {
      created: [],
      modified: [],
      deleted: []
    };

    const currentFiles = new Map();

    // Scan current directory
    const scanDirectory = async (dir) => {
      const items = await fs.promises.readdir(dir, { withFileTypes: true });

      for (const item of items) {
        const fullPath = path.join(dir, item.name);
        const relativePath = path.relative(this.baseDirectory, fullPath);

        if (item.isDirectory()) {
          await scanDirectory(fullPath);
        } else {
          const stats = await fs.promises.stat(fullPath);
          currentFiles.set(relativePath, {
            size: stats.size,
            mtime: stats.mtime,
            exists: true
          });
        }
      }
    };

    try {
      await scanDirectory(this.baseDirectory);

      // Check for created and modified files
      for (const [filePath, currentInfo] of currentFiles) {
        const snapshotInfo = this.fileSnapshot.get(filePath);

        if (!snapshotInfo) {
          changes.created.push(filePath);
        } else if (currentInfo.mtime > snapshotInfo.mtime || currentInfo.size !== snapshotInfo.size) {
          changes.modified.push(filePath);
        }
      }

      // Check for deleted files
      for (const [filePath] of this.fileSnapshot) {
        if (!currentFiles.has(filePath)) {
          changes.deleted.push(filePath);
        }
      }

      console.log(`📊 Changes detected: ${changes.created.length} created, ${changes.modified.length} modified, ${changes.deleted.length} deleted`);
      return changes;

    } catch (error) {
      console.error('❌ Failed to detect changes:', error.message);
      return changes;
    }
  }

  /**
   * Validate specific files exist
   */
  async validateFilesExist(filePaths) {
    const results = [];

    for (const filePath of filePaths) {
      const fullPath = path.join(this.baseDirectory, filePath);
      const exists = await fs.promises.access(fullPath).then(() => true).catch(() => false);

      results.push({
        filePath,
        fullPath,
        exists,
        validation: exists ? 'PASS' : 'FAIL'
      });
    }

    return results;
  }
}

/**
 * CLI Test Validator
 * Comprehensive validation framework for WebKit CLI testing
 */
export class CLITestValidator {
  constructor(options = {}) {
    this.executor = new CLICommandExecutor(options.workingDirectory);
    this.fileValidator = new FileSystemValidator(options.workingDirectory);
    this.testResults = [];
    this.currentSession = null;
    this.validationRules = new Map();
    this.performanceThresholds = {
      maxExecutionTime: 30000,
      maxMemoryUsage: 100 * 1024 * 1024, // 100MB
      warningExecutionTime: 10000,
      warningMemoryUsage: 50 * 1024 * 1024 // 50MB
    };
  }

  /**
   * Start a new test session
   */
  async startSession(sessionInfo = {}) {
    const sessionId = sessionInfo.sessionId || `session_${Date.now()}_${uuidv4().slice(0, 8)}`;
    const testProjectName = sessionInfo.testProjectName || 'test-webkit-site';

    this.currentSession = {
      sessionId,
      testProjectName,
      startTime: new Date().toISOString(),
      status: 'running',
      testResults: [],
      metadata: {
        environment: {
          nodeVersion: process.version,
          platform: process.platform,
          arch: process.arch,
          cwd: process.cwd()
        },
        configuration: sessionInfo.configuration || {},
        tags: sessionInfo.tags || []
      }
    };

    console.log(`🧪 Starting test session: ${sessionId}`);
    console.log(`📁 Test project: ${testProjectName}`);

    // Take initial file system snapshot
    await this.fileValidator.takeSnapshot();

    // Clear execution history
    this.executor.clearHistory();

    return this.currentSession;
  }

  /**
   * Execute and validate a single command
   */
  async executeAndValidateCommand(command, args, validationRules = []) {
    if (!this.currentSession) {
      throw new Error('No active test session. Call startSession() first.');
    }

    console.log(`\n🔧 Executing: ${command} ${args.join(' ')}`);

    // Execute command
    const result = await this.executor.executeCommand(command, args);

    // Get file system changes
    const fileChanges = await this.fileValidator.getChanges();
    result.filesCreated = fileChanges.created;
    result.filesModified = fileChanges.modified;
    result.filesDeleted = fileChanges.deleted;

    // Validate results
    const validationResult = await this.validateCommandResult(result, validationRules);

    // Enhanced validation with performance analysis
    const performanceAnalysis = this.analyzePerformance(result);

    // Store result
    const enhancedResult = {
      ...result,
      validationResult,
      performanceAnalysis,
      fileChanges,
      testSessionId: this.currentSession.sessionId,
      timestamp: new Date().toISOString()
    };

    this.testResults.push(enhancedResult);
    this.currentSession.testResults.push(enhancedResult.executionId || `${command}_${Date.now()}`);

    return {
      commandResult: enhancedResult,
      validationResult,
      fileChanges,
      performanceAnalysis
    };
  }

  /**
   * Execute and validate a WebKit CLI command
   */
  async executeAndValidateWebKitCommand(args, validationRules = []) {
    return this.executeAndValidateCommand('webkit', args, validationRules);
  }

  /**
   * Validate command result against rules
   */
  async validateCommandResult(result, validationRules) {
    const validations = [];

    // Default validations
    const defaultRules = [
      {
        type: 'exit_code',
        expected: 0,
        actual: result.exitCode,
        passed: result.exitCode === 0
      },
      {
        type: 'execution_time',
        expected: '< 30000ms',
        actual: `${result.executionTime}ms`,
        passed: result.executionTime < this.performanceThresholds.maxExecutionTime
      },
      {
        type: 'memory_usage',
        expected: '< 100MB',
        actual: result.metrics ? `${Math.round(result.metrics.memoryUsage.delta.heapUsed / 1024 / 1024)}MB` : 'N/A',
        passed: result.metrics ? result.metrics.memoryUsage.delta.heapUsed < this.performanceThresholds.maxMemoryUsage : true
      },
      {
        type: 'output_validity',
        expected: 'has_output',
        actual: result.stdout.length > 0 ? 'has_output' : 'no_output',
        passed: result.stdout.length > 0 || result.stderr.length === 0
      }
    ];

    const allRules = [...defaultRules, ...validationRules];

    for (const rule of allRules) {
      const validation = {
        validationId: `val_${uuidv4().slice(0, 8)}`,
        type: rule.type,
        target: rule.target || `${result.command} ${result.args.join(' ')}`,
        expected: rule.expected.toString(),
        actual: rule.actual !== undefined ? rule.actual.toString() : 'N/A',
        passed: rule.passed,
        timestamp: new Date().toISOString(),
        severity: rule.severity || (rule.passed ? 'info' : 'error')
      };

      if (!rule.passed && rule.errorMessage) {
        validation.errorMessage = rule.errorMessage;
      }

      validations.push(validation);
    }

    return validations;
  }

  /**
   * Analyze performance metrics
   */
  analyzePerformance(result) {
    const analysis = {
      overall: 'good',
      issues: [],
      warnings: [],
      metrics: {
        executionTime: result.executionTime,
        memoryDelta: result.metrics?.memoryUsage?.delta?.heapUsed || 0,
        throughput: result.metrics?.performance?.throughput || 0
      }
    };

    // Check execution time
    if (result.executionTime > this.performanceThresholds.maxExecutionTime) {
      analysis.overall = 'poor';
      analysis.issues.push({
        type: 'execution_time',
        message: `Execution time ${result.executionTime}ms exceeds threshold ${this.performanceThresholds.maxExecutionTime}ms`
      });
    } else if (result.executionTime > this.performanceThresholds.warningExecutionTime) {
      analysis.overall = 'warning';
      analysis.warnings.push({
        type: 'execution_time',
        message: `Execution time ${result.executionTime}ms approaches warning threshold ${this.performanceThresholds.warningExecutionTime}ms`
      });
    }

    // Check memory usage
    const memoryDelta = result.metrics?.memoryUsage?.delta?.heapUsed || 0;
    if (memoryDelta > this.performanceThresholds.maxMemoryUsage) {
      analysis.overall = analysis.overall === 'good' ? 'warning' : analysis.overall;
      analysis.warnings.push({
        type: 'memory_usage',
        message: `Memory usage ${Math.round(memoryDelta / 1024 / 1024)}MB exceeds threshold ${Math.round(this.performanceThresholds.maxMemoryUsage / 1024 / 1024)}MB`
      });
    }

    // Check output efficiency
    const throughput = result.metrics?.performance?.throughput || 0;
    if (throughput < 10 && result.executionTime > 1000) {
      analysis.warnings.push({
        type: 'throughput',
        message: `Low throughput: ${throughput.toFixed(2)} lines/second`
      });
    }

    return analysis;
  }

  /**
   * Complete the test session and generate report
   */
  async completeSession() {
    if (!this.currentSession) {
      throw new Error('No active test session to complete.');
    }

    this.currentSession.endTime = new Date().toISOString();

    // Determine session status
    const allSuccessful = this.testResults.every(r => r.success);
    const hasIssues = this.testResults.some(r =>
      r.performanceAnalysis?.issues?.length > 0 ||
      r.validationResult?.some(v => !v.passed)
    );

    if (allSuccessful && !hasIssues) {
      this.currentSession.status = 'completed';
    } else if (allSuccessful && hasIssues) {
      this.currentSession.status = 'completed_with_warnings';
    } else {
      this.currentSession.status = 'completed_with_failures';
    }

    console.log(`\n🏁 Test session completed: ${this.currentSession.sessionId}`);
    console.log(`📊 Status: ${this.currentSession.status}`);

    const report = this.generateSessionReport();
    return report;
  }

  /**
   * Generate session report
   */
  generateSessionReport() {
    if (!this.currentSession) {
      throw new Error('No active test session.');
    }

    const totalCommands = this.testResults.length;
    const successfulCommands = this.testResults.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;
    const successRate = totalCommands > 0 ? (successfulCommands / totalCommands) * 100 : 0;

    const totalExecutionTime = this.testResults.reduce((sum, r) => sum + r.executionTime, 0);
    const averageExecutionTime = totalCommands > 0 ? totalExecutionTime / totalCommands : 0;

    const totalFilesCreated = this.testResults.reduce((sum, r) => sum + (r.filesCreated?.length || 0), 0);
    const totalFilesModified = this.testResults.reduce((sum, r) => sum + (r.filesModified?.length || 0), 0);
    const totalFilesDeleted = this.testResults.reduce((sum, r) => sum + (r.filesDeleted?.length || 0), 0);

    // Performance analysis
    const performanceIssues = this.testResults.filter(r => r.performanceAnalysis?.issues?.length > 0).length;
    const performanceWarnings = this.testResults.filter(r => r.performanceAnalysis?.warnings?.length > 0).length;

    // Validation analysis
    const validationFailures = this.testResults.reduce((sum, r) =>
      sum + (r.validationResult?.filter(v => !v.passed).length || 0), 0
    );

    // Memory usage analysis
    const totalMemoryUsed = this.testResults.reduce((sum, r) =>
      sum + (r.metrics?.memoryUsage?.delta?.heapUsed || 0), 0
    );

    return {
      sessionId: this.currentSession.sessionId,
      testProjectName: this.currentSession.testProjectName,
      startTime: this.currentSession.startTime,
      endTime: this.currentSession.endTime,
      status: this.currentSession.status,
      duration: this.calculateDuration(),
      metadata: this.currentSession.metadata,
      summary: {
        totalCommands,
        successfulCommands,
        failedCommands,
        successRate: Math.round(successRate * 100) / 100,
        totalExecutionTime,
        averageExecutionTime: Math.round(averageExecutionTime * 100) / 100,
        filesCreated: totalFilesCreated,
        filesModified: totalFilesModified,
        filesDeleted: totalFilesDeleted,
        performanceIssues,
        performanceWarnings,
        validationFailures,
        totalMemoryUsed: Math.round(totalMemoryUsed / 1024 / 1024) // Convert to MB
      },
      commandResults: this.testResults,
      executionStats: this.executor.getExecutionStats(),
      recommendations: this.generateRecommendations(),
      performanceSummary: this.generatePerformanceSummary(),
      validationSummary: this.generateValidationSummary()
    };
  }

  /**
   * Calculate session duration
   */
  calculateDuration() {
    if (!this.currentSession?.startTime || !this.currentSession?.endTime) {
      return null;
    }

    const start = new Date(this.currentSession.startTime);
    const end = new Date(this.currentSession.endTime);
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
   * Generate performance summary
   */
  generatePerformanceSummary() {
    const performanceData = this.testResults.map(r => ({
      command: r.command,
      executionTime: r.executionTime,
      memoryUsed: r.metrics?.memoryUsage?.delta?.heapUsed || 0,
      throughput: r.metrics?.performance?.throughput || 0,
      analysis: r.performanceAnalysis
    }));

    return {
      fastestCommand: performanceData.reduce((min, curr) => curr.executionTime < min.executionTime ? curr : min),
      slowestCommand: performanceData.reduce((max, curr) => curr.executionTime > max.executionTime ? curr : max),
      averageExecutionTime: performanceData.reduce((sum, curr) => sum + curr.executionTime, 0) / performanceData.length,
      totalMemoryUsed: performanceData.reduce((sum, curr) => sum + curr.memoryUsed, 0),
      commandsWithIssues: performanceData.filter(d => d.analysis?.issues?.length > 0).length,
      commandsWithWarnings: performanceData.filter(d => d.analysis?.warnings?.length > 0).length
    };
  }

  /**
   * Generate validation summary
   */
  generateValidationSummary() {
    const allValidations = this.testResults.flatMap(r => r.validationResult || []);
    const passedValidations = allValidations.filter(v => v.passed);
    const failedValidations = allValidations.filter(v => !v.passed);

    const validationsByType = {};
    allValidations.forEach(v => {
      if (!validationsByType[v.type]) {
        validationsByType[v.type] = { passed: 0, failed: 0 };
      }
      if (v.passed) {
        validationsByType[v.type].passed++;
      } else {
        validationsByType[v.type].failed++;
      }
    });

    return {
      totalValidations: allValidations.length,
      passedValidations: passedValidations.length,
      failedValidations: failedValidations.length,
      successRate: allValidations.length > 0 ? (passedValidations.length / allValidations.length) * 100 : 100,
      validationsByType
    };
  }

  /**
   * Generate recommendations based on test results
   */
  generateRecommendations() {
    const recommendations = [];

    const failedCommands = this.testResults.filter(r => !r.success);
    const slowCommands = this.testResults.filter(r => r.executionTime > this.performanceThresholds.warningExecutionTime);
    const performanceIssues = this.testResults.filter(r => r.performanceAnalysis?.issues?.length > 0);
    const validationFailures = this.testResults.filter(r => r.validationResult?.some(v => !v.passed));

    // Command execution recommendations
    if (failedCommands.length > 0) {
      recommendations.push({
        type: 'critical',
        category: 'command_execution',
        message: `Investigate ${failedCommands.length} failed commands`,
        priority: 'high'
      });
    }

    if (failedCommands.length / this.testResults.length > 0.5) {
      recommendations.push({
        type: 'critical',
        category: 'system_health',
        message: 'More than 50% of commands failed - check CLI installation and environment',
        priority: 'critical'
      });
    }

    // Performance recommendations
    if (performanceIssues.length > 0) {
      recommendations.push({
        type: 'warning',
        category: 'performance',
        message: `Address ${performanceIssues.length} commands with performance issues`,
        priority: 'medium'
      });
    }

    if (slowCommands.length > 0) {
      recommendations.push({
        type: 'suggestion',
        category: 'performance',
        message: `Optimize ${slowCommands.length} slow commands (>10s)`,
        priority: 'low'
      });
    }

    // Validation recommendations
    if (validationFailures.length > 0) {
      recommendations.push({
        type: 'warning',
        category: 'validation',
        message: `Review ${validationFailures.length} commands with validation failures`,
        priority: 'medium'
      });
    }

    // Test coverage recommendations
    if (this.testResults.length === 0) {
      recommendations.push({
        type: 'info',
        category: 'test_coverage',
        message: 'No commands were executed during testing',
        priority: 'info'
      });
    }

    if (this.testResults.length < 9) {
      recommendations.push({
        type: 'suggestion',
        category: 'test_coverage',
        message: 'Consider testing all 9 CLI commands for comprehensive coverage',
        priority: 'low'
      });
    }

    // Success rate recommendations
    const successRate = (this.testResults.filter(r => r.success).length / this.testResults.length) * 100;
    if (successRate === 100 && this.testResults.length > 0) {
      recommendations.push({
        type: 'success',
        category: 'achievement',
        message: 'All commands executed successfully - consider expanding test coverage',
        priority: 'info'
      });
    }

    return recommendations;
  }

  /**
   * Export test results to various formats
   */
  exportResults(format = 'json') {
    if (!this.currentSession) {
      throw new Error('No active test session to export.');
    }

    const report = this.generateSessionReport();

    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(report, null, 2);

      case 'summary':
        return this.generateSummaryReport(report);

      case 'csv':
        return this.generateCSVReport(report);

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Generate summary report
   */
  generateSummaryReport(report) {
    return `
# WebKit CLI Test Session Summary

**Session ID**: ${report.sessionId}
**Project**: ${report.testProjectName}
**Status**: ${report.status}
**Duration**: ${report.duration?.formatted || 'N/A'}

## Results Overview
- **Total Commands**: ${report.summary.totalCommands}
- **Successful**: ${report.summary.successfulCommands}
- **Failed**: ${report.summary.failedCommands}
- **Success Rate**: ${report.summary.successRate}%

## Performance Metrics
- **Total Execution Time**: ${report.summary.totalExecutionTime}ms
- **Average Execution Time**: ${report.summary.averageExecutionTime}ms
- **Total Memory Used**: ${report.summary.totalMemoryUsed}MB
- **Performance Issues**: ${report.summary.performanceIssues}
- **Performance Warnings**: ${report.summary.performanceWarnings}

## File Operations
- **Files Created**: ${report.summary.filesCreated}
- **Files Modified**: ${report.summary.filesModified}
- **Files Deleted**: ${report.summary.filesDeleted}

## Validation Results
- **Total Validations**: ${report.validationSummary.totalValidations}
- **Passed**: ${report.validationSummary.passedValidations}
- **Failed**: ${report.validationSummary.failedValidations}
- **Success Rate**: ${report.validationSummary.successRate.toFixed(1)}%

## Recommendations
${report.recommendations.map(r => `- ${r.message} (${r.priority})`).join('\n')}

---
*Generated at ${new Date().toISOString()}*
    `.trim();
  }

  /**
   * Generate CSV report
   */
  generateCSVReport(report) {
    const headers = [
      'Command', 'Args', 'Exit Code', 'Success', 'Execution Time (ms)',
      'Files Created', 'Files Modified', 'Files Deleted', 'Timestamp'
    ];

    const rows = report.commandResults.map(result => [
      result.command,
      result.args.join(' '),
      result.exitCode,
      result.success,
      result.executionTime,
      result.filesCreated?.length || 0,
      result.filesModified?.length || 0,
      result.filesDeleted?.length || 0,
      result.timestamp
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Get current session status
   */
  getSessionStatus() {
    if (!this.currentSession) {
      return {
        active: false,
        message: 'No active session'
      };
    }

    return {
      active: true,
      sessionId: this.currentSession.sessionId,
      testProjectName: this.currentSession.testProjectName,
      status: this.currentSession.status,
      commandsExecuted: this.testResults.length,
      startTime: this.currentSession.startTime,
      duration: this.calculateDuration()
    };
  }
}

// Export for use as module
export default CLITestValidator;