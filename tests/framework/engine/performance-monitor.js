/**
 * Test Performance Monitor
 * Comprehensive performance monitoring and metrics collection for test execution
 */

import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';

export class TestPerformanceMonitor extends EventEmitter {
  constructor(options = {}) {
    super();
    this.id = options.id || uuidv4();
    this.name = options.name || 'Test Performance Monitor';
    this.collectionInterval = options.collectionInterval || 1000; // 1 second
    this.historySize = options.historySize || 3600; // 1 hour of data
    this.thresholds = options.thresholds || {
      cpu: 80,        // 80% CPU usage threshold
      memory: 85,     // 85% memory usage threshold
      disk: 90,       // 90% disk usage threshold
      network: 70,    // 70% network usage threshold
      responseTime: 5000,  // 5 seconds response time threshold
      errorRate: 5    // 5% error rate threshold
    };
    this.alerts = options.alerts || [];
    this.notifications = options.notifications || [];
    this.storage = options.storage || null;
    this.isRunning = false;
    this.metrics = {
      system: new Map(),
      test: new Map(),
      network: new Map(),
      custom: new Map()
    };
    this.history = {
      system: [],
      test: [],
      network: [],
      custom: []
    };
    this.aggregates = {
      system: {},
      test: {},
      network: {},
      custom: {}
    };
    this.baselines = {
      system: {},
      test: {},
      network: {},
      custom: {}
    };
    this.anomalies = [];
    this.performanceScore = 100;
    this.collectionTimer = null;
    this.analysisTimer = null;
    this.cleanupTimer = null;
  }

  // Lifecycle Management
  async start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.startTime = Date.now();

    // Start collection
    this.startCollection();

    // Start analysis
    this.startAnalysis();

    // Start cleanup
    this.startCleanup();

