/**
 * Result Aggregator
 *
 * Aggregates and analyzes test results from multiple sources
 * for the WebKit CLI testing framework. Provides comprehensive
 * result analysis, statistics, and reporting capabilities.
 *
 * This aggregator is part of the test execution engine and provides
 * comprehensive result aggregation and analysis capabilities.
 */

import { TestStatus } from '../enums/test-status.js';
import TestSummary from '../models/test-summary.js';

/**
 * ResultAggregator class for aggregating and analyzing test results
 */
export class ResultAggregator {
  /**
   * Create a new ResultAggregator instance
   * @param {Object} options - Aggregator options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   */
  constructor({ logger = console, config = {} } = {}) {
    this.logger = logger;
    this.config = config;
    this.results = new Map();
    this.summaries = new Map();
  }

  /**
   * Add test results to the aggregator
   * @param {string} sourceId - Source identifier
   * @param {Array<Object>} results - Test results
   * @param {Object} metadata - Result metadata
   */
  addResults(sourceId, results, metadata = {}) {
    this.results.set(sourceId, {
      id: sourceId,
      results,
      metadata,
      timestamp: new Date(),
      aggregated: false
    });

    this.logger.debug(`Added ${results.length} results from source: ${sourceId}`);
  }

  /**
   * Aggregate all results
   * @param {Object} options - Aggregation options
   * @returns {TestSummary} Aggregated summary
   */
  aggregateResults(options = {}) {
    const summaryId = options.summaryId || `summary_${Date.now()}`;
    const summaryName = options.summaryName || 'Test Results Summary';

    // Collect all results
    const allResults = [];
    const sources = [];

    this.results.forEach((resultData, sourceId) => {
      if (!resultData.aggregated || options.reaggregate) {
        allResults.push(...resultData.results);
        sources.push({
          id: sourceId,
          metadata: resultData.metadata,
          timestamp: resultData.timestamp
        });

        // Mark as aggregated
        resultData.aggregated = true;
      }
    });

    // Aggregate metrics
    const aggregatedMetrics = this.aggregateMetrics(allResults);

    // Calculate trends
    const trends = this.calculateTrends(allResults);

    // Categorize results
    const categories = this.categorizeResults(allResults);

    // Create summary
    const summary = new TestSummary({
      id: summaryId,
      name: summaryName,
      sessionIds: sources.map(s => s.id),
      metrics: aggregatedMetrics,
      trends,
      categories,
      metadata: {
        sources,
        totalSources: sources.length,
        aggregatedAt: new Date().toISOString(),
        ...options.metadata
      }
    });

    // Store summary
    this.summaries.set(summaryId, summary);

    this.logger.info(`Aggregated ${allResults.length} results into summary: ${summaryName}`);

    return summary;
  }

