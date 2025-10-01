/**
 * Test Metrics Collection and Analysis System
 * Phase 3.9 - Task T062
 *
 * Provides comprehensive metrics collection, analysis, and aggregation
 * capabilities for test execution performance and quality assessment.
 */

import { performance } from 'perf_hooks';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Metric Types
 */
export const MetricType = {
  COUNTER: 'counter',
  GAUGE: 'gauge',
  HISTOGRAM: 'histogram',
  TIMER: 'timer',
  DISTRIBUTION: 'distribution'
};

/**
 * Metric Categories
 */
export const MetricCategory = {
  PERFORMANCE: 'performance',
  MEMORY: 'memory',
  CPU: 'cpu',
  NETWORK: 'network',
  DISK: 'disk',
  CUSTOM: 'custom'
};

/**
 * Aggregation Types
 */
export const AggregationType = {
  SUM: 'sum',
  AVG: 'avg',
  MIN: 'min',
  MAX: 'max',
  COUNT: 'count',
  PERCENTILE: 'percentile',
  RATE: 'rate'
};

/**
 * Metric Severity Levels
 */
export const MetricSeverity = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
};

/**
 * Base Metric Class
 */
export class Metric {
  constructor({
    name,
    type,
    category,
    description = '',
    unit = '',
    tags = {},
    thresholds = {},
    enabled = true
  }) {
    this.name = name;
    this.type = type;
    this.category = category;
    this.description = description;
    this.unit = unit;
    this.tags = tags;
    this.thresholds = thresholds;
    this.enabled = enabled;
    this.createdAt = Date.now();
    this.lastUpdated = Date.now();
    this.values = [];
    this.metadata = {};
  }

  addValue(value, timestamp = Date.now(), metadata = {}) {
    if (!this.enabled) return;

    const metricValue = {
      value,
      timestamp,
      metadata: { ...this.metadata, ...metadata }
    };

    this.values.push(metricValue);
    this.lastUpdated = timestamp;

    // Keep only recent values (last 1000 by default)
    if (this.values.length > 1000) {
      this.values = this.values.slice(-1000);
    }

    this.checkThresholds(value);
  }

  checkThresholds(value) {
    const alerts = [];

    if (this.thresholds.critical && value > this.thresholds.critical) {
      alerts.push({
        level: MetricSeverity.CRITICAL,
        message: `${this.name} critical threshold exceeded: ${value} > ${this.thresholds.critical}`,
        value,
        threshold: this.thresholds.critical,
        timestamp: Date.now()
      });
    }

    if (this.thresholds.error && value > this.thresholds.error) {
      alerts.push({
        level: MetricSeverity.ERROR,
        message: `${this.name} error threshold exceeded: ${value} > ${this.thresholds.error}`,
        value,
        threshold: this.thresholds.error,
        timestamp: Date.now()
      });
    }

    if (this.thresholds.warning && value > this.thresholds.warning) {
      alerts.push({
        level: MetricSeverity.WARNING,
        message: `${this.name} warning threshold exceeded: ${value} > ${this.thresholds.warning}`,
        value,
        threshold: this.thresholds.warning,
        timestamp: Date.now()
      });
    }

    return alerts;
  }

  getValues(timeRange = null) {
    if (!timeRange) {
      return this.values;
    }

    const [startTime, endTime] = timeRange;
    return this.values.filter(v => v.timestamp >= startTime && v.timestamp <= endTime);
  }

  getValue(time = Date.now()) {
    // Get the most recent value before or at the specified time
    const values = this.values.filter(v => v.timestamp <= time);
    return values.length > 0 ? values[values.length - 1] : null;
  }

  aggregate(aggregationType, timeRange = null) {
    const values = this.getValues(timeRange);
    if (values.length === 0) return null;

    const numericValues = values.map(v => v.value).filter(v => typeof v === 'number');

    switch (aggregationType) {
      case AggregationType.SUM:
        return numericValues.reduce((sum, val) => sum + val, 0);
      case AggregationType.AVG:
        return numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length;
      case AggregationType.MIN:
        return Math.min(...numericValues);
      case AggregationType.MAX:
        return Math.max(...numericValues);
      case AggregationType.COUNT:
        return values.length;
      case AggregationType.PERCENTILE:
        return this.calculatePercentile(numericValues, 95); // Default 95th percentile
      case AggregationType.RATE:
        return this.calculateRate(values);
      default:
        return null;
    }
  }

