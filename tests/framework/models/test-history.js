import { v4 as uuidv4 } from 'uuid';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

/**
 * Test History Model
 *
 * Tracks and manages historical test execution data:
 * - Test execution history storage
 * - Historical data analysis and trends
 * - Test result comparison
 * - Performance tracking over time
 * - Test failure pattern analysis
 * - History search and filtering
 * - Historical data export
 * - Test session timeline
 */
export class TestHistory {
  constructor({
    id = uuidv4(),
    name,
    description = '',
    entries = [],
    maxEntries = 1000,
    retentionPeriod = 30, // days
    metadata = {},
    createdAt = new Date(),
    updatedAt = new Date()
  } = {}) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.entries = entries.map(entry => new TestHistoryEntry(entry));
    this.maxEntries = maxEntries;
    this.retentionPeriod = retentionPeriod;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    // Runtime properties
    this.totalExecutions = this.entries.length;
    this.lastExecution = this.entries.length > 0 ? this.entries[this.entries.length - 1] : null;
  }

  /**
   * Add a history entry
   */
  addEntry(entry) {
    const historyEntry = entry instanceof TestHistoryEntry ? entry : new TestHistoryEntry(entry);
    this.entries.push(historyEntry);
    this.updatedAt = new Date();
    this.totalExecutions++;
    this.lastExecution = historyEntry;

    // Enforce max entries limit
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }

    return this;
  }

  /**
   * Get entries by date range
   */
  getEntriesByDateRange(startDate, endDate) {
    return this.entries.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }

  /**
   * Get entries by status
   */
  getEntriesByStatus(status) {
    return this.entries.filter(entry => entry.status === status);
  }

  /**
   * Get entries by category
   */
  getEntriesByCategory(category) {
    return this.entries.filter(entry => entry.category === category);
  }

  /**
   * Get entries by priority
   */
  getEntriesByPriority(priority) {
    return this.entries.filter(entry => entry.priority === priority);
  }

  /**
   * Get entries by test name
   */
  getEntriesByTestName(testName) {
    return this.entries.filter(entry => entry.testName === testName);
  }

  /**
   * Get recent entries
   */
  getRecentEntries(count = 10) {
    return this.entries.slice(-count);
  }

  /**
   * Get failure patterns
   */
  getFailurePatterns() {
    const failures = this.getEntriesByStatus(TestStatus.FAILED);
    const patterns = {};

    for (const failure of failures) {
      const key = this.getFailurePatternKey(failure);
      patterns[key] = (patterns[key] || 0) + 1;
    }

    return Object.entries(patterns)
      .sort(([,a], [,b]) => b - a)
      .map(([pattern, count]) => ({ pattern, count }));
  }

  /**
   * Get performance trends
   */
  getPerformanceTrends(testName, period = 'daily') {
    const entries = testName ? this.getEntriesByTestName(testName) : this.entries;
    const trends = this.groupByPeriod(entries, period);

    return Object.entries(trends).map(([periodKey, periodEntries]) => ({
      period: periodKey,
      executions: periodEntries.length,
      averageDuration: this.calculateAverageDuration(periodEntries),
      successRate: this.calculateSuccessRate(periodEntries),
      totalDuration: this.calculateTotalDuration(periodEntries)
    }));
  }

  /**
   * Get test statistics over time
   */
  getStatisticsOverTime(period = 'daily') {
    const trends = this.groupByPeriod(this.entries, period);

    return Object.entries(trends).map(([periodKey, periodEntries]) => ({
      period: periodKey,
      totalExecutions: periodEntries.length,
      passedExecutions: periodEntries.filter(e => e.status === TestStatus.PASSED).length,
      failedExecutions: periodEntries.filter(e => e.status === TestStatus.FAILED).length,
      skippedExecutions: periodEntries.filter(e => e.status === TestStatus.SKIPPED).length,
      averageDuration: this.calculateAverageDuration(periodEntries),
      successRate: this.calculateSuccessRate(periodEntries)
    }));
  }

  /**
   * Compare test executions
   */
  compareExecutions(executionId1, executionId2) {
    const entry1 = this.entries.find(e => e.executionId === executionId1);
    const entry2 = this.entries.find(e => e.executionId === executionId2);

    if (!entry1 || !entry2) {
      throw new Error('One or both execution IDs not found');
    }

    return {
      execution1: entry1,
      execution2: entry2,
      durationDifference: entry2.duration - entry1.duration,
      statusChange: entry1.status !== entry2.status ? {
        from: entry1.status,
        to: entry2.status
      } : null,
      performanceChange: this.calculatePerformanceChange(entry1, entry2)
    };
  }

  /**
   * Get test session timeline
   */
  getSessionTimeline(sessionId) {
    const sessionEntries = this.entries.filter(entry => entry.sessionId === sessionId);

    return sessionEntries
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      .map(entry => ({
        timestamp: entry.timestamp,
        testName: entry.testName,
        status: entry.status,
        duration: entry.duration,
        category: entry.category
      }));
  }

  /**
   * Search history
   */
  search(query) {
    const searchTerms = query.toLowerCase().split(' ');

    return this.entries.filter(entry => {
      const searchableText = [
        entry.testName,
        entry.status,
        entry.category,
        entry.error,
        entry.sessionId,
        entry.executionId
      ].join(' ').toLowerCase();

      return searchTerms.every(term => searchableText.includes(term));
    });
  }

  /**
   * Export history data
   */
  export(format = 'json') {
    switch (format) {
      case 'json':
        return this.exportJSON();
      case 'csv':
        return this.exportCSV();
      case 'summary':
        return this.exportSummary();
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clean old entries based on retention policy
   */
  cleanup() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionPeriod);

    const removedCount = this.entries.filter(entry => new Date(entry.timestamp) < cutoffDate).length;
    this.entries = this.entries.filter(entry => new Date(entry.timestamp) >= cutoffDate);

    this.updatedAt = new Date();
    this.totalExecutions = this.entries.length;

    return removedCount;
  }

  /**
   * Get summary statistics
   */
  getSummary() {
    const total = this.entries.length;
    const passed = this.entries.filter(e => e.status === TestStatus.PASSED).length;
    const failed = this.entries.filter(e => e.status === TestStatus.FAILED).length;
    const skipped = this.entries.filter(e => e.status === TestStatus.SKIPPED).length;

    return {
      totalExecutions: total,
      passedExecutions: passed,
      failedExecutions: failed,
      skippedExecutions: skipped,
      successRate: total > 0 ? (passed / total) * 100 : 0,
      averageDuration: this.calculateAverageDuration(this.entries),
      lastExecution: this.lastExecution ? this.lastExecution.timestamp : null,
      retentionPeriod: this.retentionPeriod,
      maxSize: this.maxEntries,
      currentSize: this.entries.length
    };
  }

  /**
   * Convert to JSON
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      entries: this.entries.map(entry => entry.toJSON()),
      maxEntries: this.maxEntries,
      retentionPeriod: this.retentionPeriod,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      summary: this.getSummary()
    };
  }

  /**
   * Create from JSON
   */
  static fromJSON(json) {
    return new TestHistory({
      id: json.id,
      name: json.name,
      description: json.description,
      entries: json.entries.map(entry => TestHistoryEntry.fromJSON(entry)),
      maxEntries: json.maxEntries,
      retentionPeriod: json.retentionPeriod,
      metadata: json.metadata,
      createdAt: new Date(json.createdAt),
      updatedAt: new Date(json.updatedAt)
    });
  }

  // Private helper methods

  /**
   * Get failure pattern key
   */
  getFailurePatternKey(entry) {
    if (entry.error) {
      return entry.error.split(':')[0]; // Use error type as pattern key
    }
    return entry.testName;
  }

  /**
   * Group entries by period
   */
  groupByPeriod(entries, period) {
    const groups = {};

    for (const entry of entries) {
      const date = new Date(entry.timestamp);
      const key = this.getPeriodKey(date, period);

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(entry);
    }

    return groups;
  }

  /**
   * Get period key for date
   */
  getPeriodKey(date, period) {
    switch (period) {
      case 'hourly':
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
      case 'daily':
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      case 'weekly':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        return `${weekStart.getFullYear()}-${weekStart.getMonth()}-${weekStart.getDate()}`;
      case 'monthly':
        return `${date.getFullYear()}-${date.getMonth()}`;
      default:
        return date.toISOString();
    }
  }

  /**
   * Calculate average duration
   */
  calculateAverageDuration(entries) {
    if (entries.length === 0) return 0;
    const total = entries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
    return total / entries.length;
  }

  /**
   * Calculate success rate
   */
  calculateSuccessRate(entries) {
    if (entries.length === 0) return 0;
    const passed = entries.filter(e => e.status === TestStatus.PASSED).length;
    return (passed / entries.length) * 100;
  }

  /**
   * Calculate total duration
   */
  calculateTotalDuration(entries) {
    return entries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
  }

  /**
   * Calculate performance change
   */
  calculatePerformanceChange(entry1, entry2) {
    const duration1 = entry1.duration || 0;
    const duration2 = entry2.duration || 0;

    if (duration1 === 0) return 0;

    return ((duration2 - duration1) / duration1) * 100;
  }

  /**
   * Export as JSON
   */
  exportJSON() {
    return JSON.stringify(this.toJSON(), null, 2);
  }

  /**
   * Export as CSV
   */
  exportCSV() {
    const headers = ['timestamp', 'sessionId', 'executionId', 'testName', 'status', 'duration', 'category', 'priority', 'error'];
    const rows = this.entries.map(entry => [
      entry.timestamp,
      entry.sessionId,
      entry.executionId,
      entry.testName,
      entry.status,
      entry.duration,
      entry.category,
      entry.priority,
      entry.error || ''
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Export summary
   */
  exportSummary() {
    const summary = this.getSummary();
    const trends = this.getStatisticsOverTime('daily').slice(-7); // Last 7 days
    const patterns = this.getFailurePatterns().slice(0, 10); // Top 10 patterns

    return {
      summary,
      recentTrends: trends,
      topFailurePatterns: patterns,
      exportedAt: new Date().toISOString()
    };
  }
}

/**
 * Test History Entry Model
 *
 * Represents a single test execution history entry
 */
export class TestHistoryEntry {
  constructor({
    id = uuidv4(),
    timestamp = new Date(),
    sessionId,
    executionId,
    testName,
    status,
    duration = 0,
    category,
    priority,
    error,
    metadata = {},
    testResults = {},
    environment = {}
  } = {}) {
    this.id = id;
    this.timestamp = timestamp;
    this.sessionId = sessionId;
    this.executionId = executionId;
    this.testName = testName;
    this.status = status;
    this.duration = duration;
    this.category = category;
    this.priority = priority;
    this.error = error;
    this.metadata = metadata;
    this.testResults = testResults;
    this.environment = environment;
  }

  /**
   * Convert to JSON
   */
  toJSON() {
    return {
      id: this.id,
      timestamp: this.timestamp,
      sessionId: this.sessionId,
      executionId: this.executionId,
      testName: this.testName,
      status: this.status,
      duration: this.duration,
      category: this.category,
      priority: this.priority,
      error: this.error,
      metadata: this.metadata,
      testResults: this.testResults,
      environment: this.environment
    };
  }

  /**
   * Create from JSON
   */
  static fromJSON(json) {
    return new TestHistoryEntry({
      id: json.id,
      timestamp: new Date(json.timestamp),
      sessionId: json.sessionId,
      executionId: json.executionId,
      testName: json.testName,
      status: json.status,
      duration: json.duration,
      category: json.category,
      priority: json.priority,
      error: json.error,
      metadata: json.metadata,
      testResults: json.testResults,
      environment: json.environment
    });
  }
}