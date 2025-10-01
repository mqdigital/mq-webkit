/**
 * Trend Analysis
 *
 * Provides comprehensive trend analysis for test results in the WebKit CLI
 * testing framework. Analyzes historical data to identify patterns,
 * trends, and actionable insights.
 *
 * This module is part of the reporting and analysis system and provides
 * sophisticated trend analysis capabilities.
 */

/**
 * TrendAnalysis class for analyzing test result trends
 */
export class TrendAnalysis {
  /**
   * Create a new TrendAnalysis instance
   * @param {Object} options - Analysis options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   */
  constructor({ logger = console, config = {} } = {}) {
    this.logger = logger;
    this.config = config;
    this.historicalData = [];
    this.analysisCache = new Map();
  }

  /**
   * Add historical test data
   * @param {Object} testData - Test data point
   * @param {string} testData.id - Unique identifier
   * @param {Date} testData.timestamp - When the test was run
   * @param {Object} testData.metrics - Test metrics
   * @param {string} testData.category - Test category (optional)
   */
  addHistoricalData(testData) {
    this.historicalData.push({
      ...testData,
      timestamp: testData.timestamp instanceof Date ? testData.timestamp : new Date(testData.timestamp)
    });

    // Sort by timestamp
    this.historicalData.sort((a, b) => a.timestamp - b.timestamp);

    // Clear cache when new data is added
    this.analysisCache.clear();

    this.logger.debug(`Added historical data point: ${testData.id}`);
  }

  /**
   * Analyze trends for a specific metric
   * @param {string} metric - Metric to analyze (e.g., 'successRate', 'executionTime')
   * @param {Object} options - Analysis options
   * @returns {Object} Trend analysis results
   */
  analyzeTrend(metric, options = {}) {
    const cacheKey = `${metric}_${JSON.stringify(options)}`;
    if (this.analysisCache.has(cacheKey)) {
      return this.analysisCache.get(cacheKey);
    }

    const analysis = this.performTrendAnalysis(metric, options);
    this.analysisCache.set(cacheKey, analysis);

    return analysis;
  }

  /**
   * Perform trend analysis
   * @param {string} metric - Metric to analyze
   * @param {Object} options - Analysis options
   * @returns {Object} Trend analysis results
   */
  performTrendAnalysis(metric, options = {}) {
    const dataPoints = this.extractDataPoints(metric, options);

    if (dataPoints.length < 2) {
      return {
        metric,
        trend: 'insufficient_data',
        confidence: 0,
        dataPoints,
        analysis: 'Insufficient data for trend analysis'
      };
    }

    const trend = this.calculateTrendDirection(dataPoints);
    const statistics = this.calculateStatistics(dataPoints);
    const patterns = this.identifyPatterns(dataPoints);
    const forecast = this.generateForecast(dataPoints, options.forecastPeriod || 5);
    const anomalies = this.detectAnomalies(dataPoints);

    const analysis = {
      metric,
      trend: trend.direction,
      strength: trend.strength,
      confidence: this.calculateConfidence(dataPoints, trend),
      dataPoints,
      statistics,
      patterns,
      forecast,
      anomalies,
      insights: this.generateInsights(trend, statistics, patterns, anomalies),
      recommendations: this.generateRecommendations(trend, patterns, anomalies)
    };

    return analysis;
  }

  /**
   * Extract data points for a specific metric
   * @param {string} metric - Metric to extract
   * @param {Object} options - Extraction options
   * @returns {Array<Object>} Data points
   */
  extractDataPoints(metric, options = {}) {
    let filteredData = this.historicalData;

    // Filter by time range
    if (options.timeRange) {
      const now = new Date();
      const startTime = new Date(now.getTime() - options.timeRange);
      filteredData = filteredData.filter(d => d.timestamp >= startTime);
    }

    // Filter by category
    if (options.category) {
      filteredData = filteredData.filter(d => d.category === options.category);
    }

    // Extract metric values
    return filteredData.map(d => ({
      timestamp: d.timestamp,
      value: this.extractMetricValue(d.metrics, metric),
      id: d.id,
      category: d.category
    })).filter(d => d.value !== null && d.value !== undefined);
  }

