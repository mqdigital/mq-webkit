/**
 * Test Report Generator Service
 *
 * Provides comprehensive report generation capabilities for test results
 * with advanced formatting, analysis, and multi-format export options.
 */

import { v4 as uuidv4 } from 'uuid';
import { TestReport } from '../models/test-report.js';

/**
 * Test Report Generator Service
 *
 * Advanced report generation service for test results with comprehensive formatting,
 * analysis, and multi-format export capabilities.
 */
export class TestReportGenerator {
  constructor(options = {}) {
    this.generatorId = options.generatorId || `generator_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.outputDirectory = options.outputDirectory || process.cwd();
    this.includeCharts = options.includeCharts !== false;
    this.includeMetrics = options.includeMetrics !== false;
    this.includeRecommendations = options.includeRecommendations !== false;
    this.includeRawData = options.includeRawData !== false;
    this.maxReports = options.maxReports || 100;
    this.templatePath = options.templatePath || null;
    this.logLevel = options.logLevel || 'info';

    // Report templates
    this.templates = options.templates || this.getDefaultTemplates();

    // Report history
    this.reportHistory = [];
    this.generationMetrics = {
      totalReports: 0,
      averageGenerationTime: 0,
      totalGenerationTime: 0
    };

    // Event handlers
    this.eventHandlers = {};
  }

  /**
   * Get default report templates
   */
  getDefaultTemplates() {
    return {
      executive: {
        name: 'Executive Summary',
        description: 'High-level overview for stakeholders',
        sections: ['summary', 'key_metrics', 'recommendations', 'next_steps']
      },
      technical: {
        name: 'Technical Report',
        description: 'Detailed technical analysis for developers',
        sections: ['summary', 'detailed_results', 'performance_analysis', 'error_analysis', 'recommendations']
      },
      comprehensive: {
        name: 'Comprehensive Report',
        description: 'Complete analysis with all details',
        sections: ['summary', 'detailed_results', 'performance_analysis', 'error_analysis', 'file_operations', 'recommendations', 'raw_data']
      },
      dashboard: {
        name: 'Dashboard View',
        description: 'Visual dashboard with charts and metrics',
        sections: ['summary', 'charts', 'metrics', 'trends', 'alerts']
      }
    };
  }

  /**
   * Generate test report from session data
   */
  async generateReport(sessionData, options = {}) {
    const reportId = `report_${Date.now()}_${uuidv4().slice(0, 8)}`;
    const startTime = Date.now();

    try {
      // Validate session data
      const validatedSession = this.validateSessionData(sessionData);

      // Generate report content
      const reportContent = await this.generateReportContent(validatedSession, options);

      // Create test report
      const testReport = new TestReport({
        reportId,
        sessionId: validatedSession.sessionId,
        template: options.template || 'comprehensive',
        title: options.title || `Test Report - ${validatedSession.sessionId}`,
        description: options.description || `Comprehensive test report for session ${validatedSession.sessionId}`,
        content: reportContent,
        generatedBy: this.generatorId,
        generatedAt: new Date().toISOString(),
        format: options.format || 'json',
        sections: this.determineSections(options.template || 'comprehensive'),
        metadata: {
          options,
          sessionInfo: {
            startTime: validatedSession.startTime,
            endTime: validatedSession.endTime,
            duration: validatedSession.duration,
            totalCommands: validatedSession.totalCommands
          }
        }
      });

      // Add recommendations if enabled
      if (this.includeRecommendations) {
        testReport.recommendations = this.generateRecommendations(validatedSession);
      }

      // Export report if format specified
      if (options.format && options.format !== 'object') {
        const exportedReport = await this.exportReport(testReport, options);
        testReport.exportedPath = exportedReport.path;
        testReport.exportedFormat = options.format;
      }

      // Update metrics
      this.updateGenerationMetrics(testReport, Date.now() - startTime);

      // Trigger event handlers
      this.triggerEvent('reportGenerated', testReport);

      return testReport;

    } catch (error) {
      const errorReport = this.createErrorReport(reportId, sessionData, error);

      this.updateGenerationMetrics(errorReport, Date.now() - startTime);
      this.triggerEvent('reportGenerationError', errorReport);

      return errorReport;
    }
  }

  /**
   * Validate session data
   */
  validateSessionData(sessionData) {
    const required = ['sessionId', 'testResults', 'startTime', 'endTime'];
    const errors = [];

    required.forEach(field => {
      if (!sessionData[field]) {
        errors.push(`Missing required field: ${field}`);
      }
    });

    if (errors.length > 0) {
      throw new Error(`Invalid session data: ${errors.join(', ')}`);
    }

    // Calculate duration if not provided
    if (!sessionData.duration && sessionData.startTime && sessionData.endTime) {
      sessionData.duration = new Date(sessionData.endTime) - new Date(sessionData.startTime);
    }

    return sessionData;
  }

  /**
   * Generate report content
   */
  async generateReportContent(sessionData, options = {}) {
    const template = this.templates[options.template || 'comprehensive'];
    const content = {};

    // Generate sections based on template
    for (const section of template.sections) {
      switch (section) {
        case 'summary':
          content.summary = this.generateSummary(sessionData);
          break;
        case 'key_metrics':
          content.keyMetrics = this.generateKeyMetrics(sessionData);
          break;
        case 'detailed_results':
          content.detailedResults = this.generateDetailedResults(sessionData);
          break;
        case 'performance_analysis':
          content.performanceAnalysis = this.generatePerformanceAnalysis(sessionData);
          break;
        case 'error_analysis':
          content.errorAnalysis = this.generateErrorAnalysis(sessionData);
          break;
        case 'file_operations':
          content.fileOperations = this.generateFileOperationsAnalysis(sessionData);
          break;
        case 'charts':
          content.charts = this.generateChartData(sessionData);
          break;
        case 'metrics':
          content.metrics = this.generateDetailedMetrics(sessionData);
          break;
        case 'trends':
          content.trends = this.generateTrendsAnalysis(sessionData);
          break;
        case 'alerts':
          content.alerts = this.generateAlerts(sessionData);
          break;
        case 'recommendations':
          content.recommendations = this.generateRecommendations(sessionData);
          break;
        case 'next_steps':
          content.nextSteps = this.generateNextSteps(sessionData);
          break;
        case 'raw_data':
          content.rawData = this.includeRawData ? sessionData : null;
          break;
      }
    }

    return content;
  }

  /**
   * Generate summary section
   */
  generateSummary(sessionData) {
    const testResults = sessionData.testResults || [];
    const successfulCommands = testResults.filter(r => r.success);
    const failedCommands = testResults.filter(r => !r.success);
    const successRate = testResults.length > 0 ? (successfulCommands.length / testResults.length) * 100 : 0;

    return {
      sessionId: sessionData.sessionId,
      testDate: new Date(sessionData.startTime).toISOString(),
      duration: sessionData.duration,
      totalCommands: testResults.length,
      successfulCommands: successfulCommands.length,
      failedCommands: failedCommands.length,
      successRate: successRate.toFixed(2),
      status: failedCommands.length === 0 ? 'success' : 'failure',
      environment: sessionData.environment || {},
      configuration: sessionData.configuration || {}
    };
  }

  /**
   * Generate key metrics section
   */
  generateKeyMetrics(sessionData) {
    const testResults = sessionData.testResults || [];
    const executionTimes = testResults.map(r => r.executionTime).filter(t => t > 0);

    return {
      performance: {
        averageExecutionTime: executionTimes.length > 0
          ? executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length
          : 0,
        maxExecutionTime: Math.max(...executionTimes, 0),
        minExecutionTime: Math.min(...executionTimes, 0),
        totalExecutionTime: executionTimes.reduce((a, b) => a + b, 0)
      },
      reliability: {
        successRate: testResults.length > 0
          ? (testResults.filter(r => r.success).length / testResults.length) * 100
          : 0,
        errorRate: testResults.length > 0
          ? (testResults.filter(r => !r.success).length / testResults.length) * 100
          : 0
      },
      resourceUsage: {
        memoryPeak: Math.max(...testResults.map(r => r.performanceMetrics?.memory?.peak || 0)),
        memoryAverage: testResults.length > 0
          ? testResults.reduce((sum, r) => sum + (r.performanceMetrics?.memory?.peak || 0), 0) / testResults.length
          : 0
      }
    };
  }

  /**
   * Generate detailed results section
   */
  generateDetailedResults(sessionData) {
    const testResults = sessionData.testResults || [];

    return {
      byCommand: this.groupResultsByCommand(testResults),
      byStatus: this.groupResultsByStatus(testResults),
      byExecutionTime: this.groupResultsByExecutionTime(testResults),
      commandTimeline: this.generateCommandTimeline(testResults),
      validationSummary: this.generateValidationSummary(testResults)
    };
  }

  /**
   * Generate performance analysis section
   */
  generatePerformanceAnalysis(sessionData) {
    const testResults = sessionData.testResults || [];
    const executionTimes = testResults.map(r => r.executionTime).filter(t => t > 0);

    return {
      executionTimeDistribution: this.generateExecutionTimeDistribution(executionTimes),
      performanceTrends: this.generatePerformanceTrends(testResults),
      bottlenecks: this.identifyBottlenecks(testResults),
      recommendations: this.generatePerformanceRecommendations(testResults)
    };
  }

  /**
   * Generate error analysis section
   */
  generateErrorAnalysis(sessionData) {
    const testResults = sessionData.testResults || [];
    const failedCommands = testResults.filter(r => !r.success);

    return {
      errorFrequency: this.analyzeErrorFrequency(failedCommands),
      errorCategories: this.categorizeErrors(failedCommands),
      commonErrors: this.findCommonErrors(failedCommands),
      errorPatterns: this.identifyErrorPatterns(failedCommands),
      errorRecovery: this.analyzeErrorRecovery(failedCommands)
    };
  }

  /**
   * Generate file operations analysis section
   */
  generateFileOperationsAnalysis(sessionData) {
    const testResults = sessionData.testResults || [];
    const fileOperations = testResults.map(r => ({
      command: r.command,
      filesCreated: r.filesCreated || [],
      filesModified: r.filesModified || [],
      filesDeleted: r.filesDeleted || []
    }));

    return {
      totalFilesCreated: fileOperations.reduce((sum, op) => sum + op.filesCreated.length, 0),
      totalFilesModified: fileOperations.reduce((sum, op) => sum + op.filesModified.length, 0),
      totalFilesDeleted: fileOperations.reduce((sum, op) => sum + op.filesDeleted.length, 0),
      fileTypes: this.analyzeFileTypes(fileOperations),
      fileDistribution: this.analyzeFileDistribution(fileOperations),
      fileOperationsTimeline: this.generateFileOperationsTimeline(fileOperations)
    };
  }

  /**
   * Generate chart data section
   */
  generateChartData(sessionData) {
    const testResults = sessionData.testResults || [];

    return {
      successRate: {
        labels: ['Successful', 'Failed'],
        data: [
          testResults.filter(r => r.success).length,
          testResults.filter(r => !r.success).length
        ]
      },
      executionTimes: {
        labels: testResults.map(r => r.command),
        data: testResults.map(r => r.executionTime)
      },
      commandDistribution: {
        labels: [...new Set(testResults.map(r => r.command))],
        data: [...new Set(testResults.map(r => r.command))].map(cmd =>
          testResults.filter(r => r.command === cmd).length
        )
      },
      timeline: {
        labels: testResults.map((_, i) => `Command ${i + 1}`),
        data: testResults.map(r => r.executionTime)
      }
    };
  }

  /**
   * Generate detailed metrics section
   */
  generateDetailedMetrics(sessionData) {
    const testResults = sessionData.testResults || [];

    return {
      commandMetrics: testResults.map(r => ({
        command: `${r.command} ${r.args.join(' ')}`,
        executionTime: r.executionTime,
        memoryUsage: r.performanceMetrics?.memory?.delta || 0,
        success: r.success,
        exitCode: r.exitCode,
        outputLength: r.stdout.length + r.stderr.length
      })),
      systemMetrics: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage()
      },
      validationMetrics: this.generateValidationMetrics(testResults)
    };
  }

  /**
   * Generate trends analysis section
   */
  generateTrendsAnalysis(sessionData) {
    const testResults = sessionData.testResults || [];

    return {
      performanceTrends: this.calculatePerformanceTrends(testResults),
      successTrends: this.calculateSuccessTrends(testResults),
      memoryTrends: this.calculateMemoryTrends(testResults),
      executionPatterns: this.identifyExecutionPatterns(testResults)
    };
  }

  /**
   * Generate alerts section
   */
  generateAlerts(sessionData) {
    const testResults = sessionData.testResults || [];
    const alerts = [];

    // Performance alerts
    const slowCommands = testResults.filter(r => r.executionTime > 10000);
    if (slowCommands.length > 0) {
      alerts.push({
        type: 'performance',
        severity: 'warning',
        message: `${slowCommands.length} commands took longer than 10 seconds`,
        count: slowCommands.length
      });
    }

    // Success rate alerts
    const successRate = testResults.length > 0
      ? (testResults.filter(r => r.success).length / testResults.length) * 100
      : 0;
    if (successRate < 90) {
      alerts.push({
        type: 'reliability',
        severity: 'error',
        message: `Success rate is below 90%: ${successRate.toFixed(2)}%`,
        rate: successRate
      });
    }

    // Memory alerts
    const highMemoryCommands = testResults.filter(r =>
      r.performanceMetrics?.memory?.peak > 100 * 1024 * 1024
    );
    if (highMemoryCommands.length > 0) {
      alerts.push({
        type: 'memory',
        severity: 'warning',
        message: `${highMemoryCommands.length} commands used more than 100MB memory`,
        count: highMemoryCommands.length
      });
    }

    return alerts;
  }

  /**
   * Generate recommendations section
   */
  generateRecommendations(sessionData) {
    const testResults = sessionData.testResults || [];
    const recommendations = [];

    // Performance recommendations
    const slowCommands = testResults.filter(r => r.executionTime > 5000);
    if (slowCommands.length > 0) {
      recommendations.push({
        category: 'performance',
        priority: 'high',
        title: 'Optimize Slow Commands',
        description: `${slowCommands.length} commands took longer than 5 seconds`,
        actions: [
          'Analyze command execution patterns',
          'Consider parallel execution',
          'Optimize command implementations'
        ]
      });
    }

    // Reliability recommendations
    const failedCommands = testResults.filter(r => !r.success);
    if (failedCommands.length > 0) {
      recommendations.push({
        category: 'reliability',
        priority: 'critical',
        title: 'Address Command Failures',
        description: `${failedCommands.length} commands failed during testing`,
        actions: [
          'Review error logs and outputs',
          'Implement retry mechanisms',
          'Add better error handling'
        ]
      });
    }

    // Memory recommendations
    const highMemoryCommands = testResults.filter(r =>
      r.performanceMetrics?.memory?.peak > 50 * 1024 * 1024
    );
    if (highMemoryCommands.length > 0) {
      recommendations.push({
        category: 'memory',
        priority: 'medium',
        title: 'Optimize Memory Usage',
        description: `${highMemoryCommands.length} commands used more than 50MB memory`,
        actions: [
          'Analyze memory allocation patterns',
          'Implement memory cleanup',
          'Consider streaming processing'
        ]
      });
    }

    return recommendations;
  }

  /**
   * Generate next steps section
   */
  generateNextSteps(sessionData) {
    return [
      {
        step: 1,
        title: 'Address Critical Issues',
        description: 'Fix all commands that failed during testing',
        priority: 'high'
      },
      {
        step: 2,
        title: 'Performance Optimization',
        description: 'Optimize slow commands and reduce memory usage',
        priority: 'medium'
      },
      {
        step: 3,
        title: 'Enhance Monitoring',
        description: 'Add more detailed logging and monitoring',
        priority: 'medium'
      },
      {
        step: 4,
        title: 'Validation Expansion',
        description: 'Add more comprehensive validation rules',
        priority: 'low'
      }
    ];
  }

  /**
   * Group results by command
   */
  groupResultsByCommand(testResults) {
    const grouped = {};
    testResults.forEach(result => {
      const key = result.command;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(result);
    });

    Object.keys(grouped).forEach(command => {
      const results = grouped[command];
      grouped[command] = {
        count: results.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        averageExecutionTime: results.reduce((sum, r) => sum + r.executionTime, 0) / results.length,
        results
      };
    });

    return grouped;
  }

  /**
   * Group results by status
   */
  groupResultsByStatus(testResults) {
    return {
      successful: testResults.filter(r => r.success),
      failed: testResults.filter(r => !r.success),
      timeout: testResults.filter(r => r.isTimeout && r.isTimeout()),
      validationFailed: testResults.filter(r => r.validationResults && !r.isValidationPassed())
    };
  }

  /**
   * Group results by execution time
   */
  groupResultsByExecutionTime(testResults) {
    return {
      fast: testResults.filter(r => r.executionTime < 1000),
      normal: testResults.filter(r => r.executionTime >= 1000 && r.executionTime < 5000),
      slow: testResults.filter(r => r.executionTime >= 5000 && r.executionTime < 10000),
      verySlow: testResults.filter(r => r.executionTime >= 10000)
    };
  }

  /**
   * Generate command timeline
   */
  generateCommandTimeline(testResults) {
    let cumulativeTime = 0;
    return testResults.map((result, index) => ({
      index,
      command: result.command,
      args: result.args,
      startTime: cumulativeTime,
      endTime: cumulativeTime + result.executionTime,
      executionTime: result.executionTime,
      success: result.success
    }));
  }

  /**
   * Generate validation summary
   */
  generateValidationSummary(testResults) {
    const validationResults = testResults.flatMap(r => r.validationResults || []);
    return {
      totalValidations: validationResults.length,
      passed: validationResults.filter(v => v.passed).length,
      failed: validationResults.filter(v => !v.passed).length,
      errors: validationResults.filter(v => v.severity === 'error' && !v.passed).length,
      warnings: validationResults.filter(v => v.severity === 'warning' && !v.passed).length
    };
  }

  /**
   * Generate execution time distribution
   */
  generateExecutionTimeDistribution(executionTimes) {
    const bins = [0, 1000, 5000, 10000, 30000, 60000];
    const distribution = {};

    bins.forEach((bin, index) => {
      if (index < bins.length - 1) {
        const label = `${bin}-${bins[index + 1]}ms`;
        distribution[label] = executionTimes.filter(t =>
          t >= bin && t < bins[index + 1]
        ).length;
      }
    });

    return distribution;
  }

  /**
   * Generate performance trends
   */
  generatePerformanceTrends(testResults) {
    return testResults.map((result, index) => ({
      index,
      command: result.command,
      executionTime: result.executionTime,
      memoryUsage: result.performanceMetrics?.memory?.peak || 0,
      success: result.success
    }));
  }

  /**
   * Identify bottlenecks
   */
  identifyBottlenecks(testResults) {
    return testResults
      .filter(r => r.executionTime > 5000)
      .sort((a, b) => b.executionTime - a.executionTime)
      .slice(0, 5)
      .map(r => ({
        command: `${r.command} ${r.args.join(' ')}`,
        executionTime: r.executionTime,
        memoryUsage: r.performanceMetrics?.memory?.peak || 0,
        impact: 'high'
      }));
  }

  /**
   * Generate performance recommendations
   */
  generatePerformanceRecommendations(testResults) {
    const recommendations = [];
    const avgExecutionTime = testResults.reduce((sum, r) => sum + r.executionTime, 0) / testResults.length;

    if (avgExecutionTime > 3000) {
      recommendations.push({
        type: 'optimization',
        message: 'Average execution time is high, consider optimization',
        impact: 'medium'
      });
    }

    return recommendations;
  }

  /**
   * Analyze error frequency
   */
  analyzeErrorFrequency(failedCommands) {
    const errorCounts = {};
    failedCommands.forEach(command => {
      const errorKey = `${command.command} ${command.args.join(' ')}`;
      errorCounts[errorKey] = (errorCounts[errorKey] || 0) + 1;
    });

    return Object.entries(errorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }

  /**
   * Categorize errors
   */
  categorizeErrors(failedCommands) {
    const categories = {
      'Command not found': 0,
      'Permission denied': 0,
      'Timeout': 0,
      'Validation error': 0,
      'Other': 0
    };

    failedCommands.forEach(command => {
      if (command.stderr.includes('command not found')) {
        categories['Command not found']++;
      } else if (command.stderr.includes('permission denied')) {
        categories['Permission denied']++;
      } else if (command.stderr.includes('timeout')) {
        categories['Timeout']++;
      } else if (command.validationResults && !command.isValidationPassed()) {
        categories['Validation error']++;
      } else {
        categories['Other']++;
      }
    });

    return categories;
  }

  /**
   * Find common errors
   */
  findCommonErrors(failedCommands) {
    const errorMessages = failedCommands.map(c => c.stderr).filter(Boolean);
    const errorCounts = {};

    errorMessages.forEach(error => {
      const key = error.substring(0, 100); // First 100 characters
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });

    return Object.entries(errorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([error, count]) => ({ error, count }));
  }

  /**
   * Identify error patterns
   */
  identifyErrorPatterns(failedCommands) {
    const patterns = [];

    // Check for consecutive failures
    for (let i = 0; i < failedCommands.length - 1; i++) {
      if (failedCommands[i].command === failedCommands[i + 1].command) {
        patterns.push({
          type: 'consecutive_failures',
          command: failedCommands[i].command,
          count: 2,
          description: `Consecutive failures for command: ${failedCommands[i].command}`
        });
      }
    }

    return patterns;
  }

  /**
   * Analyze error recovery
   */
  analyzeErrorRecovery(failedCommands) {
    const recoveryAttempts = failedCommands.filter(c =>
      c.metadata && c.metadata.retryAttempt && c.metadata.retryAttempt > 1
    );

    return {
      totalRecoveryAttempts: recoveryAttempts.length,
      successfulRecoveries: recoveryAttempts.filter(c => c.success).length,
      failedRecoveries: recoveryAttempts.filter(c => !c.success).length,
      recoveryRate: recoveryAttempts.length > 0
        ? (recoveryAttempts.filter(c => c.success).length / recoveryAttempts.length) * 100
        : 0
    };
  }

  /**
   * Analyze file types
   */
  analyzeFileTypes(fileOperations) {
    const fileTypes = {};

    fileOperations.forEach(op => {
      [...op.filesCreated, ...op.filesModified].forEach(file => {
        const ext = file.split('.').pop().toLowerCase();
        fileTypes[ext] = (fileTypes[ext] || 0) + 1;
      });
    });

    return fileTypes;
  }

  /**
   * Analyze file distribution
   */
  analyzeFileDistribution(fileOperations) {
    const distribution = {
      created: 0,
      modified: 0,
      deleted: 0
    };

    fileOperations.forEach(op => {
      distribution.created += op.filesCreated.length;
      distribution.modified += op.filesModified.length;
      distribution.deleted += op.filesDeleted.length;
    });

    return distribution;
  }

  /**
   * Generate file operations timeline
   */
  generateFileOperationsTimeline(fileOperations) {
    let cumulativeTime = 0;
    return fileOperations.map((op, index) => ({
      index,
      command: op.command,
      filesCreated: op.filesCreated.length,
      filesModified: op.filesModified.length,
      filesDeleted: op.filesDeleted.length,
      timestamp: cumulativeTime
    }));
  }

  /**
   * Calculate performance trends
   */
  calculatePerformanceTrends(testResults) {
    const trends = [];
    const windowSize = Math.min(5, testResults.length);

    for (let i = windowSize; i < testResults.length; i++) {
      const window = testResults.slice(i - windowSize, i);
      const avgTime = window.reduce((sum, r) => sum + r.executionTime, 0) / window.length;

      trends.push({
        index: i,
        averageExecutionTime: avgTime,
        trend: avgTime > (trends[i - 1]?.averageExecutionTime || avgTime) ? 'increasing' : 'decreasing'
      });
    }

    return trends;
  }

  /**
   * Calculate success trends
   */
  calculateSuccessTrends(testResults) {
    const trends = [];
    const windowSize = Math.min(5, testResults.length);

    for (let i = windowSize; i < testResults.length; i++) {
      const window = testResults.slice(i - windowSize, i);
      const successRate = (window.filter(r => r.success).length / window.length) * 100;

      trends.push({
        index: i,
        successRate,
        trend: successRate > (trends[i - 1]?.successRate || successRate) ? 'improving' : 'declining'
      });
    }

    return trends;
  }

  /**
   * Calculate memory trends
   */
  calculateMemoryTrends(testResults) {
    const trends = [];
    const windowSize = Math.min(5, testResults.length);

    for (let i = windowSize; i < testResults.length; i++) {
      const window = testResults.slice(i - windowSize, i);
      const avgMemory = window.reduce((sum, r) =>
        sum + (r.performanceMetrics?.memory?.peak || 0), 0
      ) / window.length;

      trends.push({
        index: i,
        averageMemory: avgMemory,
        trend: avgMemory > (trends[i - 1]?.averageMemory || avgMemory) ? 'increasing' : 'decreasing'
      });
    }

    return trends;
  }

  /**
   * Identify execution patterns
   */
  identifyExecutionPatterns(testResults) {
    const patterns = [];

    // Check for periodic slow commands
    for (let i = 2; i < testResults.length; i++) {
      if (testResults[i].executionTime > 5000 &&
          testResults[i - 2].executionTime > 5000) {
        patterns.push({
          type: 'periodic_slowdown',
          description: 'Periodic slow commands detected',
          indices: [i - 2, i]
        });
      }
    }

    return patterns;
  }

  /**
   * Generate validation metrics
   */
  generateValidationMetrics(testResults) {
    const validationResults = testResults.flatMap(r => r.validationResults || []);

    return {
      totalValidations: validationResults.length,
      passed: validationResults.filter(v => v.passed).length,
      failed: validationResults.filter(v => !v.passed).length,
      errorRate: validationResults.length > 0
        ? (validationResults.filter(v => !v.passed && v.severity === 'error').length / validationResults.length) * 100
        : 0,
      warningRate: validationResults.length > 0
        ? (validationResults.filter(v => !v.passed && v.severity === 'warning').length / validationResults.length) * 100
        : 0
    };
  }

  /**
   * Determine sections for template
   */
  determineSections(templateName) {
    const template = this.templates[templateName];
    return template ? template.sections : this.templates.comprehensive.sections;
  }

  /**
   * Export report
   */
  async exportReport(report, options = {}) {
    const format = options.format || 'json';
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${report.title.replace(/[^a-z0-9]/gi, '_')}_${timestamp}.${format}`;
    const filepath = path.join(this.outputDirectory, filename);

    let content;

    switch (format) {
      case 'json':
        content = JSON.stringify(report.toJSON(), null, 2);
        break;
      case 'html':
        content = this.generateHTMLReport(report);
        break;
      case 'md':
        content = this.generateMarkdownReport(report);
        break;
      case 'csv':
        content = this.generateCSVReport(report);
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }

    await fs.promises.writeFile(filepath, content, 'utf8');

    return {
      format,
      path: filepath,
      size: content.length
    };
  }

