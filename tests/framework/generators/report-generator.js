/**
 * Report Generator
 *
 * Generates comprehensive test reports for the WebKit CLI testing framework.
 * Supports multiple output formats and provides detailed analysis
 * of test execution results.
 *
 * This generator is part of the test execution engine and provides
 * comprehensive report generation capabilities.
 */

import { TestStatus } from '../enums/test-status.js';
import TestSummary from '../models/test-summary.js';

/**
 * ReportGenerator class for generating test reports
 */
export class ReportGenerator {
  /**
   * Create a new ReportGenerator instance
   * @param {Object} options - Generator options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   */
  constructor({ logger = console, config = {} } = {}) {
    this.logger = logger;
    this.config = config;
    this.templates = new Map();
    this.initializeTemplates();
  }

  /**
   * Initialize report templates
   */
  initializeTemplates() {
    // HTML report template
    this.templates.set('html', this.getHTMLTemplate());

    // Markdown report template
    this.templates.set('markdown', this.getMarkdownTemplate());

    // JSON report template
    this.templates.set('json', this.getJSONTemplate());

    // Text report template
    this.templates.set('text', this.getTextTemplate());
  }

  /**
   * Generate a test report
   * @param {TestSummary|Object} data - Test data to report
   * @param {Object} options - Report options
   * @returns {Promise<Object>} Generated report
   */
  async generateReport(data, options = {}) {
    const reportType = options.type || 'html';
    const template = this.templates.get(reportType);

    if (!template) {
      throw new Error(`Unsupported report type: ${reportType}`);
    }

    try {
      this.logger.info(`Generating ${reportType} report...`);

      // Prepare report data
      const reportData = this.prepareReportData(data, options);

      // Generate report content
      const content = await this.renderTemplate(template, reportData, options);

      // Create report metadata
      const report = {
        id: options.reportId || `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: reportType,
        title: options.title || 'Test Report',
        generatedAt: new Date().toISOString(),
        data: reportData,
        content,
        metadata: {
          ...options.metadata,
          dataSize: JSON.stringify(reportData).length,
          contentLength: content.length
        }
      };

      this.logger.info(`Generated ${reportType} report: ${report.title}`);

      return report;

    } catch (error) {
      this.logger.error(`Failed to generate ${reportType} report: ${error.message}`);
      throw error;
    }
  }

  /**
   * Prepare report data
   * @param {TestSummary|Object} data - Raw test data
   * @param {Object} options - Report options
   * @returns {Object} Prepared report data
   */
  prepareReportData(data, options = {}) {
    // If data is already a TestSummary, use it directly
    if (data instanceof TestSummary) {
      return this.prepareSummaryData(data, options);
    }

    // If data is an array of results, create a summary
    if (Array.isArray(data)) {
      const summary = new TestSummary({
        id: `summary_${Date.now()}`,
        name: options.title || 'Test Summary',
        sessionIds: options.sessionIds || []
      });

      // Add all results to summary
      data.forEach(result => {
        if (result.sessionId) {
          summary.addSession(result.sessionId, result.metrics || {});
        }
      });

      return this.prepareSummaryData(summary, options);
    }

    // Otherwise, treat as raw report data
    return {
      ...data,
      preparedAt: new Date().toISOString(),
      statistics: this.calculateStatistics(data)
    };
  }

  /**
   * Prepare TestSummary data for reporting
   * @param {TestSummary} summary - Test summary
   * @param {Object} options - Report options
   * @returns {Object} Prepared report data
   */
  prepareSummaryData(summary, options = {}) {
    const statistics = summary.getStatistics();
    const trends = this.analyzeTrends(summary);

    return {
      summary: summary.toJSON(),
      statistics,
      trends,
      analysis: this.performAnalysis(summary),
      recommendations: this.generateRecommendations(summary),
      visualizations: this.prepareVisualizationData(summary),
      metadata: {
        generatedAt: new Date().toISOString(),
        options,
        dataSources: summary.sessionIds.length
      }
    };
  }

  /**
   * Render template with data
   * @param {Function} template - Template function
   * @param {Object} data - Report data
   * @param {Object} options - Render options
   * @returns {Promise<string>} Rendered content
   */
  async renderTemplate(template, data, options = {}) {
    try {
      return await template(data, options);
    } catch (error) {
      throw new Error(`Template rendering failed: ${error.message}`);
    }
  }

  /**
   * Calculate statistics from test data
   * @param {Object} data - Test data
   * @returns {Object} Calculated statistics
   */
  calculateStatistics(data) {
    const metrics = data.metrics || {};
    const statistics = {
      testCounts: {
        total: metrics.totalTests || 0,
        passed: metrics.passedTests || 0,
        failed: metrics.failedTests || 0,
        skipped: metrics.skippedTests || 0
      },
      rates: {
        success: metrics.successRate || 0,
        failure: metrics.failedTests && metrics.totalTests
          ? (metrics.failedTests / metrics.totalTests) * 100
          : 0,
        skip: metrics.skippedTests && metrics.totalTests
          ? (metrics.skippedTests / metrics.totalTests) * 100
          : 0
      },
      performance: {
        totalExecutionTime: metrics.totalExecutionTime || 0,
        averageExecutionTime: metrics.averageExecutionTime || 0,
        totalMemoryUsage: metrics.totalMemoryUsage || 0,
        averageMemoryUsage: metrics.averageMemoryUsage || 0
      },
      distribution: this.calculateDistribution(data)
    };

    return statistics;
  }

  /**
   * Calculate distribution statistics
   * @param {Object} data - Test data
   * @returns {Object} Distribution data
   */
  calculateDistribution(data) {
    const categories = data.categories || {};
    const distribution = {};

    Object.keys(categories).forEach(category => {
      const categoryData = categories[category];
      distribution[category] = {
        count: categoryData.total || 0,
        percentage: data.metrics?.totalTests
          ? ((categoryData.total || 0) / data.metrics.totalTests) * 100
          : 0,
        successRate: categoryData.successRate || 0
      };
    });

    return distribution;
  }

  /**
   * Analyze trends in test data
   * @param {TestSummary} summary - Test summary
   * @returns {Object} Trend analysis
   */
  analyzeTrends(summary) {
    const trends = summary.trends || {};
    const metrics = summary.metrics || {};

    return {
      overall: {
        direction: trends.successRateTrend || 'stable',
        improvement: trends.improvementRate || 0,
        confidence: this.calculateTrendConfidence(summary)
      },
      performance: {
        direction: trends.performanceTrend || 'stable',
        current: metrics.averageExecutionTime || 0,
        trend: this.calculatePerformanceTrend(summary)
      },
      reliability: {
        score: this.calculateReliabilityScore(summary),
        trend: 'stable' // Placeholder for more sophisticated analysis
      }
    };
  }

  /**
   * Perform analysis on test results
   * @param {TestSummary} summary - Test summary
   * @returns {Object} Analysis results
   */
  performAnalysis(summary) {
    const metrics = summary.metrics || {};
    const analysis = {
      health: this.calculateHealthScore(metrics),
      stability: this.calculateStabilityScore(summary),
      efficiency: this.calculateEfficiencyScore(metrics),
      quality: this.calculateQualityScore(metrics),
      insights: this.generateInsights(summary)
    };

    analysis.overall = this.calculateOverallScore(analysis);

    return analysis;
  }

  /**
   * Generate recommendations based on test results
   * @param {TestSummary} summary - Test summary
   * @returns {Array<Object>} Recommendations
   */
  generateRecommendations(summary) {
    const recommendations = [];
    const metrics = summary.metrics || {};

    // Performance recommendations
    if (metrics.averageExecutionTime > 10000) { // > 10s
      recommendations.push({
        type: 'performance',
        priority: 'high',
        title: 'Optimize Test Execution Time',
        description: 'Average test execution time is above 10 seconds. Consider optimizing slow tests or running them in parallel.',
        impact: 'high'
      });
    }

    // Reliability recommendations
    if (metrics.successRate < 95) {
      recommendations.push({
        type: 'reliability',
        priority: 'high',
        title: 'Improve Test Reliability',
        description: `Success rate is ${metrics.successRate.toFixed(1)}%. Investigate and fix failing tests.`,
        impact: 'high'
      });
    }

    // Memory usage recommendations
    if (metrics.averageMemoryUsage > 100 * 1024 * 1024) { // > 100MB
      recommendations.push({
        type: 'memory',
        priority: 'medium',
        title: 'Reduce Memory Usage',
        description: 'Average memory usage is above 100MB. Consider optimizing test memory footprint.',
        impact: 'medium'
      });
    }

    // Test coverage recommendations
    if (metrics.totalTests < 50) {
      recommendations.push({
        type: 'coverage',
        priority: 'medium',
        title: 'Increase Test Coverage',
        description: 'Consider adding more tests to improve code coverage and confidence.',
        impact: 'medium'
      });
    }

    return recommendations;
  }

  /**
   * Prepare data for visualizations
   * @param {TestSummary} summary - Test summary
   * @returns {Object} Visualization data
   */
  prepareVisualizationData(summary) {
    const metrics = summary.metrics || {};

    return {
      charts: {
        pie: {
          testDistribution: [
            { label: 'Passed', value: metrics.passedTests || 0, color: '#10b981' },
            { label: 'Failed', value: metrics.failedTests || 0, color: '#ef4444' },
            { label: 'Skipped', value: metrics.skippedTests || 0, color: '#6b7280' }
          ]
        },
        bar: {
          categoryBreakdown: Object.keys(summary.categories || {}).map(category => ({
            category,
            total: summary.categories[category].total || 0,
            passed: summary.categories[category].passed || 0,
            failed: summary.categories[category].failed || 0
          }))
        },
        line: {
          executionTimes: [], // Would need historical data for this
          successRates: []    // Would need historical data for this
        }
      },
      metrics: {
        successRate: metrics.successRate || 0,
        totalTests: metrics.totalTests || 0,
        executionTime: metrics.totalExecutionTime || 0,
        memoryUsage: metrics.totalMemoryUsage || 0
      }
    };
  }

  // Helper methods for analysis calculations

  calculateTrendConfidence(summary) {
    // Simple confidence calculation based on data volume
    const totalTests = summary.metrics?.totalTests || 0;
    if (totalTests > 100) return 'high';
    if (totalTests > 50) return 'medium';
    return 'low';
  }

  calculatePerformanceTrend(summary) {
    // Placeholder for more sophisticated trend calculation
    return 'stable';
  }

  calculateHealthScore(metrics) {
    const successRate = metrics.successRate || 0;
    const failureRate = 100 - successRate;

    let score = successRate;
    if (failureRate > 10) score -= 20;
    if (failureRate > 20) score -= 30;

    return Math.max(0, Math.min(100, score));
  }

  calculateStabilityScore(summary) {
    // Simple stability calculation based on consistency
    const totalTests = summary.metrics?.totalTests || 0;
    if (totalTests === 0) return 0;

    const variance = this.calculateVariance(summary);
    return Math.max(0, 100 - (variance * 100));
  }

  calculateEfficiencyScore(metrics) {
    const avgTime = metrics.averageExecutionTime || 0;
    const avgMemory = metrics.averageMemoryUsage || 0;

    let score = 100;

    // Penalize for slow execution
    if (avgTime > 5000) score -= 30;
    else if (avgTime > 1000) score -= 15;

    // Penalize for high memory usage
    if (avgMemory > 100 * 1024 * 1024) score -= 20;
    else if (avgMemory > 50 * 1024 * 1024) score -= 10;

    return Math.max(0, score);
  }

  calculateQualityScore(metrics) {
    const successRate = metrics.successRate || 0;
    const totalTests = metrics.totalTests || 0;

    let score = successRate;

    // Bonus for high test count
    if (totalTests > 100) score += 5;
    else if (totalTests > 50) score += 3;
    else if (totalTests < 20) score -= 10;

    return Math.max(0, Math.min(100, score));
  }

  calculateOverallScore(analysis) {
    const weights = {
      health: 0.3,
      stability: 0.2,
      efficiency: 0.2,
      quality: 0.3
    };

    return Object.keys(weights).reduce((score, key) => {
      return score + (analysis[key] * weights[key]);
    }, 0);
  }

  calculateVariance(summary) {
    // Simple variance calculation
    // In a real implementation, this would be more sophisticated
    return 0.1; // Placeholder
  }

  generateInsights(summary) {
    const insights = [];
    const metrics = summary.metrics || {};

    // Performance insights
    if (metrics.averageExecutionTime < 1000) {
      insights.push({
        type: 'performance',
        message: 'Tests are executing quickly, indicating good performance.',
        sentiment: 'positive'
      });
    }

    // Reliability insights
    if (metrics.successRate > 98) {
      insights.push({
        type: 'reliability',
        message: 'Excellent test reliability with high success rate.',
        sentiment: 'positive'
      });
    }

    // Coverage insights
    if (metrics.totalTests > 100) {
      insights.push({
        type: 'coverage',
        message: 'Good test coverage with comprehensive test suite.',
        sentiment: 'positive'
      });
    }

    return insights;
  }

  // Template methods

  getHTMLTemplate() {
    return async (data, options) => {
      const { summary, statistics, analysis, recommendations, visualizations } = data;

      return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${options.title || 'Test Report'}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .header { padding: 30px; border-bottom: 1px solid #e5e7eb; }
        .content { padding: 30px; }
        .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin: 30px 0; }
        .metric-card { padding: 20px; border-radius: 8px; background: #f8fafc; border: 1px solid #e5e7eb; }
        .metric-value { font-size: 2rem; font-weight: bold; margin: 10px 0; }
        .metric-label { color: #6b7280; font-size: 0.875rem; }
        .success { color: #10b981; }
        .warning { color: #f59e0b; }
        .error { color: #ef4444; }
        .section { margin: 40px 0; }
        .section h2 { color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
        .recommendations { list-style: none; padding: 0; }
        .recommendation { padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #3b82f6; background: #eff6ff; }
        .recommendation.high { border-left-color: #ef4444; background: #fef2f2; }
        .recommendation.medium { border-left-color: #f59e0b; background: #fffbeb; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background: #f8fafc; font-weight: 600; }
        .chart-placeholder { height: 200px; background: #f8fafc; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${options.title || 'Test Report'}</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
        </div>

        <div class="content">
            <div class="metrics">
                <div class="metric-card">
                    <div class="metric-label">Total Tests</div>
                    <div class="metric-value">${statistics.testCounts.total}</div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Success Rate</div>
                    <div class="metric-value ${statistics.rates.success > 95 ? 'success' : statistics.rates.success < 90 ? 'error' : 'warning'}">
                        ${statistics.rates.success.toFixed(1)}%
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Execution Time</div>
                    <div class="metric-value">${(statistics.performance.totalExecutionTime / 1000).toFixed(1)}s</div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Overall Score</div>
                    <div class="metric-value ${analysis.overall > 80 ? 'success' : analysis.overall < 60 ? 'error' : 'warning'}">
                        ${analysis.overall.toFixed(0)}
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>Test Results Summary</h2>
                <table>
                    <tr>
                        <th>Metric</th>
                        <th>Value</th>
                        <th>Percentage</th>
                    </tr>
                    <tr>
                        <td>Passed Tests</td>
                        <td>${statistics.testCounts.passed}</td>
                        <td>${statistics.rates.success.toFixed(1)}%</td>
                    </tr>
                    <tr>
                        <td>Failed Tests</td>
                        <td>${statistics.testCounts.failed}</td>
                        <td>${statistics.rates.failure.toFixed(1)}%</td>
                    </tr>
                    <tr>
                        <td>Skipped Tests</td>
                        <td>${statistics.testCounts.skipped}</td>
                        <td>${statistics.rates.skip.toFixed(1)}%</td>
                    </tr>
                </table>
            </div>

            ${recommendations.length > 0 ? `
            <div class="section">
                <h2>Recommendations</h2>
                <ul class="recommendations">
                    ${recommendations.map(rec => `
                        <li class="recommendation ${rec.priority}">
                            <strong>${rec.title}</strong>
                            <p>${rec.description}</p>
                        </li>
                    `).join('')}
                </ul>
            </div>
            ` : ''}

            <div class="section">
                <h2>Analysis Details</h2>
                <table>
                    <tr>
                        <th>Aspect</th>
                        <th>Score</th>
                        <th>Status</th>
                    </tr>
                    <tr>
                        <td>Health</td>
                        <td>${analysis.health.toFixed(1)}</td>
                        <td>${analysis.health > 80 ? 'Good' : analysis.health > 60 ? 'Fair' : 'Poor'}</td>
                    </tr>
                    <tr>
                        <td>Stability</td>
                        <td>${analysis.stability.toFixed(1)}</td>
                        <td>${analysis.stability > 80 ? 'Good' : analysis.stability > 60 ? 'Fair' : 'Poor'}</td>
                    </tr>
                    <tr>
                        <td>Efficiency</td>
                        <td>${analysis.efficiency.toFixed(1)}</td>
                        <td>${analysis.efficiency > 80 ? 'Good' : analysis.efficiency > 60 ? 'Fair' : 'Poor'}</td>
                    </tr>
                    <tr>
                        <td>Quality</td>
                        <td>${analysis.quality.toFixed(1)}</td>
                        <td>${analysis.quality > 80 ? 'Good' : analysis.quality > 60 ? 'Fair' : 'Poor'}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>
</body>
</html>
      `;
    };
  }

  getMarkdownTemplate() {
    return async (data, options) => {
      const { summary, statistics, analysis, recommendations } = data;

      return `# ${options.title || 'Test Report'}

*Generated on ${new Date().toLocaleString()}*

## Summary

- **Total Tests**: ${statistics.testCounts.total}
- **Success Rate**: ${statistics.rates.success.toFixed(1)}%
- **Execution Time**: ${(statistics.performance.totalExecutionTime / 1000).toFixed(1)}s
- **Overall Score**: ${analysis.overall.toFixed(0)}/100

## Test Results

| Metric | Count | Percentage |
|--------|--------|------------|
| Passed | ${statistics.testCounts.passed} | ${statistics.rates.success.toFixed(1)}% |
| Failed | ${statistics.testCounts.failed} | ${statistics.rates.failure.toFixed(1)}% |
| Skipped | ${statistics.testCounts.skipped} | ${statistics.rates.skip.toFixed(1)}% |

## Analysis

| Aspect | Score | Status |
|--------|-------|--------|
| Health | ${analysis.health.toFixed(1)} | ${analysis.health > 80 ? 'Good' : analysis.health > 60 ? 'Fair' : 'Poor'} |
| Stability | ${analysis.stability.toFixed(1)} | ${analysis.stability > 80 ? 'Good' : analysis.stability > 60 ? 'Fair' : 'Poor'} |
| Efficiency | ${analysis.efficiency.toFixed(1)} | ${analysis.efficiency > 80 ? 'Good' : analysis.efficiency > 60 ? 'Fair' : 'Poor'} |
| Quality | ${analysis.quality.toFixed(1)} | ${analysis.quality > 80 ? 'Good' : analysis.quality > 60 ? 'Fair' : 'Poor'} |

${recommendations.length > 0 ? `
## Recommendations

${recommendations.map(rec => `
### ${rec.title} (${rec.priority})
${rec.description}
`).join('')}
` : ''}

---
*Report generated by WebKit CLI Testing Framework*
`;
    };
  }

  getJSONTemplate() {
    return async (data, options) => {
      return JSON.stringify({
        report: {
          title: options.title || 'Test Report',
          generatedAt: new Date().toISOString(),
          generator: 'WebKit CLI Testing Framework'
        },
        data
      }, null, 2);
    };
  }

  getTextTemplate() {
    return async (data, options) => {
      const { summary, statistics, analysis, recommendations } = data;

      return `
${options.title || 'Test Report'}
=====================
Generated: ${new Date().toLocaleString()}

SUMMARY
-------
Total Tests: ${statistics.testCounts.total}
Success Rate: ${statistics.rates.success.toFixed(1)}%
Execution Time: ${(statistics.performance.totalExecutionTime / 1000).toFixed(1)}s
Overall Score: ${analysis.overall.toFixed(0)}/100

TEST RESULTS
------------
Passed: ${statistics.testCounts.passed} (${statistics.rates.success.toFixed(1)}%)
Failed: ${statistics.testCounts.failed} (${statistics.rates.failure.toFixed(1)}%)
Skipped: ${statistics.testCounts.skipped} (${statistics.rates.skip.toFixed(1)}%)

ANALYSIS
--------
Health: ${analysis.health.toFixed(1)} (${analysis.health > 80 ? 'Good' : analysis.health > 60 ? 'Fair' : 'Poor'})
Stability: ${analysis.stability.toFixed(1)} (${analysis.stability > 80 ? 'Good' : analysis.stability > 60 ? 'Fair' : 'Poor'})
Efficiency: ${analysis.efficiency.toFixed(1)} (${analysis.efficiency > 80 ? 'Good' : analysis.efficiency > 60 ? 'Fair' : 'Poor'})
Quality: ${analysis.quality.toFixed(1)} (${analysis.quality > 80 ? 'Good' : analysis.quality > 60 ? 'Fair' : 'Poor'})

${recommendations.length > 0 ? `
RECOMMENDATIONS
---------------
${recommendations.map(rec => `
${rec.title} (${rec.priority}): ${rec.description}
`).join('\n')}
` : ''}
`;
    };
  }

  /**
   * Register a custom template
   * @param {string} name - Template name
   * @param {Function} template - Template function
   */
  registerTemplate(name, template) {
    this.templates.set(name, template);
    this.logger.info(`Registered custom template: ${name}`);
  }

  /**
   * Get available templates
   * @returns {Array<string>} Available template names
   */
  getAvailableTemplates() {
    return Array.from(this.templates.keys());
  }
}

export default ReportGenerator;