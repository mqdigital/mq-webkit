/**
 * Test Performance Optimization and Analysis System
 * Phase 3.9 - Task T063
 *
 * Provides comprehensive performance analysis, optimization recommendations,
 * and bottleneck detection for test execution.
 */

import { performance } from 'perf_hooks';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Performance Metric Types
 */
export const PerformanceMetricType = {
  EXECUTION_TIME: 'execution_time',
  MEMORY_USAGE: 'memory_usage',
  CPU_USAGE: 'cpu_usage',
  NETWORK_LATENCY: 'network_latency',
  DISK_IO: 'disk_io',
  CONCURRENCY: 'concurrency',
  THROUGHPUT: 'throughput'
};

/**
 * Performance Severity Levels
 */
export const PerformanceSeverity = {
  OPTIMAL: 'optimal',
  GOOD: 'good',
  WARNING: 'warning',
  CRITICAL: 'critical'
};

/**
 * Optimization Categories
 */
export const OptimizationCategory = {
  CODE: 'code',
  INFRASTRUCTURE: 'infrastructure',
  CONFIGURATION: 'configuration',
  DEPENDENCIES: 'dependencies',
  TEST_DESIGN: 'test_design'
};

/**
 * Bottleneck Types
 */
export const BottleneckType = {
  CPU_BOUND: 'cpu_bound',
  MEMORY_BOUND: 'memory_bound',
  IO_BOUND: 'io_bound',
  NETWORK_BOUND: 'network_bound',
  CONCURRENCY_LIMIT: 'concurrency_limit',
  ALGORITHMIC: 'algorithmic'
};

/**
 * Performance Data Point
 */
export class PerformanceDataPoint {
  constructor({
    timestamp,
    metricType,
    value,
    unit,
    context = {},
    metadata = {}
  }) {
    this.timestamp = timestamp;
    this.metricType = metricType;
    this.value = value;
    this.unit = unit;
    this.context = context;
    this.metadata = metadata;
  }
}

/**
 * Performance Baseline
 */
export class PerformanceBaseline {
  constructor({
    name,
    description = '',
    metricType,
    minValue = 0,
    maxValue = Infinity,
    targetValue = null,
    warningThreshold = null,
    criticalThreshold = null,
    unit = '',
    conditions = []
  }) {
    this.name = name;
    this.description = description;
    this.metricType = metricType;
    this.minValue = minValue;
    this.maxValue = maxValue;
    this.targetValue = targetValue;
    this.warningThreshold = warningThreshold;
    this.criticalThreshold = criticalThreshold;
    this.unit = unit;
    this.conditions = conditions;
  }

  evaluate(value) {
    const evaluation = {
      passed: true,
      severity: PerformanceSeverity.OPTIMAL,
      message: '',
      score: 100,
      details: {}
    };

    // Check against thresholds
    if (this.criticalThreshold && value > this.criticalThreshold) {
      evaluation.passed = false;
      evaluation.severity = PerformanceSeverity.CRITICAL;
      evaluation.score = 25;
      evaluation.message = `Value ${value}${this.unit} exceeds critical threshold ${this.criticalThreshold}${this.unit}`;
    } else if (this.warningThreshold && value > this.warningThreshold) {
      evaluation.passed = false;
      evaluation.severity = PerformanceSeverity.WARNING;
      evaluation.score = 50;
      evaluation.message = `Value ${value}${this.unit} exceeds warning threshold ${this.warningThreshold}${this.unit}`;
    }

    // Check against range
    if (value < this.minValue || value > this.maxValue) {
      evaluation.passed = false;
      evaluation.severity = PerformanceSeverity.CRITICAL;
      evaluation.score = 10;
      evaluation.message = `Value ${value}${this.unit} is outside acceptable range [${this.minValue}-${this.maxValue}]${this.unit}`;
    }

    // Check target value
    if (this.targetValue !== null) {
      const deviation = Math.abs(value - this.targetValue) / this.targetValue;
      evaluation.details.deviation = deviation * 100;
      evaluation.details.targetAchieved = deviation <= 0.1; // 10% tolerance

      if (evaluation.passed) {
        if (deviation <= 0.05) {
          evaluation.score = 100;
        } else if (deviation <= 0.1) {
          evaluation.score = 90;
        } else if (deviation <= 0.2) {
          evaluation.score = 70;
        } else {
          evaluation.score = 60;
        }
      }
    }

    // Apply custom conditions
    for (const condition of this.conditions) {
      const conditionResult = condition(value, this);
      if (!conditionResult.passed) {
        evaluation.passed = false;
        evaluation.severity = conditionResult.severity || evaluation.severity;
        evaluation.score = Math.min(evaluation.score, conditionResult.score || evaluation.score);
        evaluation.message = evaluation.message || conditionResult.message;
      }
    }

    return evaluation;
  }
}

