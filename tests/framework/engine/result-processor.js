/**
 * Test Result Processor
 * Advanced processing, analysis, and transformation of test results with comprehensive features
 */

import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

export class TestResultProcessor extends EventEmitter {
  constructor(options = {}) {
    super();
    this.id = options.id || uuidv4();
    this.name = options.name || 'Test Result Processor';
    this.processingStrategies = new Map();
    this.resultFilters = new Map();
    this.resultTransformers = new Map();
    this.resultAggregators = new Map();
    this.exporters = new Map();
    this.importers = new Map();
    this.validators = new Map();
    this.enrichers = new Map();
    this.storage = options.storage || null;
    this.cache = options.cache || null;
    this.maxHistorySize = options.maxHistorySize || 10000;
    this.processingQueue = [];
    this.processedResults = [];
    this.statistics = {
      totalProcessed: 0,
      processingTime: 0,
      averageProcessingTime: 0,
      successRate: 0,
      errorRate: 0,
      throughput: 0
    };
    this.isRunning = false;
    this.startTime = null;
  }

  // Strategy Management
  registerProcessingStrategy(name, strategy) {
    this.processingStrategies.set(name, strategy);
    this.emit('processingStrategyRegistered', { name, strategy });
    return this;
  }

  unregisterProcessingStrategy(name) {
    const removed = this.processingStrategies.delete(name);
    if (removed) {
      this.emit('processingStrategyUnregistered', { name });
    }
    return removed;
  }

  getProcessingStrategy(name) {
    return this.processingStrategies.get(name);
  }

  // Filter Management
  registerFilter(name, filter) {
    this.resultFilters.set(name, filter);
    this.emit('filterRegistered', { name, filter });
    return this;
  }

  unregisterFilter(name) {
    const removed = this.resultFilters.delete(name);
    if (removed) {
      this.emit('filterUnregistered', { name });
    }
    return removed;
  }

  applyFilters(results, filterNames = []) {
    let filteredResults = [...results];

    for (const filterName of filterNames) {
      const filter = this.resultFilters.get(filterName);
      if (filter) {
        filteredResults = filter(filteredResults);
      }
    }

    return filteredResults;
  }

  // Transformer Management
  registerTransformer(name, transformer) {
    this.resultTransformers.set(name, transformer);
    this.emit('transformerRegistered', { name, transformer });
    return this;
  }

  unregisterTransformer(name) {
    const removed = this.resultTransformers.delete(name);
    if (removed) {
      this.emit('transformerUnregistered', { name });
    }
    return removed;
  }

  applyTransformers(results, transformerNames = []) {
    let transformedResults = [...results];

    for (const transformerName of transformerNames) {
      const transformer = this.resultTransformers.get(transformerName);
      if (transformer) {
        transformedResults = transformer(transformedResults);
      }
    }

    return transformedResults;
  }

  // Aggregator Management
  registerAggregator(name, aggregator) {
    this.resultAggregators.set(name, aggregator);
    this.emit('aggregatorRegistered', { name, aggregator });
    return this;
  }

  unregisterAggregator(name) {
    const removed = this.resultAggregators.delete(name);
    if (removed) {
      this.emit('aggregatorUnregistered', { name });
    }
    return removed;
  }

  aggregateResults(results, aggregatorName, options = {}) {
    const aggregator = this.resultAggregators.get(aggregatorName);
    if (!aggregator) {
      throw new Error(`Aggregator not found: ${aggregatorName}`);
    }

    return aggregator(results, options);
  }

  // Export Management
  registerExporter(name, exporter) {
    this.exporters.set(name, exporter);
    this.emit('exporterRegistered', { name, exporter });
    return this;
  }

  unregisterExporter(name) {
    const removed = this.exporters.delete(name);
    if (removed) {
      this.emit('exporterUnregistered', { name });
    }
    return removed;
  }

  exportResults(results, format, options = {}) {
    const exporter = this.exporters.get(format);
    if (!exporter) {
      throw new Error(`Exporter not found: ${format}`);
    }

    return exporter(results, options);
  }

