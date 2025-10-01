/**
 * TestReport Model
 *
 * Represents a comprehensive test report with session data, results,
 * and detailed analysis. Provides structured reporting capabilities.
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * TestReport Model
 *
 * Comprehensive test report that aggregates session data, results,
 * and provides detailed analysis and recommendations.
 */
export class TestReport {
  constructor(options = {}) {
    this.reportId = options.reportId || `report_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.sessionId = options.sessionId || null;
    this.testProjectName = options.testProjectName || 'unknown';
    this.generatedAt = options.generatedAt || new Date().toISOString();
    this.generatedBy = options.generatedBy || 'system';
    this.reportType = options.reportType || 'comprehensive';
    this.title = options.title || `Test Report - ${this.testProjectName}`;
    this.summary = options.summary || {};
    this.sessions = options.sessions || [];
    this.results = options.results || [];
    this.aggregates = options.aggregates || {};
    this.performance = options.performance || {};
    this.validations = options.validations || [];
    this.fileOperations = options.fileOperations || {};
    this.recommendations = options.recommendations || [];
    this.issues = options.issues || [];
    this.metadata = options.metadata || {};
    this.formats = options.formats || ['json', 'summary'];
  }

  /**
   * Create TestReport from session
   */
  static fromSession(session, options = {}) {
    const aggregates = TestReport.calculateSessionAggregates(session);
    const performance = TestReport.calculateSessionPerformance(session);
    const fileOperations = TestReport.calculateSessionFileOperations(session);
    const recommendations = TestReport.generateSessionRecommendations(session, aggregates);
    const issues = TestReport.identifySessionIssues(session, aggregates);

    return new TestReport({
      sessionId: session.sessionId,
      testProjectName: session.testProjectName,
      reportType: 'session',
      title: `Session Report - ${session.testProjectName}`,
      summary: {
        sessionId: session.sessionId,
        status: session.status,
        startTime: session.startTime,
        endTime: session.endTime,
        duration: TestReport.calculateDuration(session.startTime, session.endTime),
        totalCommands: session.testResults?.length || 0
      },
      sessions: [session],
      results: session.testResults || [],
      aggregates,
      performance,
      fileOperations,
      recommendations,
      issues,
      metadata: {
        sessionMetadata: session.metadata,
        environment: session.environment,
        sessionTags: session.sessionTags
      },
      ...options
    });
  }

  /**
   * Create TestReport from multiple sessions
   */
  static fromSessions(sessions, options = {}) {
    const aggregates = TestReport.calculateMultiSessionAggregates(sessions);
    const performance = TestReport.calculateMultiSessionPerformance(sessions);
    const fileOperations = TestReport.calculateMultiSessionFileOperations(sessions);
    const recommendations = TestReport.generateMultiSessionRecommendations(sessions, aggregates);
    const issues = TestReport.identifyMultiSessionIssues(sessions, aggregates);

    const allResults = sessions.flatMap(session => session.testResults || []);

    return new TestReport({
      testProjectName: options.testProjectName || 'multi-session',
      reportType: 'multi-session',
      title: `Multi-Session Report - ${sessions.length} Sessions`,
      summary: {
        totalSessions: sessions.length,
        totalCommands: allResults.length,
        sessionRange: {
          start: sessions.reduce((earliest, session) =>
            new Date(session.startTime) < new Date(earliest.startTime) ? session : earliest
          ).startTime,
          end: sessions.reduce((latest, session) =>
            new Date(session.endTime || session.startTime) > new Date(latest.endTime || latest.startTime) ? session : latest
          ).endTime || sessions[0].startTime
        }
      },
      sessions,
      results: allResults,
      aggregates,
      performance,
      fileOperations,
      recommendations,
      issues,
      ...options
    });
  }

  /**
   * Create TestReport from results collection
   */
  static fromResults(results, options = {}) {
    const aggregates = TestReport.calculateResultsAggregates(results);
    const performance = TestReport.calculateResultsPerformance(results);
    const fileOperations = TestReport.calculateResultsFileOperations(results);
    const recommendations = TestReport.generateResultsRecommendations(results, aggregates);
    const issues = TestReport.identifyResultsIssues(results, aggregates);

    return new TestReport({
      testProjectName: options.testProjectName || 'results-collection',
      reportType: 'results',
      title: `Results Report - ${results.length} Results`,
      summary: {
        totalResults: results.length,
        generatedAt: new Date().toISOString()
      },
      results,
      aggregates,
      performance,
      fileOperations,
      recommendations,
      issues,
      ...options
    });
  }

  /**
   * Calculate session aggregates
   */
  static calculateSessionAggregates(session) {
    const results = session.testResults || [];
    const totalCommands = results.length;
    const successfulCommands = results.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;
    const successRate = totalCommands > 0 ? Math.round((successfulCommands / totalCommands) * 100) : 0;

    const totalExecutionTime = results.reduce((sum, r) => sum + (r.executionTime || 0), 0);
    const averageExecutionTime = totalCommands > 0 ? Math.round(totalExecutionTime / totalCommands) : 0;

    // Validation statistics
    let totalValidations = 0;
    let successfulValidations = 0;
    results.forEach(result => {
      if (result.validationResults) {
        totalValidations += result.validationResults.length;
        successfulValidations += result.validationResults.filter(v => v.passed).length;
      }
    });

    const validationSuccessRate = totalValidations > 0 ? Math.round((successfulValidations / totalValidations) * 100) : 100;

    return {
      totalCommands,
      successfulCommands,
      failedCommands,
      successRate,
      totalExecutionTime,
      averageExecutionTime,
      totalValidations,
      successfulValidations,
      validationSuccessRate,
      commandDistribution: TestReport.calculateCommandDistribution(results),
      errorDistribution: TestReport.calculateErrorDistribution(results)
    };
  }

  /**
   * Calculate session performance metrics
   */
  static calculateSessionPerformance(session) {
    const results = session.testResults || [];
    const executionTimes = results.map(r => r.executionTime || 0).filter(t => t > 0);

    if (executionTimes.length === 0) {
      return { noData: true };
    }

    const sortedTimes = executionTimes.slice().sort((a, b) => a - b);
    const median = TestReport.calculateMedian(sortedTimes);
    const p95 = TestReport.calculatePercentile(sortedTimes, 95);
    const p99 = TestReport.calculatePercentile(sortedTimes, 99);

    return {
      min: Math.min(...executionTimes),
      max: Math.max(...executionTimes),
      mean: Math.round(executionTimes.reduce((sum, time) => sum + time, 0) / executionTimes.length),
      median,
      p95,
      p99,
      totalCommands: results.length,
      fastCommands: executionTimes.filter(t => t < 100).length,
      slowCommands: executionTimes.filter(t => t > 5000).length
    };
  }

  /**
   * Calculate session file operations
   */
  static calculateSessionFileOperations(session) {
    const results = session.testResults || [];

    const totalCreated = results.reduce((sum, r) => sum + (r.filesCreated?.length || 0), 0);
    const totalModified = results.reduce((sum, r) => sum + (r.filesModified?.length || 0), 0);
    const totalDeleted = results.reduce((sum, r) => sum + (r.filesDeleted?.length || 0), 0);

    return {
      totalFilesCreated: totalCreated,
      totalFilesModified: totalModified,
      totalFilesDeleted: totalDeleted,
      totalFileOperations: totalCreated + totalModified + totalDeleted,
      averageFilesPerCommand: results.length > 0 ? Math.round((totalCreated + totalModified) / results.length) : 0,
      commandsWithFileOperations: results.filter(r =>
        (r.filesCreated?.length || 0) > 0 || (r.filesModified?.length || 0) > 0
      ).length
    };
  }

  /**
   * Calculate multi-session aggregates
   */
  static calculateMultiSessionAggregates(sessions) {
    const allResults = sessions.flatMap(session => session.testResults || []);
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'completed').length;

    const sessionAggregates = sessions.map(session =>
      TestReport.calculateSessionAggregates(session)
    );

    return {
      totalSessions,
      completedSessions,
      failedSessions: totalSessions - completedSessions,
      sessionCompletionRate: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0,
      totalCommands: allResults.length,
      ...TestReport.calculateResultsAggregates(allResults),
      averageCommandsPerSession: totalSessions > 0 ? Math.round(allResults.length / totalSessions) : 0
    };
  }

  /**
   * Calculate results aggregates
   */
  static calculateResultsAggregates(results) {
    const totalResults = results.length;
    const successfulResults = results.filter(r => r.success).length;
    const failedResults = totalResults - successfulResults;
    const successRate = totalResults > 0 ? Math.round((successfulResults / totalResults) * 100) : 0;

    return {
      totalResults,
      successfulResults,
      failedResults,
      successRate,
      commandDistribution: TestReport.calculateCommandDistribution(results),
      errorDistribution: TestReport.calculateErrorDistribution(results)
    };
  }

  /**
   * Calculate command distribution
   */
  static calculateCommandDistribution(results) {
    const distribution = {};
    results.forEach(result => {
      distribution[result.command] = (distribution[result.command] || 0) + 1;
    });
    return distribution;
  }

  /**
   * Calculate error distribution
   */
  static calculateErrorDistribution(results) {
    const distribution = {};
    const failedResults = results.filter(r => !r.success);

    failedResults.forEach(result => {
      const errorType = result.error?.type || 'unknown';
      distribution[errorType] = (distribution[errorType] || 0) + 1;
    });

    return distribution;
  }

  /**
   * Generate session recommendations
   */
  static generateSessionRecommendations(session, aggregates) {
    const recommendations = [];

    // Success rate recommendations
    if (aggregates.successRate < 80) {
      recommendations.push({
        type: 'success_rate',
        priority: 'high',
        message: `Low success rate (${aggregates.successRate}%). Investigate failing commands.`,
        action: 'Review failed command results and error messages'
      });
    }

    // Performance recommendations
    if (aggregates.averageExecutionTime > 5000) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        message: `High average execution time (${aggregates.averageExecutionTime}ms). Consider optimization.`,
        action: 'Profile slow commands and identify bottlenecks'
      });
    }

    // Validation recommendations
    if (aggregates.validationSuccessRate < 90) {
      recommendations.push({
        type: 'validation',
        priority: 'medium',
        message: `Low validation success rate (${aggregates.validationSuccessRate}%). Check validation rules.`,
        action: 'Review validation criteria and update as needed'
      });
    }

    return recommendations;
  }

  /**
   * Identify session issues
   */
  static identifySessionIssues(session, aggregates) {
    const issues = [];

    // Failed commands
    if (aggregates.failedCommands > 0) {
      issues.push({
        type: 'failed_commands',
        severity: 'error',
        count: aggregates.failedCommands,
        message: `${aggregates.failedCommands} commands failed`
      });
    }

    // Performance issues
    if (aggregates.averageExecutionTime > 10000) {
      issues.push({
        type: 'performance',
        severity: 'warning',
        count: aggregates.totalCommands,
        message: 'High average execution time detected'
      });
    }

    // Validation issues
    if (aggregates.validationSuccessRate < 80) {
      issues.push({
        type: 'validation',
        severity: 'warning',
        count: aggregates.totalValidations - aggregates.successfulValidations,
        message: 'Multiple validation failures detected'
      });
    }

    return issues;
  }

  /**
   * Calculate median value
   */
  static calculateMedian(values) {
    if (values.length === 0) return 0;
    const mid = Math.floor(values.length / 2);
    return values.length % 2 === 0
      ? (values[mid - 1] + values[mid]) / 2
      : values[mid];
  }

  /**
   * Calculate percentile
   */
  static calculatePercentile(values, percentile) {
    if (values.length === 0) return 0;
    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[Math.max(0, Math.min(index, values.length - 1))];
  }

  /**
   * Calculate duration between timestamps
   */
  static calculateDuration(startTime, endTime) {
    if (!startTime || !endTime) return null;

    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = end - start; // milliseconds

    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    return {
      milliseconds: duration,
      seconds: seconds % 60,
      minutes: minutes % 60,
      hours,
      formatted: `${hours}h ${minutes % 60}m ${seconds % 60}s`
    };
  }

  // Placeholder methods for multi-session calculations
  static calculateMultiSessionPerformance() {
    return { placeholder: 'multi-session performance calculation' };
  }

  static calculateMultiSessionFileOperations() {
    return { placeholder: 'multi-session file operations calculation' };
  }

  static generateMultiSessionRecommendations() {
    return [];
  }

  static identifyMultiSessionIssues() {
    return [];
  }

  static calculateResultsPerformance() {
    return { placeholder: 'results performance calculation' };
  }

  static calculateResultsFileOperations() {
    return { placeholder: 'results file operations calculation' };
  }

  static generateResultsRecommendations() {
    return [];
  }

  static identifyResultsIssues() {
    return [];
  }

  /**
   * Export report in various formats
   */
  export(format = 'json') {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(this.toJSON(), null, 2);

      case 'summary':
        return this.toSummary();

      case 'markdown':
        return this.toMarkdown();

      case 'html':
        return this.toHTML();

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Convert to JSON object
   */
  toJSON() {
    return {
      reportId: this.reportId,
      sessionId: this.sessionId,
      testProjectName: this.testProjectName,
      generatedAt: this.generatedAt,
      generatedBy: this.generatedBy,
      reportType: this.reportType,
      title: this.title,
      summary: this.summary,
      sessions: this.sessions,
      results: this.results,
      aggregates: this.aggregates,
      performance: this.performance,
      validations: this.validations,
      fileOperations: this.fileOperations,
      recommendations: this.recommendations,
      issues: this.issues,
      metadata: this.metadata,
      formats: this.formats
    };
  }

  /**
   * Generate summary text
   */
  toSummary() {
    const summary = this.summary;
    const aggregates = this.aggregates;

    return `
# ${this.title}

**Report ID**: ${this.reportId}
**Generated**: ${this.generatedAt}
**Report Type**: ${this.reportType}

## Summary
${Object.entries(summary)
  .map(([key, value]) => {
    if (typeof value === 'object') {
      return `- **${key}**: ${JSON.stringify(value)}`;
    }
    return `- **${key}**: ${value}`;
  })
  .join('\n')}

## Results Overview
- **Total Commands**: ${aggregates.totalCommands || 0}
- **Success Rate**: ${aggregates.successRate || 0}%
- **Average Execution Time**: ${aggregates.averageExecutionTime || 0}ms

## Top Commands
${Object.entries(aggregates.commandDistribution || {})
  .sort(([,a], [,b]) => b - a)
  .slice(0, 5)
  .map(([command, count]) => `- ${command}: ${count}`)
  .join('\n')}

## Issues
${this.issues.length > 0
  ? this.issues.map(issue => `- ${issue.severity.toUpperCase()}: ${issue.message}`).join('\n')
  : 'No issues detected'
}

## Recommendations
${this.recommendations.length > 0
  ? this.recommendations.map(rec => `- ${rec.priority.toUpperCase()}: ${rec.message}`).join('\n')
  : 'No recommendations'
}

---
*Generated by WebKit CLI Testing Framework*
    `.trim();
  }

  /**
   * Generate markdown report
   */
  toMarkdown() {
    const summary = this.toSummary();

    let markdown = summary + '\n\n';

    // Add detailed sections
    if (this.performance && Object.keys(this.performance).length > 0) {
      markdown += '## Performance Metrics\n\n';
      markdown += Object.entries(this.performance)
        .map(([key, value]) => `- **${key}**: ${typeof value === 'number' ? `${value}ms` : JSON.stringify(value)}`)
        .join('\n') + '\n\n';
    }

    if (this.fileOperations && Object.keys(this.fileOperations).length > 0) {
      markdown += '## File Operations\n\n';
      markdown += Object.entries(this.fileOperations)
        .map(([key, value]) => `- **${key}**: ${value}`)
        .join('\n') + '\n\n';
    }

    if (this.issues.length > 0) {
      markdown += '## Detailed Issues\n\n';
      this.issues.forEach(issue => {
        markdown += `### ${issue.type}\n`;
        markdown += `- **Severity**: ${issue.severity}\n`;
        markdown += `- **Count**: ${issue.count}\n`;
        markdown += `- **Message**: ${issue.message}\n\n`;
      });
    }

    if (this.recommendations.length > 0) {
      markdown += '## Detailed Recommendations\n\n';
      this.recommendations.forEach(rec => {
        markdown += `### ${rec.type}\n`;
        markdown += `- **Priority**: ${rec.priority}\n`;
        markdown += `- **Message**: ${rec.message}\n`;
        if (rec.action) {
          markdown += `- **Action**: ${rec.action}\n`;
        }
        markdown += '\n';
      });
    }

    return markdown;
  }

  /**
   * Generate HTML report
   */
  toHTML() {
    const markdown = this.toMarkdown();
    // Simple markdown to HTML conversion
    return markdown
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
      .replace(/\n/g, '<br>');
  }

  /**
   * Clone the report
   */
  clone() {
    return new TestReport({
      reportId: this.reportId,
      sessionId: this.sessionId,
      testProjectName: this.testProjectName,
      generatedAt: this.generatedAt,
      generatedBy: this.generatedBy,
      reportType: this.reportType,
      title: this.title,
      summary: { ...this.summary },
      sessions: this.sessions.map(session => ({ ...session })),
      results: this.results.map(result => ({ ...result })),
      aggregates: { ...this.aggregates },
      performance: { ...this.performance },
      validations: [...this.validations],
      fileOperations: { ...this.fileOperations },
      recommendations: this.recommendations.map(rec => ({ ...rec })),
      issues: this.issues.map(issue => ({ ...issue })),
      metadata: { ...this.metadata },
      formats: [...this.formats]
    });
  }

  /**
   * Validate report structure
   */
  validate() {
    const errors = [];

    if (!this.reportId) {
      errors.push('Report ID is required');
    }

    if (!this.testProjectName) {
      errors.push('Test project name is required');
    }

    if (!this.generatedAt) {
      errors.push('Generated timestamp is required');
    }

    if (!this.reportType) {
      errors.push('Report type is required');
    }

    if (!Array.isArray(this.sessions)) {
      errors.push('Sessions must be an array');
    }

    if (!Array.isArray(this.results)) {
      errors.push('Results must be an array');
    }

    if (!Array.isArray(this.recommendations)) {
      errors.push('Recommendations must be an array');
    }

    if (!Array.isArray(this.issues)) {
      errors.push('Issues must be an array');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * TestReport Factory
 * Provides utility methods for creating test reports
 */
export class TestReportFactory {
  /**
   * Create session report
   */
  static createSessionReport(session, options = {}) {
    return TestReport.fromSession(session, options);
  }

  /**
   * Create multi-session report
   */
  static createMultiSessionReport(sessions, options = {}) {
    return TestReport.fromSessions(sessions, options);
  }

  /**
   * Create results report
   */
  static createResultsReport(results, options = {}) {
    return TestReport.fromResults(results, options);
  }

  /**
   * Create comparison report
   */
  static createComparisonReport(report1, report2, options = {}) {
    const comparison = TestReportFactory.compareReports(report1, report2);

    return new TestReport({
      testProjectName: options.testProjectName || 'comparison',
      reportType: 'comparison',
      title: `Comparison Report - ${report1.title} vs ${report2.title}`,
      summary: {
        report1Title: report1.title,
        report2Title: report2.title,
        comparisonGeneratedAt: new Date().toISOString()
      },
      comparison,
      ...options
    });
  }

  /**
   * Compare two reports
   */
  static compareReports(report1, report2) {
    return {
      successRate: {
        report1: report1.aggregates.successRate || 0,
        report2: report2.aggregates.successRate || 0,
        difference: (report2.aggregates.successRate || 0) - (report1.aggregates.successRate || 0)
      },
      totalCommands: {
        report1: report1.aggregates.totalCommands || 0,
        report2: report2.aggregates.totalCommands || 0,
        difference: (report2.aggregates.totalCommands || 0) - (report1.aggregates.totalCommands || 0)
      },
      averageExecutionTime: {
        report1: report1.aggregates.averageExecutionTime || 0,
        report2: report2.aggregates.averageExecutionTime || 0,
        difference: (report2.aggregates.averageExecutionTime || 0) - (report1.aggregates.averageExecutionTime || 0)
      },
      issuesCount: {
        report1: report1.issues.length,
        report2: report2.issues.length,
        difference: report2.issues.length - report1.issues.length
      },
      recommendationsCount: {
        report1: report1.recommendations.length,
        report2: report2.recommendations.length,
        difference: report2.recommendations.length - report1.recommendations.length
      }
    };
  }
}

// Export for use as module
export default TestReport;