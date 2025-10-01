import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class TestInsights {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || join(__dirname, '../../../insights'),
      minConfidence: options.minConfidence || 0.7,
      maxRecommendations: options.maxRecommendations || 20,
      enableML: options.enableML !== false,
      enableHistorical: options.enableHistorical !== false,
      enablePredictive: options.enablePredictive !== false,
      enableBenchmarking: options.enableBenchmarking !== false,
      categories: options.categories || ['performance', 'quality', 'security', 'maintainability'],
      severityLevels: options.severityLevels || ['critical', 'high', 'medium', 'low'],
      ...options
    };

    this.insights = {
      performance: [],
      quality: [],
      security: [],
      maintainability: [],
      predictive: [],
      historical: []
    };

    this.metrics = {};
    this.benchmarks = {};
    this.historicalData = [];
    this.patterns = new Map();
    this.models = new Map();

    this.ensureOutputDirectory();
    this.loadBenchmarks();
    this.loadHistoricalData();
    this.initializeModels();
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

  loadHistoricalData() {
    const historyPath = join(this.options.outputDir, 'historical-data.json');
    if (existsSync(historyPath)) {
      try {
        this.historicalData = JSON.parse(readFileSync(historyPath, 'utf8'));
      } catch (error) {
        console.warn('Failed to load historical data:', error.message);
      }
    }
  }

  initializeModels() {
    if (!this.options.enableML) return;

    this.models.set('performance', {
      type: 'regression',
      features: ['duration', 'memory', 'cpu', 'network'],
      target: 'success_rate',
      confidence: 0
    });

    this.models.set('quality', {
      type: 'classification',
      features: ['coverage', 'complexity', 'dependencies', 'errors'],
      target: 'quality_score',
      confidence: 0
    });

    this.models.set('failure_prediction', {
      type: 'anomaly_detection',
      features: ['duration_trend', 'error_rate', 'memory_growth', 'cpu_spike'],
      target: 'failure_probability',
      confidence: 0
    });
  }

  analyze(testData, metrics = {}) {
    console.log('Analyzing test data for insights...');

    this.metrics = metrics;
    this.currentTestData = testData;

    const analysis = {
      timestamp: new Date().toISOString(),
      insights: {},
      patterns: this.detectPatterns(testData),
      anomalies: this.detectAnomalies(testData),
      trends: this.analyzeTrends(testData),
      correlations: this.analyzeCorrelations(testData, metrics),
      predictions: this.generatePredictions(testData),
      recommendations: this.generateRecommendations(testData, metrics)
    };

    this.storeHistoricalData(analysis);
    this.updateModels(testData, analysis);

    return analysis;
  }

  detectPatterns(testData) {
    const patterns = {
      success_patterns: [],
      failure_patterns: [],
      performance_patterns: [],
      temporal_patterns: []
    };

    const groupedByStatus = this.groupBy(testData, 'status');
    const groupedByCategory = this.groupBy(testData, 'category');
    const groupedByTime = this.groupByTime(testData);

    patterns.success_patterns = this.analyzeSuccessPatterns(groupedByStatus.passed || []);
    patterns.failure_patterns = this.analyzeFailurePatterns(groupedByStatus.failed || []);
    patterns.performance_patterns = this.analyzePerformancePatterns(testData);
    patterns.temporal_patterns = this.analyzeTemporalPatterns(groupedByTime);

    return patterns;
  }

  analyzeSuccessPatterns(successfulTests) {
    const patterns = [];

    if (successfulTests.length > 0) {
      const commonCategories = this.getMostCommon(this.extractField(successfulTests, 'category'), 3);
      const avgDuration = this.calculateAverage(successfulTests.map(t => t.duration));

      patterns.push({
        type: 'success',
        confidence: this.calculateConfidence(successfulTests.length, this.currentTestData.length),
        description: `Successful tests are most common in ${commonCategories.join(', ')} categories`,
        metadata: {
          commonCategories,
          averageDuration: avgDuration,
          count: successfulTests.length
        }
      });
    }

    return patterns;
  }

  analyzeFailurePatterns(failedTests) {
    const patterns = [];

    if (failedTests.length > 0) {
      const errorTypes = this.getMostCommon(failedTests.map(t => t.error?.type || 'unknown'), 3);
      const failingCategories = this.getMostCommon(this.extractField(failedTests, 'category'), 3);

      patterns.push({
        type: 'failure',
        confidence: this.calculateConfidence(failedTests.length, this.currentTestData.length),
        description: `Most common failures: ${errorTypes.join(', ')} in ${failingCategories.join(', ')} categories`,
        metadata: {
          errorTypes,
          failingCategories,
          count: failedTests.length
        }
      });

      const slowFailures = failedTests.filter(t => t.duration > 2000);
      if (slowFailures.length > 0) {
        patterns.push({
          type: 'slow_failure',
          confidence: this.calculateConfidence(slowFailures.length, failedTests.length),
          description: `${slowFailures.length} tests failed after 2+ seconds`,
          metadata: {
            slowFailures: slowFailures.length,
            averageSlowDuration: this.calculateAverage(slowFailures.map(t => t.duration))
          }
        });
      }
    }

    return patterns;
  }

  analyzePerformancePatterns(testData) {
    const patterns = [];
    const durations = testData.map(t => t.duration).filter(d => d !== undefined);

    if (durations.length > 0) {
      const avgDuration = this.calculateAverage(durations);
      const outliers = this.findOutliers(durations);
      const percentiles = this.calculatePercentiles(durations);

      if (outliers.length > 0) {
        patterns.push({
          type: 'performance_outlier',
          confidence: this.calculateConfidence(outliers.length, durations.length),
          description: `${outliers.length} performance outliers detected`,
          metadata: {
            outliers: outliers.length,
            outlierRange: `${Math.min(...outliers)}ms - ${Math.max(...outliers)}ms`,
            averageDuration: avgDuration
          }
        });
      }

      if (avgDuration > 1000) {
        patterns.push({
          type: 'slow_performance',
          confidence: this.calculateConfidence(1, 1),
          description: `Average test duration (${avgDuration.toFixed(2)}ms) exceeds optimal threshold`,
          metadata: {
            averageDuration: avgDuration,
            threshold: 1000,
            percentiles
          }
        });
      }
    }

    return patterns;
  }

  analyzeTemporalPatterns(timeGroupedData) {
    const patterns = [];
    const timeEntries = Object.entries(timeGroupedData);

    if (timeEntries.length > 1) {
      const failureRates = timeEntries.map(([time, tests]) => {
        const failed = tests.filter(t => t.status === 'failed').length;
        return { time, failureRate: failed / tests.length };
      });

      const increasingFailures = this.analyzeTrend(failureRates.map(f => f.failureRate));
      if (increasingFailures > 0.1) {
        patterns.push({
          type: 'increasing_failures',
          confidence: Math.min(increasingFailures * 10, 0.9),
          description: 'Failure rate is increasing over time',
          metadata: {
            trend: increasingFailures,
            timePoints: failureRates.length
          }
        });
      }
    }

    return patterns;
  }

  detectAnomalies(testData) {
    const anomalies = [];

    const durationAnomalies = this.detectDurationAnomalies(testData);
    const memoryAnomalies = this.detectMemoryAnomalies(testData);
    const successRateAnomalies = this.detectSuccessRateAnomalies(testData);

    anomalies.push(...durationAnomalies);
    anomalies.push(...memoryAnomalies);
    anomalies.push(...successRateAnomalies);

    return anomalies;
  }

  detectDurationAnomalies(testData) {
    const anomalies = [];
    const durations = testData.map(t => t.duration).filter(d => d !== undefined);

    if (durations.length > 10) {
      const mean = this.calculateAverage(durations);
      const stdDev = this.calculateStandardDeviation(durations);
      const threshold = mean + (2 * stdDev);

      const anomalousTests = testData.filter(t => t.duration > threshold);
      anomalousTests.forEach(test => {
        anomalies.push({
          type: 'duration_anomaly',
          testId: test.id,
          severity: this.calculateSeverity(test.duration, mean, stdDev),
          confidence: Math.min((test.duration - mean) / stdDev / 3, 0.95),
          description: `Test duration (${test.duration}ms) is ${((test.duration - mean) / mean * 100).toFixed(1)}% above average`,
          metadata: {
            duration: test.duration,
            expectedRange: `${(mean - stdDev).toFixed(2)}ms - ${(mean + stdDev).toFixed(2)}ms`,
            zScore: ((test.duration - mean) / stdDev).toFixed(2)
          }
        });
      });
    }

    return anomalies;
  }

  detectMemoryAnomalies(testData) {
    const anomalies = [];
    const memoryData = testData.map(t => t.memory).filter(m => m !== undefined);

    if (memoryData.length > 5) {
      const avgMemory = this.calculateAverage(memoryData);
      const outliers = this.findOutliers(memoryData);

      outliers.forEach(memory => {
        const test = testData.find(t => t.memory === memory);
        if (test) {
          anomalies.push({
            type: 'memory_anomaly',
            testId: test.id,
            severity: this.calculateSeverity(memory, avgMemory, this.calculateStandardDeviation(memoryData)),
            confidence: Math.min((memory - avgMemory) / avgMemory, 0.9),
            description: `Memory usage (${memory}MB) is significantly above average`,
            metadata: {
              memory: memory,
              averageMemory: avgMemory,
              percentageAbove: ((memory - avgMemory) / avgMemory * 100).toFixed(1)
            }
          });
        }
      });
    }

    return anomalies;
  }

  detectSuccessRateAnomalies(testData) {
    const anomalies = [];
    const categories = this.groupBy(testData, 'category');

    Object.entries(categories).forEach(([category, tests]) => {
      if (tests.length > 5) {
        const successRate = tests.filter(t => t.status === 'passed').length / tests.length;
        const benchmark = this.getBenchmark(category, 'success_rate');

        if (benchmark && Math.abs(successRate - benchmark) > 0.2) {
          anomalies.push({
            type: 'success_rate_anomaly',
            category: category,
            severity: 'high',
            confidence: Math.min(Math.abs(successRate - benchmark) * 2, 0.95),
            description: `Success rate in ${category} (${(successRate * 100).toFixed(1)}%) deviates significantly from benchmark (${(benchmark * 100).toFixed(1)}%)`,
            metadata: {
              currentRate: successRate,
              benchmarkRate: benchmark,
              deviation: Math.abs(successRate - benchmark)
            }
          });
        }
      }
    });

    return anomalies;
  }

  analyzeTrends(testData) {
    const trends = {
      performance: this.analyzePerformanceTrends(testData),
      quality: this.analyzeQualityTrends(testData),
      reliability: this.analyzeReliabilityTrends(testData)
    };

    return trends;
  }

  analyzePerformanceTrends(testData) {
    const timeGrouped = this.groupByTime(testData, 'hour');
    const performanceData = Object.entries(timeGrouped).map(([time, tests]) => ({
      time,
      avgDuration: this.calculateAverage(tests.map(t => t.duration).filter(d => d !== undefined)),
      memoryUsage: this.calculateAverage(tests.map(t => t.memory).filter(m => m !== undefined))
    }));

    return {
      duration: this.analyzeTrend(performanceData.map(d => d.avgDuration)),
      memory: this.analyzeTrend(performanceData.map(d => d.memoryUsage)),
      dataPoints: performanceData.length
    };
  }

  analyzeQualityTrends(testData) {
    const timeGrouped = this.groupByTime(testData, 'day');
    const qualityData = Object.entries(timeGrouped).map(([time, tests]) => ({
      time,
      successRate: tests.filter(t => t.status === 'passed').length / tests.length,
      errorRate: tests.filter(t => t.status === 'failed').length / tests.length
    }));

    return {
      successRate: this.analyzeTrend(qualityData.map(d => d.successRate)),
      errorRate: this.analyzeTrend(qualityData.map(d => d.errorRate)),
      dataPoints: qualityData.length
    };
  }

  analyzeReliabilityTrends(testData) {
    const flakyTests = this.identifyFlakyTests(testData);
    const timeGrouped = this.groupByTime(testData, 'day');

    const reliabilityData = Object.entries(timeGrouped).map(([time, tests]) => ({
      time,
      flakyRate: tests.filter(t => flakyTests.includes(t.id)).length / tests.length,
      consistency: this.calculateConsistency(tests)
    }));

    return {
      flakiness: this.analyzeTrend(reliabilityData.map(d => d.flakyRate)),
      consistency: this.analyzeTrend(reliabilityData.map(d => d.consistency)),
      dataPoints: reliabilityData.length
    };
  }

  analyzeCorrelations(testData, metrics) {
    const correlations = {};

    if (testData.length > 10) {
      const durations = testData.map(t => t.duration);
      const successRates = testData.map(t => t.status === 'passed' ? 1 : 0);
      const memoryUsages = testData.map(t => t.memory);

      correlations.duration_success = this.calculateCorrelation(durations, successRates);
      correlations.memory_success = this.calculateCorrelation(memoryUsages, successRates);
      correlations.duration_memory = this.calculateCorrelation(durations, memoryUsages);
    }

    return correlations;
  }

  generatePredictions(testData) {
    const predictions = {};

    if (this.options.enablePredictive) {
      predictions.failure_risk = this.predictFailureRisk(testData);
      predictions.performance_trend = this.predictPerformanceTrend(testData);
      predictions.quality_degradation = this.predictQualityDegradation(testData);
      predictions.resource_needs = this.predictResourceNeeds(testData);
    }

    return predictions;
  }

  predictFailureRisk(testData) {
    const recentTests = testData.slice(-20);
    const recentFailureRate = recentTests.filter(t => t.status === 'failed').length / recentTests.length;
    const failureTrend = this.analyzeFailureTrend(testData);

    let riskLevel = 'low';
    let probability = recentFailureRate;

    if (recentFailureRate > 0.3 || failureTrend > 0.1) {
      riskLevel = 'high';
      probability = Math.min(recentFailureRate + failureTrend, 1);
    } else if (recentFailureRate > 0.1 || failureTrend > 0.05) {
      riskLevel = 'medium';
      probability = recentFailureRate + (failureTrend * 0.5);
    }

    return {
      riskLevel,
      probability: Math.min(probability, 1),
      confidence: this.calculateConfidence(recentTests.length, testData.length),
      factors: {
        recentFailureRate,
        failureTrend,
        testCount: recentTests.length
      }
    };
  }

  predictPerformanceTrend(testData) {
    const performanceData = this.extractPerformanceData(testData);
    const durationTrend = this.analyzeTrend(performanceData.durations);
    const memoryTrend = this.analyzeTrend(performanceData.memoryUsages);

    let trend = 'stable';
    if (durationTrend > 0.05 || memoryTrend > 0.05) {
      trend = 'degrading';
    } else if (durationTrend < -0.05 || memoryTrend < -0.05) {
      trend = 'improving';
    }

    return {
      trend,
      durationTrend,
      memoryTrend,
      confidence: this.calculateConfidence(performanceData.durations.length, testData.length)
    };
  }

  predictQualityDegradation(testData) {
    const qualityMetrics = this.calculateQualityMetrics(testData);
    const historicalQuality = this.getHistoricalQuality();

    let risk = 'low';
    let confidence = 0.5;

    if (historicalQuality.length > 5) {
      const avgHistoricalQuality = this.calculateAverage(historicalQuality);
      const currentQuality = qualityMetrics.overall;

      if (currentQuality < avgHistoricalQuality * 0.9) {
        risk = 'high';
        confidence = Math.min(1 - (currentQuality / avgHistoricalQuality), 0.9);
      } else if (currentQuality < avgHistoricalQuality * 0.95) {
        risk = 'medium';
        confidence = Math.min(1 - (currentQuality / avgHistoricalQuality), 0.7);
      }
    }

    return {
      risk,
      currentQuality: qualityMetrics.overall,
      historicalAverage: historicalQuality.length > 0 ? this.calculateAverage(historicalQuality) : null,
      confidence
    };
  }

  predictResourceNeeds(testData) {
    const resourceData = this.extractResourceData(testData);
    const currentUsage = {
      averageMemory: this.calculateAverage(resourceData.memory),
      peakMemory: Math.max(...resourceData.memory),
      averageDuration: this.calculateAverage(resourceData.durations)
    };

    const projectedGrowth = this.calculateGrowthRate(resourceData);
    const futureNeeds = {
      memory: currentUsage.averageMemory * (1 + projectedGrowth.memory),
      duration: currentUsage.averageDuration * (1 + projectedGrowth.duration)
    };

    return {
      current: currentUsage,
      projected: futureNeeds,
      growthRates: projectedGrowth,
      recommendations: this.generateResourceRecommendations(currentUsage, futureNeeds)
    };
  }

  generateRecommendations(testData, metrics) {
    const recommendations = [];

    const performanceRecs = this.generatePerformanceRecommendations(testData, metrics);
    const qualityRecs = this.generateQualityRecommendations(testData, metrics);
    const securityRecs = this.generateSecurityRecommendations(testData, metrics);
    const maintainabilityRecs = this.generateMaintainabilityRecommendations(testData, metrics);

    recommendations.push(...performanceRecs);
    recommendations.push(...qualityRecs);
    recommendations.push(...securityRecs);
    recommendations.push(...maintainabilityRecs);

    return this.prioritizeRecommendations(recommendations).slice(0, this.options.maxRecommendations);
  }

  generatePerformanceRecommendations(testData, metrics) {
    const recommendations = [];
    const performanceData = this.extractPerformanceData(testData);

    const slowTests = testData.filter(t => t.duration > 2000);
    if (slowTests.length > 0) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        title: 'Optimize Slow Tests',
        description: `${slowTests.length} tests take longer than 2 seconds`,
        actionable: true,
        impact: 'high',
        effort: 'medium',
        metadata: {
          slowTests: slowTests.length,
          averageSlowDuration: this.calculateAverage(slowTests.map(t => t.duration))
        }
      });
    }

    const memoryHeavyTests = testData.filter(t => t.memory > 100);
    if (memoryHeavyTests.length > 0) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        title: 'Reduce Memory Usage',
        description: `${memoryHeavyTests.length} tests use more than 100MB of memory`,
        actionable: true,
        impact: 'medium',
        effort: 'medium',
        metadata: {
          memoryHeavyTests: memoryHeavyTests.length,
          averageMemoryUsage: this.calculateAverage(memoryHeavyTests.map(t => t.memory))
        }
      });
    }

    return recommendations;
  }

  generateQualityRecommendations(testData, metrics) {
    const recommendations = [];
    const qualityMetrics = this.calculateQualityMetrics(testData);

    if (qualityMetrics.coverage < 80) {
      recommendations.push({
        type: 'quality',
        priority: 'high',
        title: 'Increase Test Coverage',
        description: `Current coverage is ${qualityMetrics.coverage.toFixed(1)}%, below 80% threshold`,
        actionable: true,
        impact: 'high',
        effort: 'high',
        metadata: {
          currentCoverage: qualityMetrics.coverage,
          targetCoverage: 80,
          gap: 80 - qualityMetrics.coverage
        }
      });
    }

    const flakyTests = this.identifyFlakyTests(testData);
    if (flakyTests.length > 0) {
      recommendations.push({
        type: 'quality',
        priority: 'high',
        title: 'Fix Flaky Tests',
        description: `${flakyTests.length} flaky tests detected`,
        actionable: true,
        impact: 'high',
        effort: 'medium',
        metadata: {
          flakyTests: flakyTests.length,
          testIds: flakyTests.slice(0, 5)
        }
      });
    }

    return recommendations;
  }

  generateSecurityRecommendations(testData, metrics) {
    const recommendations = [];

    const insecureTests = testData.filter(t => t.security && t.security.vulnerabilities.length > 0);
    if (insecureTests.length > 0) {
      recommendations.push({
        type: 'security',
        priority: 'critical',
        title: 'Address Security Vulnerabilities',
        description: `${insecureTests.length} tests have security vulnerabilities`,
        actionable: true,
        impact: 'critical',
        effort: 'high',
        metadata: {
          insecureTests: insecureTests.length,
          vulnerabilities: insecureTests.reduce((sum, t) => sum + t.security.vulnerabilities.length, 0)
        }
      });
    }

    return recommendations;
  }

  generateMaintainabilityRecommendations(testData, metrics) {
    const recommendations = [];

    const complexTests = testData.filter(t => t.complexity && t.complexity > 10);
    if (complexTests.length > 0) {
      recommendations.push({
        type: 'maintainability',
        priority: 'medium',
        title: 'Refactor Complex Tests',
        description: `${complexTests.length} tests have high complexity`,
        actionable: true,
        impact: 'medium',
        effort: 'medium',
        metadata: {
          complexTests: complexTests.length,
          averageComplexity: this.calculateAverage(complexTests.map(t => t.complexity))
        }
      });
    }

    return recommendations;
  }

  prioritizeRecommendations(recommendations) {
    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };

    return recommendations.sort((a, b) => {
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      const impactOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const impactDiff = impactOrder[b.impact] - impactOrder[a.impact];
      if (impactDiff !== 0) return impactDiff;

      const effortOrder = { low: 3, medium: 2, high: 1 };
      return effortOrder[a.effort] - effortOrder[b.effort];
    });
  }

  storeHistoricalData(analysis) {
    if (!this.options.enableHistorical) return;

    const historicalEntry = {
      timestamp: analysis.timestamp,
      metrics: this.metrics,
      insights: analysis.insights,
      patterns: analysis.patterns,
      anomalies: analysis.anomalies,
      trends: analysis.trends
    };

    this.historicalData.push(historicalEntry);

    if (this.historicalData.length > 100) {
      this.historicalData = this.historicalData.slice(-100);
    }

    const historyPath = join(this.options.outputDir, 'historical-data.json');
    writeFileSync(historyPath, JSON.stringify(this.historicalData, null, 2));
  }

  updateModels(testData, analysis) {
    if (!this.options.enableML) return;

    this.models.forEach((model, modelType) => {
      this.updateModel(modelType, testData, analysis);
    });
  }

  updateModel(modelType, testData, analysis) {
    const model = this.models.get(modelType);
    if (!model) return;

    switch (model.type) {
      case 'regression':
        this.updateRegressionModel(modelType, testData, analysis);
        break;
      case 'classification':
        this.updateClassificationModel(modelType, testData, analysis);
        break;
      case 'anomaly_detection':
        this.updateAnomalyDetectionModel(modelType, testData, analysis);
        break;
    }
  }

  updateRegressionModel(modelType, testData, analysis) {
    const features = this.extractFeatures(testData, modelType);
    const target = this.extractTarget(testData, modelType);

    if (features.length > 0 && target.length > 0) {
      const model = this.models.get(modelType);
      model.confidence = this.calculateModelConfidence(features, target);
      model.lastTrained = new Date().toISOString();
    }
  }

  updateClassificationModel(modelType, testData, analysis) {
    const features = this.extractFeatures(testData, modelType);
    const target = this.extractTarget(testData, modelType);

    if (features.length > 0 && target.length > 0) {
      const model = this.models.get(modelType);
      model.confidence = this.calculateModelConfidence(features, target);
      model.lastTrained = new Date().toISOString();
    }
  }

  updateAnomalyDetectionModel(modelType, testData, analysis) {
    const features = this.extractFeatures(testData, modelType);

    if (features.length > 0) {
      const model = this.models.get(modelType);
      model.baseline = this.calculateBaseline(features);
      model.confidence = this.calculateAnomalyConfidence(features, model.baseline);
      model.lastTrained = new Date().toISOString();
    }
  }

  calculateModelConfidence(features, target) {
    if (features.length === 0 || target.length === 0) return 0;

    const correlation = this.calculateCorrelation(features, target);
    return Math.min(Math.abs(correlation), 0.95);
  }

  calculateAnomalyConfidence(features, baseline) {
    if (!baseline || features.length === 0) return 0;

    const anomalies = features.filter(f => Math.abs(f - baseline) > baseline * 0.3);
    const anomalyRate = anomalies.length / features.length;

    return Math.max(0, 1 - anomalyRate);
  }

  generateInsightsReport(analysis) {
    const report = {
      metadata: {
        generatedAt: new Date().toISOString(),
        insightsEngine: 'WebKit CLI Test Insights',
        version: '1.0.0',
        options: this.options
      },
      executiveSummary: this.generateExecutiveSummary(analysis),
      detailedAnalysis: analysis,
      actionableInsights: this.generateActionableInsights(analysis),
      recommendations: analysis.recommendations,
      nextSteps: this.generateNextSteps(analysis)
    };

    const timestamp = Date.now();
    const reportPath = join(this.options.outputDir, `insights-report-${timestamp}.json`);
    writeFileSync(reportPath, JSON.stringify(report, null, 2));

    return report;
  }

  generateExecutiveSummary(analysis) {
    const summary = {
      overallHealth: this.calculateOverallHealth(analysis),
      keyFindings: this.extractKeyFindings(analysis),
      riskAssessment: this.assessRisks(analysis),
      opportunities: this.identifyOpportunities(analysis)
    };

    return summary;
  }

  generateActionableInsights(analysis) {
    const insights = [];

    if (analysis.anomalies.length > 0) {
      insights.push({
        category: 'anomalies',
        title: 'Anomaly Detection',
        description: `${analysis.anomalies.length} anomalies detected requiring attention`,
        priority: 'high',
        actionable: true
      });
    }

    if (analysis.patterns.failure_patterns.length > 0) {
      insights.push({
        category: 'patterns',
        title: 'Failure Patterns',
        description: 'Recurring failure patterns identified',
        priority: 'medium',
        actionable: true
      });
    }

    if (analysis.predictions.failure_risk.riskLevel === 'high') {
      insights.push({
        category: 'predictions',
        title: 'High Failure Risk',
        description: 'Predictive analysis indicates high failure risk',
        priority: 'critical',
        actionable: true
      });
    }

    return insights;
  }

  generateNextSteps(analysis) {
    const nextSteps = [];

    if (analysis.recommendations.length > 0) {
      nextSteps.push({
        phase: 'immediate',
        actions: analysis.recommendations.filter(r => r.priority === 'critical').map(r => r.title),
        timeline: '1-3 days'
      });
    }

    nextSteps.push({
      phase: 'short_term',
      actions: [
        'Review and address identified anomalies',
        'Implement performance optimizations',
        'Increase test coverage where needed'
      ],
      timeline: '1-2 weeks'
    });

    nextSteps.push({
      phase: 'long_term',
      actions: [
        'Establish continuous monitoring',
        'Implement predictive maintenance',
        'Optimize test infrastructure'
      ],
      timeline: '1-3 months'
    });

    return nextSteps;
  }

  calculateOverallHealth(analysis) {
    const factors = {
      anomalies: Math.max(0, 1 - analysis.anomalies.length / 10),
      patterns: analysis.patterns.failure_patterns.length > 0 ? 0.7 : 0.9,
      trends: analysis.trends.quality.successRate > 0.8 ? 0.9 : 0.6,
      predictions: analysis.predictions.failure_risk.probability < 0.3 ? 0.9 : 0.5
    };

    const health = Object.values(factors).reduce((sum, score) => sum + score, 0) / Object.keys(factors).length;

    return {
      score: health,
      status: health > 0.8 ? 'excellent' : health > 0.6 ? 'good' : health > 0.4 ? 'fair' : 'poor',
      factors
    };
  }

  extractKeyFindings(analysis) {
    const findings = [];

    if (analysis.anomalies.length > 0) {
      findings.push(`${analysis.anomalies.length} anomalies detected`);
    }

    if (analysis.patterns.failure_patterns.length > 0) {
      findings.push('Recurring failure patterns identified');
    }

    if (analysis.trends.quality.successRate < 0.9) {
      findings.push('Success rate below optimal threshold');
    }

    return findings;
  }

  assessRisks(analysis) {
    const risks = [];

    if (analysis.predictions.failure_risk.riskLevel === 'high') {
      risks.push({
        type: 'failure_risk',
        level: 'high',
        description: 'High probability of test failures',
        probability: analysis.predictions.failure_risk.probability
      });
    }

    if (analysis.trends.performance.duration > 0.05) {
      risks.push({
        type: 'performance_degradation',
        level: 'medium',
        description: 'Performance trending downward',
        trend: analysis.trends.performance.duration
      });
    }

    return risks;
  }

  identifyOpportunities(analysis) {
    const opportunities = [];

    if (analysis.recommendations.length > 0) {
      opportunities.push({
        type: 'optimization',
        description: `${analysis.recommendations.length} actionable recommendations available`,
        potentialImpact: 'high'
      });
    }

    if (analysis.patterns.success_patterns.length > 0) {
      opportunities.push({
        type: 'best_practices',
        description: 'Successful patterns can be replicated',
        potentialImpact: 'medium'
      });
    }

    return opportunities;
  }

  getInsights() {
    return this.insights;
  }

  getPatterns() {
    return Array.from(this.patterns.values());
  }

  getModels() {
    return Array.from(this.models.values());
  }

  clear() {
    this.insights = {
      performance: [],
      quality: [],
      security: [],
      maintainability: [],
      predictive: [],
      historical: []
    };
    this.patterns.clear();
    this.models.clear();
  }

  privateMethods() {
    return {
      groupBy: this.groupBy,
      groupByTime: this.groupByTime,
      extractField: this.extractField,
      calculateAverage: this.calculateAverage,
      calculateStandardDeviation: this.calculateStandardDeviation,
      calculateConfidence: this.calculateConfidence,
      calculateSeverity: this.calculateSeverity,
      calculateCorrelation: this.calculateCorrelation,
      analyzeTrend: this.analyzeTrend,
      findOutliers: this.findOutliers,
      getMostCommon: this.getMostCommon,
      calculatePercentiles: this.calculatePercentiles,
      extractPerformanceData: this.extractPerformanceData,
      extractResourceData: this.extractResourceData,
      calculateQualityMetrics: this.calculateQualityMetrics,
      identifyFlakyTests: this.identifyFlakyTests,
      calculateConsistency: this.calculateConsistency,
      analyzeFailureTrend: this.analyzeFailureTrend,
      getHistoricalQuality: this.getHistoricalQuality,
      calculateGrowthRate: this.calculateGrowthRate,
      generateResourceRecommendations: this.generateResourceRecommendations,
      extractFeatures: this.extractFeatures,
      extractTarget: this.extractTarget,
      calculateBaseline: this.calculateBaseline
    };
  }

  groupBy(array, key) {
    return array.reduce((acc, item) => {
      const group = item[key];
      if (!acc[group]) acc[group] = [];
      acc[group].push(item);
      return acc;
    }, {});
  }

  groupByTime(array, granularity = 'hour') {
    return array.reduce((acc, item) => {
      const time = new Date(item.timestamp);
      let timeKey;

      switch (granularity) {
        case 'minute':
          timeKey = `${time.getHours()}:${time.getMinutes()}`;
          break;
        case 'hour':
          timeKey = `${time.getHours()}:00`;
          break;
        case 'day':
          timeKey = time.toDateString();
          break;
        case 'week':
          const weekStart = new Date(time);
          weekStart.setDate(time.getDate() - time.getDay());
          timeKey = weekStart.toDateString();
          break;
        default:
          timeKey = time.toISOString();
      }

      if (!acc[timeKey]) acc[timeKey] = [];
      acc[timeKey].push(item);
      return acc;
    }, {});
  }

  extractField(array, field) {
    return array.map(item => item[field]).filter(value => value !== undefined);
  }

  calculateAverage(values) {
    if (values.length === 0) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  calculateStandardDeviation(values) {
    if (values.length === 0) return 0;
    const mean = this.calculateAverage(values);
    const squaredDifferences = values.map(value => Math.pow(value - mean, 2));
    return Math.sqrt(this.calculateAverage(squaredDifferences));
  }

  calculateConfidence(count, total) {
    if (total === 0) return 0;
    return Math.min(count / total, 1);
  }

  calculateSeverity(value, mean, stdDev) {
    const zScore = Math.abs((value - mean) / stdDev);
    if (zScore > 3) return 'critical';
    if (zScore > 2) return 'high';
    if (zScore > 1) return 'medium';
    return 'low';
  }

  calculateCorrelation(x, y) {
    if (x.length !== y.length || x.length === 0) return 0;

    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  }

  analyzeTrend(values) {
    if (values.length < 2) return 0;

    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((sum, y, x) => sum + x * y, 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgY = sumY / n;

    return avgY !== 0 ? slope / avgY : 0;
  }

  findOutliers(values) {
    if (values.length < 4) return [];

    const sorted = [...values].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    return values.filter(value => value < lowerBound || value > upperBound);
  }

  getMostCommon(array, limit = 5) {
    const counts = array.reduce((acc, item) => {
      acc[item] = (acc[item] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([item]) => item);
  }

  calculatePercentiles(values) {
    if (values.length === 0) return {};

    const sorted = [...values].sort((a, b) => a - b);
    return {
      p25: sorted[Math.floor(sorted.length * 0.25)],
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p75: sorted[Math.floor(sorted.length * 0.75)],
      p90: sorted[Math.floor(sorted.length * 0.9)],
      p95: sorted[Math.floor(sorted.length * 0.95)]
    };
  }

  extractPerformanceData(testData) {
    return {
      durations: testData.map(t => t.duration).filter(d => d !== undefined),
      memoryUsages: testData.map(t => t.memory).filter(m => m !== undefined),
      timestamps: testData.map(t => new Date(t.timestamp))
    };
  }

  extractResourceData(testData) {
    return {
      memory: testData.map(t => t.memory).filter(m => m !== undefined),
      durations: testData.map(t => t.duration).filter(d => d !== undefined),
      cpu: testData.map(t => t.cpu).filter(c => c !== undefined)
    };
  }

  calculateQualityMetrics(testData) {
    const passed = testData.filter(t => t.status === 'passed').length;
    const failed = testData.filter(t => t.status === 'failed').length;
    const total = testData.length;

    return {
      successRate: total > 0 ? passed / total : 0,
      failureRate: total > 0 ? failed / total : 0,
      coverage: this.calculateCoverage(testData),
      flakiness: this.calculateFlakiness(testData),
      overall: this.calculateOverallQuality(testData)
    };
  }

  calculateCoverage(testData) {
    if (testData.length === 0) return 0;
    const covered = testData.filter(t => t.coverage > 0).length;
    return (covered / testData.length) * 100;
  }

  calculateFlakiness(testData) {
    if (testData.length === 0) return 0;
    const flaky = this.identifyFlakyTests(testData).length;
    return (flaky / testData.length) * 100;
  }

  calculateOverallQuality(testData) {
    const metrics = this.calculateQualityMetrics(testData);
    return (metrics.successRate * 0.4 + (metrics.coverage / 100) * 0.3 + (1 - metrics.flakiness / 100) * 0.3);
  }

  identifyFlakyTests(testData) {
    const testResults = this.groupBy(testData, 'id');
    const flakyTests = [];

    Object.entries(testResults).forEach(([testId, results]) => {
      if (results.length > 1) {
        const statuses = results.map(r => r.status);
        const uniqueStatuses = new Set(statuses);
        if (uniqueStatuses.size > 1) {
          flakyTests.push(testId);
        }
      }
    });

    return flakyTests;
  }

  calculateConsistency(tests) {
    if (tests.length === 0) return 0;
    const passed = tests.filter(t => t.status === 'passed').length;
    return passed / tests.length;
  }

  analyzeFailureTrend(testData) {
    const recentFailures = testData.slice(-10).filter(t => t.status === 'failed').length;
    const olderFailures = testData.slice(-20, -10).filter(t => t.status === 'failed').length;

    if (olderFailures === 0) return recentFailures > 0 ? 0.5 : 0;
    return (recentFailures - olderFailures) / olderFailures;
  }

  getHistoricalQuality() {
    return this.historicalData.map(entry => {
      const metrics = entry.metrics;
      return this.calculateOverallQuality([
        { status: 'passed', coverage: metrics.coverage || 0 },
        { status: 'failed', coverage: metrics.coverage || 0 }
      ]);
    }).filter(quality => !isNaN(quality));
  }

  calculateGrowthRate(resourceData) {
    if (resourceData.memory.length < 2) return { memory: 0, duration: 0 };

    const recentMemory = resourceData.memory.slice(-5);
    const olderMemory = resourceData.memory.slice(-10, -5);
    const memoryGrowth = olderMemory.length > 0 ?
      (this.calculateAverage(recentMemory) - this.calculateAverage(olderMemory)) / this.calculateAverage(olderMemory) : 0;

    const recentDuration = resourceData.durations.slice(-5);
    const olderDuration = resourceData.durations.slice(-10, -5);
    const durationGrowth = olderDuration.length > 0 ?
      (this.calculateAverage(recentDuration) - this.calculateAverage(olderDuration)) / this.calculateAverage(olderDuration) : 0;

    return { memory: memoryGrowth, duration: durationGrowth };
  }

  generateResourceRecommendations(current, projected) {
    const recommendations = [];

    if (projected.memory > current.averageMemory * 1.5) {
      recommendations.push('Consider memory optimization or increased memory allocation');
    }

    if (projected.duration > current.averageDuration * 1.3) {
      recommendations.push('Implement performance optimizations or parallel execution');
    }

    return recommendations;
  }

  getBenchmark(category, metric) {
    return this.benchmarks[category]?.[metric] || null;
  }

  extractFeatures(testData, modelType) {
    switch (modelType) {
      case 'performance':
        return testData.map(t => t.duration).filter(d => d !== undefined);
      case 'quality':
        return testData.map(t => t.coverage).filter(c => c !== undefined);
      default:
        return [];
    }
  }

  extractTarget(testData, modelType) {
    switch (modelType) {
      case 'performance':
        return testData.map(t => t.status === 'passed' ? 1 : 0);
      case 'quality':
        return testData.map(t => t.overall_quality).filter(q => q !== undefined);
      default:
        return [];
    }
  }

  calculateBaseline(features) {
    if (features.length === 0) return 0;
    return this.calculateAverage(features);
  }
}