  // Import Management
  registerImporter(name, importer) {
    this.importers.set(name, importer);
    this.emit('importerRegistered', { name, importer });
    return this;
  }

  unregisterImporter(name) {
    const removed = this.importers.delete(name);
    if (removed) {
      this.emit('importerUnregistered', { name });
    }
    return removed;
  }

  importResults(data, format, options = {}) {
    const importer = this.importers.get(format);
    if (!importer) {
      throw new Error(`Importer not found: ${format}`);
    }

    return importer(data, options);
  }

  // Processing Pipeline
  async processResults(results, pipeline = {}) {
    const processingId = uuidv4();
    const startTime = Date.now();

    this.emit('processingStarted', { processingId, resultCount: results.length });

    try {
      let processedResults = [...results];

      // Apply filters
      if (pipeline.filters && pipeline.filters.length > 0) {
        processedResults = this.applyFilters(processedResults, pipeline.filters);
      }

      // Apply enrichers
      if (pipeline.enrichers && pipeline.enrichers.length > 0) {
        processedResults = await this.applyEnrichers(processedResults, pipeline.enrichers);
      }

      // Apply transformers
      if (pipeline.transformers && pipeline.transformers.length > 0) {
        processedResults = this.applyTransformers(processedResults, pipeline.transformers);
      }

      // Apply validation
      if (pipeline.validators && pipeline.validators.length > 0) {
        processedResults = this.applyValidators(processedResults, pipeline.validators);
      }

      // Apply processing strategy
      if (pipeline.strategy) {
        processedResults = await this.applyProcessingStrategy(processedResults, pipeline.strategy);
      }

      // Aggregate results if requested
      let aggregatedResults = processedResults;
      if (pipeline.aggregator) {
        aggregatedResults = this.aggregateResults(processedResults, pipeline.aggregator, pipeline.aggregatorOptions);
      }

      // Export results if requested
      let exportResults = null;
      if (pipeline.exportFormat) {
        exportResults = this.exportResults(aggregatedResults, pipeline.exportFormat, pipeline.exportOptions);
      }

      const processingTime = Date.now() - startTime;
      this.updateStatistics(true, processingTime);

      const result = {
        id: processingId,
        inputResults: results,
        processedResults,
        aggregatedResults,
        exportResults,
        processingTime,
        pipeline
      };

      this.addToHistory(result);
      this.emit('processingCompleted', result);

      return result;

    } catch (error) {
      const processingTime = Date.now() - startTime;
      this.updateStatistics(false, processingTime);

      this.emit('processingFailed', { processingId, error });
      throw error;
    }
  }

  async applyEnrichers(results, enricherNames) {
    let enrichedResults = [...results];

    for (const enricherName of enricherNames) {
      const enricher = this.enrichers.get(enricherName);
      if (enricher) {
        enrichedResults = await enricher(enrichedResults);
      }
    }

    return enrichedResults;
  }

  applyValidators(results, validatorNames) {
    let validatedResults = [...results];

    for (const validatorName of validatorNames) {
      const validator = this.validators.get(validatorName);
      if (validator) {
        validatedResults = validator(validatedResults);
      }
    }

    return validatedResults;
  }

  async applyProcessingStrategy(results, strategyName) {
    const strategy = this.processingStrategies.get(strategyName);
    if (!strategy) {
      throw new Error(`Processing strategy not found: ${strategyName}`);
    }

    return await strategy(results);
  }

  // Result Analysis
  analyzeResults(results) {
    const analysis = {
      summary: this.generateSummary(results),
      trends: this.analyzeTrends(results),
      patterns: this.identifyPatterns(results),
      recommendations: this.generateRecommendations(results),
      quality: this.assessQuality(results),
      performance: this.assessPerformance(results)
    };

    this.emit('analysisCompleted', analysis);
    return analysis;
  }

  generateSummary(results) {
    const total = results.length;
    const passed = results.filter(r => r.status === TestStatus.PASSED).length;
    const failed = results.filter(r => r.status === TestStatus.FAILED).length;
    const skipped = results.filter(r => r.status === TestStatus.SKIPPED).length;

    const totalDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0);
    const averageDuration = total > 0 ? totalDuration / total : 0;