/**
 * Performance Analyzer
 */
export class PerformanceAnalyzer {
  constructor(options = {}) {
    this.options = {
      baselineThresholds: options.baselineThresholds || this.getDefaultBaselines(),
      analysisWindow: options.analysisWindow || 60000, // 1 minute
      minDataPoints: options.minDataPoints || 10,
      enableTrendAnalysis: options.enableTrendAnalysis !== false,
      enableBottleneckDetection: options.enableBottleneckDetection !== false,
      enableOptimizationRecommendations: options.enableOptimizationRecommendations !== false,
      ...options
    };

    this.dataPoints = [];
    this.baselines = new Map();
    this.recommendations = [];
    this.bottlenecks = [];
    this.initializeBaselines();
  }

  getDefaultBaselines() {
    return [
      new PerformanceBaseline({
        name: 'test_execution_time',
        description: 'Average test execution time',
        metricType: PerformanceMetricType.EXECUTION_TIME,
        minValue: 0,
        maxValue: 10000,
        targetValue: 1000,
        warningThreshold: 2000,
        criticalThreshold: 5000,
        unit: 'ms'
      }),
      new PerformanceBaseline({
        name: 'memory_usage',
        description: 'Memory usage per test',
        metricType: PerformanceMetricType.MEMORY_USAGE,
        minValue: 0,
        maxValue: 100 * 1024 * 1024, // 100MB
        targetValue: 10 * 1024 * 1024, // 10MB
        warningThreshold: 50 * 1024 * 1024, // 50MB
        criticalThreshold: 80 * 1024 * 1024, // 80MB
        unit: 'bytes'
      }),
      new PerformanceBaseline({
        name: 'test_throughput',
        description: 'Tests executed per second',
        metricType: PerformanceMetricType.THROUGHPUT,
        minValue: 1,
        maxValue: 1000,
        targetValue: 100,
        warningThreshold: 10,
        criticalThreshold: 5,
        unit: 'tests/sec'
      }),
      new PerformanceBaseline({
        name: 'concurrency_level',
        description: 'Optimal concurrency level',
        metricType: PerformanceMetricType.CONCURRENCY,
        minValue: 1,
        maxValue: 100,
        targetValue: 10,
        warningThreshold: 20,
        criticalThreshold: 50,
        unit: 'count'
      })
    ];
  }

  initializeBaselines() {
    for (const baseline of this.options.baselineThresholds) {
      this.baselines.set(baseline.name, baseline);
    }
  }

  recordDataPoint(dataPoint) {
    this.dataPoints.push(dataPoint);

    // Keep only recent data points
    const cutoffTime = Date.now() - this.options.analysisWindow;
    this.dataPoints = this.dataPoints.filter(dp => dp.timestamp > cutoffTime);

    // Analyze performance
    if (this.dataPoints.length >= this.options.minDataPoints) {
      this.analyzePerformance();
    }
  }

  analyzePerformance() {
    this.recommendations = [];
    this.bottlenecks = [];

    // Group data points by metric type
    const groupedData = this.groupDataByMetric();

    // Analyze each metric type
    for (const [metricType, dataPoints] of groupedData) {
      this.analyzeMetric(metricType, dataPoints);
    }

    // Detect bottlenecks
    if (this.options.enableBottleneckDetection) {
      this.detectBottlenecks();
    }

    // Generate optimization recommendations
    if (this.options.enableOptimizationRecommendations) {
      this.generateRecommendations();
    }
  }

