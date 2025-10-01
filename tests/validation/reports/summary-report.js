import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { TestReport } from '../models/test-report.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';

const ROOT_DIR = process.cwd();
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const REPORTS_DIR = path.join(TEST_OUTPUT_DIR, 'reports');

/**
 * Success/Failure Summary Report Generator
 *
 * Generates concise summary reports including:
 * - Pass/fail statistics
 * - Success rates by category
 * - Trend analysis
 * - Key metrics and KPIs
 * - Executive-level insights
 * - Multiple output formats
 */
export class SummaryReportGenerator {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.outputDir = options.outputDir || REPORTS_DIR;
    this.verbose = options.verbose || false;
    this.includeTrends = options.includeTrends !== false;
    this.includeInsights = options.includeInsights !== false;
    this.formats = options.formats || ['json', 'html', 'markdown', 'txt'];

    // Core services
    this.commandExecutor = new CommandExecutor({
      verbose: this.verbose,
      trackPerformance: true
    });

    this.sessionManager = new SessionManager({
      outputDir: this.outputDir
    });

    this.resultValidator = new ResultValidator({
      strictMode: true,
      verbose: this.verbose
    });

    // Summary data
    this.summaryData = {
      sessionId: this.sessionId,
      generatedAt: new Date().toISOString(),
      period: {
        start: null,
        end: null,
        duration: 0
      },
      overview: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        skippedTests: 0,
        successRate: 0,
        status: 'unknown'
      },
      categories: {},
      trends: {
        successRate: [],
        executionTime: [],
        errorCount: []
      },
      keyMetrics: {
        averageExecutionTime: 0,
        medianExecutionTime: 0,
        totalExecutionTime: 0,
        criticalFailures: 0,
        flakyTests: 0,
        reliabilityScore: 0
      },
      insights: [],
      recommendations: [],
      executiveSummary: ''
    };

    this.log(`Summary Report Generator initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Generate success/failure summary report
   */
  async generate() {
    try {
      this.log('Starting summary report generation');

      // Setup report directories
      await this.setupReportDirectories();

      // Load and analyze test data
      await this.loadTestData();

      // Calculate overview statistics
      await this.calculateOverviewStatistics();

      // Analyze categories
      await this.analyzeCategories();

      // Calculate key metrics
      await this.calculateKeyMetrics();

      // Generate trends
      if (this.includeTrends) {
        await this.generateTrends();
      }

      // Generate insights
      if (this.includeInsights) {
        await this.generateInsights();
      }

      // Generate executive summary
      await this.generateExecutiveSummary();

      // Generate reports in all formats
      const reports = await this.generateReports();

      this.log('Summary report generation completed');
      return reports;

    } catch (error) {
      this.log(`Error generating summary report: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Setup report directories
   */
  async setupReportDirectories() {
    this.log('Setting up report directories');

    await fs.mkdir(this.outputDir, { recursive: true });

    // Create format-specific directories
    for (const format of this.formats) {
      await fs.mkdir(path.join(this.outputDir, format), { recursive: true });
    }

    this.log('Report directories setup completed');
  }

  /**
   * Load test data
   */
  async loadTestData() {
    this.log('Loading test data');

    try {
      // Load all test sessions
      const sessions = await this.sessionManager.getAllSessions();

      if (sessions.length === 0) {
        this.log('No test sessions found', 'warn');
        return;
      }

      // Calculate time period
      const timestamps = sessions.map(s => new Date(s.startTime).getTime());
      this.summaryData.period.start = new Date(Math.min(...timestamps)).toISOString();
      this.summaryData.period.end = new Date(Math.max(...timestamps)).toISOString();
      this.summaryData.period.duration = Math.max(...timestamps) - Math.min(...timestamps);

      // Process each session
      for (const session of sessions) {
        await this.processSession(session);
      }

      this.log(`Loaded data from ${sessions.length} test sessions`);

    } catch (error) {
      this.log(`Error loading test data: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Process test session
   */
  async processSession(session) {
    const sessionData = {
      sessionId: session.sessionId,
      testType: session.testType,
      startTime: session.startTime,
      endTime: session.endTime,
      duration: session.endTime ? new Date(session.endTime) - new Date(session.startTime) : 0,
      status: session.status || 'unknown'
    };

    // Extract test results from session
    const sessionResults = this.extractSessionResults(session);

    // Update overview statistics
    this.updateOverviewStatistics(sessionResults);

    // Update category statistics
    this.updateCategoryStatistics(session.testType, sessionResults);

    // Store session data for trend analysis
    this.storeSessionDataForTrends(sessionData, sessionResults);
  }

  /**
   * Extract session results
   */
  extractSessionResults(session) {
    const results = {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      commands: [],
      workflows: [],
      executionTime: session.duration || 0,
      criticalFailures: 0
    };

    // Extract command results
    if (session.results && session.results.commands) {
      results.commands = session.results.commands;
      results.totalTests += session.results.commands.length;
      results.passedTests += session.results.commands.filter(c => c.exitCode === 0).length;
      results.failedTests += session.results.commands.filter(c => c.exitCode !== 0).length;
      results.criticalFailures += session.results.commands.filter(c => c.exitCode !== 0 && c.error && c.error.severity === 'critical').length;
    }

    // Extract workflow results
    if (session.results && session.results.workflows) {
      results.workflows = session.results.workflows;
      for (const workflow of session.results.workflows) {
        if (workflow.commands) {
          results.totalTests += workflow.commands.length;
          results.passedTests += workflow.commands.filter(c => c.exitCode === 0).length;
          results.failedTests += workflow.commands.filter(c => c.exitCode !== 0).length;
        }
      }
    }

    // Calculate success rate
    results.successRate = results.totalTests > 0 ? (results.passedTests / results.totalTests) * 100 : 0;

    return results;
  }

  /**
   * Update overview statistics
   */
  updateOverviewStatistics(sessionResults) {
    this.summaryData.overview.totalTests += sessionResults.totalTests;
    this.summaryData.overview.passedTests += sessionResults.passedTests;
    this.summaryData.overview.failedTests += sessionResults.failedTests;
    this.summaryData.overview.skippedTests += sessionResults.skippedTests;
  }

  /**
   * Update category statistics
   */
  updateCategoryStatistics(testType, sessionResults) {
    if (!this.summaryData.categories[testType]) {
      this.summaryData.categories[testType] = {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        skippedTests: 0,
        successRate: 0,
        sessions: 0,
        averageExecutionTime: 0,
        totalExecutionTime: 0,
        criticalFailures: 0,
        trends: {
          successRate: [],
          executionTime: []
        }
      };
    }

    const category = this.summaryData.categories[testType];
    category.totalTests += sessionResults.totalTests;
    category.passedTests += sessionResults.passedTests;
    category.failedTests += sessionResults.failedTests;
    category.skippedTests += sessionResults.skippedTests;
    category.sessions++;
    category.totalExecutionTime += sessionResults.executionTime;
    category.criticalFailures += sessionResults.criticalFailures;

    // Calculate success rate
    category.successRate = category.totalTests > 0 ? (category.passedTests / category.totalTests) * 100 : 0;
    category.averageExecutionTime = category.sessions > 0 ? category.totalExecutionTime / category.sessions : 0;
  }

  /**
   * Store session data for trends
   */
  storeSessionDataForTrends(sessionData, sessionResults) {
    // Store success rate trend
    this.summaryData.trends.successRate.push({
      timestamp: sessionData.startTime,
      value: sessionResults.successRate,
      testType: sessionData.testType
    });

    // Store execution time trend
    this.summaryData.trends.executionTime.push({
      timestamp: sessionData.startTime,
      value: sessionResults.executionTime,
      testType: sessionData.testType
    });

    // Store error count trend
    this.summaryData.trends.errorCount.push({
      timestamp: sessionData.startTime,
      value: sessionResults.failedTests,
      testType: sessionData.testType
    });
  }

  /**
   * Calculate overview statistics
   */
  async calculateOverviewStatistics() {
    this.log('Calculating overview statistics');

    const overview = this.summaryData.overview;

    // Calculate success rate
    overview.successRate = overview.totalTests > 0 ? (overview.passedTests / overview.totalTests) * 100 : 0;

    // Determine overall status
    if (overview.successRate >= 95) {
      overview.status = 'excellent';
    } else if (overview.successRate >= 85) {
      overview.status = 'good';
    } else if (overview.successRate >= 70) {
      overview.status = 'fair';
    } else {
      overview.status = 'needs_attention';
    }

    this.log('Overview statistics calculated');
  }

  /**
   * Analyze categories
   */
  async analyzeCategories() {
    this.log('Analyzing categories');

    for (const [categoryName, category] of Object.entries(this.summaryData.categories)) {
      // Calculate category-specific metrics
      category.reliabilityScore = this.calculateReliabilityScore(category);
      category.stability = this.calculateStability(category);
      category.trend = this.calculateCategoryTrend(categoryName);
    }

    this.log('Category analysis completed');
  }

  /**
   * Calculate reliability score
   */
  calculateReliabilityScore(category) {
    const successWeight = 0.6;
    const stabilityWeight = 0.2;
    const criticalFailureWeight = 0.2;

    const successScore = category.successRate / 100;
    const stabilityScore = category.sessions > 1 ? Math.min(1, category.passedTests / category.sessions) : 1;
    const criticalFailureScore = category.criticalFailures === 0 ? 1 : Math.max(0, 1 - (category.criticalFailures / category.totalTests));

    return (successScore * successWeight) + (stabilityScore * stabilityWeight) + (criticalFailureScore * criticalFailureWeight);
  }

  /**
   * Calculate stability
   */
  calculateStability(category) {
    if (category.sessions <= 1) return 1.0;

    // Simple stability calculation based on success rate consistency
    const successRates = this.summaryData.trends.successRate
      .filter(t => t.testType === categoryName)
      .map(t => t.value);

    if (successRates.length < 2) return 1.0;

    const mean = successRates.reduce((sum, rate) => sum + rate, 0) / successRates.length;
    const variance = successRates.reduce((sum, rate) => sum + Math.pow(rate - mean, 2), 0) / successRates.length;
    const standardDeviation = Math.sqrt(variance);

    // Lower standard deviation = higher stability
    return Math.max(0, 1 - (standardDeviation / 100));
  }

  /**
   * Calculate category trend
   */
  calculateCategoryTrend(categoryName) {
    const successRates = this.summaryData.trends.successRate
      .filter(t => t.testType === categoryName)
      .map(t => t.value)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    if (successRates.length < 2) return 'stable';

    const recent = successRates.slice(-3);
    const earlier = successRates.slice(0, Math.max(1, successRates.length - 3));
    const recentAvg = recent.reduce((sum, rate) => sum + rate, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, rate) => sum + rate, 0) / earlier.length;

    const change = recentAvg - earlierAvg;

    if (change > 5) return 'improving';
    if (change < -5) return 'declining';
    return 'stable';
  }

  /**
   * Calculate key metrics
   */
  async calculateKeyMetrics() {
    this.log('Calculating key metrics');

    const metrics = this.summaryData.keyMetrics;

    // Calculate execution time metrics
    const executionTimes = this.summaryData.trends.executionTime.map(t => t.value);
    if (executionTimes.length > 0) {
      metrics.totalExecutionTime = executionTimes.reduce((sum, time) => sum + time, 0);
      metrics.averageExecutionTime = metrics.totalExecutionTime / executionTimes.length;

      // Calculate median
      const sortedTimes = [...executionTimes].sort((a, b) => a - b);
      const mid = Math.floor(sortedTimes.length / 2);
      metrics.medianExecutionTime = sortedTimes.length % 2 === 0
        ? (sortedTimes[mid - 1] + sortedTimes[mid]) / 2
        : sortedTimes[mid];
    }

    // Calculate critical failures
    metrics.criticalFailures = Object.values(this.summaryData.categories)
      .reduce((sum, cat) => sum + cat.criticalFailures, 0);

    // Calculate flaky tests (tests with inconsistent results)
    metrics.flakyTests = this.calculateFlakyTests();

    // Calculate reliability score
    metrics.reliabilityScore = this.calculateOverallReliabilityScore();

    this.log('Key metrics calculated');
  }

  /**
   * Calculate flaky tests
   */
  calculateFlakyTests() {
    // Analyze test results to identify flaky tests
    // This is a simplified implementation
    const testResults = {};

    // Group test results by test name/identifier
    this.summaryData.trends.successRate.forEach(trend => {
      const key = `${trend.testType}_${trend.timestamp}`;
      if (!testResults[key]) {
        testResults[key] = [];
      }
      testResults[key].push(trend.value);
    });

    // Count tests with inconsistent results
    let flakyCount = 0;
    for (const results of Object.values(testResults)) {
      if (results.length > 1) {
        const variance = results.reduce((sum, val) => sum + Math.pow(val - (results.reduce((s, v) => s + v, 0) / results.length), 2), 0) / results.length;
        if (variance > 100) { // High variance indicates flakiness
          flakyCount++;
        }
      }
    }

    return flakyCount;
  }

  /**
   * Calculate overall reliability score
   */
  calculateOverallReliabilityScore() {
    const overview = this.summaryData.overview;
    const categories = Object.values(this.summaryData.categories);

    if (categories.length === 0) return 0;

    const avgReliability = categories.reduce((sum, cat) => sum + cat.reliabilityScore, 0) / categories.length;
    const successRateComponent = overview.successRate / 100;
    const criticalFailureComponent = Math.max(0, 1 - (this.summaryData.keyMetrics.criticalFailures / overview.totalTests));

    return (avgReliability * 0.5) + (successRateComponent * 0.3) + (criticalFailureComponent * 0.2);
  }

  /**
   * Generate trends
   */
  async generateTrends() {
    this.log('Generating trends');

    // Sort trends by timestamp
    const sortTrends = (trends) => trends.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    this.summaryData.trends.successRate = sortTrends(this.summaryData.trends.successRate);
    this.summaryData.trends.executionTime = sortTrends(this.summaryData.trends.executionTime);
    this.summaryData.trends.errorCount = sortTrends(this.summaryData.trends.errorCount);

    // Calculate trend directions
    this.summaryData.trends.overallTrend = this.calculateOverallTrend();

    this.log('Trends generated');
  }

  /**
   * Calculate overall trend
   */
  calculateOverallTrend() {
    const successRates = this.summaryData.trends.successRate.map(t => t.value);

    if (successRates.length < 3) return 'insufficient_data';

    const recent = successRates.slice(-3);
    const earlier = successRates.slice(0, Math.max(1, successRates.length - 3));
    const recentAvg = recent.reduce((sum, rate) => sum + rate, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, rate) => sum + rate, 0) / earlier.length;

    const change = recentAvg - earlierAvg;

    if (change > 3) return 'improving';
    if (change < -3) return 'declining';
    return 'stable';
  }

  /**
   * Generate insights
   */
  async generateInsights() {
    this.log('Generating insights');

    const insights = [];

    // Success rate insights
    const overview = this.summaryData.overview;
    if (overview.successRate >= 95) {
      insights.push({
        type: 'success',
        message: `Excellent success rate of ${overview.successRate.toFixed(1)}% across all tests`,
        impact: 'positive',
        confidence: 'high'
      });
    } else if (overview.successRate < 70) {
      insights.push({
        type: 'warning',
        message: `Low success rate of ${overview.successRate.toFixed(1)}% requires immediate attention`,
        impact: 'negative',
        confidence: 'high'
      });
    }

    // Category-specific insights
    for (const [categoryName, category] of Object.entries(this.summaryData.categories)) {
      if (category.successRate < 80) {
        insights.push({
          type: 'warning',
          message: `${categoryName} category has low success rate (${category.successRate.toFixed(1)}%)`,
          impact: 'negative',
          confidence: 'medium',
          category: categoryName
        });
      }

      if (category.trend === 'declining') {
        insights.push({
          type: 'warning',
          message: `${categoryName} category is showing declining performance`,
          impact: 'negative',
          confidence: 'medium',
          category: categoryName
        });
      }

      if (category.reliabilityScore < 0.7) {
        insights.push({
          type: 'warning',
          message: `${categoryName} category has low reliability score (${(category.reliabilityScore * 100).toFixed(1)}%)`,
          impact: 'negative',
          confidence: 'medium',
          category: categoryName
        });
      }
    }

    // Performance insights
    const metrics = this.summaryData.keyMetrics;
    if (metrics.averageExecutionTime > 30000) { // 30 seconds
      insights.push({
        type: 'warning',
        message: `High average execution time (${(metrics.averageExecutionTime / 1000).toFixed(1)}s) may impact productivity`,
        impact: 'negative',
        confidence: 'medium'
      });
    }

    // Trend insights
    if (this.summaryData.trends.overallTrend === 'improving') {
      insights.push({
        type: 'success',
        message: 'Overall test performance is showing positive improvement trends',
        impact: 'positive',
        confidence: 'medium'
      });
    } else if (this.summaryData.trends.overallTrend === 'declining') {
      insights.push({
        type: 'warning',
        message: 'Overall test performance is showing declining trends',
        impact: 'negative',
        confidence: 'medium'
      });
    }

    this.summaryData.insights = insights;
    this.log('Insights generated');
  }

  /**
   * Generate recommendations
   */
  async generateRecommendations() {
    this.log('Generating recommendations');

    const recommendations = [];
    const overview = this.summaryData.overview;
    const metrics = this.summaryData.keyMetrics;

    // Success rate recommendations
    if (overview.successRate < 85) {
      recommendations.push({
        priority: 'high',
        category: 'improvement',
        issue: `Low overall success rate (${overview.successRate.toFixed(1)}%)`,
        recommendation: 'Focus on fixing failing tests and improving test reliability',
        impact: 'high'
      });
    }

    // Critical failure recommendations
    if (metrics.criticalFailures > 0) {
      recommendations.push({
        priority: 'high',
        category: 'stability',
        issue: `${metrics.criticalFailures} critical failures detected`,
        recommendation: 'Address critical failures immediately to prevent production issues',
        impact: 'high'
      });
    }

    // Performance recommendations
    if (metrics.averageExecutionTime > 20000) { // 20 seconds
      recommendations.push({
        priority: 'medium',
        category: 'performance',
        issue: `Slow average execution time (${(metrics.averageExecutionTime / 1000).toFixed(1)}s)`,
        recommendation: 'Optimize test performance and consider parallel execution',
        impact: 'medium'
      });
    }

    // Flaky test recommendations
    if (metrics.flakyTests > 0) {
      recommendations.push({
        priority: 'medium',
        category: 'reliability',
        issue: `${metrics.flakyTests} flaky tests detected`,
        recommendation: 'Investigate and fix flaky tests to improve reliability',
        impact: 'medium'
      });
    }

    // Category-specific recommendations
    for (const [categoryName, category] of Object.entries(this.summaryData.categories)) {
      if (category.reliabilityScore < 0.7) {
        recommendations.push({
          priority: 'medium',
          category: 'category_improvement',
          issue: `${categoryName} category has low reliability (${(category.reliabilityScore * 100).toFixed(1)}%)`,
          recommendation: `Focus on improving ${categoryName} test reliability and stability`,
          impact: 'medium'
        });
      }
    }

    // Trend-based recommendations
    if (this.summaryData.trends.overallTrend === 'declining') {
      recommendations.push({
        priority: 'medium',
        category: 'trend_improvement',
        issue: 'Declining performance trends detected',
        recommendation: 'Investigate root causes of performance decline and implement corrective actions',
        impact: 'medium'
      });
    }

    this.summaryData.recommendations = recommendations;
    this.log('Recommendations generated');
  }

  /**
   * Generate executive summary
   */
  async generateExecutiveSummary() {
    this.log('Generating executive summary');

    const overview = this.summaryData.overview;
    const metrics = this.summaryData.keyMetrics;
    const trends = this.summaryData.trends;

    let summary = `Test execution summary for the period ${new Date(this.summaryData.period.start).toLocaleDateString()} to ${new Date(this.summaryData.period.end).toLocaleDateString()}:\n\n`;

    summary += `• Overall success rate: ${overview.successRate.toFixed(1)}% (${overview.passedTests}/${overview.totalTests} tests passed)\n`;
    summary += `• Overall status: ${overview.status.replace('_', ' ').toUpperCase()}\n`;
    summary += `• Total execution time: ${(metrics.totalExecutionTime / 1000 / 60).toFixed(1)} minutes\n`;
    summary += `• Average test time: ${(metrics.averageExecutionTime / 1000).toFixed(1)} seconds\n`;
    summary += `• Critical failures: ${metrics.criticalFailures}\n`;
    summary += `• Overall reliability score: ${(metrics.reliabilityScore * 100).toFixed(1)}%\n\n`;

    // Add trend information
    if (trends.overallTrend && trends.overallTrend !== 'insufficient_data') {
      summary += `Performance trend: ${trends.overallTrend.replace('_', ' ')}\n\n`;
    }

    // Add key insights
    const criticalInsights = this.summaryData.insights.filter(i => i.impact === 'negative');
    if (criticalInsights.length > 0) {
      summary += `Key concerns:\n`;
      criticalInsights.slice(0, 3).forEach(insight => {
        summary += `• ${insight.message}\n`;
      });
      summary += '\n';
    }

    // Add key recommendations
    const highPriorityRecs = this.summaryData.recommendations.filter(r => r.priority === 'high');
    if (highPriorityRecs.length > 0) {
      summary += `Priority recommendations:\n`;
      highPriorityRecs.slice(0, 3).forEach(rec => {
        summary += `• ${rec.recommendation}\n`;
      });
    }

    this.summaryData.executiveSummary = summary;
    this.log('Executive summary generated');
  }

  /**
   * Generate reports in all formats
   */
  async generateReports() {
    this.log('Generating reports in all formats');

    const reports = {};

    // Generate JSON report
    if (this.formats.includes('json')) {
      reports.json = await this.generateJsonReport();
    }

    // Generate HTML report
    if (this.formats.includes('html')) {
      reports.html = await this.generateHtmlReport();
    }

    // Generate Markdown report
    if (this.formats.includes('markdown')) {
      reports.markdown = await this.generateMarkdownReport();
    }

    // Generate TXT report
    if (this.formats.includes('txt')) {
      reports.txt = await this.generateTxtReport();
    }

    this.log(`Generated reports in ${Object.keys(reports).length} formats`);
    return reports;
  }

  /**
   * Generate JSON report
   */
  async generateJsonReport() {
    const report = {
      metadata: {
        generatedAt: this.summaryData.generatedAt,
        sessionId: this.sessionId,
        generator: 'SummaryReportGenerator',
        version: '1.0.0'
      },
      data: this.summaryData
    };

    const reportPath = path.join(this.outputDir, 'json', 'summary-report.json');
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    this.log(`JSON report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate HTML report
   */
  async generateHtmlReport() {
    const html = this.generateHtmlContent();

    const reportPath = path.join(this.outputDir, 'html', 'summary-report.html');
    await fs.writeFile(reportPath, html);

    this.log(`HTML report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate HTML content
   */
  generateHtmlContent() {
    const overview = this.summaryData.overview;
    const metrics = this.summaryData.keyMetrics;
    const trends = this.summaryData.trends;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Summary Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #007bff; }
        .status-${overview.status} { padding: 15px; border-radius: 5px; margin-bottom: 20px; text-align: center; font-weight: bold; font-size: 18px; }
        .status-excellent { background-color: #d4edda; color: #155724; }
        .status-good { background-color: #d1ecf1; color: #0c5460; }
        .status-fair { background-color: #fff3cd; color: #856404; }
        .status-needs_attention { background-color: #f8d7da; color: #721c24; }
        .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 30px; }
        .metric-card { background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff; text-align: center; }
        .metric-value { font-size: 24px; font-weight: bold; color: #007bff; margin: 5px 0; }
        .metric-label { font-size: 14px; color: #666; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; margin-bottom: 20px; }
        .category-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 15px; }
        .category-card { background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745; }
        .category-card.warning { border-left-color: #ffc107; }
        .category-card.danger { border-left-color: #dc3545; }
        .category-name { font-weight: bold; margin-bottom: 10px; }
        .trend-indicator { display: inline-block; padding: 3px 8px; border-radius: 3px; font-size: 12px; font-weight: bold; }
        .trend-improving { background-color: #d4edda; color: #155724; }
        .trend-declining { background-color: #f8d7da; color: #721c24; }
        .trend-stable { background-color: #d1ecf1; color: #0c5460; }
        .insight { background: #e9ecef; padding: 10px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #17a2b8; }
        .insight.warning { border-left-color: #ffc107; }
        .insight.success { border-left-color: #28a745; }
        .recommendation { background: #f8f9fa; padding: 12px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #007bff; }
        .priority-high { border-left-color: #dc3545; }
        .priority-medium { border-left-color: #ffc107; }
        .priority-low { border-left-color: #28a745; }
        .executive-summary { background: #e7f3ff; padding: 20px; border-radius: 5px; border-left: 4px solid #007bff; white-space: pre-line; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Test Summary Report</h1>
            <p>Generated on ${new Date(this.summaryData.generatedAt).toLocaleString()}</p>
            <p>Period: ${new Date(this.summaryData.period.start).toLocaleDateString()} - ${new Date(this.summaryData.period.end).toLocaleDateString()}</p>
        </div>

        <div class="status-${overview.status}">
            Overall Status: ${overview.status.replace('_', ' ').toUpperCase()}
        </div>

        <div class="section">
            <h2>Overview</h2>
            <div class="metrics">
                <div class="metric-card">
                    <div class="metric-value">${overview.successRate.toFixed(1)}%</div>
                    <div class="metric-label">Success Rate</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${overview.passedTests}</div>
                    <div class="metric-label">Tests Passed</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${overview.failedTests}</div>
                    <div class="metric-label">Tests Failed</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${(metrics.averageExecutionTime / 1000).toFixed(1)}s</div>
                    <div class="metric-label">Avg Test Time</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${(metrics.reliabilityScore * 100).toFixed(1)}%</div>
                    <div class="metric-label">Reliability Score</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${metrics.criticalFailures}</div>
                    <div class="metric-label">Critical Failures</div>
                </div>
            </div>
        </div>

        <div class="section">
            <h2>Category Performance</h2>
            <div class="category-grid">
                ${Object.entries(this.summaryData.categories).map(([name, cat]) => `
                    <div class="category-card ${cat.successRate < 80 ? 'warning' : cat.successRate < 90 ? '' : ''} ${cat.successRate < 70 ? 'danger' : ''}">
                        <div class="category-name">${name.replace('_', ' ').toUpperCase()}</div>
                        <div>Success Rate: <strong>${cat.successRate.toFixed(1)}%</strong></div>
                        <div>Tests: <strong>${cat.passedTests}/${cat.totalTests}</strong></div>
                        <div>Reliability: <strong>${(cat.reliabilityScore * 100).toFixed(1)}%</strong></div>
                        <div>Trend: <span class="trend-indicator trend-${cat.trend}">${cat.trend.replace('_', ' ')}</span></div>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="section">
            <h2>Key Insights</h2>
            ${this.summaryData.insights.map(insight => `
                <div class="insight ${insight.type}">
                    <strong>${insight.type.toUpperCase()}:</strong> ${insight.message}
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>Recommendations</h2>
            ${this.summaryData.recommendations.map(rec => `
                <div class="recommendation priority-${rec.priority}">
                    <strong>${rec.priority.toUpperCase()}:</strong> ${rec.recommendation}
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>Executive Summary</h2>
            <div class="executive-summary">
                ${this.summaryData.executiveSummary}
            </div>
        </div>

        <div class="footer">
            <p>Report generated by Summary Report Generator v1.0.0</p>
            <p>Session ID: ${this.sessionId}</p>
        </div>
    </div>
</body>
</html>`;
  }

  /**
   * Generate Markdown report
   */
  async generateMarkdownReport() {
    const overview = this.summaryData.overview;
    const metrics = this.summaryData.keyMetrics;

    const markdown = `# Test Summary Report

**Generated on:** ${new Date(this.summaryData.generatedAt).toLocaleString()}
**Period:** ${new Date(this.summaryData.period.start).toLocaleDateString()} - ${new Date(this.summaryData.period.end).toLocaleDateString()}
**Session ID:** ${this.sessionId}

## Overview

| Metric | Value |
|--------|-------|
| Overall Status | ${overview.status.replace('_', ' ').toUpperCase()} |
| Success Rate | ${overview.successRate.toFixed(1)}% |
| Tests Passed | ${overview.passedTests} |
| Tests Failed | ${overview.failedTests} |
| Average Test Time | ${(metrics.averageExecutionTime / 1000).toFixed(1)}s |
| Reliability Score | ${(metrics.reliabilityScore * 100).toFixed(1)}% |
| Critical Failures | ${metrics.criticalFailures} |

## Category Performance

${Object.entries(this.summaryData.categories).map(([name, cat]) => `
### ${name.replace('_', ' ').toUpperCase()}

- **Success Rate:** ${cat.successRate.toFixed(1)}% (${cat.passedTests}/${cat.totalTests})
- **Reliability Score:** ${(cat.reliabilityScore * 100).toFixed(1)}%
- **Trend:** ${cat.trend.replace('_', ' ')}
- **Sessions:** ${cat.sessions}
`).join('')}

## Key Insights

${this.summaryData.insights.map(insight => `
- **${insight.type.toUpperCase()}:** ${insight.message}
`).join('')}

## Recommendations

${this.summaryData.recommendations.map(rec => `
### ${rec.priority.toUpperCase()}
- **Issue:** ${rec.issue}
- **Recommendation:** ${rec.recommendation}
`).join('')}

## Executive Summary

${this.summaryData.executiveSummary}

---

*Report generated by Summary Report Generator v1.0.0*
*Session ID: ${this.sessionId}*
`;

    const reportPath = path.join(this.outputDir, 'markdown', 'summary-report.md');
    await fs.writeFile(reportPath, markdown);

    this.log(`Markdown report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate TXT report
   */
  async generateTxtReport() {
    const overview = this.summaryData.overview;
    const metrics = this.summaryData.keyMetrics;

    const txt = `TEST SUMMARY REPORT
====================

Generated: ${new Date(this.summaryData.generatedAt).toLocaleString()}
Period: ${new Date(this.summaryData.period.start).toLocaleDateString()} - ${new Date(this.summaryData.period.end).toLocaleDateString()}
Session ID: ${this.sessionId}

OVERVIEW
--------
Overall Status: ${overview.status.replace('_', ' ').toUpperCase()}
Success Rate: ${overview.successRate.toFixed(1)}%
Tests Passed: ${overview.passedTests}
Tests Failed: ${overview.failedTests}
Average Test Time: ${(metrics.averageExecutionTime / 1000).toFixed(1)}s
Reliability Score: ${(metrics.reliabilityScore * 100).toFixed(1)}%
Critical Failures: ${metrics.criticalFailures}

CATEGORY PERFORMANCE
--------------------

${Object.entries(this.summaryData.categories).map(([name, cat]) => `
${name.replace('_', ' ').toUpperCase()}
  Success Rate: ${cat.successRate.toFixed(1)}% (${cat.passedTests}/${cat.totalTests})
  Reliability Score: ${(cat.reliabilityScore * 100).toFixed(1)}%
  Trend: ${cat.trend.replace('_', ' ')}
  Sessions: ${cat.sessions}
`).join('')}

KEY INSIGHTS
------------

${this.summaryData.insights.map(insight => `${insight.type.toUpperCase()}: ${insight.message}`).join('\n')}

RECOMMENDATIONS
---------------

${this.summaryData.recommendations.map(rec => `${rec.priority.toUpperCase()}: ${rec.recommendation}`).join('\n')}

EXECUTIVE SUMMARY
-----------------

${this.summaryData.executiveSummary}

---
Report generated by Summary Report Generator v1.0.0
Session ID: ${this.sessionId}
`;

    const reportPath = path.join(this.outputDir, 'txt', 'summary-report.txt');
    await fs.writeFile(reportPath, txt);

    this.log(`TXT report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Get summary data
   */
  getSummaryData() {
    return this.summaryData;
  }

  /**
   * Get overview statistics
   */
  getOverview() {
    return this.summaryData.overview;
  }

  /**
   * Get category performance
   */
  getCategories() {
    return this.summaryData.categories;
  }

  /**
   * Get key metrics
   */
  getKeyMetrics() {
    return this.summaryData.keyMetrics;
  }

  /**
   * Get insights
   */
  getInsights() {
    return this.summaryData.insights;
  }

  /**
   * Get recommendations
   */
  getRecommendations() {
    return this.summaryData.recommendations;
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [SummaryReportGenerator] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Generate success/failure summary with statistics
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Report generation results
 */
export async function generateSuccessFailureSummary(options = {}) {
  const generator = new SummaryReportGenerator(options);
  return await generator.generate();
}