  calculatePercentile(values, percentile) {
    if (values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }

  calculateRate(values) {
    if (values.length < 2) return null;
    const timeSpan = values[values.length - 1].timestamp - values[0].timestamp;
    if (timeSpan === 0) return null;
    return (values.length / timeSpan) * 1000; // Rate per second
  }

  clear() {
    this.values = [];
    this.lastUpdated = Date.now();
  }

  getStats(timeRange = null) {
    const values = this.getValues(timeRange);
    const numericValues = values.map(v => v.value).filter(v => typeof v === 'number');

    if (numericValues.length === 0) {
      return {
        count: 0,
        min: null,
        max: null,
        avg: null,
        sum: null,
        latest: null,
        trend: null
      };
    }

    return {
      count: numericValues.length,
      min: Math.min(...numericValues),
      max: Math.max(...numericValues),
      avg: numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length,
      sum: numericValues.reduce((sum, val) => sum + val, 0),
      latest: numericValues[numericValues.length - 1],
      trend: this.calculateTrend(numericValues)
    };
  }

  calculateTrend(values) {
    if (values.length < 2) return 'stable';

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    const changePercent = ((secondAvg - firstAvg) / firstAvg) * 100;

    if (changePercent > 10) return 'increasing';
    if (changePercent < -10) return 'decreasing';
    return 'stable';
  }
}

/**
 * Counter Metric
 */
export class Counter extends Metric {
  constructor(options) {
    super({ ...options, type: MetricType.COUNTER });
    this.counter = 0;
  }

  increment(amount = 1, metadata = {}) {
    this.counter += amount;
    this.addValue(this.counter, Date.now(), metadata);
  }

  decrement(amount = 1, metadata = {}) {
    this.counter -= amount;
    this.addValue(this.counter, Date.now(), metadata);
  }

  reset() {
    this.counter = 0;
    this.clear();
  }
}

/**
 * Gauge Metric
 */
export class Gauge extends Metric {
  constructor(options) {
    super({ ...options, type: MetricType.GAUGE });
    this.currentValue = 0;
  }

  set(value, metadata = {}) {
    this.currentValue = value;
    this.addValue(value, Date.now(), metadata);
  }

  get() {
    return this.currentValue;
  }
}

/**
 * Histogram Metric
 */
export class Histogram extends Metric {
  constructor(options) {
    super({ ...options, type: MetricType.HISTOGRAM });
    this.buckets = options.buckets || [10, 50, 100, 500, 1000, 5000];
    this.bucketCounts = {};
    this.buckets.forEach(bucket => {
      this.bucketCounts[bucket] = 0;
    });
    this.bucketCounts['+Inf'] = 0;
  }

  observe(value, metadata = {}) {
    this.addValue(value, Date.now(), metadata);

    // Update bucket counts
    for (const bucket of this.buckets) {
      if (value <= bucket) {
        this.bucketCounts[bucket]++;
        break;
      }
    }
    this.bucketCounts['+Inf']++;
  }

  getBucketCounts() {
    return { ...this.bucketCounts };
  }

  getPercentile(percentile, timeRange = null) {
    const values = this.getValues(timeRange).map(v => v.value);
    return this.calculatePercentile(values, percentile);
  }
}

/**
 * Timer Metric
 */
export class Timer extends Metric {
  constructor(options) {
    super({ ...options, type: MetricType.TIMER });
    this.unit = options.unit || 'ms';
  }

  start() {
    return {
      startTime: performance.now(),
      end: (metadata = {}) => {
        const duration = performance.now() - this.startTime;
        this.addValue(duration, Date.now(), metadata);
        return duration;
      }
    };
  }

  record(duration, metadata = {}) {
    this.addValue(duration, Date.now(), metadata);
  }
}

/**
 * Distribution Metric
 */
export class Distribution extends Metric {
  constructor(options) {
    super({ ...options, type: MetricType.DISTRIBUTION });
    this.sum = 0;
    this.count = 0;
    this.min = Infinity;
    this.max = -Infinity;
  }

  observe(value, metadata = {}) {
    this.addValue(value, Date.now(), metadata);

    this.sum += value;
    this.count++;
    this.min = Math.min(this.min, value);
    this.max = Math.max(this.max, value);
  }

  getMean() {
    return this.count > 0 ? this.sum / this.count : 0;
  }