  groupDataByMetric() {
    const grouped = new Map();

    for (const dataPoint of this.dataPoints) {
      if (!grouped.has(dataPoint.metricType)) {
        grouped.set(dataPoint.metricType, []);
      }
      grouped.get(dataPoint.metricType).push(dataPoint);
    }

    return grouped;
  }

  analyzeMetric(metricType, dataPoints) {
    const baseline = this.baselines.get(metricType);
    if (!baseline) return;

    // Calculate statistics
    const values = dataPoints.map(dp => dp.value);
    const stats = this.calculateStatistics(values);

    // Evaluate against baseline
    const evaluation = baseline.evaluate(stats.mean);

    // Store evaluation results
    this.evaluations = this.evaluations || new Map();
    this.evaluations.set(metricType, {
      baseline: baseline.name,
      stats,
      evaluation,
      dataPoints
    });

    // Check for trends
    if (this.options.enableTrendAnalysis) {
      this.analyzeTrends(metricType, dataPoints);
    }
  }

  calculateStatistics(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const standardDeviation = Math.sqrt(variance);

    return {
      count: values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      mean,
      median: sorted[Math.floor(sorted.length / 2)],
      mode: this.calculateMode(values),
      standardDeviation,
      variance,
      percentile95: this.calculatePercentile(sorted, 95),
      percentile99: this.calculatePercentile(sorted, 99),
      range: sorted[sorted.length - 1] - sorted[0]
    };
  }

  calculateMode(values) {
    const frequency = new Map();
    for (const value of values) {
      frequency.set(value, (frequency.get(value) || 0) + 1);
    }

    let maxFrequency = 0;
    let mode = null;

    for (const [value, freq] of frequency) {
      if (freq > maxFrequency) {
        maxFrequency = freq;
        mode = value;
      }
    }

    return mode;
  }

  calculatePercentile(sortedValues, percentile) {
    const index = Math.ceil((percentile / 100) * sortedValues.length) - 1;
    return sortedValues[Math.max(0, Math.min(index, sortedValues.length - 1))];
  }

  analyzeTrends(metricType, dataPoints) {
    if (dataPoints.length < 5) return;

    const sortedPoints = [...dataPoints].sort((a, b) => a.timestamp - b.timestamp);
    const values = sortedPoints.map(dp => dp.value);

    // Calculate linear regression
    const regression = this.calculateLinearRegression(values);

    // Detect trends
    const trend = {
      slope: regression.slope,
      direction: regression.slope > 0.01 ? 'increasing' : regression.slope < -0.01 ? 'decreasing' : 'stable',
      strength: Math.abs(regression.slope),
      correlation: regression.correlation,
      confidence: Math.abs(regression.correlation) > 0.7 ? 'high' : Math.abs(regression.correlation) > 0.5 ? 'medium' : 'low'
    };

    this.trends = this.trends || new Map();
    this.trends.set(metricType, trend);

    // Generate trend-based recommendations
    if (trend.direction === 'increasing' && trend.strength > 0.1) {
      this.recommendations.push({
        category: OptimizationCategory.CODE,
        priority: 'medium',
        metricType,
        type: 'trend_warning',
        title: 'Increasing Performance Trend Detected',
        description: `${metricType} is showing a consistent increasing trend (${trend.slope.toFixed(2)} per measurement). This may indicate a performance degradation.`,
        impact: 'gradual',
        recommendation: 'Investigate recent changes that may be affecting performance.',
        confidence: trend.confidence
      });
    }
  }

  calculateLinearRegression(values) {
    const n = values.length;
    const xValues = Array.from({ length: n }, (_, i) => i);
    const yValues = values;

    const sumX = xValues.reduce((sum, x) => sum + x, 0);
    const sumY = yValues.reduce((sum, y) => sum + y, 0);
    const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
    const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
    const sumYY = yValues.reduce((sum, y) => sum + y * y, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate correlation coefficient
    const correlation = (n * sumXY - sumX * sumY) /
      Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));

