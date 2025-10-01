import { promises as fs } from 'fs';
import path from 'path';

/**
 * JSON Report Generator for WebKit CLI Testing Framework
 * Generates structured JSON reports with comprehensive test data
 */
export class JSONReportGenerator {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || './reports',
      includeRawData: options.includeRawData !== false,
      includeMetrics: options.includeMetrics !== false,
      includeDetails: options.includeDetails !== false,
      format: options.format || 'pretty', // 'pretty' or 'compact'
      compress: options.compress || false,
      ...options
    };

    this.reportData = {
      metadata: {},
      summary: {},
      sessions: [],
      results: [],
      categories: {},
      trends: {},
      details: {},
      metrics: {}
    };
  }

  /**
   * Generate comprehensive JSON report from test results
   * @param {Object} testData - Test data and results
   * @returns {Promise<string>} Path to generated JSON report
   */
  async generateReport(testData) {
    try {
      await this.processTestData(testData);
      const jsonContent = this.formatJSON();
      const outputPath = await this.saveReport(jsonContent);

      // Generate additional JSON files for specific data
      if (this.options.includeMetrics) {
        await this.generateMetricsReport();
      }

      if (this.options.includeDetails) {
        await this.generateDetailsReport();
      }

      return outputPath;
    } catch (error) {
      console.error('Error generating JSON report:', error);
      throw new Error(`JSON report generation failed: ${error.message}`);
    }
  }

  /**
   * Process test data and prepare for JSON output
   * @param {Object} testData - Raw test data
   */
  async processTestData(testData) {
    const {
      summary = {},
      sessions = [],
      results = [],
      metadata = {},
      trends = {},
      categories = {},
      environment = {},
      configuration = {}
    } = testData;

    // Process metadata
    this.reportData.metadata = {
      ...metadata,
      generatedAt: new Date().toISOString(),
      reportVersion: '1.0.0',
      framework: 'WebKit CLI Testing Framework',
      format: 'json',
      generator: 'JSONReportGenerator',
      environment: environment,
      configuration: configuration
    };

    // Process summary
    this.reportData.summary = {
      totalTests: summary.totalTests || 0,
      passedTests: summary.passedTests || 0,
      failedTests: summary.failedTests || 0,
      skippedTests: summary.skippedTests || 0,
      successRate: this.calculateSuccessRate(summary),
      executionTime: summary.executionTime || 0,
      totalSessions: sessions.length,
      activeSessions: sessions.filter(s => s.status === 'running').length,
      completedSessions: sessions.filter(s => s.status === 'completed').length,
      failedSessions: sessions.filter(s => s.status === 'failed').length,
      averageExecutionTime: this.calculateAverageExecutionTime(sessions),
      startTime: this.getEarliestStartTime(sessions),
      endTime: this.getLatestEndTime(sessions)
    };

    // Process sessions
    this.reportData.sessions = sessions.map(session => ({
      id: session.id,
      name: session.name,
      description: session.description,
      status: session.status,
      environment: session.environment,
      startTime: session.startTime,
      endTime: session.endTime,
      duration: session.duration || 0,
      testCount: session.tests?.length || 0,
      configuration: session.configuration || {},
      progress: session.progress || {},
      successRate: this.calculateSessionSuccessRate(session),
      metadata: session.metadata || {}
    }));

    // Process results
    this.reportData.results = results.map(result => ({
      id: result.id,
      sessionId: result.sessionId,
      name: result.name,
      type: result.type,
      status: result.status,
      duration: result.duration || 0,
      startTime: result.startTime,
      endTime: result.endTime,
      error: result.error || null,
      warning: result.warning || null,
      metrics: result.metrics || {},
      details: result.details || {},
      category: result.category || 'unknown',
      priority: result.priority || 'normal',
      tags: result.tags || []
    }));

    // Process categories
    this.reportData.categories = Object.entries(categories).reduce((acc, [category, data]) => {
      acc[category] = {
        total: data.total || 0,
        passed: data.passed || 0,
        failed: data.failed || 0,
        skipped: data.skipped || 0,
        successRate: data.successRate || 0,
        averageExecutionTime: data.averageExecutionTime || 0,
        minExecutionTime: data.minExecutionTime || 0,
        maxExecutionTime: data.maxExecutionTime || 0,
        tests: data.tests || []
      };
      return acc;
    }, {});

    // Process trends
    this.reportData.trends = {
      daily: this.processTrendData(trends.daily || []),
      weekly: this.processTrendData(trends.weekly || []),
      monthly: this.processTrendData(trends.monthly || []),
      summary: this.generateTrendSummary(trends)
    };

    // Process details
    this.reportData.details = {
      failedResults: results.filter(r => r.status === 'failed'),
      passedResults: results.filter(r => r.status === 'passed'),
      skippedResults: results.filter(r => r.status === 'skipped'),
      slowestTests: this.getSlowestTests(results, 10),
      fastestTests: this.getFastestTests(results, 10),
      flakyTests: this.getFlakyTests(results),
      environmentInfo: environment,
      systemInfo: await this.getSystemInfo()
    };

    // Process metrics
    if (this.options.includeMetrics) {
      this.reportData.metrics = this.calculateMetrics(testData);
    }
  }

  /**
   * Calculate success rate
   * @param {Object} summary - Summary data
   * @returns {number} Success rate percentage
   */
  calculateSuccessRate(summary) {
    const total = summary.totalTests || 0;
    const passed = summary.passedTests || 0;
    return total > 0 ? Math.round((passed / total) * 100 * 100) / 100 : 0;
  }

  /**
   * Calculate average execution time
   * @param {Array} sessions - Test sessions
   * @returns {number} Average execution time in milliseconds
   */
  calculateAverageExecutionTime(sessions) {
    const completedSessions = sessions.filter(s => s.duration > 0);
    if (completedSessions.length === 0) return 0;

    const totalDuration = completedSessions.reduce((sum, session) => sum + session.duration, 0);
    return Math.round(totalDuration / completedSessions.length);
  }

  /**
   * Calculate session success rate
   * @param {Object} session - Test session
   * @returns {number} Session success rate percentage
   */
  calculateSessionSuccessRate(session) {
    if (!session.results || session.results.length === 0) return 0;

    const passed = session.results.filter(r => r.status === 'passed').length;
    return Math.round((passed / session.results.length) * 100 * 100) / 100;
  }

  /**
   * Get earliest start time
   * @param {Array} sessions - Test sessions
   * @returns {string|null} Earliest start time
   */
  getEarliestStartTime(sessions) {
    const startTimes = sessions
      .filter(s => s.startTime)
      .map(s => new Date(s.startTime));

    return startTimes.length > 0 ? new Date(Math.min(...startTimes)).toISOString() : null;
  }

  /**
   * Get latest end time
   * @param {Array} sessions - Test sessions
   * @returns {string|null} Latest end time
   */
  getLatestEndTime(sessions) {
    const endTimes = sessions
      .filter(s => s.endTime)
      .map(s => new Date(s.endTime));

    return endTimes.length > 0 ? new Date(Math.max(...endTimes)).toISOString() : null;
  }

  /**
   * Process trend data
   * @param {Array} trendData - Raw trend data
   * @returns {Array} Processed trend data
   */
  processTrendData(trendData) {
    return trendData.map(item => ({
      date: item.date || item.period,
      totalTests: item.totalTests || 0,
      passedTests: item.passedTests || 0,
      failedTests: item.failedTests || 0,
      skippedTests: item.skippedTests || 0,
      successRate: item.successRate || 0,
      executionTime: item.executionTime || 0,
      averageExecutionTime: item.averageExecutionTime || 0,
      timestamp: new Date(item.date || item.period).getTime()
    })).sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Generate trend summary
   * @param {Object} trends - Trend data
   * @returns {Object} Trend summary
   */
  generateTrendSummary(trends) {
    const dailyTrends = this.processTrendData(trends.daily || []);
    const weeklyTrends = this.processTrendData(trends.weekly || []);
    const monthlyTrends = this.processTrendData(trends.monthly || []);

    return {
      totalDataPoints: dailyTrends.length + weeklyTrends.length + monthlyTrends.length,
      dateRange: {
        start: this.getTrendStartDate([dailyTrends, weeklyTrends, monthlyTrends]),
        end: this.getTrendEndDate([dailyTrends, weeklyTrends, monthlyTrends])
      },
      averages: {
        dailySuccessRate: this.calculateAverageSuccessRate(dailyTrends),
        weeklySuccessRate: this.calculateAverageSuccessRate(weeklyTrends),
        monthlySuccessRate: this.calculateAverageSuccessRate(monthlyTrends)
      },
      trends: {
        dailyTrend: this.calculateTrendDirection(dailyTrends),
        weeklyTrend: this.calculateTrendDirection(weeklyTrends),
        monthlyTrend: this.calculateTrendDirection(monthlyTrends)
      }
    };
  }

  /**
   * Get trend start date
   * @param {Array} trendArrays - Array of trend data arrays
   * @returns {string|null} Earliest date
   */
  getTrendStartDate(trendArrays) {
    const allDates = trendArrays.flat().filter(t => t.timestamp).map(t => t.timestamp);
    return allDates.length > 0 ? new Date(Math.min(...allDates)).toISOString() : null;
  }

  /**
   * Get trend end date
   * @param {Array} trendArrays - Array of trend data arrays
   * @returns {string|null} Latest date
   */
  getTrendEndDate(trendArrays) {
    const allDates = trendArrays.flat().filter(t => t.timestamp).map(t => t.timestamp);
    return allDates.length > 0 ? new Date(Math.max(...allDates)).toISOString() : null;
  }

  /**
   * Calculate average success rate
   * @param {Array} trendData - Trend data
   * @returns {number} Average success rate
   */
  calculateAverageSuccessRate(trendData) {
    if (trendData.length === 0) return 0;

    const totalSuccessRate = trendData.reduce((sum, item) => sum + item.successRate, 0);
    return Math.round((totalSuccessRate / trendData.length) * 100) / 100;
  }

  /**
   * Calculate trend direction
   * @param {Array} trendData - Trend data
   * @returns {string} Trend direction
   */
  calculateTrendDirection(trendData) {
    if (trendData.length < 2) return 'insufficient_data';

    const recent = trendData.slice(-3);
    const earlier = trendData.slice(0, 3);

    const recentAvg = recent.reduce((sum, item) => sum + item.successRate, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, item) => sum + item.successRate, 0) / earlier.length;

    const difference = recentAvg - earlierAvg;

    if (difference > 5) return 'improving';
    if (difference < -5) return 'declining';
    return 'stable';
  }

  /**
   * Get slowest tests
   * @param {Array} results - Test results
   * @param {number} count - Number of tests to return
   * @returns {Array} Slowest tests
   */
  getSlowestTests(results, count = 10) {
    return results
      .filter(r => r.duration > 0)
      .sort((a, b) => b.duration - a.duration)
      .slice(0, count)
      .map(test => ({
        id: test.id,
        name: test.name,
        duration: test.duration,
        category: test.category,
        sessionId: test.sessionId
      }));
  }

  /**
   * Get fastest tests
   * @param {Array} results - Test results
   * @param {number} count - Number of tests to return
   * @returns {Array} Fastest tests
   */
  getFastestTests(results, count = 10) {
    return results
      .filter(r => r.duration > 0)
      .sort((a, b) => a.duration - b.duration)
      .slice(0, count)
      .map(test => ({
        id: test.id,
        name: test.name,
        duration: test.duration,
        category: test.category,
        sessionId: test.sessionId
      }));
  }

  /**
   * Get flaky tests (tests that sometimes fail)
   * @param {Array} results - Test results
   * @returns {Array} Flaky tests
   */
  getFlakyTests(results) {
    const testRuns = {};

    // Group test results by name
    results.forEach(result => {
      if (!testRuns[result.name]) {
        testRuns[result.name] = [];
      }
      testRuns[result.name].push(result);
    });

    // Find tests with mixed results
    return Object.entries(testRuns)
      .filter(([name, runs]) => {
        if (runs.length < 2) return false;
        const statuses = runs.map(r => r.status);
        return new Set(statuses).size > 1; // Multiple different statuses
      })
      .map(([name, runs]) => ({
        name,
        totalRuns: runs.length,
        passedRuns: runs.filter(r => r.status === 'passed').length,
        failedRuns: runs.filter(r => r.status === 'failed').length,
        flakinessRate: Math.round((runs.filter(r => r.status === 'failed').length / runs.length) * 100),
        lastRun: Math.max(...runs.map(r => new Date(r.endTime || r.startTime).getTime()))
      }))
      .sort((a, b) => b.flakinessRate - a.flakinessRate);
  }

  /**
   * Get system information
   * @returns {Promise<Object>} System information
   */
  async getSystemInfo() {
    return {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      memoryUsage: process.memoryUsage(),
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Calculate comprehensive metrics
   * @param {Object} testData - Test data
   * @returns {Object} Calculated metrics
   */
  calculateMetrics(testData) {
    const { results = [], sessions = [] } = testData;

    return {
      performance: {
        totalExecutionTime: sessions.reduce((sum, s) => sum + (s.duration || 0), 0),
        averageTestDuration: results.length > 0 ?
          results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length : 0,
        medianTestDuration: this.calculateMedian(results.map(r => r.duration || 0)),
        percentile95: this.calculatePercentile(results.map(r => r.duration || 0), 95),
        percentile99: this.calculatePercentile(results.map(r => r.duration || 0), 99)
      },
      reliability: {
        successRate: this.reportData.summary.successRate,
        failureRate: 100 - this.reportData.summary.successRate,
        flakyTestCount: this.getFlakyTests(results).length,
        averageRetryCount: this.calculateAverageRetryCount(results),
        timeoutRate: this.calculateTimeoutRate(results)
      },
      efficiency: {
        testsPerSecond: this.calculateTestsPerSecond(results, sessions),
        parallelizationEfficiency: this.calculateParallelizationEfficiency(results, sessions),
        resourceUtilization: this.calculateResourceUtilization(results, sessions)
      },
      trends: {
        successRateTrend: this.reportData.trends.summary.trends.dailyTrend,
        performanceTrend: this.calculatePerformanceTrend(this.reportData.trends.daily),
        stabilityTrend: this.calculateStabilityTrend(this.reportData.trends.daily)
      }
    };
  }

  /**
   * Calculate median value
   * @param {Array} values - Array of numbers
   * @returns {number} Median value
   */
  calculateMedian(values) {
    if (values.length === 0) return 0;

    const sorted = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);

    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  /**
   * Calculate percentile
   * @param {Array} values - Array of numbers
   * @param {number} percentile - Percentile to calculate
   * @returns {number} Percentile value
   */
  calculatePercentile(values, percentile) {
    if (values.length === 0) return 0;

    const sorted = values.slice().sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;

    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }

  /**
   * Calculate average retry count
   * @param {Array} results - Test results
   * @returns {number} Average retry count
   */
  calculateAverageRetryCount(results) {
    const retryCounts = results.map(r => r.retryCount || 0);
    return retryCounts.length > 0 ?
      retryCounts.reduce((sum, count) => sum + count, 0) / retryCounts.length : 0;
  }

  /**
   * Calculate timeout rate
   * @param {Array} results - Test results
   * @returns {number} Timeout rate percentage
   */
  calculateTimeoutRate(results) {
    if (results.length === 0) return 0;

    const timeoutCount = results.filter(r => r.status === 'timeout').length;
    return Math.round((timeoutCount / results.length) * 100 * 100) / 100;
  }

  /**
   * Calculate tests per second
   * @param {Array} results - Test results
   * @param {Array} sessions - Test sessions
   * @returns {number} Tests per second
   */
  calculateTestsPerSecond(results, sessions) {
    const totalDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    if (totalDuration === 0) return 0;

    return Math.round((results.length / totalDuration) * 1000 * 100) / 100;
  }

  /**
   * Calculate parallelization efficiency
   * @param {Array} results - Test results
   * @param {Array} sessions - Test sessions
   * @returns {number} Parallelization efficiency percentage
   */
  calculateParallelizationEfficiency(results, sessions) {
    // This is a simplified calculation
    // In a real implementation, you'd analyze actual parallel execution patterns
    const sequentialTime = results.reduce((sum, r) => sum + (r.duration || 0), 0);
    const parallelTime = Math.max(...sessions.map(s => s.duration || 0));

    if (parallelTime === 0) return 0;

    return Math.round((sequentialTime / parallelTime / sessions.length) * 100 * 100) / 100;
  }

  /**
   * Calculate resource utilization
   * @param {Array} results - Test results
   * @param {Array} sessions - Test sessions
   * @returns {Object} Resource utilization metrics
   */
  calculateResourceUtilization(results, sessions) {
    // Simplified resource utilization calculation
    return {
      cpuUtilization: 75, // Placeholder
      memoryUtilization: 60, // Placeholder
      diskUtilization: 30, // Placeholder
      networkUtilization: 20 // Placeholder
    };
  }

  /**
   * Calculate performance trend
   * @param {Array} trendData - Trend data
   * @returns {string} Performance trend
   */
  calculatePerformanceTrend(trendData) {
    if (trendData.length < 2) return 'insufficient_data';

    const recent = trendData.slice(-3);
    const earlier = trendData.slice(0, 3);

    const recentAvg = recent.reduce((sum, item) => sum + item.averageExecutionTime, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, item) => sum + item.averageExecutionTime, 0) / earlier.length;

    const difference = ((recentAvg - earlierAvg) / earlierAvg) * 100;

    if (difference > 10) return 'degrading';
    if (difference < -10) return 'improving';
    return 'stable';
  }

  /**
   * Calculate stability trend
   * @param {Array} trendData - Trend data
   * @returns {string} Stability trend
   */
  calculateStabilityTrend(trendData) {
    // This would analyze test failure patterns over time
    // For now, return a placeholder
    return 'stable';
  }

  /**
   * Format JSON output
   * @returns {string} Formatted JSON
   */
  formatJSON() {
    const indent = this.options.format === 'pretty' ? 2 : 0;
    return JSON.stringify(this.reportData, null, indent);
  }

  /**
   * Save JSON report to file
   * @param {string} jsonContent - JSON content
   * @returns {Promise<string>} Path to saved file
   */
  async saveReport(jsonContent) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test-report-${timestamp}.json`;
    const outputPath = path.join(this.options.outputDir, filename);

    await fs.mkdir(this.options.outputDir, { recursive: true });

    if (this.options.compress) {
      const zlib = await import('zlib');
      const compressed = zlib.gzipSync(jsonContent);
      await fs.writeFile(outputPath + '.gz', compressed);
      console.log(`Compressed JSON report saved to: ${outputPath}.gz`);
      return outputPath + '.gz';
    } else {
      await fs.writeFile(outputPath, jsonContent, 'utf-8');
      console.log(`JSON report saved to: ${outputPath}`);
      return outputPath;
    }
  }

  /**
   * Generate metrics report
   */
  async generateMetricsReport() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test-metrics-${timestamp}.json`;
    const outputPath = path.join(this.options.outputDir, filename);

    await fs.writeFile(outputPath, JSON.stringify(this.reportData.metrics, null, 2));
    console.log(`Metrics report saved to: ${outputPath}`);
  }

  /**
   * Generate details report
   */
  async generateDetailsReport() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test-details-${timestamp}.json`;
    const outputPath = path.join(this.options.outputDir, filename);

    await fs.writeFile(outputPath, JSON.stringify(this.reportData.details, null, 2));
    console.log(`Details report saved to: ${outputPath}`);
  }

  /**
   * Clean up old reports
   * @param {number} keepCount - Number of reports to keep
   */
  async cleanupOldReports(keepCount = 10) {
    try {
      const files = await fs.readdir(this.options.outputDir);
      const jsonFiles = files
        .filter(file => file.startsWith('test-report-') && file.endsWith('.json'))
        .map(file => ({
          name: file,
          path: path.join(this.options.outputDir, file),
          stats: fs.stat(path.join(this.options.outputDir, file))
        }))
        .sort((a, b) => b.stats.mtime - a.stats.mtime);

      // Delete old reports
      const filesToDelete = jsonFiles.slice(keepCount);
      for (const file of filesToDelete) {
        await fs.unlink(file.path);
        console.log(`Deleted old report: ${file.name}`);
      }
    } catch (error) {
      console.warn('Error cleaning up old reports:', error);
    }
  }

  /**
   * Get report statistics
   * @returns {Object} Report generation statistics
   */
  getStats() {
    return {
      totalTests: this.reportData.summary.totalTests,
      totalSessions: this.reportData.summary.totalSessions,
      successRate: this.reportData.summary.successRate,
      executionTime: this.reportData.summary.executionTime,
      categories: Object.keys(this.reportData.categories).length,
      failedTests: this.reportData.summary.failedTests,
      options: this.options
    };
  }
}

export default JSONReportGenerator;