  getStats(timeRange = null) {
    const baseStats = super.getStats(timeRange);
    return {
      ...baseStats,
      sum: this.sum,
      count: this.count,
      mean: this.getMean(),
      range: this.max - this.min
    };
  }
}

/**
 * Metrics Registry
 */
export class MetricsRegistry {
  constructor() {
    this.metrics = new Map();
    this.collectors = new Set();
    this.subscribers = new Set();
  }

  register(metric) {
    this.metrics.set(metric.name, metric);
    return metric;
  }

  get(name) {
    return this.metrics.get(name);
  }

  unregister(name) {
    this.metrics.delete(name);
  }

  createCounter(options) {
    const counter = new Counter(options);
    return this.register(counter);
  }

  createGauge(options) {
    const gauge = new Gauge(options);
    return this.register(gauge);
  }

  createHistogram(options) {
    const histogram = new Histogram(options);
    return this.register(histogram);
  }

  createTimer(options) {
    const timer = new Timer(options);
    return this.register(timer);
  }

  createDistribution(options) {
    const distribution = new Distribution(options);
    return this.register(distribution);
  }

  collect(collector) {
    this.collectors.add(collector);
  }

  subscribe(subscriber) {
    this.subscribers.add(subscriber);
  }

  notifySubscribers(metric, value, alerts = []) {
    for (const subscriber of this.subscribers) {
      try {
        subscriber(metric, value, alerts);
      } catch (error) {
        console.error('Error notifying metric subscriber:', error);
      }
    }
  }

  async collectAll() {
    const results = {};

    for (const [name, metric] of this.metrics) {
      results[name] = {
        type: metric.type,
        category: metric.category,
        stats: metric.getStats(),
        values: metric.getValues(),
        thresholds: metric.thresholds,
        enabled: metric.enabled
      };
    }

    // Run collectors
    for (const collector of this.collectors) {
      try {
        const collectorResults = await collector.collect(this);
        Object.assign(results, collectorResults);
      } catch (error) {
        console.error('Error running metric collector:', error);
      }
    }

    return results;
  }

  clearAll() {
    for (const metric of this.metrics.values()) {
      metric.clear();
    }
  }
}

/**
 * System Metrics Collector
 */
export class SystemMetricsCollector {
  constructor() {
    this.memoryUsage = null;
    this.cpuUsage = null;
    this.uptime = null;
  }

  async collect(registry) {
    const results = {};

    // Memory metrics
    const memoryUsage = process.memoryUsage();
    results['memory_rss'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.MEMORY,
      value: memoryUsage.rss,
      unit: 'bytes',
      description: 'Resident Set Size memory usage'
    };

    results['memory_heap_total'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.MEMORY,
      value: memoryUsage.heapTotal,
      unit: 'bytes',
      description: 'Total heap size'
    };

    results['memory_heap_used'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.MEMORY,
      value: memoryUsage.heapUsed,
      unit: 'bytes',
      description: 'Used heap size'
    };

    results['memory_external'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.MEMORY,
      value: memoryUsage.external,
      unit: 'bytes',
      description: 'External memory usage'
    };

    // CPU metrics
    const cpuUsage = process.cpuUsage();
    results['cpu_user'] = {
      type: MetricType.COUNTER,
      category: MetricCategory.CPU,
      value: cpuUsage.user,
      unit: 'microseconds',
      description: 'CPU user time'
    };

    results['cpu_system'] = {
      type: MetricType.COUNTER,
      category: MetricCategory.CPU,
      value: cpuUsage.system,
      unit: 'microseconds',
      description: 'CPU system time'
    };

    // Process metrics
    results['process_uptime'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.PERFORMANCE,
      value: process.uptime(),
      unit: 'seconds',
      description: 'Process uptime'
    };

    results['process_pid'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.PERFORMANCE,
      value: process.pid,
      unit: 'count',
      description: 'Process ID'
    };

    return results;
  }
}

/**
 * Test Metrics Collector
 */
export class TestMetricsCollector {
  constructor() {
    this.testCounts = new Map();
    this.testDurations = new Map();
    this.testResults = new Map();
  }

  recordTestStart(testName, metadata = {}) {
    this.testCounts.set(testName, (this.testCounts.get(testName) || 0) + 1);

    return {
      testName,
      startTime: performance.now(),
      metadata,
      end: (result, additionalMetadata = {}) => {
        const duration = performance.now() - this.startTime;
        this.recordTestEnd(testName, duration, result, { ...metadata, ...additionalMetadata });
        return { testName, duration, result };
      }
    };
  }

