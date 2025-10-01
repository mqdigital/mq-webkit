import { v4 as uuidv4 } from 'uuid';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';

/**
 * Test Validation and Reporting Service
 *
 * Manages test validation and reporting functionality:
 * - Test result validation and verification
 * - Custom validation rules and validators
 * - Report generation and formatting
 * - Test quality metrics and analysis
 * - Performance benchmarking
 * - Test failure analysis and diagnostics
 * - Compliance checking and standards enforcement
 * - Trend analysis and predictive insights
 */
export class ValidationService {
  constructor({
    validationRules = new Map(),
    customValidators = new Map(),
    reportTemplates = new Map(),
    metricsCollector = null,
    logger = console
  } = {}) {
    this.validationRules = validationRules;
    this.customValidators = customValidators;
    this.reportTemplates = reportTemplates;
    this.metricsCollector = metricsCollector;
    this.logger = logger;

    // Runtime properties
    this.validationHistory = [];
    this.reportCache = new Map();
    this.validationMetrics = {
      totalValidations: 0,
      successfulValidations: 0,
      failedValidations: 0,
      averageValidationTime: 0,
      totalValidationTime: 0
    };

    // Initialize built-in validation rules
    this.initializeBuiltInRules();
  }

  /**
   * Validate test result
   */
  async validateResult(result, validationConfig = {}) {
    const startTime = Date.now();
    const validationId = uuidv4();

    const validation = {
      id: validationId,
      resultId: result.id,
      config: validationConfig,
      startTime,
      status: 'running',
      rules: [],
      errors: [],
      warnings: [],
      metrics: {}
    };

    try {
      // Apply validation rules
      const rules = this.getValidationRules(validationConfig);
      for (const rule of rules) {
        const ruleResult = await this.applyValidationRule(result, rule);
        validation.rules.push(ruleResult);

        if (ruleResult.status === 'failed') {
          validation.errors.push(...ruleResult.errors);
        } else if (ruleResult.status === 'warning') {
          validation.warnings.push(...ruleResult.warnings);
        }
      }

      // Apply custom validations
      if (validationConfig.customValidations) {
        for (const customValidation of validationConfig.customValidations) {
          const customResult = await this.applyCustomValidation(result, customValidation);
          validation.rules.push(customResult);

          if (customResult.status === 'failed') {
            validation.errors.push(...customResult.errors);
          } else if (customResult.status === 'warning') {
            validation.warnings.push(...customResult.warnings);
          }
        }
      }

      // Calculate validation metrics
      validation.metrics = this.calculateValidationMetrics(validation);

      // Determine overall status
      validation.status = validation.errors.length > 0 ? 'failed' :
                         validation.warnings.length > 0 ? 'warning' : 'passed';

      validation.endTime = Date.now();
      validation.duration = validation.endTime - validation.startTime;

      // Store validation history
      this.validationHistory.push(validation);

      // Update metrics
      this.updateValidationMetrics(validation);

      // Send to metrics collector if available
      if (this.metricsCollector) {
        await this.metricsCollector.recordValidation(validation);
      }

      return validation;
    } catch (error) {
      validation.status = 'error';
      validation.error = error.message;
      validation.endTime = Date.now();
      validation.duration = validation.endTime - validation.startTime;

      this.logger.error(`Validation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Validate test session
   */
  async validateSession(session, validationConfig = {}) {
    const sessionValidation = {
      id: uuidv4(),
      sessionId: session.id,
      type: 'session',
      startTime: Date.now(),
      status: 'running',
      resultValidations: [],
      sessionRules: [],
      errors: [],
      warnings: [],
      summary: {}
    };

    try {
      // Validate individual results
      for (const result of session.results) {
        const resultValidation = await this.validateResult(result, validationConfig);
        sessionValidation.resultValidations.push(resultValidation);

        if (resultValidation.status === 'failed') {
          sessionValidation.errors.push(`Test case ${result.testCaseId} failed validation`);
        }
      }

      // Apply session-level rules
      const sessionRules = this.getSessionValidationRules(validationConfig);
      for (const rule of sessionRules) {
        const ruleResult = await this.applySessionValidationRule(session, rule);
        sessionValidation.sessionRules.push(ruleResult);

        if (ruleResult.status === 'failed') {
          sessionValidation.errors.push(...ruleResult.errors);
        } else if (ruleResult.status === 'warning') {
          sessionValidation.warnings.push(...ruleResult.warnings);
        }
      }

      // Calculate session summary
      sessionValidation.summary = this.calculateSessionSummary(sessionValidation);

      // Determine overall status
      sessionValidation.status = sessionValidation.errors.length > 0 ? 'failed' :
                                sessionValidation.warnings.length > 0 ? 'warning' : 'passed';

      sessionValidation.endTime = Date.now();
      sessionValidation.duration = sessionValidation.endTime - sessionValidation.startTime;

      return sessionValidation;
    } catch (error) {
      sessionValidation.status = 'error';
      sessionValidation.error = error.message;
      sessionValidation.endTime = Date.now();
      sessionValidation.duration = sessionValidation.endTime - sessionValidation.startTime;

      throw error;
    }
  }

  /**
   * Generate test report
   */
  async generateReport(validationResults, config = {}) {
    const reportId = uuidv4();
    const reportConfig = { ...this.getDefaultReportConfig(), ...config };

    const report = {
      id: reportId,
      type: reportConfig.type || 'summary',
      format: reportConfig.format || 'html',
      generatedAt: new Date(),
      data: validationResults,
      summary: this.calculateReportSummary(validationResults),
      recommendations: await this.generateRecommendations(validationResults),
      metadata: {
        totalValidations: validationResults.length,
        passedValidations: validationResults.filter(v => v.status === 'passed').length,
        failedValidations: validationResults.filter(v => v.status === 'failed').length,
        warningValidations: validationResults.filter(v => v.status === 'warning').length
      }
    };

    // Apply report template
    if (reportConfig.template) {
      report.content = await this.applyReportTemplate(report, reportConfig.template);
    } else {
      report.content = this.generateDefaultReport(report);
    }

    // Cache report
    this.reportCache.set(reportId, report);

    return report;
  }

  /**
   * Add custom validation rule
   */
  addValidationRule(name, rule) {
    this.validationRules.set(name, rule);
  }

  /**
   * Add custom validator
   */
  addCustomValidator(name, validator) {
    this.customValidators.set(name, validator);
  }

  /**
   * Add report template
   */
  addReportTemplate(name, template) {
    this.reportTemplates.set(name, template);
  }

  /**
   * Get validation statistics
   */
  async getValidationStatistics(filters = {}) {
    let history = [...this.validationHistory];

    // Apply filters
    if (filters.since) {
      history = history.filter(v => new Date(v.startTime) >= filters.since);
    }
    if (filters.status) {
      history = history.filter(v => v.status === filters.status);
    }
    if (filters.type) {
      history = history.filter(v => v.type === filters.type);
    }

    const stats = {
      totalValidations: history.length,
      passedValidations: history.filter(v => v.status === 'passed').length,
      failedValidations: history.filter(v => v.status === 'failed').length,
      warningValidations: history.filter(v => v.status === 'warning').length,
      errorValidations: history.filter(v => v.status === 'error').length,
      averageValidationTime: 0,
      validationTrends: this.calculateValidationTrends(history),
      topValidationErrors: this.getTopValidationErrors(history)
    };

    if (history.length > 0) {
      const totalTime = history.reduce((sum, v) => sum + (v.duration || 0), 0);
      stats.averageValidationTime = totalTime / history.length;
    }

    return stats;
  }

  /**
   * Get quality metrics
   */
  async getQualityMetrics(validationResults) {
    const metrics = {
      overallScore: 0,
      reliability: 0,
      performance: 0,
      coverage: 0,
      maintainability: 0,
      recommendations: []
    };

    // Calculate reliability score
    const passedRate = validationResults.length > 0
      ? validationResults.filter(v => v.status === 'passed').length / validationResults.length
      : 0;
    metrics.reliability = passedRate * 100;

    // Calculate performance score based on validation times
    const avgValidationTime = validationResults.length > 0
      ? validationResults.reduce((sum, v) => sum + (v.duration || 0), 0) / validationResults.length
      : 0;
    metrics.performance = Math.max(0, 100 - (avgValidationTime / 1000) * 10); // Deduct for slow validations

    // Calculate coverage score
    metrics.coverage = this.calculateCoverageScore(validationResults);

    // Calculate maintainability score
    metrics.maintainability = this.calculateMaintainabilityScore(validationResults);

    // Calculate overall score
    metrics.overallScore = (metrics.reliability + metrics.performance + metrics.coverage + metrics.maintainability) / 4;

    // Generate recommendations
    metrics.recommendations = await this.generateQualityRecommendations(metrics);

    return metrics;
  }

  /**
   * Export validation data
   */
  async exportValidationData(format = 'json', filters = {}) {
    const history = filters.since || filters.status || filters.type
      ? this.validationHistory.filter(v => {
          if (filters.since && new Date(v.startTime) < filters.since) return false;
          if (filters.status && v.status !== filters.status) return false;
          if (filters.type && v.type !== filters.type) return false;
          return true;
        })
      : [...this.validationHistory];

    switch (format) {
      case 'json':
        return JSON.stringify(history, null, 2);
      case 'csv':
        return this.exportToCSV(history);
      case 'summary':
        return this.exportToSummary(history);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clear validation history
   */
  clearHistory() {
    this.validationHistory = [];
    this.reportCache.clear();
  }

  // Private helper methods

  /**
   * Initialize built-in validation rules
   */
  initializeBuiltInRules() {
    // Exit code validation
    this.validationRules.set('exitCode', {
      name: 'exitCode',
      description: 'Validate process exit code',
      validate: (result, config) => {
        const expectedCode = config.expectedExitCode ?? 0;
        return result.exitCode === expectedCode
          ? { status: 'passed' }
          : { status: 'failed', errors: [`Expected exit code ${expectedCode}, got ${result.exitCode}`] };
      }
    });

    // Output validation
    this.validationRules.set('outputContains', {
      name: 'outputContains',
      description: 'Validate output contains expected text',
      validate: (result, config) => {
        const expected = config.expectedOutput;
        const actual = result.stdout || '';
        return actual.includes(expected)
          ? { status: 'passed' }
          : { status: 'failed', errors: [`Expected output "${expected}" not found`] };
      }
    });

    // Error validation
    this.validationRules.set('errorFree', {
      name: 'errorFree',
      description: 'Validate no error output',
      validate: (result) => {
        const stderr = result.stderr || '';
        return stderr.trim() === ''
          ? { status: 'passed' }
          : { status: 'warning', warnings: ['Error output detected'] };
      }
    });

    // Performance validation
    this.validationRules.set('performance', {
      name: 'performance',
      description: 'Validate execution performance',
      validate: (result, config) => {
        const maxDuration = config.maxDuration || 10000;
        const duration = result.duration || 0;
        return duration <= maxDuration
          ? { status: 'passed' }
          : { status: 'failed', errors: [`Execution time ${duration}ms exceeds limit ${maxDuration}ms`] };
      }
    });

    // Pattern validation
    this.validationRules.set('pattern', {
      name: 'pattern',
      description: 'Validate output matches pattern',
      validate: (result, config) => {
        const pattern = config.pattern;
        const actual = result.stdout || '';
        const regex = new RegExp(pattern);
        return regex.test(actual)
          ? { status: 'passed' }
          : { status: 'failed', errors: [`Output does not match pattern: ${pattern}`] };
      }
    });
  }

  /**
   * Get validation rules for configuration
   */
  getValidationRules(config) {
    const rules = [];

    if (config.rules) {
      for (const ruleName of config.rules) {
        const rule = this.validationRules.get(ruleName);
        if (rule) {
          rules.push(rule);
        }
      }
    }

    // Add default rules if none specified
    if (rules.length === 0) {
      rules.push(this.validationRules.get('exitCode'));
    }

    return rules;
  }

  /**
   * Get session validation rules
   */
  getSessionValidationRules(config) {
    const rules = [];

    if (config.sessionRules) {
      for (const ruleName of config.sessionRules) {
        const rule = this.validationRules.get(ruleName);
        if (rule) {
          rules.push(rule);
        }
      }
    }

    return rules;
  }

  /**
   * Apply validation rule
   */
  async applyValidationRule(result, rule) {
    const startTime = Date.now();

    try {
      const ruleConfig = rule.config || {};
      const validation = await rule.validate(result, ruleConfig);

      return {
        ruleName: rule.name,
        ruleDescription: rule.description,
        status: validation.status,
        errors: validation.errors || [],
        warnings: validation.warnings || [],
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        ruleName: rule.name,
        ruleDescription: rule.description,
        status: 'error',
        errors: [error.message],
        duration: Date.now() - startTime
      };
    }
  }

  /**
   * Apply custom validation
   */
  async applyCustomValidation(result, customValidation) {
    const startTime = Date.now();

    try {
      const validator = this.customValidators.get(customValidation.validator);
      if (!validator) {
        throw new Error(`Custom validator not found: ${customValidation.validator}`);
      }

      const validation = await validator(result, customValidation.config);

      return {
        validatorName: customValidation.validator,
        status: validation.status,
        errors: validation.errors || [],
        warnings: validation.warnings || [],
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        validatorName: customValidation.validator,
        status: 'error',
        errors: [error.message],
        duration: Date.now() - startTime
      };
    }
  }

  /**
   * Apply session validation rule
   */
  async applySessionValidationRule(session, rule) {
    const startTime = Date.now();

    try {
      const ruleConfig = rule.config || {};
      const validation = await rule.validate(session, ruleConfig);

      return {
        ruleName: rule.name,
        ruleDescription: rule.description,
        status: validation.status,
        errors: validation.errors || [],
        warnings: validation.warnings || [],
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        ruleName: rule.name,
        ruleDescription: rule.description,
        status: 'error',
        errors: [error.message],
        duration: Date.now() - startTime
      };
    }
  }

  /**
   * Calculate validation metrics
   */
  calculateValidationMetrics(validation) {
    return {
      totalRules: validation.rules.length,
      passedRules: validation.rules.filter(r => r.status === 'passed').length,
      failedRules: validation.rules.filter(r => r.status === 'failed').length,
      warningRules: validation.rules.filter(r => r.status === 'warning').length,
      errorRules: validation.rules.filter(r => r.status === 'error').length,
      totalErrors: validation.errors.length,
      totalWarnings: validation.warnings.length
    };
  }

  /**
   * Calculate session summary
   */
  calculateSessionSummary(sessionValidation) {
    const resultValidations = sessionValidation.resultValidations;

    return {
      totalResults: resultValidations.length,
      passedResults: resultValidations.filter(v => v.status === 'passed').length,
      failedResults: resultValidations.filter(v => v.status === 'failed').length,
      warningResults: resultValidations.filter(v => v.status === 'warning').length,
      errorResults: resultValidations.filter(v => v.status === 'error').length,
      successRate: resultValidations.length > 0
        ? (resultValidations.filter(v => v.status === 'passed').length / resultValidations.length) * 100
        : 0,
      averageValidationTime: resultValidations.length > 0
        ? resultValidations.reduce((sum, v) => sum + (v.duration || 0), 0) / resultValidations.length
        : 0
    };
  }

  /**
   * Calculate report summary
   */
  calculateReportSummary(validationResults) {
    const summary = {
      totalValidations: validationResults.length,
      passedValidations: validationResults.filter(v => v.status === 'passed').length,
      failedValidations: validationResults.filter(v => v.status === 'failed').length,
      warningValidations: validationResults.filter(v => v.status === 'warning').length,
      errorValidations: validationResults.filter(v => v.status === 'error').length,
      successRate: validationResults.length > 0
        ? (validationResults.filter(v => v.status === 'passed').length / validationResults.length) * 100
        : 0
    };

    return summary;
  }

  /**
   * Generate recommendations
   */
  async generateRecommendations(validationResults) {
    const recommendations = [];

    // Analyze failure patterns
    const failedValidations = validationResults.filter(v => v.status === 'failed');
    if (failedValidations.length > 0) {
      recommendations.push({
        type: 'failure',
        priority: 'high',
        message: `${failedValidations.length} validation failures detected. Review error messages and fix underlying issues.`
      });
    }

    // Analyze performance
    const slowValidations = validationResults.filter(v => (v.duration || 0) > 5000);
    if (slowValidations.length > 0) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        message: `${slowValidations.length} validations took longer than 5 seconds. Consider optimizing test performance.`
      });
    }

    // Analyze warnings
    const warningValidations = validationResults.filter(v => v.status === 'warning');
    if (warningValidations.length > 0) {
      recommendations.push({
        type: 'warning',
        priority: 'low',
        message: `${warningValidations.length} warnings detected. Review and address potential issues.`
      });
    }

    return recommendations;
  }

  /**
   * Apply report template
   */
  async applyReportTemplate(report, templateName) {
    const template = this.reportTemplates.get(templateName);
    if (!template) {
      throw new Error(`Report template not found: ${templateName}`);
    }

    // Simple template substitution
    let content = template.content;

    // Replace template variables
    content = content.replace('{{reportId}}', report.id);
    content = content.replace('{{generatedAt}}', report.generatedAt.toISOString());
    content = content.replace('{{totalValidations}}', report.metadata.totalValidations);
    content = content.replace('{{passedValidations}}', report.metadata.passedValidations);
    content = content.replace('{{failedValidations}}', report.metadata.failedValidations);
    content = content.replace('{{successRate}}', report.summary.successRate.toFixed(2) + '%');

    return content;
  }

  /**
   * Generate default report
   */
  generateDefaultReport(report) {
    return `# Test Validation Report

**Report ID:** ${report.id}
**Generated:** ${report.generatedAt.toISOString()}
**Format:** ${report.format}

## Summary
- Total Validations: ${report.metadata.totalValidations}
- Passed: ${report.metadata.passedValidations}
- Failed: ${report.metadata.failedValidations}
- Warnings: ${report.metadata.warningValidations}
- Success Rate: ${report.summary.successRate.toFixed(2)}%

## Recommendations
${report.recommendations.map(r => `- ${r.message}`).join('\n')}
`;
  }

  /**
   * Get default report configuration
   */
  getDefaultReportConfig() {
    return {
      type: 'summary',
      format: 'html',
      includeDetails: true,
      includeCharts: true,
      includeRecommendations: true
    };
  }

  /**
   * Update validation metrics
   */
  updateValidationMetrics(validation) {
    this.validationMetrics.totalValidations++;

    switch (validation.status) {
      case 'passed':
        this.validationMetrics.successfulValidations++;
        break;
      case 'failed':
        this.validationMetrics.failedValidations++;
        break;
    }

    if (validation.duration) {
      this.validationMetrics.totalValidationTime += validation.duration;
      this.validationMetrics.averageValidationTime =
        this.validationMetrics.totalValidationTime / this.validationMetrics.totalValidations;
    }
  }

  /**
   * Calculate validation trends
   */
  calculateValidationTrends(history) {
    // Group by day and calculate trends
    const dailyStats = {};
    for (const validation of history) {
      const date = new Date(validation.startTime).toISOString().split('T')[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { total: 0, passed: 0, failed: 0 };
      }
      dailyStats[date].total++;
      if (validation.status === 'passed') dailyStats[date].passed++;
      if (validation.status === 'failed') dailyStats[date].failed++;
    }

    return Object.entries(dailyStats).map(([date, stats]) => ({
      date,
      ...stats,
      successRate: stats.total > 0 ? (stats.passed / stats.total) * 100 : 0
    }));
  }

  /**
   * Get top validation errors
   */
  getTopValidationErrors(history) {
    const errorCounts = {};

    for (const validation of history) {
      for (const error of validation.errors) {
        errorCounts[error] = (errorCounts[error] || 0) + 1;
      }
    }

    return Object.entries(errorCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([error, count]) => ({ error, count }));
  }

  /**
   * Calculate coverage score
   */
  calculateCoverageScore(validationResults) {
    // Simple coverage calculation based on validation rules applied
    const uniqueRules = new Set();
    for (const validation of validationResults) {
      for (const rule of validation.rules) {
        uniqueRules.add(rule.ruleName);
      }
    }

    const totalPossibleRules = this.validationRules.size;
    return totalPossibleRules > 0 ? (uniqueRules.size / totalPossibleRules) * 100 : 0;
  }

  /**
   * Calculate maintainability score
   */
  calculateMaintainabilityScore(validationResults) {
    // Calculate based on validation consistency and error patterns
    const totalValidations = validationResults.length;
    const passedValidations = validationResults.filter(v => v.status === 'passed').length;
    const consistency = totalValidations > 0 ? passedValidations / totalValidations : 0;

    // Deduct for complex error patterns
    const errorVariety = new Set();
    for (const validation of validationResults) {
      for (const error of validation.errors) {
        errorVariety.add(error);
      }
    }

    const complexityPenalty = Math.min(20, errorVariety.size * 2);
    return Math.max(0, consistency * 100 - complexityPenalty);
  }

  /**
   * Generate quality recommendations
   */
  async generateQualityRecommendations(metrics) {
    const recommendations = [];

    if (metrics.reliability < 80) {
      recommendations.push({
        type: 'reliability',
        priority: 'high',
        message: 'Reliability score is low. Focus on fixing failing tests.'
      });
    }

    if (metrics.performance < 70) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        message: 'Performance score is low. Optimize test execution time.'
      });
    }

    if (metrics.coverage < 60) {
      recommendations.push({
        type: 'coverage',
        priority: 'medium',
        message: 'Coverage score is low. Add more validation rules.'
      });
    }

    if (metrics.maintainability < 70) {
      recommendations.push({
        type: 'maintainability',
        priority: 'low',
        message: 'Maintainability score is low. Simplify test logic and reduce error variety.'
      });
    }

    return recommendations;
  }

  /**
   * Export to CSV
   */
  exportToCSV(history) {
    const headers = ['id', 'status', 'startTime', 'duration', 'errors', 'warnings'];
    const rows = history.map(v => [
      v.id,
      v.status,
      v.startTime,
      v.duration,
      v.errors.length,
      v.warnings.length
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Export to summary
   */
  exportToSummary(history) {
    const summary = {
      totalValidations: history.length,
      passedValidations: history.filter(v => v.status === 'passed').length,
      failedValidations: history.filter(v => v.status === 'failed').length,
      warningValidations: history.filter(v => v.status === 'warning').length,
      exportedAt: new Date().toISOString()
    };

    return JSON.stringify(summary, null, 2);
  }
}