  /**
   * Aggregate metrics from multiple results
   * @param {Array<Object>} results - Test results
   * @returns {Object} Aggregated metrics
   */
  aggregateMetrics(results) {
    const metrics = {
      totalTests: results.length,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      totalExecutionTime: 0,
      totalMemoryUsage: 0,
      byStatus: {},
      byCategory: {},
      byType: {}
    };

    // Initialize counters
    Object.values(TestStatus).forEach(status => {
      metrics.byStatus[status] = 0;
    });

    // Process each result
    results.forEach(result => {
      // Count by status
      const status = result.status || TestStatus.UNKNOWN;
      metrics.byStatus[status] = (metrics.byStatus[status] || 0) + 1;

      // Update main counters
      if (status === TestStatus.PASSED || status === TestStatus.COMPLETED) {
        metrics.passedTests++;
      } else if (status === TestStatus.FAILED) {
        metrics.failedTests++;
      } else if (status === TestStatus.SKIPPED) {
        metrics.skippedTests++;
      }

      // Aggregate execution time
      if (result.executionTime) {
        metrics.totalExecutionTime += result.executionTime;
      }

      // Aggregate memory usage
      if (result.metrics?.memoryUsage) {
        metrics.totalMemoryUsage += result.metrics.memoryUsage;
      }

      // Categorize by test category
      if (result.category) {
        if (!metrics.byCategory[result.category]) {
          metrics.byCategory[result.category] = {
            total: 0,
            passed: 0,
            failed: 0,
            skipped: 0
          };
        }
        metrics.byCategory[result.category].total++;

        if (status === TestStatus.PASSED || status === TestStatus.COMPLETED) {
          metrics.byCategory[result.category].passed++;
        } else if (status === TestStatus.FAILED) {
          metrics.byCategory[result.category].failed++;
        } else if (status === TestStatus.SKIPPED) {
          metrics.byCategory[result.category].skipped++;
        }
      }

      // Categorize by test type
      if (result.type) {
        if (!metrics.byType[result.type]) {
          metrics.byType[result.type] = {
            total: 0,
            passed: 0,
            failed: 0,
            skipped: 0
          };
        }
        metrics.byType[result.type].total++;

        if (status === TestStatus.PASSED || status === TestStatus.COMPLETED) {
          metrics.byType[result.type].passed++;
        } else if (status === TestStatus.FAILED) {
          metrics.byType[result.type].failed++;
        } else if (status === TestStatus.SKIPPED) {
          metrics.byType[result.type].skipped++;
        }
      }
    });

    // Calculate derived metrics
    metrics.successRate = metrics.totalTests > 0
      ? (metrics.passedTests / metrics.totalTests) * 100
      : 0;

    metrics.averageExecutionTime = metrics.totalTests > 0
      ? metrics.totalExecutionTime / metrics.totalTests
      : 0;

    metrics.averageMemoryUsage = metrics.totalTests > 0
      ? metrics.totalMemoryUsage / metrics.totalTests
      : 0;

    // Calculate category success rates
    Object.keys(metrics.byCategory).forEach(category => {
      const categoryData = metrics.byCategory[category];
      categoryData.successRate = categoryData.total > 0
        ? (categoryData.passed / categoryData.total) * 100
        : 0;
    });

    // Calculate type success rates
    Object.keys(metrics.byType).forEach(type => {
      const typeData = metrics.byType[type];
      typeData.successRate = typeData.total > 0
        ? (typeData.passed / typeData.total) * 100
        : 0;
    });

    return metrics;
  }

  /**
   * Calculate trends from results
   * @param {Array<Object>} results - Test results
   * @returns {Object} Trend analysis
   */
  calculateTrends(results) {
    const trends = {
      successRate: 'stable',
      performance: 'stable',
      reliability: 'stable',
      improvement: 0,
      dataPoints: results.length
    };

    if (results.length < 2) {
      return trends;
    }

    // Sort results by timestamp
    const sortedResults = results.sort((a, b) => {
      const timeA = a.timestamp || a.startTime || 0;
      const timeB = b.timestamp || b.startTime || 0;
      return timeA - timeB;
    });

    // Split results into halves for comparison
    const midPoint = Math.floor(sortedResults.length / 2);
    const firstHalf = sortedResults.slice(0, midPoint);
    const secondHalf = sortedResults.slice(midPoint);

    if (firstHalf.length === 0 || secondHalf.length === 0) {
      return trends;
    }

    // Calculate success rates
    const firstHalfSuccessRate = this.calculateSuccessRate(firstHalf);
    const secondHalfSuccessRate = this.calculateSuccessRate(secondHalf);

    // Determine success rate trend
    const rateDifference = secondHalfSuccessRate - firstHalfSuccessRate;
    if (rateDifference > 5) {
      trends.successRate = 'improving';
      trends.improvement = Math.abs(rateDifference);
    } else if (rateDifference < -5) {
      trends.successRate = 'declining';
      trends.improvement = Math.abs(rateDifference);
    }

    // Calculate performance trend
    const firstHalfAvgTime = this.calculateAverageExecutionTime(firstHalf);
    const secondHalfAvgTime = this.calculateAverageExecutionTime(secondHalf);

    if (firstHalfAvgTime > 0 && secondHalfAvgTime > 0) {
      const timeImprovement = ((firstHalfAvgTime - secondHalfAvgTime) / firstHalfAvgTime) * 100;
      if (timeImprovement > 10) {
        trends.performance = 'improving';
      } else if (timeImprovement < -10) {
        trends.performance = 'declining';
      }
    }

    // Calculate reliability trend (consistency of results)
    const firstHalfConsistency = this.calculateConsistency(firstHalf);
    const secondHalfConsistency = this.calculateConsistency(secondHalf);

    if (secondHalfConsistency > firstHalfConsistency + 0.1) {
      trends.reliability = 'improving';
    } else if (secondHalfConsistency < firstHalfConsistency - 0.1) {
      trends.reliability = 'declining';
    }

    return trends;
  }

