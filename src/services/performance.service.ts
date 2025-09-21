import { writeFileSync, readFileSync, existsSync, mkdirSync, appendFileSync } from 'fs';
import { join, dirname } from 'path';
import { homedir } from 'os';

export interface PerformanceMetric {
  id: string;
  name: string;
  type: 'command' | 'workflow' | 'plugin' | 'file' | 'network' | 'custom';
  startTime: number;
  endTime: number;
  duration: number;
  success: boolean;
  metadata?: Record<string, any>;
  error?: string;
  category?: string;
  tags?: string[];
}

export interface PerformanceStats {
  totalMetrics: number;
  averageDuration: number;
  minDuration: number;
  maxDuration: number;
  successRate: number;
  metricsByType: Record<string, {
    count: number;
    averageDuration: number;
    successRate: number;
  }>;
  metricsByCategory: Record<string, {
    count: number;
    averageDuration: number;
    successRate: number;
  }>;
  slowestOperations: PerformanceMetric[];
  recentErrors: Array<{
    metric: PerformanceMetric;
    error: string;
    timestamp: number;
  }>;
}

export interface PerformanceThreshold {
  name: string;
  type: 'duration' | 'memory' | 'cpu';
  value: number;
  comparison: 'gt' | 'lt' | 'eq';
  action: 'warn' | 'error' | 'alert';
  message: string;
}

export interface PerformanceReport {
  period: {
    start: Date;
    end: Date;
  };
  summary: PerformanceStats;
  trends: {
    duration: Array<{ timestamp: Date; value: number }>;
    successRate: Array<{ timestamp: Date; value: number }>;
  };
  recommendations: string[];
  thresholds: Array<{
    threshold: PerformanceThreshold;
    triggered: boolean;
    value: number;
    timestamp: Date;
  }>;
}

export class PerformanceService {
  private metrics: PerformanceMetric[] = [];
  private thresholds: PerformanceThreshold[] = [];
  private performanceLog: string;
  private maxMetrics: number = 1000;
  private autoCleanup: boolean = true;
  private cleanupInterval: NodeJS.Timeout | null = null;

  // Performance optimizations
  private metricsCache: Map<string, PerformanceStats> = new Map();
  private lastCacheUpdate: number = 0;
  private cacheTTL: number = 5000; // 5 seconds
  private writeQueue: PerformanceMetric[] = [];
  private writeTimeout: NodeJS.Timeout | null = null;
  private writeBatchSize: number = 50;
  private statsCache: Map<string, { stats: PerformanceStats; timestamp: number }> = new Map();

  constructor(options: {
    performanceLog?: string;
    maxMetrics?: number;
    autoCleanup?: boolean;
    cleanupInterval?: number;
    writeBatchSize?: number;
    cacheTTL?: number;
  } = {}) {
    this.performanceLog = options.performanceLog || join(homedir(), '.webkit', 'performance.log');
    this.maxMetrics = options.maxMetrics || 1000;
    this.autoCleanup = options.autoCleanup !== false;
    this.writeBatchSize = options.writeBatchSize || 50;
    this.cacheTTL = options.cacheTTL || 5000;

    this.initializePerformanceLogging();
    this.loadDefaultThresholds();
    this.startBatchWriter();

    if (options.cleanupInterval) {
      this.startCleanupInterval(options.cleanupInterval);
    }
  }

  /**
   * Start measuring performance for an operation
   */
  startMeasurement(
    name: string,
    type: PerformanceMetric['type'],
    metadata?: Record<string, any>,
    category?: string,
    tags?: string[]
  ): {
    id: string;
    end: (success?: boolean, error?: string) => PerformanceMetric;
  } {
    const id = this.generateMetricId();
    const startTime = Date.now();

    return {
      id,
      end: (success = true, error?: string) => {
        const endTime = Date.now();
        const metric: PerformanceMetric = {
          id,
          name,
          type,
          startTime,
          endTime,
          duration: endTime - startTime,
          success,
          metadata,
          error,
          category,
          tags,
        };

        this.addMetric(metric);
        return metric;
      },
    };
  }

