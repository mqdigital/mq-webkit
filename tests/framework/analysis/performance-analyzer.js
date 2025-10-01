import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'fs';
import { performance } from 'perf_hooks';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class PerformanceAnalyzer {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || join(__dirname, '../../../analysis'),
      thresholds: {
        critical: options.thresholds?.critical || 5000,
        warning: options.thresholds?.warning || 2000,
        optimal: options.thresholds?.optimal || 500
      },
      enableProfiling: options.enableProfiling !== false,
      trackMemory: options.trackMemory !== false,
      trackCPU: options.trackCPU !== false,
      trackNetwork: options.trackNetwork !== false,
      benchmarkComparison: options.benchmarkComparison !== false,
      ...options
    };

    this.metrics = {
      execution: [],
      memory: [],
      cpu: [],
      network: [],
      custom: []
    };

    this.benchmarks = {};
    this.profiles = {};
    this.trends = [];
    this.startTime = performance.now();

    this.ensureOutputDirectory();
    this.loadBenchmarks();
  }

  ensureOutputDirectory() {
    if (!existsSync(this.options.outputDir)) {
      mkdirSync(this.options.outputDir, { recursive: true });
    }
  }

  loadBenchmarks() {
    const benchmarkPath = join(this.options.outputDir, 'benchmarks.json');
    if (existsSync(benchmarkPath)) {
      try {
        this.benchmarks = JSON.parse(readFileSync(benchmarkPath, 'utf8'));
      } catch (error) {
        console.warn('Failed to load benchmarks:', error.message);
      }
    }
  }

  saveBenchmarks() {
    const benchmarkPath = join(this.options.outputDir, 'benchmarks.json');
    writeFileSync(benchmarkPath, JSON.stringify(this.benchmarks, null, 2));
  }

  startProfiling(id, metadata = {}) {
    if (!this.options.enableProfiling) return null;

    const profile = {
      id,
      metadata,
      startTime: performance.now(),
      startMemory: this.options.trackMemory ? this.getMemoryUsage() : null,
      startCPU: this.options.trackCPU ? this.getCPUUsage() : null,
      checkpoints: [],
      events: []
    };

    this.profiles[id] = profile;
    return profile;
  }

  endProfiling(id, additionalData = {}) {
    if (!this.options.enableProfiling || !this.profiles[id]) return null;

    const profile = this.profiles[id];
    profile.endTime = performance.now();
    profile.duration = profile.endTime - profile.startTime;
    profile.endMemory = this.options.trackMemory ? this.getMemoryUsage() : null;
    profile.endCPU = this.options.trackCPU ? this.getCPUUsage() : null;

    if (profile.startMemory && profile.endMemory) {
      profile.memoryDelta = profile.endMemory - profile.startMemory;
    }

    if (profile.startCPU && profile.endCPU) {
      profile.cpuDelta = profile.endCPU - profile.startCPU;
    }

    profile.additionalData = additionalData;

    this.metrics.execution.push({
      id,
      duration: profile.duration,
      memoryDelta: profile.memoryDelta,
      cpuDelta: profile.cpuDelta,
      timestamp: new Date().toISOString(),
      metadata: { ...profile.metadata, ...additionalData }
    });

    const analysis = this.analyzeProfile(profile);
    this.updateBenchmarks(id, profile);

    delete this.profiles[id];

    return { profile, analysis };
  }

  addCheckpoint(id, name, data = {}) {
    if (!this.profiles[id]) return;

    const checkpoint = {
      name,
      timestamp: performance.now(),
      elapsed: performance.now() - this.profiles[id].startTime,
      memory: this.options.trackMemory ? this.getMemoryUsage() : null,
      cpu: this.options.trackCPU ? this.getCPUUsage() : null,
      data
    };

    this.profiles[id].checkpoints.push(checkpoint);
  }

  addEvent(id, type, data = {}) {
    if (!this.profiles[id]) return;

    const event = {
      type,
      timestamp: performance.now(),
      elapsed: performance.now() - this.profiles[id].startTime,
      data
    };

    this.profiles[id].events.push(event);
  }

  getMemoryUsage() {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const usage = process.memoryUsage();
      return {
        rss: usage.rss,
        heapTotal: usage.heapTotal,
        heapUsed: usage.heapUsed,
        external: usage.external,
        arrayBuffers: usage.arrayBuffers
      };
    }
    return null;
  }

  getCPUUsage() {
    if (typeof process !== 'undefined' && process.cpuUsage) {
      return process.cpuUsage();
    }
    return null;
  }

  analyzeProfile(profile) {
    const analysis = {
      performance: this.analyzePerformance(profile),
      memory: this.analyzeMemory(profile),
      cpu: this.analyzeCPU(profile),
      checkpoints: this.analyzeCheckpoints(profile),
      events: this.analyzeEvents(profile),
      recommendations: this.generateRecommendations(profile)
    };

    return analysis;
  }

  analyzePerformance(profile) {
    const { duration } = profile;
    const { critical, warning, optimal } = this.options.thresholds;

    let status = 'optimal';
    if (duration > critical) status = 'critical';
    else if (duration > warning) status = 'warning';

    const benchmark = this.getBenchmark(profile.id);
    const comparison = benchmark ? this.compareWithBenchmark(duration, benchmark) : null;

    return {
      duration,
      status,
      threshold: {
        critical,
        warning,
        optimal
      },
      benchmark: comparison
    };
  }

  analyzeMemory(profile) {
    if (!profile.startMemory || !profile.endMemory) return null;

    const delta = profile.memoryDelta;
    const startMB = profile.startMemory.heapUsed / 1024 / 1024;
    const endMB = profile.endMemory.heapUsed / 1024 / 1024;
    const deltaMB = delta / 1024 / 1024;

    let status = 'optimal';
    if (deltaMB > 100) status = 'critical';
    else if (deltaMB > 50) status = 'warning';

    return {
      startMemory: startMB.toFixed(2) + 'MB',
      endMemory: endMB.toFixed(2) + 'MB',
      memoryDelta: deltaMB.toFixed(2) + 'MB',
      status
    };
  }

  analyzeCPU(profile) {
    if (!profile.startCPU || !profile.endCPU) return null;

    const cpuDelta = profile.cpuDelta;
    const userTime = cpuDelta.user / 1000;
    const systemTime = cpuDelta.system / 1000;
    const totalTime = userTime + systemTime;

    return {
      userTime: userTime.toFixed(2) + 'ms',
      systemTime: systemTime.toFixed(2) + 'ms',
      totalTime: totalTime.toFixed(2) + 'ms'
    };
  }

  analyzeCheckpoints(profile) {
    if (profile.checkpoints.length === 0) return null;

    const checkpoints = profile.checkpoints.map(checkpoint => ({
      name: checkpoint.name,
      elapsed: checkpoint.elapsed.toFixed(2) + 'ms',
      memory: checkpoint.memory ? (checkpoint.memory.heapUsed / 1024 / 1024).toFixed(2) + 'MB' : null,
      data: checkpoint.data
    }));

    const intervals = [];
    for (let i = 1; i < profile.checkpoints.length; i++) {
      const prev = profile.checkpoints[i - 1];
      const curr = profile.checkpoints[i];
      intervals.push({
        from: prev.name,
        to: curr.name,
        duration: (curr.elapsed - prev.elapsed).toFixed(2) + 'ms'
      });
    }

    return { checkpoints, intervals };
  }

  analyzeEvents(profile) {
    if (profile.events.length === 0) return null;

    return profile.events.map(event => ({
      type: event.type,
      elapsed: event.elapsed.toFixed(2) + 'ms',
      data: event.data
    }));
  }

  generateRecommendations(profile) {
    const recommendations = [];

    const perfAnalysis = this.analyzePerformance(profile);
    const memAnalysis = this.analyzeMemory(profile);

    if (perfAnalysis.status === 'critical') {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        title: 'Critical Performance Issue',
        description: `Execution time (${perfAnalysis.duration}ms) exceeds critical threshold (${this.options.thresholds.critical}ms).`,
        actionable: true
      });
    }

    if (memAnalysis && memAnalysis.status === 'critical') {
      recommendations.push({
        type: 'memory',
        priority: 'high',
        title: 'High Memory Usage',
        description: `Memory increased by ${memAnalysis.memoryDelta} during execution.`,
        actionable: true
      });
    }

    if (profile.checkpoints.length > 0) {
      const slowestCheckpoint = profile.checkpoints.reduce((prev, curr) =>
        curr.elapsed - prev.elapsed > 0 ? curr : prev
      );

      if (slowestCheckpoint.elapsed > this.options.thresholds.warning) {
        recommendations.push({
          type: 'performance',
          priority: 'medium',
          title: 'Slow Checkpoint Detected',
          description: `Checkpoint '${slowestCheckpoint.name}' took ${slowestCheckpoint.elapsed.toFixed(2)}ms.`,
          actionable: true
        });
      }
    }

    return recommendations;
  }

  getBenchmark(id) {
    return this.benchmarks[id];
  }

  compareWithBenchmark(current, benchmark) {
    const ratio = current / benchmark.average;
    const percentChange = ((current - benchmark.average) / benchmark.average) * 100;

    let status = 'optimal';
    if (ratio > 1.5) status = 'critical';
    else if (ratio > 1.2) status = 'warning';

    return {
      previous: benchmark.average.toFixed(2) + 'ms',
      current: current.toFixed(2) + 'ms',
      change: percentChange.toFixed(1) + '%',
      status,
      ratio: ratio.toFixed(2)
    };
  }

  updateBenchmarks(id, profile) {
    if (!this.benchmarks[id]) {
      this.benchmarks[id] = {
        runs: [],
        average: 0,
        min: Infinity,
        max: 0,
        lastUpdated: new Date().toISOString()
      };
    }

    const benchmark = this.benchmarks[id];
    benchmark.runs.push({
      duration: profile.duration,
      timestamp: new Date().toISOString(),
      metadata: profile.metadata
    });

    const durations = benchmark.runs.map(run => run.duration);
    benchmark.average = durations.reduce((a, b) => a + b, 0) / durations.length;
    benchmark.min = Math.min(...durations);
    benchmark.max = Math.max(...durations);
    benchmark.lastUpdated = new Date().toISOString();

    this.saveBenchmarks();
  }

  recordNetworkMetric(type, url, duration, size = 0, status = 200) {
    if (!this.options.trackNetwork) return;

    this.metrics.network.push({
      type,
      url,
      duration,
      size,
      status,
      timestamp: new Date().toISOString()
    });
  }

  recordCustomMetric(name, value, unit = '', metadata = {}) {
    this.metrics.custom.push({
      name,
      value,
      unit,
      metadata,
      timestamp: new Date().toISOString()
    });
  }

  generateReport() {
    const report = {
      metadata: {
        generatedAt: new Date().toISOString(),
        analyzer: 'WebKit CLI Performance Analyzer',
        version: '1.0.0',
        options: this.options
      },
      summary: this.generateSummary(),
      execution: this.analyzeExecutionMetrics(),
      memory: this.analyzeMemoryMetrics(),
      network: this.analyzeNetworkMetrics(),
      custom: this.analyzeCustomMetrics(),
      benchmarks: this.analyzeBenchmarks(),
      trends: this.analyzeTrends(),
      recommendations: this.generateOverallRecommendations()
    };

    const reportPath = join(this.options.outputDir, `performance-analysis-${Date.now()}.json`);
    writeFileSync(reportPath, JSON.stringify(report, null, 2));

    return report;
  }

  generateSummary() {
    const executionMetrics = this.metrics.execution;
    const totalDuration = executionMetrics.reduce((sum, metric) => sum + metric.duration, 0);
    const averageDuration = executionMetrics.length > 0 ? totalDuration / executionMetrics.length : 0;

    return {
      totalProfiles: executionMetrics.length,
      totalDuration: totalDuration.toFixed(2) + 'ms',
      averageDuration: averageDuration.toFixed(2) + 'ms',
      networkRequests: this.metrics.network.length,
      customMetrics: this.metrics.custom.length,
      benchmarks: Object.keys(this.benchmarks).length
    };
  }

  analyzeExecutionMetrics() {
    const metrics = this.metrics.execution;
    if (metrics.length === 0) return null;

    const durations = metrics.map(m => m.duration);
    const memoryDeltas = metrics.filter(m => m.memoryDelta).map(m => m.memoryDelta);

    return {
      count: metrics.length,
      duration: {
        total: durations.reduce((a, b) => a + b, 0),
        average: durations.reduce((a, b) => a + b, 0) / durations.length,
        min: Math.min(...durations),
        max: Math.max(...durations),
        median: this.calculateMedian(durations),
        percentile95: this.calculatePercentile(durations, 95)
      },
      memory: memoryDeltas.length > 0 ? {
        averageDelta: memoryDeltas.reduce((a, b) => a + b, 0) / memoryDeltas.length,
        maxDelta: Math.max(...memoryDeltas)
      } : null,
      timeline: metrics.map(m => ({
        timestamp: m.timestamp,
        duration: m.duration,
        id: m.id
      }))
    };
  }

  analyzeMemoryMetrics() {
    if (!this.options.trackMemory) return null;

    const memorySnapshots = this.metrics.execution
      .filter(m => m.metadata && m.metadata.memory)
      .map(m => m.metadata.memory);

    if (memorySnapshots.length === 0) return null;

    const heapUsed = memorySnapshots.map(s => s.heapUsed);
    const rss = memorySnapshots.map(s => s.rss);

    return {
      heapUsed: {
        average: heapUsed.reduce((a, b) => a + b, 0) / heapUsed.length,
        min: Math.min(...heapUsed),
        max: Math.max(...heapUsed)
      },
      rss: {
        average: rss.reduce((a, b) => a + b, 0) / rss.length,
        min: Math.min(...rss),
        max: Math.max(...rss)
      },
      snapshots: memorySnapshots.length
    };
  }

  analyzeNetworkMetrics() {
    if (!this.options.trackNetwork || this.metrics.network.length === 0) return null;

    const metrics = this.metrics.network;
    const durations = metrics.map(m => m.duration);
    const sizes = metrics.filter(m => m.size).map(m => m.size);

    return {
      count: metrics.length,
      duration: {
        total: durations.reduce((a, b) => a + b, 0),
        average: durations.reduce((a, b) => a + b, 0) / durations.length,
        min: Math.min(...durations),
        max: Math.max(...durations)
      },
      size: sizes.length > 0 ? {
        total: sizes.reduce((a, b) => a + b, 0),
        average: sizes.reduce((a, b) => a + b, 0) / sizes.length,
        min: Math.min(...sizes),
        max: Math.max(...sizes)
      } : null,
      statusCodes: this.countByProperty(metrics, 'status'),
      types: this.countByProperty(metrics, 'type')
    };
  }

  analyzeCustomMetrics() {
    if (this.metrics.custom.length === 0) return null;

    const grouped = this.groupByProperty(this.metrics.custom, 'name');

    return Object.entries(grouped).map(([name, metrics]) => {
      const values = metrics.map(m => m.value);
      return {
        name,
        unit: metrics[0].unit,
        count: metrics.length,
        average: values.reduce((a, b) => a + b, 0) / values.length,
        min: Math.min(...values),
        max: Math.max(...values),
        latest: metrics[metrics.length - 1].value,
        timeline: metrics.map(m => ({
          timestamp: m.timestamp,
          value: m.value,
          metadata: m.metadata
        }))
      };
    });
  }

  analyzeBenchmarks() {
    return Object.entries(this.benchmarks).map(([id, benchmark]) => ({
      id,
      runs: benchmark.runs.length,
      average: benchmark.average.toFixed(2) + 'ms',
      min: benchmark.min.toFixed(2) + 'ms',
      max: benchmark.max.toFixed(2) + 'ms',
      lastUpdated: benchmark.lastUpdated,
      trend: this.calculateBenchmarkTrend(benchmark.runs)
    }));
  }

  analyzeTrends() {
    const trends = {};

    const executionTrend = this.calculateExecutionTrend();
    if (executionTrend) trends.execution = executionTrend;

    const memoryTrend = this.calculateMemoryTrend();
    if (memoryTrend) trends.memory = memoryTrend;

    const networkTrend = this.calculateNetworkTrend();
    if (networkTrend) trends.network = networkTrend;

    return trends;
  }

  calculateExecutionTrend() {
    if (this.metrics.execution.length < 2) return null;

    const recent = this.metrics.execution.slice(-10);
    const durations = recent.map(m => m.duration);

    const trend = this.calculateTrend(durations);
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;

    return {
      direction: trend > 0.01 ? 'increasing' : trend < -0.01 ? 'decreasing' : 'stable',
      change: (trend * 100).toFixed(2) + '%',
      averageDuration: avgDuration.toFixed(2) + 'ms',
      dataPoints: recent.length
    };
  }

  calculateMemoryTrend() {
    const memoryMetrics = this.metrics.execution.filter(m => m.memoryDelta);
    if (memoryMetrics.length < 2) return null;

    const recent = memoryMetrics.slice(-10);
    const deltas = recent.map(m => m.memoryDelta);

    const trend = this.calculateTrend(deltas);
    const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;

    return {
      direction: trend > 0.01 ? 'increasing' : trend < -0.01 ? 'decreasing' : 'stable',
      change: (trend * 100).toFixed(2) + '%',
      averageDelta: (avgDelta / 1024 / 1024).toFixed(2) + 'MB',
      dataPoints: recent.length
    };
  }

  calculateNetworkTrend() {
    if (this.metrics.network.length < 2) return null;

    const recent = this.metrics.network.slice(-20);
    const durations = recent.map(m => m.duration);

    const trend = this.calculateTrend(durations);
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;

    return {
      direction: trend > 0.01 ? 'increasing' : trend < -0.01 ? 'decreasing' : 'stable',
      change: (trend * 100).toFixed(2) + '%',
      averageDuration: avgDuration.toFixed(2) + 'ms',
      dataPoints: recent.length
    };
  }

  generateOverallRecommendations() {
    const recommendations = [];
    const executionAnalysis = this.analyzeExecutionMetrics();
    const trends = this.analyzeTrends();

    if (executionAnalysis && executionAnalysis.duration) {
      const avgDuration = executionAnalysis.duration.average;
      if (avgDuration > this.options.thresholds.warning) {
        recommendations.push({
          type: 'performance',
          priority: 'medium',
          title: 'Average Execution Time High',
          description: `Average execution time is ${avgDuration.toFixed(2)}ms, exceeding warning threshold.`,
          actionable: true
        });
      }
    }

    if (trends.execution && trends.execution.direction === 'increasing') {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        title: 'Performance Degradation Detected',
        description: `Execution times are trending upward by ${trends.execution.change}.`,
        actionable: true
      });
    }

    if (trends.memory && trends.memory.direction === 'increasing') {
      recommendations.push({
        type: 'memory',
        priority: 'medium',
        title: 'Memory Usage Increasing',
        description: `Memory usage is trending upward by ${trends.memory.change}.`,
        actionable: true
      });
    }

    const networkAnalysis = this.analyzeNetworkMetrics();
    if (networkAnalysis && networkAnalysis.duration) {
      const avgNetworkTime = networkAnalysis.duration.average;
      if (avgNetworkTime > 1000) {
        recommendations.push({
          type: 'network',
          priority: 'medium',
          title: 'Slow Network Requests',
          description: `Average network request time is ${avgNetworkTime.toFixed(2)}ms.`,
          actionable: true
        });
      }
    }

    return recommendations;
  }

  calculateMedian(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  calculatePercentile(values, percentile) {
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }

  calculateTrend(values) {
    if (values.length < 2) return 0;

    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((sum, y, x) => sum + x * y, 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgY = sumY / n;

    return slope / avgY;
  }

  calculateBenchmarkTrend(runs) {
    if (runs.length < 2) return 'stable';

    const recent = runs.slice(-5);
    const durations = recent.map(r => r.duration);
    const trend = this.calculateTrend(durations);

    return trend > 0.01 ? 'degrading' : trend < -0.01 ? 'improving' : 'stable';
  }

  countByProperty(items, property) {
    return items.reduce((acc, item) => {
      const value = item[property];
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {});
  }

  groupByProperty(items, property) {
    return items.reduce((acc, item) => {
      const value = item[property];
      if (!acc[value]) acc[value] = [];
      acc[value].push(item);
      return acc;
    }, {});
  }

  getMetrics() {
    return {
      execution: this.metrics.execution,
      memory: this.metrics.memory,
      cpu: this.metrics.cpu,
      network: this.metrics.network,
      custom: this.metrics.custom
    };
  }

  clear() {
    this.metrics = {
      execution: [],
      memory: [],
      cpu: [],
      network: [],
      custom: []
    };
    this.profiles = {};
    this.trends = [];
    this.startTime = performance.now();
  }
}