  /**
   * Categorize results by various dimensions
   * @param {Array<Object>} results - Test results
   * @returns {Object} Categorized results
   */
  categorizeResults(results) {
    const categories = {
      byPriority: {},
      byComplexity: {},
      byExecutionTime: {
        fast: [],      // < 1s
        medium: [],    // 1s - 10s
        slow: [],      // > 10s
        verySlow: []   // > 60s
      },
      byMemoryUsage: {
        low: [],       // < 10MB
        medium: [],    // 10MB - 100MB
        high: [],      // > 100MB
        veryHigh: []   // > 1GB
      }
    };

    results.forEach(result => {
      // Categorize by priority
      if (result.priority) {
        if (!categories.byPriority[result.priority]) {
          categories.byPriority[result.priority] = [];
        }
        categories.byPriority[result.priority].push(result);
      }

      // Categorize by complexity
      const complexity = this.estimateComplexity(result);
      if (!categories.byComplexity[complexity]) {
        categories.byComplexity[complexity] = [];
      }
      categories.byComplexity[complexity].push(result);

      // Categorize by execution time
      const executionTime = result.executionTime || 0;
      if (executionTime < 1000) {
        categories.byExecutionTime.fast.push(result);
      } else if (executionTime < 10000) {
        categories.byExecutionTime.medium.push(result);
      } else if (executionTime < 60000) {
        categories.byExecutionTime.slow.push(result);
      } else {
        categories.byExecutionTime.verySlow.push(result);
      }

      // Categorize by memory usage
      const memoryUsage = result.metrics?.memoryUsage || 0;
      if (memoryUsage < 10 * 1024 * 1024) { // < 10MB
        categories.byMemoryUsage.low.push(result);
      } else if (memoryUsage < 100 * 1024 * 1024) { // < 100MB
        categories.byMemoryUsage.medium.push(result);
      } else if (memoryUsage < 1024 * 1024 * 1024) { // < 1GB
        categories.byMemoryUsage.high.push(result);
      } else {
        categories.byMemoryUsage.veryHigh.push(result);
      }
    });

    return categories;
  }

  /**
   * Calculate success rate for a set of results
   * @param {Array<Object>} results - Test results
   * @returns {number} Success rate percentage
   */
  calculateSuccessRate(results) {
    if (results.length === 0) return 0;

    const passedCount = results.filter(r =>
      r.status === TestStatus.PASSED || r.status === TestStatus.COMPLETED
    ).length;

    return (passedCount / results.length) * 100;
  }

  /**
   * Calculate average execution time for a set of results
   * @param {Array<Object>} results - Test results
   * @returns {number} Average execution time
   */
  calculateAverageExecutionTime(results) {
    if (results.length === 0) return 0;

    const totalTime = results.reduce((sum, r) => sum + (r.executionTime || 0), 0);
    return totalTime / results.length;
  }