  recordTestEnd(testName, duration, result, metadata = {}) {
    if (!this.testDurations.has(testName)) {
      this.testDurations.set(testName, []);
    }
    this.testDurations.get(testName).push(duration);

    if (!this.testResults.has(testName)) {
      this.testResults.set(testName, []);
    }
    this.testResults.get(testName).push({
      result,
      duration,
      timestamp: Date.now(),
      metadata
    });
  }

  async collect(registry) {
    const results = {};

    // Test execution metrics
    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    let skippedTests = 0;

    for (const [testName, results] of this.testResults) {
      totalTests += results.length;
      results.forEach(({ result }) => {
        switch (result) {
          case 'passed':
            passedTests++;
            break;
          case 'failed':
            failedTests++;
            break;
          case 'skipped':
            skippedTests++;
            break;
        }
      });
    }

    results['test_total'] = {
      type: MetricType.COUNTER,
      category: MetricCategory.PERFORMANCE,
      value: totalTests,
      unit: 'count',
      description: 'Total test executions'
    };

    results['test_passed'] = {
      type: MetricType.COUNTER,
      category: MetricCategory.PERFORMANCE,
      value: passedTests,
      unit: 'count',
      description: 'Passed test executions'
    };

    results['test_failed'] = {
      type: MetricType.COUNTER,
      category: MetricCategory.PERFORMANCE,
      value: failedTests,
      unit: 'count',
      description: 'Failed test executions'
    };

    results['test_skipped'] = {
      type: MetricType.COUNTER,
      category: MetricCategory.PERFORMANCE,
      value: skippedTests,
      unit: 'count',
      description: 'Skipped test executions'
    };

    results['test_success_rate'] = {
      type: MetricType.GAUGE,
      category: MetricCategory.PERFORMANCE,
      value: totalTests > 0 ? (passedTests / totalTests) * 100 : 0,
      unit: 'percent',
      description: 'Test success rate'
    };

    // Test duration metrics
    const allDurations = Array.from(this.testDurations.values()).flat();
    if (allDurations.length > 0) {
      results['test_duration_avg'] = {
        type: MetricType.GAUGE,
        category: MetricCategory.PERFORMANCE,
        value: allDurations.reduce((sum, d) => sum + d, 0) / allDurations.length,
        unit: 'ms',
        description: 'Average test duration'
      };

      results['test_duration_max'] = {
        type: MetricType.GAUGE,
        category: MetricCategory.PERFORMANCE,
        value: Math.max(...allDurations),
        unit: 'ms',
        description: 'Maximum test duration'
      };

      results['test_duration_min'] = {
        type: MetricType.GAUGE,
        category: MetricCategory.PERFORMANCE,
        value: Math.min(...allDurations),
        unit: 'ms',
        description: 'Minimum test duration'
      };
    }

    return results;
  }
}

/**
 * Metrics Analyzer
 */
export class MetricsAnalyzer {
  constructor() {
    this.rules = new Map();
    this.alerts = [];
  }

  addRule(name, rule) {
    this.rules.set(name, rule);
  }

  removeRule(name) {
    this.rules.delete(name);
  }

  analyze(metrics) {
    this.alerts = [];

    for (const [name, metric] of metrics) {
      if (!metric.enabled) continue;

      const alerts = this.checkMetricRules(metric);
      this.alerts.push(...alerts);
    }

    // Apply custom rules
    for (const [ruleName, rule] of this.rules) {
      try {
        const ruleAlerts = rule(metrics, this.alerts);
        if (Array.isArray(ruleAlerts)) {
          this.alerts.push(...ruleAlerts);
        }
      } catch (error) {
        console.error(`Error applying metric rule ${ruleName}:`, error);
      }
    }

    return this.alerts;
  }