  /**
   * Measure function performance
   */
  async measureFunction<T>(
    name: string,
    type: PerformanceMetric['type'],
    fn: () => Promise<T>,
    metadata?: Record<string, any>,
    category?: string,
    tags?: string[]
  ): Promise<{ result: T; metric: PerformanceMetric }> {
    const measurement = this.startMeasurement(name, type, metadata, category, tags);

    try {
      const result = await fn();
      const metric = measurement.end(true);
      return { result, metric };
    } catch (error) {
      const metric = measurement.end(false, error instanceof Error ? error.message : 'Function failed');
      throw error;
    }
  }

  /**
   * Add a performance metric manually
   */
  addMetric(metric: PerformanceMetric): void {
    // Use batch writing for better performance
    this.writeQueue.push(metric);

    // Process batch if queue is full
    if (this.writeQueue.length >= this.writeBatchSize) {
      this.processWriteQueue();
    }

    // Cleanup old metrics if we have too many
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    // Check thresholds
    this.checkThresholds(metric);

    // Clear cache when new metric is added
    this.clearCache();
  }

  /**
   * Get performance statistics with caching
   */
  getStats(filter?: {
    type?: PerformanceMetric['type'];
    category?: string;
    tags?: string[];
    startTime?: Date;
    endTime?: Date;
  }): PerformanceStats {
    const cacheKey = this.getCacheKey(filter);
    const cached = this.statsCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return cached.stats;
    }