  /**
   * Extract metric value from metrics object
   * @param {Object} metrics - Metrics object
   * @param {string} metric - Metric name
   * @returns {number|null} Metric value
   */
  extractMetricValue(metrics, metric) {
    switch (metric) {
      case 'successRate':
        return metrics.successRate || metrics.passedTests && metrics.totalTests
          ? (metrics.passedTests / metrics.totalTests) * 100
          : null;
      case 'executionTime':
        return metrics.averageExecutionTime || metrics.totalExecutionTime;
      case 'memoryUsage':
        return metrics.averageMemoryUsage || metrics.totalMemoryUsage;
      case 'testCount':
        return metrics.totalTests;
      case 'failureRate':
        return metrics.failedTests && metrics.totalTests
          ? (metrics.failedTests / metrics.totalTests) * 100
          : null;
      default:
        return metrics[metric];
    }
  }

  /**
   * Calculate trend direction and strength
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Object} Trend information
   */
  calculateTrendDirection(dataPoints) {
    if (dataPoints.length < 2) {
      return { direction: 'stable', strength: 0 };
    }

    // Simple linear regression to determine trend
    const n = dataPoints.length;
    const sumX = dataPoints.reduce((sum, d, i) => sum + i, 0);
    const sumY = dataPoints.reduce((sum, d) => sum + d.value, 0);
    const sumXY = dataPoints.reduce((sum, d, i) => sum + (i * d.value), 0);
    const sumX2 = dataPoints.reduce((sum, d, i) => sum + (i * i), 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate correlation coefficient
    const meanX = sumX / n;
    const meanY = sumY / n;
    const numerator = dataPoints.reduce((sum, d, i) => sum + ((i - meanX) * (d.value - meanY)), 0);
    const denominatorX = Math.sqrt(dataPoints.reduce((sum, d, i) => sum + Math.pow(i - meanX, 2), 0));
    const denominatorY = Math.sqrt(dataPoints.reduce((sum, d) => sum + Math.pow(d.value - meanY, 2), 0));
    const correlation = denominatorX && denominatorY ? numerator / (denominatorX * denominatorY) : 0;

    // Determine direction and strength
    let direction = 'stable';
    if (Math.abs(slope) > 0.1) {
      direction = slope > 0 ? 'improving' : 'declining';
    }

    const strength = Math.abs(correlation);

    return {
      direction,
      strength,
      slope,
      intercept,
      correlation
    };
  }

  /**
   * Calculate statistics for data points
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Object} Statistics
   */
  calculateStatistics(dataPoints) {
    if (dataPoints.length === 0) {
      return {};
    }

    const values = dataPoints.map(d => d.value);
    const n = values.length;

    const mean = values.reduce((sum, val) => sum + val, 0) / n;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const standardDeviation = Math.sqrt(variance);

    const sortedValues = [...values].sort((a, b) => a - b);
    const median = n % 2 === 0
      ? (sortedValues[n / 2 - 1] + sortedValues[n / 2]) / 2
      : sortedValues[Math.floor(n / 2)];

    const min = sortedValues[0];
    const max = sortedValues[n - 1];
    const range = max - min;

    return {
      count: n,
      mean,
      median,
      standardDeviation,
      variance,
      min,
      max,
      range,
      coefficientOfVariation: mean !== 0 ? (standardDeviation / mean) * 100 : 0
    };
  }

  /**
   * Identify patterns in data
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Array<Object>} Identified patterns
   */
  identifyPatterns(dataPoints) {
    const patterns = [];

    if (dataPoints.length < 3) {
      return patterns;
    }

    // Detect cyclic patterns
    const cyclicPattern = this.detectCyclicPattern(dataPoints);
    if (cyclicPattern) {
      patterns.push(cyclicPattern);
    }

    // Detect seasonal patterns (based on time of day/day of week)
    const seasonalPattern = this.detectSeasonalPattern(dataPoints);
    if (seasonalPattern) {
      patterns.push(seasonalPattern);
    }

    // Detect sudden changes
    const changePoints = this.detectChangePoints(dataPoints);
    patterns.push(...changePoints);

    // Detect plateaus
    const plateaus = this.detectPlateaus(dataPoints);
    patterns.push(...plateaus);

    return patterns;
  }

  /**
   * Detect cyclic patterns
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Object|null} Cyclic pattern or null
   */
  detectCyclicPattern(dataPoints) {
    if (dataPoints.length < 6) {
      return null;
    }

    // Simple autocorrelation for cycle detection
    const values = dataPoints.map(d => d.value);
    const maxLag = Math.floor(values.length / 3);
    let maxCorrelation = 0;
    let bestLag = 0;

    for (let lag = 2; lag <= maxLag; lag++) {
      const correlation = this.calculateAutocorrelation(values, lag);
      if (correlation > maxCorrelation) {
        maxCorrelation = correlation;
        bestLag = lag;
      }
    }

    if (maxCorrelation > 0.5) {
      return {
        type: 'cyclic',
        period: bestLag,
        strength: maxCorrelation,
        description: `Detected cyclic pattern with period of ${bestLag} data points`
      };
    }

    return null;
  }

  /**
   * Detect seasonal patterns
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Object|null} Seasonal pattern or null
   */
  detectSeasonalPattern(dataPoints) {
    // Group by time of day
    const hourlyGroups = {};
    const weeklyGroups = {};

    dataPoints.forEach(d => {
      const hour = d.timestamp.getHours();
      const dayOfWeek = d.timestamp.getDay();

      if (!hourlyGroups[hour]) hourlyGroups[hour] = [];
      if (!weeklyGroups[dayOfWeek]) weeklyGroups[dayOfWeek] = [];

      hourlyGroups[hour].push(d.value);
      weeklyGroups[dayOfWeek].push(d.value);
    });

    // Check for hourly patterns
    const hourlyMeans = Object.keys(hourlyGroups).map(hour => ({
      hour: parseInt(hour),
      mean: hourlyGroups[hour].reduce((sum, val) => sum + val, 0) / hourlyGroups[hour].length
    }));

    const hourlyVariance = this.calculateVariance(hourlyMeans.map(h => h.mean));
    const overallMean = dataPoints.reduce((sum, d) => sum + d.value, 0) / dataPoints.length;

    if (hourlyVariance > Math.pow(overallMean * 0.1, 2)) {
      return {
        type: 'seasonal',
        period: 'hourly',
        strength: Math.sqrt(hourlyVariance) / overallMean,
        description: 'Detected hourly seasonal pattern'
      };
    }

    return null;
  }

  /**
   * Detect change points in data
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Array<Object>} Change points
   */
  detectChangePoints(dataPoints) {
    const changePoints = [];
    const values = dataPoints.map(d => d.value);

    for (let i = 1; i < values.length - 1; i++) {
      const beforeMean = values.slice(0, i).reduce((sum, val) => sum + val, 0) / i;
      const afterMean = values.slice(i).reduce((sum, val) => sum + val, 0) / (values.length - i);

      const relativeChange = Math.abs(afterMean - beforeMean) / beforeMean;

      if (relativeChange > 0.2) { // 20% change threshold
        changePoints.push({
          type: 'change_point',
          index: i,
          timestamp: dataPoints[i].timestamp,
          beforeMean,
          afterMean,
          change: ((afterMean - beforeMean) / beforeMean) * 100,
          description: `Significant change detected at index ${i} (${((afterMean - beforeMean) / beforeMean * 100).toFixed(1)}% ${afterMean > beforeMean ? 'increase' : 'decrease'})`
        });
      }
    }

    return changePoints;
  }

  /**
   * Detect plateaus in data
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Array<Object>} Plateaus
   */
  detectPlateaus(dataPoints) {
    const plateaus = [];
    const values = dataPoints.map(d => d.value);
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const threshold = mean * 0.05; // 5% threshold

    let currentPlateau = null;

    values.forEach((value, index) => {
      if (Math.abs(value - mean) < threshold) {
        if (!currentPlateau) {
          currentPlateau = {
            startIndex: index,
            startTimestamp: dataPoints[index].timestamp,
            values: [value]
          };
        } else {
          currentPlateau.values.push(value);
        }
      } else {
        if (currentPlateau && currentPlateau.values.length >= 3) {
          plateaus.push({
            type: 'plateau',
            startIndex: currentPlateau.startIndex,
            endIndex: index - 1,
            startTimestamp: currentPlateau.startTimestamp,
            endTimestamp: dataPoints[index - 1].timestamp,
            duration: index - currentPlateau.startIndex,
            meanValue: currentPlateau.values.reduce((sum, val) => sum + val, 0) / currentPlateau.values.length,
            description: `Plateau detected from index ${currentPlateau.startIndex} to ${index - 1}`
          });
        }
        currentPlateau = null;
      }
    });

    return plateaus;
  }

  /**
   * Generate forecast based on trend
   * @param {Array<Object>} dataPoints - Historical data points
   * @param {number} periods - Number of periods to forecast
   * @returns {Array<Object>} Forecast data
   */
  generateForecast(dataPoints, periods = 5) {
    if (dataPoints.length < 2) {
      return [];
    }

    const trend = this.calculateTrendDirection(dataPoints);
    const lastValue = dataPoints[dataPoints.length - 1].value;
    const lastTimestamp = dataPoints[dataPoints.length - 1].timestamp;

    const forecast = [];
    const timeInterval = dataPoints.length > 1
      ? dataPoints[1].timestamp - dataPoints[0].timestamp
      : 24 * 60 * 60 * 1000; // Default to 1 day

    for (let i = 1; i <= periods; i++) {
      const forecastValue = lastValue + (trend.slope * i);
      const forecastTimestamp = new Date(lastTimestamp.getTime() + (timeInterval * i));

      forecast.push({
        period: i,
        timestamp: forecastTimestamp,
        value: forecastValue,
        confidence: Math.max(0, trend.correlation - (i * 0.1)), // Decreasing confidence
        method: 'linear_regression'
      });
    }

    return forecast;
  }

  /**
   * Detect anomalies in data
   * @param {Array<Object>} dataPoints - Data points
   * @returns {Array<Object>} Anomalies
   */
  detectAnomalies(dataPoints) {
    if (dataPoints.length < 3) {
      return [];
    }

    const values = dataPoints.map(d => d.value);
    const statistics = this.calculateStatistics(dataPoints);
    const anomalies = [];

    values.forEach((value, index) => {
      const zScore = Math.abs((value - statistics.mean) / statistics.standardDeviation);

      if (zScore > 2.5) { // 2.5 standard deviations threshold
        anomalies.push({
          type: 'anomaly',
          index,
          timestamp: dataPoints[index].timestamp,
          value,
          zScore,
          severity: zScore > 3 ? 'high' : 'medium',
          description: `Anomaly detected: ${value.toFixed(2)} (${zScore.toFixed(2)} standard deviations from mean)`
        });
      }
    });

    return anomalies;
  }

  /**
   * Calculate confidence in trend analysis
   * @param {Array<Object>} dataPoints - Data points
   * @param {Object} trend - Trend information
   * @returns {number} Confidence score (0-1)
   */
  calculateConfidence(dataPoints, trend) {
    let confidence = trend.correlation || 0;

    // Adjust based on data volume
    if (dataPoints.length < 5) {
      confidence *= 0.5;
    } else if (dataPoints.length < 10) {
      confidence *= 0.8;
    }

    // Adjust based on data quality (variance)
    const statistics = this.calculateStatistics(dataPoints);
    const qualityFactor = 1 - Math.min(statistics.coefficientOfVariation / 100, 1);
    confidence *= qualityFactor;

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Generate insights from analysis
   * @param {Object} trend - Trend information
   * @param {Object} statistics - Statistics
   * @param {Array<Object>} patterns - Patterns
   * @param {Array<Object>} anomalies - Anomalies
   * @returns {Array<Object>} Insights
   */
  generateInsights(trend, statistics, patterns, anomalies) {
    const insights = [];

    // Trend insights
    if (trend.direction === 'improving') {
      insights.push({
        type: 'trend',
        message: 'Metric is showing consistent improvement',
        sentiment: 'positive',
        confidence: trend.strength
      });
    } else if (trend.direction === 'declining') {
      insights.push({
        type: 'trend',
        message: 'Metric is showing declining trend',
        sentiment: 'negative',
        confidence: trend.strength
      });
    }

    // Stability insights
    if (statistics.coefficientOfVariation < 10) {
      insights.push({
        type: 'stability',
        message: 'Metric shows high stability with low variation',
        sentiment: 'positive',
        confidence: 0.8
      });
    } else if (statistics.coefficientOfVariation > 50) {
      insights.push({
        type: 'stability',
        message: 'Metric shows high variability and instability',
        sentiment: 'negative',
        confidence: 0.8
      });
    }

    // Pattern insights
    patterns.forEach(pattern => {
      if (pattern.type === 'cyclic') {
        insights.push({
          type: 'pattern',
          message: `Detected ${pattern.description}`,
          sentiment: 'neutral',
          confidence: pattern.strength
        });
      }
    });

    // Anomaly insights
    if (anomalies.length > 0) {
      const severity = anomalies.some(a => a.severity === 'high') ? 'high' : 'medium';
      insights.push({
        type: 'anomaly',
        message: `Detected ${anomalies.length} anomalies of ${severity} severity`,
        sentiment: 'negative',
        confidence: 0.9
      });
    }

    return insights;
  }

  /**
   * Generate recommendations based on analysis
   * @param {Object} trend - Trend information
   * @param {Array<Object>} patterns - Patterns
   * @param {Array<Object>} anomalies - Anomalies
   * @returns {Array<Object>} Recommendations
   */
  generateRecommendations(trend, patterns, anomalies) {
    const recommendations = [];

    // Trend-based recommendations
    if (trend.direction === 'declining' && trend.strength > 0.7) {
      recommendations.push({
        priority: 'high',
        category: 'trend',
        title: 'Address Declining Trend',
        description: 'The declining trend requires immediate attention and corrective action.',
        action: 'Investigate root causes and implement improvements'
      });
    }

    // Anomaly-based recommendations
    if (anomalies.length > 2) {
      recommendations.push({
        priority: 'medium',
        category: 'anomaly',
        title: 'Investigate Frequent Anomalies',
        description: `Detected ${anomalies.length} anomalies which may indicate systemic issues.`,
        action: 'Review recent changes and system stability'
      });
    }

    // Pattern-based recommendations
    const cyclicPattern = patterns.find(p => p.type === 'cyclic');
    if (cyclicPattern && cyclicPattern.strength > 0.6) {
      recommendations.push({
        priority: 'low',
        category: 'pattern',
        title: 'Optimize for Cyclic Pattern',
        description: `Strong cyclic pattern detected with period ${cyclicPattern.period}.`,
        action: 'Consider scheduling maintenance or optimizations during low points'
      });
    }

    return recommendations;
  }

  // Utility methods

  calculateAutocorrelation(values, lag) {
    if (lag >= values.length) return 0;

    const n = values.length - lag;
    const mean1 = values.slice(0, n).reduce((sum, val) => sum + val, 0) / n;
    const mean2 = values.slice(lag).reduce((sum, val) => sum + val, 0) / n;

    let numerator = 0;
    let denominator1 = 0;
    let denominator2 = 0;

    for (let i = 0; i < n; i++) {
      const diff1 = values[i] - mean1;
      const diff2 = values[i + lag] - mean2;

      numerator += diff1 * diff2;
      denominator1 += diff1 * diff1;
      denominator2 += diff2 * diff2;
    }

    return denominator1 && denominator2 ? numerator / Math.sqrt(denominator1 * denominator2) : 0;
  }

  calculateVariance(values) {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    return values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  }

  /**
   * Get comprehensive analysis report
   * @param {Array<string>} metrics - Metrics to analyze
   * @param {Object} options - Analysis options
   * @returns {Object} Comprehensive report
   */
  generateReport(metrics, options = {}) {
    const report = {
      generatedAt: new Date().toISOString(),
      dataPointsCount: this.historicalData.length,
      timeRange: options.timeRange,
      analyses: {}
    };

    metrics.forEach(metric => {
      report.analyses[metric] = this.analyzeTrend(metric, options);
    });

    // Cross-metrics analysis
    report.correlations = this.calculateCrossMetricCorrelations(metrics);
    report.overallInsights = this.generateOverallInsights(report.analyses);

    return report;
  }

  /**
   * Calculate correlations between metrics
   * @param {Array<string>} metrics - Metrics to correlate
   * @returns {Object} Correlation matrix
   */
  calculateCrossMetricCorrelations(metrics) {
    const correlations = {};

    for (let i = 0; i < metrics.length; i++) {
      for (let j = i + 1; j < metrics.length; j++) {
        const metric1 = metrics[i];
        const metric2 = metrics[j];

        const data1 = this.extractDataPoints(metric1);
        const data2 = this.extractDataPoints(metric2);

        const correlation = this.calculateCorrelation(data1, data2);

        correlations[`${metric1}_vs_${metric2}`] = {
          metric1,
          metric2,
          correlation,
          strength: Math.abs(correlation),
          direction: correlation > 0 ? 'positive' : 'negative'
        };
      }
    }

    return correlations;
  }

  /**
   * Calculate correlation between two data series
   * @param {Array<Object>} data1 - First data series
   * @param {Array<Object>} data2 - Second data series
   * @returns {number} Correlation coefficient
   */
  calculateCorrelation(data1, data2) {
    // Align data points by timestamp
    const aligned = this.alignDataSeries(data1, data2);

    if (aligned.length < 2) return 0;

    const values1 = aligned.map(d => d.value1);
    const values2 = aligned.map(d => d.value2);

    const mean1 = values1.reduce((sum, val) => sum + val, 0) / values1.length;
    const mean2 = values2.reduce((sum, val) => sum + val, 0) / values2.length;

    let numerator = 0;
    let denominator1 = 0;
    let denominator2 = 0;

    for (let i = 0; i < values1.length; i++) {
      const diff1 = values1[i] - mean1;
      const diff2 = values2[i] - mean2;

      numerator += diff1 * diff2;
      denominator1 += diff1 * diff1;
      denominator2 += diff2 * diff2;
    }

    return denominator1 && denominator2 ? numerator / Math.sqrt(denominator1 * denominator2) : 0;
  }

  /**
   * Align two data series by timestamp
   * @param {Array<Object>} data1 - First data series
   * @param {Array<Object>} data2 - Second data series
   * @returns {Array<Object>} Aligned data points
   */
  alignDataSeries(data1, data2) {
    const aligned = [];
    const map2 = new Map(data2.map(d => [d.timestamp.getTime(), d.value]));

    data1.forEach(d1 => {
      const timestamp = d1.timestamp.getTime();
      if (map2.has(timestamp)) {
        aligned.push({
          timestamp: d1.timestamp,
          value1: d1.value,
          value2: map2.get(timestamp)
        });
      }
    });

    return aligned;
  }

  /**
   * Generate overall insights from multiple analyses
   * @param {Object} analyses - Individual metric analyses
   * @returns {Array<Object>} Overall insights
   */
  generateOverallInsights(analyses) {
    const insights = [];
    const metricAnalyses = Object.values(analyses);

    // Check for overall system health
    const improvingMetrics = metricAnalyses.filter(a => a.trend === 'improving').length;
    const decliningMetrics = metricAnalyses.filter(a => a.trend === 'declining').length;

    if (decliningMetrics > improvingMetrics) {
      insights.push({
        type: 'system_health',
        message: 'Multiple metrics showing declining trends - system health may be deteriorating',
        sentiment: 'negative',
        confidence: 0.8
      });
    } else if (improvingMetrics > decliningMetrics) {
      insights.push({
        type: 'system_health',
        message: 'Multiple metrics showing improvement - system health is improving',
        sentiment: 'positive',
        confidence: 0.8
      });
    }

    // Check for anomaly clusters
    const totalAnomalies = metricAnalyses.reduce((sum, a) => sum + a.anomalies.length, 0);
    if (totalAnomalies > 5) {
      insights.push({
        type: 'anomaly_cluster',
        message: `High number of anomalies detected (${totalAnomalies} across all metrics)`,
        sentiment: 'negative',
        confidence: 0.9
      });
    }

    return insights;
  }

  /**
   * Clear historical data and cache
   */
  clear() {
    this.historicalData = [];
    this.analysisCache.clear();
    this.logger.info('Cleared trend analysis data and cache');
  }

  /**
   * Export trend analysis data
   * @param {string} format - Export format
   * @returns {string} Exported data
   */
  exportData(format = 'json') {
    const data = {
      historicalData: this.historicalData,
      cacheSize: this.analysisCache.size,
      exportedAt: new Date().toISOString()
    };

    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    }

    throw new Error(`Unsupported export format: ${format}`);
  }
}

export default TrendAnalysis;