  /**
   * Generate HTML report
   */
  generateHTMLReport(report) {
    // Implementation for HTML report generation
    return `<!DOCTYPE html>
<html>
<head>
    <title>${report.title}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #f0f0f0; padding: 20px; border-radius: 5px; }
        .section { margin: 20px 0; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
        .success { color: green; }
        .error { color: red; }
        .warning { color: orange; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${report.title}</h1>
        <p>Generated: ${report.generatedAt}</p>
        <p>Session: ${report.sessionId}</p>
    </div>
    <div class="section">
        <h2>Summary</h2>
        <p>${JSON.stringify(report.content.summary, null, 2)}</p>
    </div>
</body>
</html>`;
  }

  /**
   * Generate Markdown report
   */
  generateMarkdownReport(report) {
    // Implementation for Markdown report generation
    return `# ${report.title}

**Session ID:** ${report.sessionId}
**Generated:** ${report.generatedAt}
**Template:** ${report.template}

## Summary

${JSON.stringify(report.content.summary, null, 2)}

## Key Metrics

${JSON.stringify(report.content.keyMetrics, null, 2)}

## Recommendations

${report.recommendations.map(r => `### ${r.title}
${r.description}
- ${r.actions.join('\n- ')}
`).join('\n')}`;
  }

  /**
   * Generate CSV report
   */
  generateCSVReport(report) {
    const testResults = report.content.detailedResults?.byCommand || {};
    const headers = ['Command', 'Count', 'Successful', 'Failed', 'Average Execution Time'];
    const rows = Object.entries(testResults).map(([command, data]) => [
      command,
      data.count,
      data.successful,
      data.failed,
      data.averageExecutionTime.toFixed(2)
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  /**
   * Create error report
   */
  createErrorReport(reportId, sessionData, error) {
    return {
      reportId,
      sessionId: sessionData.sessionId,
      template: 'error',
      title: 'Error Report',
      description: `Failed to generate report for session ${sessionData.sessionId}`,
      content: {
        error: error.message,
        stack: error.stack,
        sessionInfo: {
          sessionId: sessionData.sessionId,
          startTime: sessionData.startTime,
          endTime: sessionData.endTime
        }
      },
      generatedBy: this.generatorId,
      generatedAt: new Date().toISOString(),
      format: 'object',
      sections: ['error'],
      metadata: {
        error: true,
        errorMessage: error.message
      }
    };
  }

  /**
   * Update generation metrics
   */
  updateGenerationMetrics(report, generationTime) {
    this.generationMetrics.totalReports++;
    this.generationMetrics.totalGenerationTime += generationTime;
    this.generationMetrics.averageGenerationTime =
      this.generationMetrics.totalGenerationTime / this.generationMetrics.totalReports;

    // Add to history
    this.reportHistory.push({
      timestamp: new Date().toISOString(),
      reportId: report.reportId,
      sessionId: report.sessionId,
      generationTime,
      success: !report.metadata?.error
    });

    // Keep only recent history
    if (this.reportHistory.length > this.maxReports) {
      this.reportHistory = this.reportHistory.slice(-this.maxReports);
    }
  }

  /**
   * Get generation statistics
   */
  getStatistics() {
    const recentHistory = this.reportHistory.slice(-100);

    return {
      generatorId: this.generatorId,
      metrics: { ...this.generationMetrics },
      recent: {
        totalReports: recentHistory.length,
        averageGenerationTime: recentHistory.length > 0
          ? recentHistory.reduce((sum, h) => sum + h.generationTime, 0) / recentHistory.length
          : 0,
        successRate: recentHistory.length > 0
          ? (recentHistory.filter(h => h.success).length / recentHistory.length) * 100
          : 0
      },
      uptime: process.uptime(),
      availableTemplates: Object.keys(this.templates)
    };
  }

  /**
   * Get report history
   */
  getReportHistory(options = {}) {
    let history = [...this.reportHistory];

    // Apply filters
    if (options.sessionId) {
      history = history.filter(h => h.sessionId === options.sessionId);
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
   * Health check
   */
  async healthCheck() {
    const health = {
      generatorId: this.generatorId,
      status: 'healthy',
      checks: {},
      timestamp: new Date().toISOString()
    };

    // Check metrics
    health.checks.metrics = {
      totalReports: this.generationMetrics.totalReports,
      averageGenerationTime: this.generationMetrics.averageGenerationTime,
      successRate: this.reportHistory.length > 0
        ? (this.reportHistory.filter(h => h.success).length / this.reportHistory.length) * 100
        : 0
    };

    // Check templates
    health.checks.templates = {
      available: Object.keys(this.templates).length,
      default: this.templates.comprehensive ? 'available' : 'missing'
    };

    // Check performance
    health.checks.performance = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      reportHistorySize: this.reportHistory.length
    };

    return health;
  }

  /**
   * Reset generator state
   */
  reset() {
    this.reportHistory = [];
    this.generationMetrics = {
      totalReports: 0,
      averageGenerationTime: 0,
      totalGenerationTime: 0
    };

    this.log('info', 'Report generator state reset');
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
        generatorId: this.generatorId,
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
 * TestReportGenerator Factory
 */
export function createTestReportGenerator(options = {}) {
  return new TestReportGenerator(options);
}

// Export for use as module
export default TestReportGenerator;