    return {
      total,
      passed,
      failed,
      skipped,
      successRate: total > 0 ? (passed / total) * 100 : 0,
      totalDuration,
      averageDuration,
      categories: this.groupByCategory(results),
      priorities: this.groupByPriority(results)
    };
  }

  analyzeTrends(results) {
    const sortedResults = [...results].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Group by time periods (hourly)
    const timeGroups = {};
    sortedResults.forEach(result => {
      const hour = new Date(result.timestamp).getHours();
      if (!timeGroups[hour]) {
        timeGroups[hour] = [];
      }
      timeGroups[hour].push(result);
    });

    const trends = Object.entries(timeGroups).map(([hour, hourResults]) => ({
      hour: parseInt(hour),
      total: hourResults.length,
      passed: hourResults.filter(r => r.status === TestStatus.PASSED).length,
      failed: hourResults.filter(r => r.status === TestStatus.FAILED).length,
      successRate: hourResults.length > 0 ? (hourResults.filter(r => r.status === TestStatus.PASSED).length / hourResults.length) * 100 : 0
    }));

    return {
      hourly: trends,
      overall: this.calculateOverallTrend(trends)
    };
  }

  identifyPatterns(results) {
    const patterns = {
      failurePatterns: this.analyzeFailurePatterns(results),
      performancePatterns: this.analyzePerformancePatterns(results),
      categoryPatterns: this.analyzeCategoryPatterns(results),
      timePatterns: this.analyzeTimePatterns(results)
    };

    return patterns;
  }

  analyzeFailurePatterns(results) {
    const failures = results.filter(r => r.status === TestStatus.FAILED);
    const errorPatterns = new Map();

    failures.forEach(failure => {
      const errorType = failure.error?.split(':')[0] || 'unknown';
      errorPatterns.set(errorType, (errorPatterns.get(errorType) || 0) + 1);
    });

    return Array.from(errorPatterns.entries())
      .map(([errorType, count]) => ({ errorType, count }))
      .sort((a, b) => b.count - a.count);
  }

  analyzePerformancePatterns(results) {
    const slowTests = results.filter(r => (r.duration || 0) > 10000); // > 10 seconds
    const fastTests = results.filter(r => (r.duration || 0) < 1000); // < 1 second

    return {
      slowTests: slowTests.length,
      fastTests: fastTests.length,
      averageDuration: results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length,
      durationDistribution: this.getDurationDistribution(results)
    };
  }

  analyzeCategoryPatterns(results) {
    const categoryStats = new Map();

    results.forEach(result => {
      const category = result.category || 'unknown';
      if (!categoryStats.has(category)) {
        categoryStats.set(category, { total: 0, passed: 0, failed: 0 });
      }
      const stats = categoryStats.get(category);
      stats.total++;
      if (result.status === TestStatus.PASSED) stats.passed++;
      if (result.status === TestStatus.FAILED) stats.failed++;
    });

    return Array.from(categoryStats.entries())
      .map(([category, stats]) => ({
        category,
        ...stats,
        successRate: stats.total > 0 ? (stats.passed / stats.total) * 100 : 0
      }));
  }

  analyzeTimePatterns(results) {
    const timeGroups = {
      morning: { total: 0, passed: 0, failed: 0 },    // 6-12
      afternoon: { total: 0, passed: 0, failed: 0 },  // 12-18
      evening: { total: 0, passed: 0, failed: 0 },    // 18-24
      night: { total: 0, passed: 0, failed: 0 }       // 0-6
    };

    results.forEach(result => {
      const hour = new Date(result.timestamp).getHours();
      let period;
      if (hour >= 6 && hour < 12) period = 'morning';
      else if (hour >= 12 && hour < 18) period = 'afternoon';
      else if (hour >= 18 && hour < 24) period = 'evening';
      else period = 'night';

      timeGroups[period].total++;
      if (result.status === TestStatus.PASSED) timeGroups[period].passed++;
      if (result.status === TestStatus.FAILED) timeGroups[period].failed++;
    });

    return timeGroups;
  }

  generateRecommendations(results) {
    const recommendations = [];
    const summary = this.generateSummary(results);
    const patterns = this.identifyPatterns(results);

    // Performance recommendations
    if (patterns.performancePatterns.averageDuration > 5000) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        message: 'Average test execution time is high. Consider optimizing test performance.',
        action: 'optimize_performance'
      });
    }

    // Quality recommendations
    if (summary.successRate < 90) {
      recommendations.push({
        type: 'quality',
        priority: 'high',
        message: 'Test success rate is below 90%. Review and fix failing tests.',
        action: 'improve_quality'
      });
    }

    // Failure pattern recommendations
    if (patterns.failurePatterns.length > 0) {
      const topFailure = patterns.failurePatterns[0];
      recommendations.push({
        type: 'reliability',
        priority: 'medium',
        message: `Most common error type: ${topFailure.errorType}. Consider addressing this issue.`,
        action: 'address_common_failures'
      });
    }

    return recommendations;
  }

  assessQuality(results) {
    const summary = this.generateSummary(results);
    const patterns = this.identifyPatterns(results);

    const qualityScore = this.calculateQualityScore(summary, patterns);

    return {
      score: qualityScore,
      grade: this.getQualityGrade(qualityScore),
      factors: {
        successRate: summary.successRate,
        stability: this.calculateStability(results),
        performance: this.calculatePerformanceScore(results),
        maintainability: this.calculateMaintainabilityScore(results)
      }
    };
  }

  assessPerformance(results) {
    const durations = results.map(r => r.duration || 0);
    const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    const maxDuration = Math.max(...durations);
    const minDuration = Math.min(...durations);

    return {
      averageDuration: avgDuration,
      maxDuration,
      minDuration,
      throughput: this.calculateThroughput(results),
      efficiency: this.calculateEfficiency(results)
    };
  }

  // Utility Methods
  groupByCategory(results) {
    const groups = new Map();
    results.forEach(result => {
      const category = result.category || 'unknown';
      groups.set(category, (groups.get(category) || 0) + 1);
    });
    return Object.fromEntries(groups);
  }

  groupByPriority(results) {
    const groups = new Map();
    results.forEach(result => {
      const priority = result.priority || TestPriority.MEDIUM;
      groups.set(priority, (groups.get(priority) || 0) + 1);
    });
    return Object.fromEntries(groups);
  }

  getDurationDistribution(results) {
    const durations = results.map(r => r.duration || 0);
    const buckets = {
      '0-1s': 0,
      '1-5s': 0,
      '5-10s': 0,
      '10-30s': 0,
      '30s+': 0
    };

    durations.forEach(duration => {
      if (duration < 1000) buckets['0-1s']++;
      else if (duration < 5000) buckets['1-5s']++;
      else if (duration < 10000) buckets['5-10s']++;
      else if (duration < 30000) buckets['10-30s']++;
      else buckets['30s+']++;
    });

    return buckets;
  }

  calculateOverallTrend(trends) {
    if (trends.length < 2) return 'stable';

    const recent = trends.slice(-3);
    const avgSuccessRate = recent.reduce((sum, t) => sum + t.successRate, 0) / recent.length;

    if (avgSuccessRate > 95) return 'improving';
    if (avgSuccessRate < 80) return 'declining';
    return 'stable';
  }

  calculateQualityScore(summary, patterns) {
    let score = 0;

    // Success rate contribution (40%)
    score += (summary.successRate / 100) * 40;

    // Stability contribution (30%)
    score += this.calculateStabilityScore(patterns) * 30;

    // Performance contribution (20%)
    score += this.calculatePerformanceQualityScore(patterns) * 20;

    // Reliability contribution (10%)
    score += this.calculateReliabilityScore(patterns) * 10;

    return Math.min(100, Math.max(0, score));
  }

  getQualityGrade(score) {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  calculateStability(results) {
    if (results.length < 2) return 1;

    const sortedResults = [...results].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const firstHalf = sortedResults.slice(0, Math.floor(sortedResults.length / 2));
    const secondHalf = sortedResults.slice(Math.floor(sortedResults.length / 2));

    const firstHalfSuccess = firstHalf.filter(r => r.status === TestStatus.PASSED).length / firstHalf.length;
    const secondHalfSuccess = secondHalf.filter(r => r.status === TestStatus.PASSED).length / secondHalf.length;

    return Math.abs(firstHalfSuccess - secondHalfSuccess) < 0.1 ? 1 : 0.8;
  }

  calculatePerformanceScore(results) {
    const durations = results.map(r => r.duration || 0);
    const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;

    // Lower duration is better
    if (avgDuration < 1000) return 100;
    if (avgDuration < 5000) return 80;
    if (avgDuration < 10000) return 60;
    if (avgDuration < 30000) return 40;
    return 20;
  }

  calculateMaintainabilityScore(results) {
    // Simple heuristic based on test structure and complexity
    let score = 100;

    // Deduct for long-running tests
    const longTests = results.filter(r => (r.duration || 0) > 30000).length;
    score -= longTests * 5;

    // Deduct for tests with errors
    const errorTests = results.filter(r => r.error).length;
    score -= errorTests * 10;

    return Math.max(0, score);
  }

  calculateThroughput(results) {
    if (results.length < 2) return 0;

    const sortedResults = [...results].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const timeSpan = new Date(sortedResults[sortedResults.length - 1].timestamp) - new Date(sortedResults[0].timestamp);

    return (results.length / timeSpan) * 1000; // results per second
  }

  calculateEfficiency(results) {
    const durations = results.map(r => r.duration || 0);
    const totalDuration = durations.reduce((sum, d) => sum + d, 0);
    const successfulDuration = results
      .filter(r => r.status === TestStatus.PASSED)
      .reduce((sum, r) => sum + (r.duration || 0), 0);

    return totalDuration > 0 ? (successfulDuration / totalDuration) * 100 : 0;
  }

  // Statistics and History
  updateStatistics(successful, processingTime) {
    this.statistics.totalProcessed++;

    if (successful) {
      this.statistics.successRate = ((this.statistics.successRate * (this.statistics.totalProcessed - 1) + 100) / this.statistics.totalProcessed);
      this.statistics.errorRate = 100 - this.statistics.successRate;
    } else {
      this.statistics.errorRate = ((this.statistics.errorRate * (this.statistics.totalProcessed - 1) + 100) / this.statistics.totalProcessed);
      this.statistics.successRate = 100 - this.statistics.errorRate;
    }

    const totalProcessingTime = this.statistics.averageProcessingTime * (this.statistics.totalProcessed - 1) + processingTime;
    this.statistics.averageProcessingTime = totalProcessingTime / this.statistics.totalProcessed;

    // Calculate throughput
    const runningTime = (Date.now() - this.startTime) / 1000;
    this.statistics.throughput = this.statistics.totalProcessed / runningTime;
  }

  addToHistory(result) {
    this.processedResults.push(result);

    // Keep only recent history
    if (this.processedResults.length > this.maxHistorySize) {
      this.processedResults = this.processedResults.slice(-this.maxHistorySize);
    }
  }

  getHistory(limit = 50) {
    return this.processedResults.slice(-limit);
  }

  // Control Methods
  async start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.startTime = Date.now();
    this.emit('started');
  }

  async stop() {
    if (!this.isRunning) return;

    this.isRunning = false;
    this.emit('stopped');
  }

  getStatistics() {
    return {
      ...this.statistics,
      isRunning: this.isRunning,
      uptime: this.startTime ? Date.now() - this.startTime : 0,
      historySize: this.processedResults.length,
      strategyCount: this.processingStrategies.size,
      filterCount: this.resultFilters.size,
      transformerCount: this.resultTransformers.size,
      aggregatorCount: this.resultAggregators.size,
      exporterCount: this.exporters.size,
      importerCount: this.importers.size
    };
  }
}

export default TestResultProcessor;