    const stats = this.calculateStats(filter);
    this.statsCache.set(cacheKey, { stats, timestamp: Date.now() });
    return stats;
  }

  /**
   * Calculate performance statistics (uncached)
   */
  private calculateStats(filter?: {
    type?: PerformanceMetric['type'];
    category?: string;
    tags?: string[];
    startTime?: Date;
    endTime?: Date;
  }): PerformanceStats {
    let filteredMetrics = this.metrics;

    if (filter) {
      filteredMetrics = this.metrics.filter(metric => {
        if (filter.type && metric.type !== filter.type) return false;
        if (filter.category && metric.category !== filter.category) return false;
        if (filter.tags && !filter.tags.every(tag => metric.tags?.includes(tag))) return false;
        if (filter.startTime && metric.startTime < filter.startTime.getTime()) return false;
        if (filter.endTime && metric.startTime > filter.endTime.getTime()) return false;
        return true;
      });
    }

    if (filteredMetrics.length === 0) {
      return {
        totalMetrics: 0,
        averageDuration: 0,
        minDuration: 0,
        maxDuration: 0,
        successRate: 0,
        metricsByType: {},
        metricsByCategory: {},
        slowestOperations: [],
        recentErrors: [],
      };
    }

    const durations = filteredMetrics.map(m => m.duration);
    const successfulMetrics = filteredMetrics.filter(m => m.success);

    const stats: PerformanceStats = {
      totalMetrics: filteredMetrics.length,
      averageDuration: durations.reduce((sum, d) => sum + d, 0) / durations.length,
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations),
      successRate: successfulMetrics.length / filteredMetrics.length,
      metricsByType: {},
      metricsByCategory: {},
      slowestOperations: filteredMetrics
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 10),
      recentErrors: filteredMetrics
        .filter(m => !m.success)
        .map(m => ({
          metric: m,
          error: m.error || 'Unknown error',
          timestamp: m.startTime,
        })),
    };

    // Group by type
    const typeGroups = this.groupMetrics(filteredMetrics, 'type');
    Object.entries(typeGroups).forEach(([type, metrics]) => {
      stats.metricsByType[type] = this.calculateGroupStats(metrics);
    });

    // Group by category
    const categoryGroups = this.groupMetrics(filteredMetrics, 'category');
    Object.entries(categoryGroups).forEach(([category, metrics]) => {
      stats.metricsByCategory[category] = this.calculateGroupStats(metrics);
    });

    return stats;
  }

  /**
   * Get performance metrics
   */
  getMetrics(filter?: {
    type?: PerformanceMetric['type'];
    category?: string;
    tags?: string[];
    limit?: number;
    sortBy?: 'duration' | 'startTime' | 'name';
    sortOrder?: 'asc' | 'desc';
  }): PerformanceMetric[] {
    let filteredMetrics = this.metrics;

    if (filter) {
      filteredMetrics = this.metrics.filter(metric => {
        if (filter.type && metric.type !== filter.type) return false;
        if (filter.category && metric.category !== filter.category) return false;
        if (filter.tags && !filter.tags.every(tag => metric.tags?.includes(tag))) return false;
        return true;
      });
    }

    // Sort
    if (filter?.sortBy) {
      filteredMetrics.sort((a, b) => {
        const aValue = a[filter.sortBy!];
        const bValue = b[filter.sortBy!];
        const order = filter.sortOrder === 'desc' ? -1 : 1;
        return aValue < bValue ? -order : aValue > bValue ? order : 0;
      });
    }

    // Limit
    if (filter?.limit) {
      filteredMetrics = filteredMetrics.slice(0, filter.limit);
    }

    return filteredMetrics;
  }

  /**
   * Add performance threshold
   */
  addThreshold(threshold: PerformanceThreshold): void {
    this.thresholds.push(threshold);
  }

  /**
   * Remove performance threshold
   */
  removeThreshold(name: string): void {
    this.thresholds = this.thresholds.filter(t => t.name !== name);
  }

  /**
   * Get all thresholds
   */
  getThresholds(): PerformanceThreshold[] {
    return [...this.thresholds];
  }

  /**
   * Generate performance report
   */
  generateReport(
    period: { start: Date; end: Date },
    options?: {
      includeTrends?: boolean;
      includeRecommendations?: boolean;
    }
  ): PerformanceReport {
    const filter = { startTime: period.start, endTime: period.end };
    const stats = this.getStats(filter);

    const report: PerformanceReport = {
      period,
      summary: stats,
      trends: { duration: [], successRate: [] },
      recommendations: [],
      thresholds: [],
    };

    // Generate trends
    if (options?.includeTrends) {
      report.trends = this.generateTrends(period);
    }

    // Generate recommendations
    if (options?.includeRecommendations) {
      report.recommendations = this.generateRecommendations(stats);
    }

    return report;
  }

  /**
   * Export performance data
   */
  exportData(filePath: string, format: 'json' | 'csv' = 'json', filter?: any): void {
    const metrics = this.getMetrics(filter);

    if (format === 'json') {
      const data = {
        metrics,
        thresholds: this.thresholds,
        exportedAt: new Date(),
      };
      writeFileSync(filePath, JSON.stringify(data, null, 2));
    } else if (format === 'csv') {
      const csvData = this.convertToCSV(metrics);
      writeFileSync(filePath, csvData);
    } else {
      throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clear performance metrics
   */
  clearMetrics(): void {
    this.metrics = [];
    this.info('Performance metrics cleared');
  }

  /**
   * Get slow operations analysis
   */
  getSlowOperationsAnalysis(options: {
    threshold?: number; // duration in ms
    type?: PerformanceMetric['type'];
    category?: string;
    limit?: number;
  } = {}): {
    slowOperations: PerformanceMetric[];
    statistics: {
      count: number;
      averageDuration: number;
      totalDuration: number;
      percentageOfTotal: number;
    };
  } {
    const threshold = options.threshold || 1000; // Default 1 second
    let filteredMetrics = this.metrics;

    if (options.type) filteredMetrics = filteredMetrics.filter(m => m.type === options.type);
    if (options.category) filteredMetrics = filteredMetrics.filter(m => m.category === options.category);

    const slowOperations = filteredMetrics
      .filter(m => m.duration > threshold)
      .sort((a, b) => b.duration - a.duration);

    const limitedSlowOperations = options.limit
      ? slowOperations.slice(0, options.limit)
      : slowOperations;

    const statistics = {
      count: slowOperations.length,
      averageDuration: slowOperations.reduce((sum, m) => sum + m.duration, 0) / slowOperations.length || 0,
      totalDuration: slowOperations.reduce((sum, m) => sum + m.duration, 0),
      percentageOfTotal: (slowOperations.length / filteredMetrics.length) * 100,
    };

    return {
      slowOperations: limitedSlowOperations,
      statistics,
    };
  }

  /**
   * Get performance trends
   */
  getTrends(period: { start: Date; end: Date }, interval: 'hour' | 'day' | 'week' = 'hour'): {
    duration: Array<{ timestamp: Date; value: number; count: number }>;
    successRate: Array<{ timestamp: Date; value: number; count: number }>;
  } {
    const metrics = this.metrics.filter(m => {
      const metricDate = new Date(m.startTime);
      return metricDate >= period.start && metricDate <= period.end;
    });

    const intervals = this.getTimeIntervals(period, interval);
    const durationTrend: Array<{ timestamp: Date; value: number; count: number }> = [];
    const successRateTrend: Array<{ timestamp: Date; value: number; count: number }> = [];

    for (const interval of intervals) {
      const intervalMetrics = metrics.filter(m => {
        const metricDate = new Date(m.startTime);
        return metricDate >= interval.start && metricDate < interval.end;
      });

      const avgDuration = intervalMetrics.length > 0
        ? intervalMetrics.reduce((sum, m) => sum + m.duration, 0) / intervalMetrics.length
        : 0;

      const successRate = intervalMetrics.length > 0
        ? intervalMetrics.filter(m => m.success).length / intervalMetrics.length
        : 0;

      durationTrend.push({
        timestamp: interval.start,
        value: avgDuration,
        count: intervalMetrics.length,
      });

      successRateTrend.push({
        timestamp: interval.start,
        value: successRate,
        count: intervalMetrics.length,
      });
    }

    return {
      duration: durationTrend,
      successRate: successRateTrend,
    };
  }

  /**
   * Close performance service
   */
  close(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }

    // Process remaining write queue
    if (this.writeTimeout) {
      clearTimeout(this.writeTimeout);
      this.writeTimeout = null;
    }

    // Process any remaining metrics in the queue
    this.processWriteQueue();

    // Clear caches
    this.clearCache();
  }

  /**
   * Initialize performance logging
   */
  private initializePerformanceLogging(): void {
    try {
      const logDir = dirname(this.performanceLog);
      if (!existsSync(logDir)) {
        mkdirSync(logDir, { recursive: true });
      }
    } catch (error) {
      console.warn('Failed to initialize performance logging:', error);
    }
  }

  /**
   * Load default thresholds
   */
  private loadDefaultThresholds(): void {
    this.thresholds = [
      {
        name: 'slow_command',
        type: 'duration',
        value: 5000, // 5 seconds
        comparison: 'gt',
        action: 'warn',
        message: 'Command execution is slow',
      },
      {
        name: 'failed_command',
        type: 'duration',
        value: 0,
        comparison: 'eq',
        action: 'error',
        message: 'Command execution failed',
      },
      {
        name: 'slow_workflow',
        type: 'duration',
        value: 30000, // 30 seconds
        comparison: 'gt',
        action: 'warn',
        message: 'Workflow execution is slow',
      },
    ];
  }

  /**
   * Start cleanup interval
   */
  private startCleanupInterval(intervalMs: number): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupOldMetrics();
    }, intervalMs);
  }

  /**
   * Cleanup old metrics
   */
  private cleanupOldMetrics(maxAge: number = 7 * 24 * 60 * 60 * 1000): void {
    const cutoff = Date.now() - maxAge;
    this.metrics = this.metrics.filter(m => m.startTime > cutoff);
  }

  /**
   * Log metric to file
   */
  private logMetric(metric: PerformanceMetric): void {
    try {
      const logEntry = JSON.stringify({
        timestamp: new Date(metric.startTime).toISOString(),
        metric,
      });

      appendFileSync(this.performanceLog, logEntry + '\n');
    } catch (error) {
      console.warn('Failed to log performance metric:', error);
    }
  }

  /**
   * Check thresholds against metric
   */
  private checkThresholds(metric: PerformanceMetric): void {
    for (const threshold of this.thresholds) {
      let triggered = false;
      let value = 0;

      switch (threshold.type) {
        case 'duration':
          value = metric.duration;
          triggered = this.compareValues(value, threshold.value, threshold.comparison);
          break;
        // Add more threshold types as needed
      }

      if (triggered) {
        this.handleThresholdTriggered(threshold, metric, value);
      }
    }
  }

  /**
   * Compare values based on comparison operator
   */
  private compareValues(actual: number, expected: number, comparison: string): boolean {
    switch (comparison) {
      case 'gt': return actual > expected;
      case 'lt': return actual < expected;
      case 'eq': return actual === expected;
      default: return false;
    }
  }

  /**
   * Handle triggered threshold
   */
  private handleThresholdTriggered(threshold: PerformanceThreshold, metric: PerformanceMetric, value: number): void {
    const message = `${threshold.message}: ${metric.name} (${value}ms, threshold: ${threshold.value}ms)`;

    switch (threshold.action) {
      case 'warn':
        this.warn(message, { metric, threshold, value });
        break;
      case 'error':
        this.error(message, { metric, threshold, value });
        break;
      case 'alert':
        this.error(message, { metric, threshold, value });
        // Additional alert handling could be added here
        break;
    }
  }

  /**
   * Group metrics by field
   */
  private groupMetrics(metrics: PerformanceMetric[], field: keyof PerformanceMetric): Record<string, PerformanceMetric[]> {
    const groups: Record<string, PerformanceMetric[]> = {};

    for (const metric of metrics) {
      const key = metric[field]?.toString() || 'unknown';
      if (!groups[key]) groups[key] = [];
      groups[key].push(metric);
    }

    return groups;
  }

  /**
   * Calculate statistics for a group of metrics
   */
  private calculateGroupStats(metrics: PerformanceMetric[]): {
    count: number;
    averageDuration: number;
    successRate: number;
  } {
    if (metrics.length === 0) {
      return { count: 0, averageDuration: 0, successRate: 0 };
    }

    const successfulMetrics = metrics.filter(m => m.success);
    const totalDuration = metrics.reduce((sum, m) => sum + m.duration, 0);

    return {
      count: metrics.length,
      averageDuration: totalDuration / metrics.length,
      successRate: successfulMetrics.length / metrics.length,
    };
  }

  /**
   * Generate trends data
   */
  private generateTrends(period: { start: Date; end: Date }): {
    duration: Array<{ timestamp: Date; value: number }>;
    successRate: Array<{ timestamp: Date; value: number }>;
  } {
    const trends = this.getTrends(period, 'hour');
    return {
      duration: trends.duration.map(t => ({ timestamp: t.timestamp, value: t.value })),
      successRate: trends.successRate.map(t => ({ timestamp: t.timestamp, value: t.value })),
    };
  }

  /**
   * Generate performance recommendations
   */
  private generateRecommendations(stats: PerformanceStats): string[] {
    const recommendations: string[] = [];

    if (stats.averageDuration > 5000) {
      recommendations.push('Consider optimizing slow operations to improve overall performance');
    }

    if (stats.successRate < 0.95) {
      recommendations.push('High failure rate detected. Investigate error patterns and improve reliability');
    }

    if (stats.slowestOperations.length > 0 && stats.slowestOperations[0].duration > 10000) {
      recommendations.push(`The slowest operation "${stats.slowestOperations[0].name}" takes ${stats.slowestOperations[0].duration}ms - consider optimization`);
    }

    if (Object.keys(stats.metricsByType).length > 0) {
      const slowestType = Object.entries(stats.metricsByType)
        .sort(([, a], [, b]) => b.averageDuration - a.averageDuration)[0];

      if (slowestType[1].averageDuration > 3000) {
        recommendations.push(`${slowestType[0]} operations are slow on average (${slowestType[1].averageDuration.toFixed(0)}ms)`);
      }
    }

    return recommendations;
  }

  /**
   * Get time intervals for trend analysis
   */
  private getTimeIntervals(period: { start: Date; end: Date }, interval: 'hour' | 'day' | 'week'): Array<{ start: Date; end: Date }> {
    const intervals: Array<{ start: Date; end: Date }> = [];
    const current = new Date(period.start);

    while (current < period.end) {
      const start = new Date(current);
      const end = new Date(current);

      switch (interval) {
        case 'hour':
          end.setHours(end.getHours() + 1);
          break;
        case 'day':
          end.setDate(end.getDate() + 1);
          break;
        case 'week':
          end.setDate(end.getDate() + 7);
          break;
      }

      intervals.push({ start, end });
      current.setTime(end.getTime());
    }

    return intervals;
  }

  /**
   * Convert metrics to CSV format
   */
  private convertToCSV(metrics: PerformanceMetric[]): string {
    const headers = ['id', 'name', 'type', 'category', 'startTime', 'endTime', 'duration', 'success', 'error'];
    const rows = [headers.join(',')];

    for (const metric of metrics) {
      const row = [
        metric.id,
        `"${metric.name}"`,
        metric.type,
        metric.category || '',
        new Date(metric.startTime).toISOString(),
        new Date(metric.endTime).toISOString(),
        metric.duration.toString(),
        metric.success.toString(),
        `"${metric.error || ''}"`,
      ];
      rows.push(row.join(','));
    }

    return rows.join('\n');
  }

  /**
   * Start batch writer for performance optimization
   */
  private startBatchWriter(): void {
    if (this.writeTimeout) {
      clearTimeout(this.writeTimeout);
    }

    this.writeTimeout = setTimeout(() => {
      this.processWriteQueue();
    }, 100); // Process queue every 100ms
  }

  /**
   * Process write queue for batch operations
   */
  private processWriteQueue(): void {
    if (this.writeQueue.length === 0) return;

    const batch = this.writeQueue.splice(0, this.writeBatchSize);

    // Add metrics to main array
    this.metrics.push(...batch);

    // Log metrics in batch
    for (const metric of batch) {
      this.logMetric(metric);
    }

    // Schedule next batch if queue is not empty
    if (this.writeQueue.length > 0) {
      this.startBatchWriter();
    }
  }

  /**
   * Clear all caches
   */
  private clearCache(): void {
    this.metricsCache.clear();
    this.statsCache.clear();
    this.lastCacheUpdate = 0;
  }

  /**
   * Generate cache key for filters
   */
  private getCacheKey(filter?: any): string {
    if (!filter) return 'default';
    return JSON.stringify(filter);
  }

  /**
   * Get cached statistics
   */
  private getCachedStats(cacheKey: string): PerformanceStats | null {
    const cached = this.statsCache.get(cacheKey);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > this.cacheTTL) {
      this.statsCache.delete(cacheKey);
      return null;
    }

    return cached.stats;
  }

  /**
   * Clean up old cache entries
   */
  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, value] of this.statsCache.entries()) {
      if (now - value.timestamp > this.cacheTTL) {
        this.statsCache.delete(key);
      }
    }
  }

  /**
   * Generate metric ID
   */
  private generateMetricId(): string {
    return `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Log info message
   */
  private info(message: string, metadata?: any): void {
    console.log(`[Performance] ${message}`, metadata);
  }

  /**
   * Log warning message
   */
  private warn(message: string, metadata?: any): void {
    console.warn(`[Performance] ${message}`, metadata);
  }

  /**
   * Log error message
   */
  private error(message: string, metadata?: any): void {
    console.error(`[Performance] ${message}`, metadata);
  }
}