  /**
   * Calculate consistency (standard deviation of success rates)
   * @param {Array<Object>} results - Test results
   * @returns {number} Consistency score (0-1)
   */
  calculateConsistency(results) {
    if (results.length < 2) return 1;

    // Simple consistency measure: ratio of consistent results
    const statusCounts = {};
    results.forEach(r => {
      const status = r.status || TestStatus.UNKNOWN;
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const mostCommonCount = Math.max(...Object.values(statusCounts));
    return mostCommonCount / results.length;
  }

  /**
   * Estimate test complexity
   * @param {Object} result - Test result
   * @returns {string} Complexity level
   */
  estimateComplexity(result) {
    let complexityScore = 0;

    // Base complexity from test type
    if (result.type === 'integration') complexityScore += 3;
    else if (result.type === 'e2e') complexityScore += 4;
    else if (result.type === 'performance') complexityScore += 2;
    else complexityScore += 1;

    // Add complexity from execution time
    const executionTime = result.executionTime || 0;
    if (executionTime > 60000) complexityScore += 3; // > 1min
    else if (executionTime > 10000) complexityScore += 2; // > 10s
    else if (executionTime > 1000) complexityScore += 1; // > 1s

    // Add complexity from memory usage
    const memoryUsage = result.metrics?.memoryUsage || 0;
    if (memoryUsage > 100 * 1024 * 1024) complexityScore += 2; // > 100MB
    else if (memoryUsage > 10 * 1024 * 1024) complexityScore += 1; // > 10MB

    // Determine complexity level
    if (complexityScore >= 7) return 'very-high';
    if (complexityScore >= 5) return 'high';
    if (complexityScore >= 3) return 'medium';
    return 'low';
  }

  /**
   * Get summary by ID
   * @param {string} summaryId - Summary ID
   * @returns {TestSummary|null} Summary or null if not found
   */
  getSummary(summaryId) {
    return this.summaries.get(summaryId) || null;
  }

  /**
   * Get all summaries
   * @returns {Array<TestSummary>} All summaries
   */
  getSummaries() {
    return Array.from(this.summaries.values());
  }

  /**
   * Get latest summary
   * @returns {TestSummary|null} Latest summary or null if none exist
   */
  getLatestSummary() {
    const summaries = Array.from(this.summaries.values());
    if (summaries.length === 0) return null;

    return summaries.reduce((latest, current) =>
      current.updatedAt > latest.updatedAt ? current : latest
    );
  }

  /**
   * Get results by source
   * @param {string} sourceId - Source ID
   * @returns {Object|null} Source results or null if not found
   */
  getResultsBySource(sourceId) {
    return this.results.get(sourceId) || null;
  }

  /**
   * Get all sources
   * @returns {Array<Object>} All result sources
   */
  getSources() {
    return Array.from(this.results.values()).map(r => ({
      id: r.id,
      metadata: r.metadata,
      timestamp: r.timestamp,
      resultCount: r.results.length,
      aggregated: r.aggregated
    }));
  }

  /**
   * Remove results by source
   * @param {string} sourceId - Source ID to remove
   * @returns {boolean} True if removed successfully
   */
  removeResults(sourceId) {
    const removed = this.results.delete(sourceId);
    if (removed) {
      this.logger.info(`Removed results from source: ${sourceId}`);
    }
    return removed;
  }

  /**
   * Remove summary by ID
   * @param {string} summaryId - Summary ID to remove
   * @returns {boolean} True if removed successfully
   */
  removeSummary(summaryId) {
    const removed = this.summaries.delete(summaryId);
    if (removed) {
      this.logger.info(`Removed summary: ${summaryId}`);
    }
    return removed;
  }

  /**
   * Clear all results and summaries
   */
  clear() {
    this.results.clear();
    this.summaries.clear();
    this.logger.info('Cleared all aggregated results and summaries');
  }

  /**
   * Get aggregation statistics
   * @returns {Object} Aggregation statistics
   */
  getStatistics() {
    const totalResults = Array.from(this.results.values())
      .reduce((sum, r) => sum + r.results.length, 0);

    const totalSources = this.results.size;
    const totalSummaries = this.summaries.size;

    return {
      totalResults,
      totalSources,
      totalSummaries,
      averageResultsPerSource: totalSources > 0 ? totalResults / totalSources : 0
    };
  }

  /**
   * Export aggregated data
   * @param {string} format - Export format ('json' or 'csv')
   * @returns {string} Exported data
   */
  exportData(format = 'json') {
    const data = {
      summaries: Array.from(this.summaries.values()).map(s => s.toJSON()),
      sources: this.getSources(),
      statistics: this.getStatistics(),
      exportedAt: new Date().toISOString()
    };

    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    }

    throw new Error(`Unsupported export format: ${format}`);
  }
}

export default ResultAggregator;