  checkMetricRules(metric) {
    const alerts = [];
    const values = metric.getValues();

    if (values.length === 0) return alerts;

    const latestValue = values[values.length - 1].value;

    // Check threshold-based alerts
    const thresholdAlerts = metric.checkThresholds(latestValue);
    alerts.push(...thresholdAlerts);

    // Check for trend anomalies
    const trend = metric.calculateTrend(values.map(v => v.value));
    if (trend === 'increasing' && metric.category === MetricCategory.MEMORY) {
      alerts.push({
        level: MetricSeverity.WARNING,
        message: `${metric.name} is showing an increasing trend`,
        metric: metric.name,
        trend,
        timestamp: Date.now()
      });
    }

    // Check for sudden spikes
    if (values.length > 10) {
      const recentValues = values.slice(-10);
      const avgRecent = recentValues.reduce((sum, v) => sum + v.value, 0) / recentValues.length;

      if (latestValue > avgRecent * 2) {
        alerts.push({
          level: MetricSeverity.WARNING,
          message: `${metric.name} shows sudden spike: ${latestValue} (avg: ${avgRecent.toFixed(2)})`,
          metric: metric.name,
          currentValue: latestValue,
          averageValue: avgRecent,
          timestamp: Date.now()
        });
      }
    }

    return alerts;
  }

  getAlertsByLevel(level) {
    return this.alerts.filter(alert => alert.level === level);
  }

  getAlertsByMetric(metricName) {
    return this.alerts.filter(alert => alert.metric === metricName);
  }

  clearAlerts() {
    this.alerts = [];
  }
}

/**
 * Metrics Exporter
 */
export class MetricsExporter {
  constructor(options = {}) {
    this.options = {
      format: options.format || 'json',
      includeMetadata: options.includeMetadata !== false,
      includeTimestamps: options.includeTimestamps !== false,
      ...options
    };
  }

  export(metrics, outputPath) {
    const exportData = this.prepareExportData(metrics);

    switch (this.options.format) {
      case 'json':
        return this.exportJson(exportData, outputPath);
      case 'csv':
        return this.exportCsv(exportData, outputPath);
      case 'prometheus':
        return this.exportPrometheus(exportData, outputPath);
      default:
        throw new Error(`Unsupported export format: ${this.options.format}`);
    }
  }

  prepareExportData(metrics) {
    const data = {
      metadata: {
        exportedAt: new Date().toISOString(),
        format: this.options.format,
        version: '1.0.0'
      },
      metrics: {}
    };

    for (const [name, metric] of metrics) {
      data.metrics[name] = {
        type: metric.type,
        category: metric.category,
        description: metric.description,
        unit: metric.unit,
        values: this.options.includeTimestamps ? metric.getValues() : metric.getValues().map(v => v.value),
        stats: metric.getStats()
      };

      if (this.options.includeMetadata) {
        data.metrics[name].metadata = metric.metadata;
        data.metrics[name].tags = metric.tags;
        data.metrics[name].thresholds = metric.thresholds;
      }
    }

    return data;
  }

  exportJson(data, outputPath) {
    const fs = require('fs');
    const jsonString = JSON.stringify(data, null, 2);
    fs.writeFileSync(outputPath, jsonString);
    return outputPath;
  }

  exportCsv(data, outputPath) {
    const fs = require('fs');
    let csvContent = 'name,type,category,description,unit,timestamp,value\n';

    for (const [name, metric] of Object.entries(data.metrics)) {
      metric.values.forEach(value => {
        const timestamp = this.options.includeTimestamps ? value.timestamp : Date.now();
        const valueStr = typeof value === 'object' ? value.value : value;
        csvContent += `${name},${metric.type},${metric.category},"${metric.description}",${metric.unit},${timestamp},${valueStr}\n`;
      });
    }

    fs.writeFileSync(outputPath, csvContent);
    return outputPath;
  }

  exportPrometheus(data, outputPath) {
    const fs = require('fs');
    let prometheusContent = '';

    for (const [name, metric] of Object.entries(data.metrics)) {
      prometheusContent += `# HELP ${name} ${metric.description}\n`;
      prometheusContent += `# TYPE ${name} ${metric.type}\n`;

      if (metric.type === MetricType.GAUGE || metric.type === MetricType.COUNTER) {
        const latestValue = metric.values[metric.values.length - 1];
        const value = typeof latestValue === 'object' ? latestValue.value : latestValue;
        prometheusContent += `${name} ${value}\n`;
      } else if (metric.type === MetricType.HISTOGRAM) {
        // Histogram format
        const buckets = metric.buckets || {};
        for (const [bucket, count] of Object.entries(buckets)) {
          prometheusContent += `${name}_bucket{le="${bucket}"} ${count}\n`;
        }
        prometheusContent += `${name}_count ${metric.stats.count}\n`;
        prometheusContent += `${name}_sum ${metric.stats.sum}\n`;
      }
    }

    fs.writeFileSync(outputPath, prometheusContent);
    return outputPath;
  }
}

// Export default registry instance
export default new MetricsRegistry();