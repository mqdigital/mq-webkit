import { v4 as uuidv4 } from 'uuid';
import { TestResult } from '../test-result.js';
import { TestStatus } from '../enums/test-status.js';

/**
 * Test Result Collection Service
 *
 * Manages collection, storage, and analysis of test results:
 * - Result collection and aggregation
 * - Result storage and retrieval
 * - Result analysis and reporting
 * - Result filtering and searching
 * - Result export and formatting
 * - Result trends and patterns
 * - Result validation and quality checks
 * - Performance metrics collection
 */
export class TestResultService {
  constructor({
    resultStore = new Map(),
    maxResults = 10000,
    retentionPeriod = 30, // days
    aggregationInterval = 60000, // 1 minute
    analyticsService = null,
    persistenceService = null
  } = {}) {
    this.resultStore = resultStore;
    this.maxResults = maxResults;
    this.retentionPeriod = retentionPeriod;
    this.aggregationInterval = aggregationInterval;
    this.analyticsService = analyticsService;
    this.persistenceService = persistenceService;

    // Runtime properties
    this.aggregatedResults = new Map();
    this.resultMetrics = {
      totalResults: 0,
      passedResults: 0,
      failedResults: 0,
      skippedResults: 0,
      averageDuration: 0,
      totalDuration: 0
    };
    this.lastAggregation = Date.now();
  }

  /**
   * Record a test result
   */
  async recordResult(resultData) {
    const result = resultData instanceof TestResult ? resultData : new TestResult(resultData);

    // Store result
    this.resultStore.set(result.id, result);

    // Update metrics
    this.updateMetrics(result);

    // Schedule aggregation
    this.scheduleAggregation();

    // Persist if service available
    if (this.persistenceService) {
      await this.persistenceService.saveResult(result);
    }

    return result;
  }

  /**
   * Record multiple test results
   */
  async recordResults(results) {
    const recordedResults = [];

    for (const resultData of results) {
      const result = await this.recordResult(resultData);
      recordedResults.push(result);
    }

    return recordedResults;
  }

  /**
   * Get result by ID
   */
  async getResult(resultId) {
    const result = this.resultStore.get(resultId);

    if (!result) {
      // Try to recover from persistence
      if (this.persistenceService) {
        const recoveredResult = await this.persistenceService.loadResult(resultId);
        if (recoveredResult) {
          this.resultStore.set(resultId, recoveredResult);
          return recoveredResult;
        }
      }
      throw new Error(`Result not found: ${resultId}`);
    }

    return result;
  }

  /**
   * Get results by session ID
   */
  async getResultsBySession(sessionId) {
    return Array.from(this.resultStore.values())
      .filter(result => result.sessionId === sessionId);
  }

  /**
   * Get results by test case ID
   */
  async getResultsByTestCase(testCaseId) {
    return Array.from(this.resultStore.values())
      .filter(result => result.testCaseId === testCaseId);
  }

  /**
   * Get results by status
   */
  async getResultsByStatus(status) {
    return Array.from(this.resultStore.values())
      .filter(result => result.status === status);
  }

  /**
   * Get results by time range
   */
  async getResultsByTimeRange(startTime, endTime) {
    return Array.from(this.resultStore.values())
      .filter(result => {
        const resultTime = new Date(result.timestamp);
        return resultTime >= startTime && resultTime <= endTime;
      });
  }

  /**
   * Get results with filtering and pagination
   */
  async getResults({
    sessionId,
    testCaseId,
    status,
    category,
    priority,
    startTime,
    endTime,
    limit = 100,
    offset = 0,
    sortBy = 'timestamp',
    sortOrder = 'desc'
  } = {}) {
    let results = Array.from(this.resultStore.values());

    // Apply filters
    if (sessionId) {
      results = results.filter(r => r.sessionId === sessionId);
    }
    if (testCaseId) {
      results = results.filter(r => r.testCaseId === testCaseId);
    }
    if (status) {
      results = results.filter(r => r.status === status);
    }
    if (category) {
      results = results.filter(r => r.category === category);
    }
    if (priority) {
      results = results.filter(r => r.priority === priority);
    }
    if (startTime) {
      results = results.filter(r => new Date(r.timestamp) >= startTime);
    }
    if (endTime) {
      results = results.filter(r => new Date(r.timestamp) <= endTime);
    }

    // Sort results
    results.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'timestamp') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    // Apply pagination
    const paginatedResults = results.slice(offset, offset + limit);

