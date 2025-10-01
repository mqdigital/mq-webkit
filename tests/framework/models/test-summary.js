/**
 * TestSummary Model
 *
 * Represents a summary of test results and metrics across multiple test sessions.
 * Part of the core testing framework data model.
 *
 * This model provides comprehensive test result aggregation and analysis
 * capabilities for the WebKit CLI testing framework.
 */

/**
 * TestSummary class for aggregating and analyzing test results
 */
export class TestSummary {
  /**
   * Create a new TestSummary instance
   * @param {Object} data - Summary data
   * @param {string} data.id - Unique identifier for this summary
   * @param {string} data.name - Name/description of the summary
   * @param {Date} data.createdAt - When this summary was created
   * @param {Date} data.updatedAt - When this summary was last updated
   * @param {Array<string>} data.sessionIds - IDs of included test sessions
   * @param {Object} data.metrics - Aggregated metrics
   * @param {Object} data.trends - Trend analysis data
   * @param {Object} data.categories - Category-wise breakdown
   * @param {Object} metadata - Additional metadata
   */
  constructor({
    id,
    name,
    createdAt = new Date(),
    updatedAt = new Date(),
    sessionIds = [],
    metrics = {},
    trends = {},
    categories = {},
    metadata = {}
  }) {
    this.id = id;
    this.name = name;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.sessionIds = sessionIds;
    this.metrics = metrics;
    this.trends = trends;
    this.categories = categories;
    this.metadata = metadata;
  }

  /**
   * Add a test session to this summary
   * @param {string} sessionId - ID of the test session to add
   * @param {Object} sessionMetrics - Metrics from the session
   */
  addSession(sessionId, sessionMetrics = {}) {
    if (!this.sessionIds.includes(sessionId)) {
      this.sessionIds.push(sessionId);
      this.updateMetrics(sessionMetrics);
      this.updatedAt = new Date();
    }
  }

  /**
   * Update aggregated metrics with new session data
   * @param {Object} sessionMetrics - Metrics from a test session
   */
  updateMetrics(sessionMetrics) {
    // Aggregate basic metrics
    this.metrics.totalTests = (this.metrics.totalTests || 0) + (sessionMetrics.totalTests || 0);
    this.metrics.passedTests = (this.metrics.passedTests || 0) + (sessionMetrics.passedTests || 0);
    this.metrics.failedTests = (this.metrics.failedTests || 0) + (sessionMetrics.failedTests || 0);
    this.metrics.skippedTests = (this.metrics.skippedTests || 0) + (sessionMetrics.skippedTests || 0);

    // Calculate derived metrics
    this.metrics.successRate = this.metrics.totalTests > 0
      ? (this.metrics.passedTests / this.metrics.totalTests) * 100
      : 0;

    // Aggregate performance metrics
    if (sessionMetrics.executionTime) {
      this.metrics.totalExecutionTime = (this.metrics.totalExecutionTime || 0) + sessionMetrics.executionTime;
      this.metrics.averageExecutionTime = this.metrics.totalExecutionTime / this.sessionIds.length;
    }

    // Update category breakdown
    if (sessionMetrics.categories) {
      this.updateCategoryBreakdown(sessionMetrics.categories);
    }

    // Calculate trends
    this.calculateTrends();
  }

  /**
   * Update category-wise breakdown
   * @param {Object} sessionCategories - Category data from session
   */
  updateCategoryBreakdown(sessionCategories) {
    Object.keys(sessionCategories).forEach(category => {
      if (!this.categories[category]) {
        this.categories[category] = {
          total: 0,
          passed: 0,
          failed: 0,
          skipped: 0
        };
      }

      const categoryData = sessionCategories[category];
      this.categories[category].total += categoryData.total || 0;
      this.categories[category].passed += categoryData.passed || 0;
      this.categories[category].failed += categoryData.failed || 0;
      this.categories[category].skipped += categoryData.skipped || 0;
    });
  }

  /**
   * Calculate trend analysis
   */
  calculateTrends() {
    // Simple trend calculation - can be enhanced with more sophisticated algorithms
    const sessionCount = this.sessionIds.length;

    if (sessionCount >= 2) {
      // Calculate improvement trend based on success rate
      const currentSuccessRate = this.metrics.successRate;
      const baselineSuccessRate = 80; // 80% baseline

      this.trends.successRateTrend = currentSuccessRate > baselineSuccessRate ? 'improving' : 'declining';
      this.trends.improvementRate = ((currentSuccessRate - baselineSuccessRate) / baselineSuccessRate) * 100;
    }

    // Test execution time trend
    if (this.metrics.averageExecutionTime) {
      const baselineTime = 5000; // 5 seconds baseline
      this.trends.performanceTrend = this.metrics.averageExecutionTime < baselineTime ? 'improving' : 'declining';
    }
  }

  /**
   * Generate summary statistics
   * @returns {Object} Summary statistics
   */
  getStatistics() {
    return {
      totalSessions: this.sessionIds.length,
      totalTests: this.metrics.totalTests || 0,
      passedTests: this.metrics.passedTests || 0,
      failedTests: this.metrics.failedTests || 0,
      skippedTests: this.metrics.skippedTests || 0,
      successRate: this.metrics.successRate || 0,
      averageExecutionTime: this.metrics.averageExecutionTime || 0,
      trends: this.trends,
      categories: this.categories
    };
  }

  /**
   * Convert to JSON-serializable object
   * @returns {Object} JSON representation
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
      sessionIds: this.sessionIds,
      metrics: this.metrics,
      trends: this.trends,
      categories: this.categories,
      statistics: this.getStatistics(),
      metadata: this.metadata
    };
  }

  /**
   * Create TestSummary from JSON data
   * @param {Object} data - JSON data
   * @returns {TestSummary} TestSummary instance
   */
  static fromJSON(data) {
    return new TestSummary({
      id: data.id,
      name: data.name,
      createdAt: new Date(data.createdAt),
      updatedAt: new Date(data.updatedAt),
      sessionIds: data.sessionIds || [],
      metrics: data.metrics || {},
      trends: data.trends || {},
      categories: data.categories || {},
      metadata: data.metadata || {}
    });
  }

  /**
   * Validate summary data
   * @param {Object} data - Data to validate
   * @returns {Object} Validation result
   */
  static validate(data) {
    const errors = [];

    if (!data.id || typeof data.id !== 'string') {
      errors.push('Valid ID is required');
    }

    if (!data.name || typeof data.name !== 'string') {
      errors.push('Valid name is required');
    }

    if (data.sessionIds && !Array.isArray(data.sessionIds)) {
      errors.push('Session IDs must be an array');
    }

    if (data.metrics && typeof data.metrics !== 'object') {
      errors.push('Metrics must be an object');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Create a summary from multiple test sessions
   * @param {Array<Object>} sessions - Array of test session data
   * @param {string} name - Name for the summary
   * @returns {TestSummary} New TestSummary instance
   */
  static fromSessions(sessions, name = 'Test Summary') {
    const summary = new TestSummary({
      id: `summary_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name
    });

    sessions.forEach(session => {
      summary.addSession(session.id, session.metrics || {});
    });

    return summary;
  }
}

export default TestSummary;