    return { slope, intercept, correlation };
  }

  detectBottlenecks() {
    // Analyze CPU usage patterns
    const cpuData = this.dataPoints.filter(dp => dp.metricType === PerformanceMetricType.CPU_USAGE);
    if (cpuData.length > 0) {
      const cpuValues = cpuData.map(dp => dp.value);
      const avgCpu = cpuValues.reduce((sum, val) => sum + val, 0) / cpuValues.length;

      if (avgCpu > 80) {
        this.bottlenecks.push({
          type: BottleneckType.CPU_BOUND,
          severity: PerformanceSeverity.CRITICAL,
          metricType: PerformanceMetricType.CPU_USAGE,
          value: avgCpu,
          threshold: 80,
          description: 'High CPU usage detected, indicating CPU-bound bottleneck',
          recommendations: [
            'Optimize CPU-intensive operations',
            'Consider parallelization or async processing',
            'Profile and optimize hot code paths'
          ]
        });
      }
    }

    // Analyze memory usage patterns
    const memoryData = this.dataPoints.filter(dp => dp.metricType === PerformanceMetricType.MEMORY_USAGE);
    if (memoryData.length > 0) {
      const memoryValues = memoryData.map(dp => dp.value);
      const maxMemory = Math.max(...memoryValues);

      if (maxMemory > 100 * 1024 * 1024) { // 100MB
        this.bottlenecks.push({
          type: BottleneckType.MEMORY_BOUND,
          severity: PerformanceSeverity.WARNING,
          metricType: PerformanceMetricType.MEMORY_USAGE,
          value: maxMemory,
          threshold: 100 * 1024 * 1024,
          description: 'High memory usage detected, indicating memory-bound bottleneck',
          recommendations: [
            'Check for memory leaks',
            'Optimize memory allocation patterns',
            'Use streaming for large data processing'
          ]
        });
      }
    }

    // Analyze execution time patterns
    const executionData = this.dataPoints.filter(dp => dp.metricType === PerformanceMetricType.EXECUTION_TIME);
    if (executionData.length > 0) {
      const executionValues = executionData.map(dp => dp.value);
      const maxExecution = Math.max(...executionValues);
      const avgExecution = executionValues.reduce((sum, val) => sum + val, 0) / executionValues.length;

      if (maxExecution > avgExecution * 3) {
        this.bottlenecks.push({
          type: BottleneckType.ALGORITHMIC,
          severity: PerformanceSeverity.WARNING,
          metricType: PerformanceMetricType.EXECUTION_TIME,
          value: maxExecution,
          threshold: avgExecution * 3,
          description: 'Outlier detected in execution times, suggesting algorithmic inefficiency',
          recommendations: [
            'Review algorithmic complexity',
            'Optimize worst-case scenarios',
            'Consider caching or memoization'
          ]
        });
      }
    }

    // Analyze concurrency patterns
    const concurrencyData = this.dataPoints.filter(dp => dp.metricType === PerformanceMetricType.CONCURRENCY);
    if (concurrencyData.length > 0) {
      const concurrencyValues = concurrencyData.map(dp => dp.value);
      const maxConcurrency = Math.max(...concurrencyValues);

      if (maxConcurrency < 2) {
        this.bottlenecks.push({
          type: BottleneckType.CONCURRENCY_LIMIT,
          severity: PerformanceSeverity.WARNING,
          metricType: PerformanceMetricType.CONCURRENCY,
          value: maxConcurrency,
          threshold: 2,
          description: 'Low concurrency utilization, suggesting missed parallelization opportunities',
          recommendations: [
            'Identify parallelizable operations',
            'Increase concurrency limits',
            'Implement async processing where applicable'
          ]
        });
      }
    }
  }

  generateRecommendations() {
    // Generate optimization recommendations based on analysis results
    if (this.evaluations) {
      for (const [metricType, evaluation] of this.evaluations) {
        if (!evaluation.evaluation.passed) {
          this.recommendations.push({
            category: OptimizationCategory.CODE,
            priority: evaluation.evaluation.severity === PerformanceSeverity.CRITICAL ? 'high' : 'medium',
            metricType,
            type: 'baseline_violation',
            title: `${metricType} baseline violation`,
            description: evaluation.evaluation.message,
            impact: 'immediate',
            recommendation: this.getBaselineRecommendation(metricType),
            confidence: 'high'
          });
        }
      }
    }

    // Generate trend-based recommendations
    if (this.trends) {
      for (const [metricType, trend] of this.trends) {
        if (trend.strength > 0.05 && trend.direction === 'increasing') {
          this.recommendations.push({
            category: OptimizationCategory.INFRASTRUCTURE,
            priority: 'medium',
            metricType,
            type: 'trend_optimization',
            title: 'Optimize increasing trend',
            description: `${metricType} shows increasing trend of ${trend.slope.toFixed(2)} per measurement`,
            impact: 'gradual',
            recommendation: this.getTrendRecommendation(metricType),
            confidence: trend.confidence
          });
        }
      }
    }
  }

  getBaselineRecommendation(metricType) {
    const recommendations = {
      [PerformanceMetricType.EXECUTION_TIME]: [
        'Profile test execution to identify slow operations',
        'Optimize database queries and API calls',
        'Consider implementing caching mechanisms',
        'Reduce unnecessary computations and iterations'
      ],
      [PerformanceMetricType.MEMORY_USAGE]: [
        'Check for memory leaks in test fixtures',
        'Optimize data structures for memory efficiency',
        'Implement proper cleanup in afterEach hooks',
        'Use streaming for large data processing'
      ],
      [PerformanceMetricType.CPU_USAGE]: [
        'Optimize CPU-intensive operations',
        'Consider offloading heavy computations',
        'Use efficient algorithms and data structures',
        'Implement proper batching and throttling'
      ],
      [PerformanceMetricType.THROUGHPUT]: [
        'Increase test parallelization',
        'Optimize test isolation overhead',
        'Reduce external dependencies in tests',
        'Implement test suite-level optimizations'
      ],
      [PerformanceMetricType.CONCURRENCY]: [
        'Increase worker pool size',
        'Optimize lock contention',
        'Implement async/await patterns',
        'Reduce blocking operations'
      ]
    };

    return recommendations[metricType] || ['Review and optimize the metric'];
  }

  getTrendRecommendation(metricType) {
    const recommendations = {
      [PerformanceMetricType.EXECUTION_TIME]: [
        'Implement gradual optimization measures',
        'Monitor for performance regressions',
        'Consider architectural improvements'
      ],
      [PerformanceMetricType.MEMORY_USAGE]: [
        'Review memory allocation patterns',
        'Implement memory monitoring',
        'Consider periodic cleanup procedures'
      ],
      [PerformanceMetricType.CPU_USAGE]: [
        'Review recent code changes',
        'Consider load balancing',
        'Implement CPU usage monitoring'
      ]
    };

    return recommendations[metricType] || ['Monitor and address the increasing trend'];
  }

  getPerformanceReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalDataPoints: this.dataPoints.length,
        metricsAnalyzed: this.evaluations ? this.evaluations.size : 0,
        bottlenecksDetected: this.bottlenecks.length,
        recommendationsGenerated: this.recommendations.length,
        overallHealth: this.calculateOverallHealth()
      },
      evaluations: this.evaluations ? Object.fromEntries(this.evaluations) : {},
      trends: this.trends ? Object.fromEntries(this.trends) : {},
      bottlenecks: this.bottlenecks,
      recommendations: this.recommendations,
      options: this.options
    };

    return report;
  }

  calculateOverallHealth() {
    if (!this.evaluations || this.evaluations.size === 0) {
      return 'unknown';
    }

    let totalScore = 0;
    let count = 0;

    for (const evaluation of this.evaluations.values()) {
      totalScore += evaluation.evaluation.score;
      count++;
    }

    const averageScore = totalScore / count;

    if (averageScore >= 90) return 'excellent';
    if (averageScore >= 75) return 'good';
    if (averageScore >= 60) return 'fair';
    return 'poor';
  }

  exportReport(format = 'json', outputPath = null) {
    const report = this.getPerformanceReport();

    switch (format) {
      case 'json':
        return this.exportJsonReport(report, outputPath);
      case 'html':
        return this.exportHtmlReport(report, outputPath);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  exportJsonReport(report, outputPath) {
    const fs = require('fs');
    const jsonString = JSON.stringify(report, null, 2);

    if (outputPath) {
      fs.writeFileSync(outputPath, jsonString);
      return outputPath;
    }

    return jsonString;
  }

  exportHtmlReport(report, outputPath) {
    const fs = require('fs');
    const html = this.generateHtmlReport(report);

    if (outputPath) {
      fs.writeFileSync(outputPath, html);
      return outputPath;
    }

    return html;
  }

  generateHtmlReport(report) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Performance Analysis Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: #2c3e50; color: white; padding: 20px; margin: -20px -20px 20px -20px; border-radius: 8px 8px 0 0; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric { background: #f8f9fa; padding: 15px; border-radius: 6px; text-align: center; }
        .metric-value { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .metric-label { color: #666; font-size: 14px; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
        .bottleneck { background: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; margin-bottom: 10px; border-radius: 4px; }
        .recommendation { background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; margin-bottom: 10px; border-radius: 4px; }
        .health-excellent { color: #27ae60; }
        .health-good { color: #3498db; }
        .health-fair { color: #f39c12; }
        .health-poor { color: #e74c3c; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Performance Analysis Report</h1>
            <p>Generated: ${new Date(report.timestamp).toLocaleString()}</p>
            <p>Overall Health: <span class="health-${report.summary.overallHealth}">${report.summary.overallHealth.toUpperCase()}</span></p>
        </div>

        <div class="summary">
            <div class="metric">
                <div class="metric-value">${report.summary.totalDataPoints}</div>
                <div class="metric-label">Data Points</div>
            </div>
            <div class="metric">
                <div class="metric-value">${report.summary.metricsAnalyzed}</div>
                <div class="metric-label">Metrics Analyzed</div>
            </div>
            <div class="metric">
                <div class="metric-value">${report.summary.bottlenecksDetected}</div>
                <div class="metric-label">Bottlenecks</div>
            </div>
            <div class="metric">
                <div class="metric-value">${report.summary.recommendationsGenerated}</div>
                <div class="metric-label">Recommendations</div>
            </div>
        </div>

        ${report.bottlenecks.length > 0 ? `
        <div class="section">
            <h2>Bottlenecks Detected</h2>
            ${report.bottlenecks.map(bottleneck => `
                <div class="bottleneck">
                    <h3>${bottleneck.type}</h3>
                    <p><strong>Metric:</strong> ${bottleneck.metricType}</p>
                    <p><strong>Value:</strong> ${bottleneck.value} (Threshold: ${bottleneck.threshold})</p>
                    <p><strong>Description:</strong> ${bottleneck.description}</p>
                    <p><strong>Recommendations:</strong></p>
                    <ul>
                        ${bottleneck.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
        ` : ''}

        ${report.recommendations.length > 0 ? `
        <div class="section">
            <h2>Optimization Recommendations</h2>
            ${report.recommendations.map(rec => `
                <div class="recommendation">
                    <h3>${rec.title}</h3>
                    <p><strong>Priority:</strong> ${rec.priority}</p>
                    <p><strong>Category:</strong> ${rec.category}</p>
                    <p><strong>Description:</strong> ${rec.description}</p>
                    <p><strong>Recommendation:</strong> ${rec.recommendation}</p>
                    <p><strong>Confidence:</strong> ${rec.confidence}</p>
                </div>
            `).join('')}
        </div>
        ` : ''}
    </div>
</body>
</html>`;
  }

  clear() {
    this.dataPoints = [];
    this.recommendations = [];
    this.bottlenecks = [];
    this.evaluations = null;
    this.trends = null;
  }
}

// Export default instance
export default new PerformanceAnalyzer();