    this.emit('started');
  }

  async stop() {
    if (!this.isRunning) return;

    this.isRunning = false;

    // Stop timers
    if (this.collectionTimer) {
      clearInterval(this.collectionTimer);
      this.collectionTimer = null;
    }

    if (this.analysisTimer) {
      clearInterval(this.analysisTimer);
      this.analysisTimer = null;
    }

    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }

    this.emit('stopped');
  }

  // Metrics Collection
  startCollection() {
    this.collectionTimer = setInterval(async () => {
      try {
        await this.collectAllMetrics();
      } catch (error) {
        this.emit('collectionError', error);
      }
    }, this.collectionInterval);
  }

  async collectAllMetrics() {
    const timestamp = Date.now();

    // Collect system metrics
    const systemMetrics = await this.collectSystemMetrics();
    this.metrics.system.set(timestamp, systemMetrics);
    this.addToHistory('system', { timestamp, ...systemMetrics });

    // Collect test metrics
    const testMetrics = await this.collectTestMetrics();
    this.metrics.test.set(timestamp, testMetrics);
    this.addToHistory('test', { timestamp, ...testMetrics });

    // Collect network metrics
    const networkMetrics = await this.collectNetworkMetrics();
    this.metrics.network.set(timestamp, networkMetrics);
    this.addToHistory('network', { timestamp, ...networkMetrics });

    // Collect custom metrics
    const customMetrics = await this.collectCustomMetrics();
    this.metrics.custom.set(timestamp, customMetrics);
    this.addToHistory('custom', { timestamp, ...customMetrics });

    // Update aggregates
    this.updateAggregates();

    // Check thresholds
    this.checkThresholds();

    // Emit metrics collected event
    this.emit('metricsCollected', {
      timestamp,
      system: systemMetrics,
      test: testMetrics,
      network: networkMetrics,
      custom: customMetrics
    });
  }

  async collectSystemMetrics() {
    // CPU Usage
    const cpuUsage = await this.getCPUUsage();

    // Memory Usage
    const memoryUsage = await this.getMemoryUsage();

    // Disk Usage
    const diskUsage = await this.getDiskUsage();

    // Process Count
    const processCount = await this.getProcessCount();

    // Load Average
    const loadAverage = await this.getLoadAverage();

    // Temperature (if available)
    const temperature = await this.getTemperature();

    return {
      cpu: {
        usage: cpuUsage.usage,
        cores: cpuUsage.cores,
        frequency: cpuUsage.frequency,
        loadAverage
      },
      memory: {
        usage: memoryUsage.usage,
        total: memoryUsage.total,
        used: memoryUsage.used,
        free: memoryUsage.free,
        cached: memoryUsage.cached
      },
      disk: {
        usage: diskUsage.usage,
        total: diskUsage.total,
        used: diskUsage.used,
        free: diskUsage.free,
        readSpeed: diskUsage.readSpeed,
        writeSpeed: diskUsage.writeSpeed
      },
      system: {
        processCount,
        uptime: process.uptime(),
        temperature
      }
    };
  }

  async collectTestMetrics() {
    // Test Execution Rate
    const executionRate = this.calculateExecutionRate();

    // Test Success Rate
    const successRate = this.calculateSuccessRate();

    // Average Test Duration
    const avgDuration = this.calculateAverageTestDuration();

    // Test Queue Length
    const queueLength = this.getTestQueueLength();

    // Active Test Count
    const activeTests = this.getActiveTestCount();

    // Test Error Rate
    const errorRate = this.calculateTestErrorRate();

    return {
      execution: {
        rate: executionRate,
        successRate,
        errorRate,
        queueLength,
        activeTests
      },
      performance: {
        averageDuration,
        minDuration: this.getMinTestDuration(),
        maxDuration: this.getMaxTestDuration(),
        percentile95: this.getTestDurationPercentile(95)
      },
      throughput: this.calculateTestThroughput()
    };
  }

  async collectNetworkMetrics() {
    // Network I/O
    const networkIO = await this.getNetworkIO();

    // Connection Count
    const connectionCount = await this.getConnectionCount();

    // Network Latency
    const latency = await this.measureNetworkLatency();

    // Bandwidth Usage
    const bandwidth = await this.getBandwidthUsage();

    return {
      io: networkIO,
      connections: {
        count: connectionCount,
        active: connectionCount,
        established: connectionCount
      },
      latency,
      bandwidth,
      errors: this.getNetworkErrors()
    };
  }

  async collectCustomMetrics() {
    const customMetrics = {};

    // Collect registered custom metrics
    for (const [name, collector] of this.customCollectors || new Map()) {
      try {
        customMetrics[name] = await collector();
      } catch (error) {
        customMetrics[name] = { error: error.message };
      }
    }

    return customMetrics;
  }

  // System Metrics Collection
  async getCPUUsage() {
    // Simulated CPU usage - in real implementation, use system-specific APIs
    return {
      usage: Math.random() * 100,
      cores: require('os').cpus().length,
      frequency: 2.5,
      loadAverage: require('os').loadavg()
    };
  }

  async getMemoryUsage() {
    // Simulated memory usage
    const totalMem = require('os').totalmem();
    const freeMem = require('os').freemem();
    const usedMem = totalMem - freeMem;

    return {
      usage: (usedMem / totalMem) * 100,
      total: totalMem,
      used: usedMem,
      free: freeMem,
      cached: usedMem * 0.3 // Simulated cache
    };
  }

  async getDiskUsage() {
    // Simulated disk usage
    const total = 100 * 1024 * 1024 * 1024; // 100GB
    const used = total * 0.65; // 65% used
    const free = total - used;

    return {
      usage: (used / total) * 100,
      total,
      used,
      free,
      readSpeed: Math.random() * 100, // MB/s
      writeSpeed: Math.random() * 80  // MB/s
    };
  }

  async getProcessCount() {
    // Simulated process count
    return Math.floor(Math.random() * 200) + 50;
  }

  async getLoadAverage() {
    return require('os').loadavg();
  }

  async getTemperature() {
    // Simulated temperature
    return {
      cpu: Math.random() * 20 + 40, // 40-60°C
      system: Math.random() * 10 + 35 // 35-45°C
    };
  }

  // Test Metrics Calculation
  calculateExecutionRate() {
    // Calculate tests executed per second
    const recentTests = this.getRecentTests(60); // Last 60 seconds
    return recentTests.length / 60;
  }

  calculateSuccessRate() {
    const recentTests = this.getRecentTests(300); // Last 5 minutes
    if (recentTests.length === 0) return 100;

    const passed = recentTests.filter(test => test.status === 'passed').length;
    return (passed / recentTests.length) * 100;
  }

  calculateAverageTestDuration() {
    const recentTests = this.getRecentTests(300);
    if (recentTests.length === 0) return 0;

    const totalDuration = recentTests.reduce((sum, test) => sum + (test.duration || 0), 0);
    return totalDuration / recentTests.length;
  }

  getTestQueueLength() {
    // Return current test queue length
    return 0; // Placeholder
  }

  getActiveTestCount() {
    // Return number of currently executing tests
    return 0; // Placeholder
  }

  calculateTestErrorRate() {
    const recentTests = this.getRecentTests(300);
    if (recentTests.length === 0) return 0;

    const errors = recentTests.filter(test => test.status === 'failed').length;
    return (errors / recentTests.length) * 100;
  }

  getMinTestDuration() {
    const recentTests = this.getRecentTests(300);
    if (recentTests.length === 0) return 0;

    return Math.min(...recentTests.map(test => test.duration || 0));
  }

  getMaxTestDuration() {
    const recentTests = this.getRecentTests(300);
    if (recentTests.length === 0) return 0;

    return Math.max(...recentTests.map(test => test.duration || 0));
  }

  getTestDurationPercentile(percentile) {
    const recentTests = this.getRecentTests(300);
    if (recentTests.length === 0) return 0;

    const durations = recentTests.map(test => test.duration || 0).sort((a, b) => a - b);
    const index = Math.floor(durations.length * (percentile / 100));
    return durations[Math.min(index, durations.length - 1)];
  }

  calculateTestThroughput() {
    const recentTests = this.getRecentTests(300);
    if (recentTests.length === 0) return 0;

    const timeSpan = Math.max(...recentTests.map(test => test.timestamp)) - Math.min(...recentTests.map(test => test.timestamp));
    return (recentTests.length / timeSpan) * 1000; // tests per second
  }

  // Network Metrics Collection
  async getNetworkIO() {
    return {
      bytesReceived: Math.floor(Math.random() * 1000000),
      bytesSent: Math.floor(Math.random() * 500000),
      packetsReceived: Math.floor(Math.random() * 10000),
      packetsSent: Math.floor(Math.random() * 5000)
    };
  }

  async getConnectionCount() {
    return Math.floor(Math.random() * 100) + 10;
  }

  async measureNetworkLatency() {
    // Simulated network latency measurement
    return Math.random() * 100 + 10; // 10-110ms
  }

  async getBandwidthUsage() {
    return {
      download: Math.random() * 100, // Mbps
      upload: Math.random() * 50     // Mbps
    };
  }

  getNetworkErrors() {
    return {
      count: Math.floor(Math.random() * 5),
      rate: Math.random() * 2 // percentage
    };
  }

  // Analysis and Processing
  startAnalysis() {
    this.analysisTimer = setInterval(async () => {
      try {
        await this.performAnalysis();
      } catch (error) {
        this.emit('analysisError', error);
      }
    }, 30000); // Analyze every 30 seconds
  }

  async performAnalysis() {
    // Analyze trends
    const trends = this.analyzeTrends();

    // Detect anomalies
    const anomalies = this.detectAnomalies();

    // Calculate performance score
    const performanceScore = this.calculatePerformanceScore();

    // Generate insights
    const insights = this.generateInsights();

    // Update aggregates
    this.updateAggregates();

    // Emit analysis completed event
    this.emit('analysisCompleted', {
      trends,
      anomalies,
      performanceScore,
      insights,
      timestamp: Date.now()
    });
  }

  analyzeTrends() {
    const trends = {
      cpu: this.analyzeMetricTrend('system', 'cpu.usage'),
      memory: this.analyzeMetricTrend('system', 'memory.usage'),
      executionRate: this.analyzeMetricTrend('test', 'execution.rate'),
      successRate: this.analyzeMetricTrend('test', 'execution.successRate'),
      responseTime: this.analyzeMetricTrend('test', 'performance.averageDuration')
    };

    return trends;
  }

  analyzeMetricTrend(category, metricPath) {
    const history = this.history[category];
    if (history.length < 2) return 'stable';

    const recent = history.slice(-10); // Last 10 data points
    const values = recent.map(point => this.getNestedValue(point, metricPath)).filter(v => v !== undefined);

    if (values.length < 2) return 'stable';

    const trend = this.calculateTrend(values);
    const volatility = this.calculateVolatility(values);

    if (volatility > 20) return 'volatile';
    if (trend > 5) return 'increasing';
    if (trend < -5) return 'decreasing';
    return 'stable';
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  calculateTrend(values) {
    if (values.length < 2) return 0;

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    return ((secondAvg - firstAvg) / firstAvg) * 100;
  }

  calculateVolatility(values) {
    if (values.length < 2) return 0;

    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;

    return Math.sqrt(variance);
  }

  detectAnomalies() {
    const anomalies = [];

    // Detect CPU anomalies
    const cpuAnomaly = this.detectAnomaly('system', 'cpu.usage', this.thresholds.cpu);
    if (cpuAnomaly) anomalies.push(cpuAnomaly);

    // Detect memory anomalies
    const memoryAnomaly = this.detectAnomaly('system', 'memory.usage', this.thresholds.memory);
    if (memoryAnomaly) anomalies.push(memoryAnomaly);

    // Detect test success rate anomalies
    const successRateAnomaly = this.detectAnomaly('test', 'execution.successRate', 100 - this.thresholds.errorRate, true);
    if (successRateAnomaly) anomalies.push(successRateAnomaly);

    // Detect response time anomalies
    const responseTimeAnomaly = this.detectAnomaly('test', 'performance.averageDuration', this.thresholds.responseTime);
    if (responseTimeAnomaly) anomalies.push(responseTimeAnomaly);

    this.anomalies = anomalies;
    return anomalies;
  }

  detectAnomaly(category, metricPath, threshold, below = false) {
    const history = this.history[category];
    if (history.length < 3) return null;

    const recent = history.slice(-5);
    const values = recent.map(point => this.getNestedValue(point, metricPath)).filter(v => v !== undefined);

    if (values.length < 3) return null;

    const current = values[values.length - 1];
    const baseline = values.slice(0, -1).reduce((sum, val) => sum + val, 0) / (values.length - 1);
    const deviation = Math.abs(current - baseline) / baseline * 100;

    const isAnomaly = below ? current < threshold : current > threshold;

    if (isAnomaly && deviation > 20) { // 20% deviation from baseline
      return {
        type: 'threshold',
        category,
        metric: metricPath,
        current,
        baseline,
        threshold,
        deviation,
        timestamp: Date.now()
      };
    }

    return null;
  }

  calculatePerformanceScore() {
    let score = 100;

    // Deduct for CPU usage
    const recentSystem = this.history.system.slice(-5);
    if (recentSystem.length > 0) {
      const avgCpu = recentSystem.reduce((sum, point) => sum + (point.cpu?.usage || 0), 0) / recentSystem.length;
      if (avgCpu > this.thresholds.cpu) {
        score -= (avgCpu - this.thresholds.cpu) * 0.5;
      }
    }

    // Deduct for memory usage
    if (recentSystem.length > 0) {
      const avgMemory = recentSystem.reduce((sum, point) => sum + (point.memory?.usage || 0), 0) / recentSystem.length;
      if (avgMemory > this.thresholds.memory) {
        score -= (avgMemory - this.thresholds.memory) * 0.3;
      }
    }

    // Deduct for test success rate
    const recentTest = this.history.test.slice(-5);
    if (recentTest.length > 0) {
      const avgSuccessRate = recentTest.reduce((sum, point) => sum + (point.execution?.successRate || 100), 0) / recentTest.length;
      if (avgSuccessRate < (100 - this.thresholds.errorRate)) {
        score -= ((100 - this.thresholds.errorRate) - avgSuccessRate) * 0.8;
      }
    }

    // Deduct for anomalies
    score -= this.anomalies.length * 5;

    this.performanceScore = Math.max(0, Math.min(100, score));
    return this.performanceScore;
  }

  generateInsights() {
    const insights = [];

    // CPU insights
    const cpuTrend = this.analyzeMetricTrend('system', 'cpu.usage');
    if (cpuTrend === 'increasing') {
      insights.push({
        type: 'warning',
        category: 'cpu',
        message: 'CPU usage is trending upward. Monitor for potential performance issues.',
        recommendation: 'Investigate CPU-intensive processes and consider optimization.'
      });
    }

    // Memory insights
    const memoryTrend = this.analyzeMetricTrend('system', 'memory.usage');
    if (memoryTrend === 'increasing') {
      insights.push({
        type: 'warning',
        category: 'memory',
        message: 'Memory usage is trending upward. Potential memory leak detected.',
        recommendation: 'Investigate memory usage patterns and consider memory optimization.'
      });
    }

    // Test performance insights
    const successRateTrend = this.analyzeMetricTrend('test', 'execution.successRate');
    if (successRateTrend === 'decreasing') {
      insights.push({
        type: 'critical',
        category: 'tests',
        message: 'Test success rate is declining. Immediate attention required.',
        recommendation: 'Review recent test failures and address underlying issues.'
      });
    }

    return insights;
  }

  // Data Management
  addToHistory(category, data) {
    this.history[category].push(data);

    // Keep only recent history
    if (this.history[category].length > this.historySize) {
      this.history[category] = this.history[category].slice(-this.historySize);
    }
  }

  updateAggregates() {
    // Update system aggregates
    this.updateAggregate('system');
    this.updateAggregate('test');
    this.updateAggregate('network');
    this.updateAggregate('custom');
  }

  updateAggregate(category) {
    const history = this.history[category];
    if (history.length === 0) return;

    const recent = history.slice(-60); // Last 60 data points

    this.aggregates[category] = {
      min: this.calculateAggregateMin(recent),
      max: this.calculateAggregateMax(recent),
      avg: this.calculateAggregateAvg(recent),
      sum: this.calculateAggregateSum(recent),
      count: recent.length,
      timestamp: Date.now()
    };
  }

  calculateAggregateMin(data) {
    // Calculate minimum for numeric fields
    const result = {};
    const sample = data[0];
    this.extractNumericPaths(sample).forEach(path => {
      const values = data.map(point => this.getNestedValue(point, path)).filter(v => v !== undefined);
      result[path] = values.length > 0 ? Math.min(...values) : null;
    });
    return result;
  }

  calculateAggregateMax(data) {
    const result = {};
    const sample = data[0];
    this.extractNumericPaths(sample).forEach(path => {
      const values = data.map(point => this.getNestedValue(point, path)).filter(v => v !== undefined);
      result[path] = values.length > 0 ? Math.max(...values) : null;
    });
    return result;
  }

  calculateAggregateAvg(data) {
    const result = {};
    const sample = data[0];
    this.extractNumericPaths(sample).forEach(path => {
      const values = data.map(point => this.getNestedValue(point, path)).filter(v => v !== undefined);
      result[path] = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : null;
    });
    return result;
  }

  calculateAggregateSum(data) {
    const result = {};
    const sample = data[0];
    this.extractNumericPaths(sample).forEach(path => {
      const values = data.map(point => this.getNestedValue(point, path)).filter(v => v !== undefined);
      result[path] = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) : null;
    });
    return result;
  }

  extractNumericPaths(obj, prefix = '') {
    const paths = [];

    for (const [key, value] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${key}` : key;

      if (typeof value === 'number') {
        paths.push(path);
      } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        paths.push(...this.extractNumericPaths(value, path));
      }
    }

    return paths;
  }

  // Threshold Management
  checkThresholds() {
    const currentMetrics = {
      system: this.metrics.system.get(Date.now()),
      test: this.metrics.test.get(Date.now()),
      network: this.metrics.network.get(Date.now())
    };

    const violations = [];

    // Check system thresholds
    if (currentMetrics.system) {
      if (currentMetrics.system.cpu.usage > this.thresholds.cpu) {
        violations.push({
          type: 'cpu',
          current: currentMetrics.system.cpu.usage,
          threshold: this.thresholds.cpu,
          severity: 'warning'
        });
      }

      if (currentMetrics.system.memory.usage > this.thresholds.memory) {
        violations.push({
          type: 'memory',
          current: currentMetrics.system.memory.usage,
          threshold: this.thresholds.memory,
          severity: 'warning'
        });
      }
    }

    // Check test thresholds
    if (currentMetrics.test) {
      if (currentMetrics.test.execution.errorRate > this.thresholds.errorRate) {
        violations.push({
          type: 'errorRate',
          current: currentMetrics.test.execution.errorRate,
          threshold: this.thresholds.errorRate,
          severity: 'critical'
        });
      }

      if (currentMetrics.test.performance.averageDuration > this.thresholds.responseTime) {
        violations.push({
          type: 'responseTime',
          current: currentMetrics.test.performance.averageDuration,
          threshold: this.thresholds.responseTime,
          severity: 'warning'
        });
      }
    }

    // Emit violations
    if (violations.length > 0) {
      this.emit('thresholdViolation', violations);
    }
  }

  // Utility Methods
  startCleanup() {
    this.cleanupTimer = setInterval(() => {
      this.cleanupOldData();
    }, 60000); // Cleanup every minute
  }

  cleanupOldData() {
    const cutoffTime = Date.now() - (this.historySize * 1000);

    // Clean system history
    this.history.system = this.history.system.filter(point => point.timestamp > cutoffTime);

    // Clean test history
    this.history.test = this.history.test.filter(point => point.timestamp > cutoffTime);

    // Clean network history
    this.history.network = this.history.network.filter(point => point.timestamp > cutoffTime);

    // Clean custom history
    this.history.custom = this.history.custom.filter(point => point.timestamp > cutoffTime);

    // Clean metrics
    this.cleanupMetrics(this.metrics.system, cutoffTime);
    this.cleanupMetrics(this.metrics.test, cutoffTime);
    this.cleanupMetrics(this.metrics.network, cutoffTime);
    this.cleanupMetrics(this.metrics.custom, cutoffTime);
  }

  cleanupMetrics(metricsMap, cutoffTime) {
    for (const [timestamp] of metricsMap) {
      if (timestamp < cutoffTime) {
        metricsMap.delete(timestamp);
      }
    }
  }

  getRecentTests(seconds) {
    // This would interface with the test execution system
    // For now, return empty array
    return [];
  }

  // Public API
  getCurrentMetrics() {
    return {
      system: this.metrics.system.get(Date.now()),
      test: this.metrics.test.get(Date.now()),
      network: this.metrics.network.get(Date.now()),
      custom: this.metrics.custom.get(Date.now()),
      performanceScore: this.performanceScore,
      anomalies: this.anomalies
    };
  }

  getHistory(category, limit = 100) {
    return this.history[category].slice(-limit);
  }

  getAggregates(category) {
    return this.aggregates[category];
  }

  setThreshold(type, value) {
    this.thresholds[type] = value;
    this.emit('thresholdUpdated', { type, value });
  }

  getThresholds() {
    return { ...this.thresholds };
  }

  registerCustomCollector(name, collector) {
    if (!this.customCollectors) {
      this.customCollectors = new Map();
    }
    this.customCollectors.set(name, collector);
    this.emit('customCollectorRegistered', { name });
  }

  unregisterCustomCollector(name) {
    if (this.customCollectors) {
      const removed = this.customCollectors.delete(name);
      if (removed) {
        this.emit('customCollectorUnregistered', { name });
      }
      return removed;
    }
    return false;
  }

  // Export/Import
  exportMetrics() {
    return {
      id: this.id,
      name: this.name,
      thresholds: this.thresholds,
      history: this.history,
      aggregates: this.aggregates,
      baselines: this.baselines,
      configuration: {
        collectionInterval: this.collectionInterval,
        historySize: this.historySize
      },
      exportedAt: Date.now()
    };
  }

  importMetrics(data) {
    this.thresholds = data.thresholds || this.thresholds;
    this.history = data.history || this.history;
    this.aggregates = data.aggregates || this.aggregates;
    this.baselines = data.baselines || this.baselines;

    this.emit('metricsImported', { importedAt: Date.now() });
  }
}

export default TestPerformanceMonitor;