    return {
      results: paginatedResults,
      total: results.length,
      offset,
      limit,
      hasMore: offset + limit < results.length
    };
  }

  /**
   * Get result statistics
   */
  async getResultStatistics(filters = {}) {
    const { results } = await this.getResults({ ...filters, limit: this.maxResults });

    const stats = {
      total: results.length,
      passed: results.filter(r => r.status === TestStatus.PASSED).length,
      failed: results.filter(r => r.status === TestStatus.FAILED).length,
      skipped: results.filter(r => r.status === TestStatus.SKIPPED).length,
      averageDuration: 0,
      minDuration: Infinity,
      maxDuration: 0,
      totalDuration: 0,
      categories: {},
      priorities: {},
      errorTypes: {}
    };

    if (results.length > 0) {
      const durations = results.map(r => r.duration || 0);
      stats.totalDuration = durations.reduce((sum, d) => sum + d, 0);
      stats.averageDuration = stats.totalDuration / results.length;
      stats.minDuration = Math.min(...durations);
      stats.maxDuration = Math.max(...durations);

      // Analyze categories
      for (const result of results) {
        const category = result.category || 'unknown';
        stats.categories[category] = (stats.categories[category] || 0) + 1;
      }

      // Analyze priorities
      for (const result of results) {
        const priority = result.priority || 'unknown';
        stats.priorities[priority] = (stats.priorities[priority] || 0) + 1;
      }

      // Analyze error types
      const failedResults = results.filter(r => r.status === TestStatus.FAILED && r.error);
      for (const result of failedResults) {
        const errorType = result.error.split(':')[0] || 'unknown';
        stats.errorTypes[errorType] = (stats.errorTypes[errorType] || 0) + 1;
      }
    }

    return stats;
  }

  /**
   * Get result trends
   */
  async getResultTrends(period = 'daily', limit = 30) {
    const now = new Date();
    const trends = [];

    for (let i = limit - 1; i >= 0; i--) {
      const periodStart = this.getPeriodStart(now, period, i);
      const periodEnd = this.getPeriodEnd(now, period, i);

      const periodResults = await this.getResultsByTimeRange(periodStart, periodEnd);
      const periodStats = await this.calculatePeriodStats(periodResults);

      trends.push({
        period: this.formatPeriod(periodStart, period),
        timestamp: periodStart.toISOString(),
        ...periodStats
      });
    }

    return trends;
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(testCaseId) {
    const results = testCaseId
      ? await this.getResultsByTestCase(testCaseId)
      : Array.from(this.resultStore.values());

    const metrics = {
      averageDuration: 0,
      minDuration: Infinity,
      maxDuration: 0,
      p95Duration: 0,
      p99Duration: 0,
      totalExecutions: results.length,
      recentTrend: 'stable'
    };

    if (results.length > 0) {
      const durations = results.map(r => r.duration || 0).sort((a, b) => a - b);

      metrics.averageDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
      metrics.minDuration = durations[0];
      metrics.maxDuration = durations[durations.length - 1];
      metrics.p95Duration = durations[Math.floor(durations.length * 0.95)];
      metrics.p99Duration = durations[Math.floor(durations.length * 0.99)];

      // Calculate recent trend
      const recentResults = results.slice(-10);
      const olderResults = results.slice(-20, -10);

      if (recentResults.length > 0 && olderResults.length > 0) {
        const recentAvg = recentResults.reduce((sum, r) => sum + (r.duration || 0), 0) / recentResults.length;
        const olderAvg = olderResults.reduce((sum, r) => sum + (r.duration || 0), 0) / olderResults.length;

        const changePercent = ((recentAvg - olderAvg) / olderAvg) * 100;
        if (changePercent > 10) {
          metrics.recentTrend = 'degrading';
        } else if (changePercent < -10) {
          metrics.recentTrend = 'improving';
        }
      }
    }

    return metrics;
  }

  /**
   * Search results
   */
  async searchResults(query) {
    const searchTerms = query.toLowerCase().split(' ');
    const results = Array.from(this.resultStore.values());

    return results.filter(result => {
      const searchableText = [
        result.id,
        result.sessionId,
        result.testCaseId,
        result.status,
        result.category,
        result.priority,
        result.error,
        result.metadata ? JSON.stringify(result.metadata) : ''
      ].join(' ').toLowerCase();

      return searchTerms.every(term => searchableText.includes(term));
    });
  }

  /**
   * Export results
   */
  async exportResults(format = 'json', filters = {}) {
    const { results } = await this.getResults({ ...filters, limit: this.maxResults });

    switch (format) {
      case 'json':
        return this.exportJSON(results);
      case 'csv':
        return this.exportCSV(results);
      case 'summary':
        return this.exportSummary(results);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clean up old results
   */
  async cleanupResults() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionPeriod);

    const removedResults = [];
    for (const [resultId, result] of this.resultStore) {
      if (new Date(result.timestamp) < cutoffDate) {
        this.resultStore.delete(resultId);
        removedResults.push(resultId);
      }
    }

    // Enforce max results limit
    if (this.resultStore.size > this.maxResults) {
      const sortedResults = Array.from(this.resultStore.entries())
        .sort(([,a], [,b]) => new Date(a.timestamp) - new Date(b.timestamp));

      const toRemove = sortedResults.slice(0, this.resultStore.size - this.maxResults);
      for (const [resultId] of toRemove) {
        this.resultStore.delete(resultId);
        removedResults.push(resultId);
      }
    }

    // Recalculate metrics
    this.recalculateMetrics();

    return removedResults.length;
  }

  /**
   * Aggregate results
   */
  async aggregateResults() {
    const now = Date.now();
    if (now - this.lastAggregation < this.aggregationInterval) {
      return;
    }

    this.lastAggregation = now;

    // Aggregate by various dimensions
    await this.aggregateByTime();
    await this.aggregateByCategory();
    await this.aggregateByPriority();

    // Send to analytics service if available
    if (this.analyticsService) {
      await this.analyticsService.sendAggregatedResults(this.aggregatedResults);
    }
  }

  // Private helper methods

  /**
   * Update metrics with new result
   */
  updateMetrics(result) {
    this.resultMetrics.totalResults++;

    switch (result.status) {
      case TestStatus.PASSED:
        this.resultMetrics.passedResults++;
        break;
      case TestStatus.FAILED:
        this.resultMetrics.failedResults++;
        break;
      case TestStatus.SKIPPED:
        this.resultMetrics.skippedResults++;
        break;
    }

    if (result.duration) {
      this.resultMetrics.totalDuration += result.duration;
      this.resultMetrics.averageDuration = this.resultMetrics.totalDuration / this.resultMetrics.totalResults;
    }
  }

  /**
   * Recalculate metrics
   */
  recalculateMetrics() {
    const results = Array.from(this.resultStore.values());

    this.resultMetrics = {
      totalResults: results.length,
      passedResults: results.filter(r => r.status === TestStatus.PASSED).length,
      failedResults: results.filter(r => r.status === TestStatus.FAILED).length,
      skippedResults: results.filter(r => r.status === TestStatus.SKIPPED).length,
      averageDuration: 0,
      totalDuration: 0
    };

    if (results.length > 0) {
      const durations = results.map(r => r.duration || 0);
      this.resultMetrics.totalDuration = durations.reduce((sum, d) => sum + d, 0);
      this.resultMetrics.averageDuration = this.resultMetrics.totalDuration / results.length;
    }
  }

  /**
   * Schedule aggregation
   */
  scheduleAggregation() {
    if (this.aggregationTimeout) {
      clearTimeout(this.aggregationTimeout);
    }

    this.aggregationTimeout = setTimeout(() => {
      this.aggregateResults().catch(console.error);
    }, 1000); // Aggregate after 1 second
  }

  /**
   * Aggregate by time
   */
  async aggregateByTime() {
    const now = new Date();
    const hourKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}`;

    const hourResults = Array.from(this.resultStore.values()).filter(r => {
      const resultDate = new Date(r.timestamp);
      return resultDate >= new Date(now.getTime() - 3600000); // Last hour
    });

    this.aggregatedResults.set(`time:${hourKey}`, {
      type: 'time',
      period: hourKey,
      total: hourResults.length,
      passed: hourResults.filter(r => r.status === TestStatus.PASSED).length,
      failed: hourResults.filter(r => r.status === TestStatus.FAILED).length,
      averageDuration: hourResults.reduce((sum, r) => sum + (r.duration || 0), 0) / hourResults.length || 0
    });
  }

  /**
   * Aggregate by category
   */
  async aggregateByCategory() {
    const results = Array.from(this.resultStore.values());
    const categories = {};

    for (const result of results) {
      const category = result.category || 'unknown';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(result);
    }

    for (const [category, categoryResults] of Object.entries(categories)) {
      this.aggregatedResults.set(`category:${category}`, {
        type: 'category',
        category,
        total: categoryResults.length,
        passed: categoryResults.filter(r => r.status === TestStatus.PASSED).length,
        failed: categoryResults.filter(r => r.status === TestStatus.FAILED).length,
        averageDuration: categoryResults.reduce((sum, r) => sum + (r.duration || 0), 0) / categoryResults.length || 0
      });
    }
  }

  /**
   * Aggregate by priority
   */
  async aggregateByPriority() {
    const results = Array.from(this.resultStore.values());
    const priorities = {};

    for (const result of results) {
      const priority = result.priority || 'unknown';
      if (!priorities[priority]) {
        priorities[priority] = [];
      }
      priorities[priority].push(result);
    }

    for (const [priority, priorityResults] of Object.entries(priorities)) {
      this.aggregatedResults.set(`priority:${priority}`, {
        type: 'priority',
        priority,
        total: priorityResults.length,
        passed: priorityResults.filter(r => r.status === TestStatus.PASSED).length,
        failed: priorityResults.filter(r => r.status === TestStatus.FAILED).length,
        averageDuration: priorityResults.reduce((sum, r) => sum + (r.duration || 0), 0) / priorityResults.length || 0
      });
    }
  }

  /**
   * Get period start
   */
  getPeriodStart(date, period, offset) {
    const result = new Date(date);

    switch (period) {
      case 'hourly':
        result.setHours(result.getHours() - offset);
        result.setMinutes(0, 0, 0);
        break;
      case 'daily':
        result.setDate(result.getDate() - offset);
        result.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        result.setDate(result.getDate() - (offset * 7));
        result.setHours(0, 0, 0, 0);
        break;
      case 'monthly':
        result.setMonth(result.getMonth() - offset);
        result.setDate(1);
        result.setHours(0, 0, 0, 0);
        break;
    }

    return result;
  }

  /**
   * Get period end
   */
  getPeriodEnd(date, period, offset) {
    const start = this.getPeriodStart(date, period, offset);
    const end = new Date(start);

    switch (period) {
      case 'hourly':
        end.setHours(end.getHours() + 1);
        break;
      case 'daily':
        end.setDate(end.getDate() + 1);
        break;
      case 'weekly':
        end.setDate(end.getDate() + 7);
        break;
      case 'monthly':
        end.setMonth(end.getMonth() + 1);
        break;
    }

    return end;
  }

  /**
   * Format period
   */
  formatPeriod(date, period) {
    switch (period) {
      case 'hourly':
        return date.toISOString().slice(0, 13) + ':00';
      case 'daily':
        return date.toISOString().slice(0, 10);
      case 'weekly':
        return `Week ${Math.ceil((date.getDate() + 6) / 7)}`;
      case 'monthly':
        return date.toISOString().slice(0, 7);
      default:
        return date.toISOString();
    }
  }

  /**
   * Calculate period statistics
   */
  calculatePeriodStats(results) {
    const stats = {
      total: results.length,
      passed: 0,
      failed: 0,
      skipped: 0,
      averageDuration: 0
    };

    if (results.length > 0) {
      stats.passed = results.filter(r => r.status === TestStatus.PASSED).length;
      stats.failed = results.filter(r => r.status === TestStatus.FAILED).length;
      stats.skipped = results.filter(r => r.status === TestStatus.SKIPPED).length;
      stats.averageDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length;
    }

    return stats;
  }

  /**
   * Export as JSON
   */
  exportJSON(results) {
    return JSON.stringify(results.map(r => r.toJSON()), null, 2);
  }

  /**
   * Export as CSV
   */
  exportCSV(results) {
    const headers = ['id', 'sessionId', 'testCaseId', 'status', 'timestamp', 'duration', 'category', 'priority', 'error'];
    const rows = results.map(result => [
      result.id,
      result.sessionId,
      result.testCaseId,
      result.status,
      result.timestamp,
      result.duration,
      result.category,
      result.priority,
      result.error || ''
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Export summary
   */
  exportSummary(results) {
    const stats = this.calculatePeriodStats(results);
    return {
      summary: stats,
      exportedAt: new Date().toISOString(),
      totalResults: results.length
    };
  }
}