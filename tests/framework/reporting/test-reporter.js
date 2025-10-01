/**
 * Comprehensive Test Reporting System
 * Phase 3.9 - Task T061
 *
 * Provides detailed test reporting with multiple output formats,
 * real-time reporting, and comprehensive analysis capabilities.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Test Result Types
 */
export const TestResultType = {
  PASS: 'pass',
  FAIL: 'fail',
  SKIP: 'skip',
  PENDING: 'pending',
  TIMEOUT: 'timeout',
  ERROR: 'error'
};

/**
 * Report Formats
 */
export const ReportFormat = {
  CONSOLE: 'console',
  HTML: 'html',
  JSON: 'json',
  XML: 'xml',
  MARKDOWN: 'markdown',
  JUNIT: 'junit'
};

/**
 * Test Severity Levels
 */
export const TestSeverity = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

/**
 * Test Category Types
 */
export const TestCategory = {
  UNIT: 'unit',
  INTEGRATION: 'integration',
  E2E: 'e2e',
  PERFORMANCE: 'performance',
  SECURITY: 'security',
  CONTRACT: 'contract'
};

/**
 * Test Result Structure
 */
export class TestResult {
  constructor({
    id,
    name,
    category,
    type,
    severity = TestSeverity.MEDIUM,
    duration = 0,
    startTime,
    endTime,
    error = null,
    stackTrace = null,
    metadata = {},
    tags = [],
    description = '',
    file = '',
    line = 0,
    column = 0,
    screenshots = [],
    logs = [],
    metrics = {},
    assertions = [],
    dependencies = [],
    environment = {},
    config = {}
  }) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.type = type;
    this.severity = severity;
    this.duration = duration;
    this.startTime = startTime;
    this.endTime = endTime;
    this.error = error;
    this.stackTrace = stackTrace;
    this.metadata = metadata;
    this.tags = tags;
    this.description = description;
    this.file = file;
    this.line = line;
    this.column = column;
    this.screenshots = screenshots;
    this.logs = logs;
    this.metrics = metrics;
    this.assertions = assertions;
    this.dependencies = dependencies;
    this.environment = environment;
    this.config = config;
  }

  isPassed() {
    return this.type === TestResultType.PASS;
  }

  isFailed() {
    return this.type === TestResultType.FAIL || this.type === TestResultType.ERROR;
  }

  isSkipped() {
    return this.type === TestResultType.SKIP;
  }

  hasError() {
    return this.type === TestResultType.ERROR;
  }

  getExecutionTime() {
    return this.duration;
  }

  getFailureReason() {
    return this.error;
  }

  getFailureDetails() {
    return {
      error: this.error,
      stackTrace: this.stackTrace,
      file: this.file,
      line: this.line,
      column: this.column
    };
  }
}

/**
 * Test Suite Structure
 */
export class TestSuite {
  constructor({
    id,
    name,
    description = '',
    category,
    file = '',
    startTime,
    endTime,
    results = [],
    setupError = null,
    teardownError = null,
    metadata = {},
    tags = [],
    config = {},
    environment = {}
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.category = category;
    this.file = file;
    this.startTime = startTime;
    this.endTime = endTime;
    this.results = results;
    this.setupError = setupError;
    this.teardownError = teardownError;
    this.metadata = metadata;
    this.tags = tags;
    this.config = config;
    this.environment = environment;
  }

  addResult(result) {
    this.results.push(result);
  }

  getResults() {
    return this.results;
  }

  getPassedTests() {
    return this.results.filter(r => r.isPassed());
  }

  getFailedTests() {
    return this.results.filter(r => r.isFailed());
  }

  getSkippedTests() {
    return this.results.filter(r => r.isSkipped());
  }

  getTestCount() {
    return this.results.length;
  }

  getPassedCount() {
    return this.getPassedTests().length;
  }

  getFailedCount() {
    return this.getFailedTests().length;
  }

  getSkippedCount() {
    return this.getSkippedTests().length;
  }

  getSuccessRate() {
    if (this.getTestCount() === 0) return 0;
    return (this.getPassedCount() / this.getTestCount()) * 100;
  }

  getDuration() {
    if (!this.startTime || !this.endTime) return 0;
    return this.endTime - this.startTime;
  }

  getAverageDuration() {
    if (this.getTestCount() === 0) return 0;
    const totalDuration = this.results.reduce((sum, r) => sum + r.getExecutionTime(), 0);
    return totalDuration / this.getTestCount();
  }
}

/**
 * Test Run Structure
 */
export class TestRun {
  constructor({
    id,
    name = '',
    description = '',
    startTime,
    endTime,
    suites = [],
    metadata = {},
    tags = [],
    config = {},
    environment = {},
    systemInfo = {}
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.startTime = startTime;
    this.endTime = endTime;
    this.suites = suites;
    this.metadata = metadata;
    this.tags = tags;
    this.config = config;
    this.environment = environment;
    this.systemInfo = systemInfo;
  }

  addSuite(suite) {
    this.suites.push(suite);
  }

  getSuites() {
    return this.suites;
  }

  getAllResults() {
    return this.suites.flatMap(suite => suite.getResults());
  }

  getPassedTests() {
    return this.getAllResults().filter(r => r.isPassed());
  }

  getFailedTests() {
    return this.getAllResults().filter(r => r.isFailed());
  }

  getSkippedTests() {
    return this.getAllResults().filter(r => r.isSkipped());
  }

  getTotalTestCount() {
    return this.getAllResults().length;
  }

  getTotalPassedCount() {
    return this.getPassedTests().length;
  }

  getTotalFailedCount() {
    return this.getFailedTests().length;
  }

  getTotalSkippedCount() {
    return this.getSkippedTests().length;
  }

  getOverallSuccessRate() {
    if (this.getTotalTestCount() === 0) return 0;
    return (this.getTotalPassedCount() / this.getTotalTestCount()) * 100;
  }

  getDuration() {
    if (!this.startTime || !this.endTime) return 0;
    return this.endTime - this.startTime;
  }

  getTestsByCategory() {
    const categories = {};
    this.getAllResults().forEach(result => {
      if (!categories[result.category]) {
        categories[result.category] = [];
      }
      categories[result.category].push(result);
    });
    return categories;
  }

  getTestsBySeverity() {
    const severities = {};
    this.getAllResults().forEach(result => {
      if (!severities[result.severity]) {
        severities[result.severity] = [];
      }
      severities[result.severity].push(result);
    });
    return severities;
  }

  getTestsByTag() {
    const tags = {};
    this.getAllResults().forEach(result => {
      result.tags.forEach(tag => {
        if (!tags[tag]) {
          tags[tag] = [];
        }
        tags[tag].push(result);
      });
    });
    return tags;
  }

  getCriticalFailures() {
    return this.getFailedTests().filter(r => r.severity === TestSeverity.CRITICAL);
  }

  getHighPriorityFailures() {
    return this.getFailedTests().filter(r => r.severity === TestSeverity.HIGH);
  }

  getPerformanceMetrics() {
    const results = this.getAllResults();
    const durations = results.map(r => r.getExecutionTime());

    return {
      totalTests: results.length,
      totalDuration: this.getDuration(),
      averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length || 0,
      maxDuration: Math.max(...durations) || 0,
      minDuration: Math.min(...durations) || 0,
      medianDuration: this.calculateMedian(durations),
      p95Duration: this.calculatePercentile(durations, 95),
      p99Duration: this.calculatePercentile(durations, 99)
    };
  }

  calculateMedian(arr) {
    if (arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  calculatePercentile(arr, percentile) {
    if (arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }
}

/**
 * Test Reporter Class
 */
export class TestReporter {
  constructor({
    outputDir = './test-reports',
    formats = [ReportFormat.CONSOLE, ReportFormat.JSON, ReportFormat.HTML],
    includeScreenshots = true,
    includeLogs = true,
    includeMetrics = true,
    includeStackTrace = true,
    includeEnvironment = true,
    includeSystemInfo = true,
    realTimeReporting = true,
    verbose = false,
    theme = 'default'
  } = {}) {
    this.outputDir = outputDir;
    this.formats = formats;
    this.includeScreenshots = includeScreenshots;
    this.includeLogs = includeLogs;
    this.includeMetrics = includeMetrics;
    this.includeStackTrace = includeStackTrace;
    this.includeEnvironment = includeEnvironment;
    this.includeSystemInfo = includeSystemInfo;
    this.realTimeReporting = realTimeReporting;
    this.verbose = verbose;
    this.theme = theme;
    this.currentRun = null;
    this.reporters = new Map();

    this.initializeReporters();
  }

  async initializeReporters() {
    // Initialize console reporter
    this.reporters.set(ReportFormat.CONSOLE, new ConsoleReporter({
      verbose: this.verbose,
      theme: this.theme
    }));

    // Initialize JSON reporter
    this.reporters.set(ReportFormat.JSON, new JsonReporter({
      outputDir: this.outputDir,
      includeScreenshots: this.includeScreenshots,
      includeLogs: this.includeLogs,
      includeMetrics: this.includeMetrics,
      includeStackTrace: this.includeStackTrace
    }));

    // Initialize HTML reporter
    this.reporters.set(ReportFormat.HTML, new HtmlReporter({
      outputDir: this.outputDir,
      includeScreenshots: this.includeScreenshots,
      includeLogs: this.includeLogs,
      includeMetrics: this.includeMetrics,
      theme: this.theme
    }));

    // Initialize other reporters as needed
    if (this.formats.includes(ReportFormat.MARKDOWN)) {
      this.reporters.set(ReportFormat.MARKDOWN, new MarkdownReporter({
        outputDir: this.outputDir,
        includeMetrics: this.includeMetrics
      }));
    }

    if (this.formats.includes(ReportFormat.JUNIT)) {
      this.reporters.set(ReportFormat.JUNIT, new JUnitReporter({
        outputDir: this.outputDir
      }));
    }

    if (this.formats.includes(ReportFormat.XML)) {
      this.reporters.set(ReportFormat.XML, new XmlReporter({
        outputDir: this.outputDir
      }));
    }
  }

  async startTestRun({
    id,
    name,
    description,
    config,
    environment,
    systemInfo
  }) {
    this.currentRun = new TestRun({
      id,
      name,
      description,
      startTime: Date.now(),
      config,
      environment,
      systemInfo
    });

    // Report test run start
    for (const [format, reporter] of this.reporters) {
      if (this.formats.includes(format)) {
        await reporter.reportTestRunStart(this.currentRun);
      }
    }

    return this.currentRun;
  }

  async startTestSuite({
    id,
    name,
    description,
    category,
    file,
    config,
    environment
  }) {
    if (!this.currentRun) {
      throw new Error('Test run not started');
    }

    const suite = new TestSuite({
      id,
      name,
      description,
      category,
      file,
      startTime: Date.now(),
      config,
      environment
    });

    // Report test suite start
    for (const [format, reporter] of this.reporters) {
      if (this.formats.includes(format)) {
        await reporter.reportTestSuiteStart(suite);
      }
    }

    return suite;
  }

  async reportTestResult(result) {
    if (!this.currentRun) {
      throw new Error('Test run not started');
    }

    // Report test result
    for (const [format, reporter] of this.reporters) {
      if (this.formats.includes(format)) {
        await reporter.reportTestResult(result);
      }
    }

    // Real-time reporting
    if (this.realTimeReporting) {
      await this.reportRealTimeResult(result);
    }
  }

  async endTestSuite(suite) {
    suite.endTime = Date.now();

    // Report test suite end
    for (const [format, reporter] of this.reporters) {
      if (this.formats.includes(format)) {
        await reporter.reportTestSuiteEnd(suite);
      }
    }

    this.currentRun.addSuite(suite);
    return suite;
  }

  async endTestRun() {
    if (!this.currentRun) {
      throw new Error('Test run not started');
    }

    this.currentRun.endTime = Date.now();

    // Generate reports
    const reports = [];
    for (const [format, reporter] of this.reporters) {
      if (this.formats.includes(format)) {
        const report = await reporter.generateReport(this.currentRun);
        reports.push({ format, report });
      }
    }

    // Generate summary report
    const summary = this.generateSummary(this.currentRun);

    return {
      testRun: this.currentRun,
      reports,
      summary
    };
  }

  generateSummary(testRun) {
    const performance = testRun.getPerformanceMetrics();
    const criticalFailures = testRun.getCriticalFailures();
    const highPriorityFailures = testRun.getHighPriorityFailures();

    return {
      overall: {
        totalTests: testRun.getTotalTestCount(),
        passed: testRun.getTotalPassedCount(),
        failed: testRun.getTotalFailedCount(),
        skipped: testRun.getTotalSkippedCount(),
        successRate: testRun.getOverallSuccessRate(),
        duration: testRun.getDuration()
      },
      performance: {
        totalDuration: performance.totalDuration,
        averageDuration: performance.averageDuration,
        maxDuration: performance.maxDuration,
        p95Duration: performance.p95Duration,
        p99Duration: performance.p99Duration
      },
      quality: {
        criticalFailures: criticalFailures.length,
        highPriorityFailures: highPriorityFailures.length,
        failureRate: testRun.getTotalFailedCount() / testRun.getTotalTestCount() * 100
      },
      categories: Object.entries(testRun.getTestsByCategory()).map(([category, tests]) => ({
        category,
        count: tests.length,
        passed: tests.filter(t => t.isPassed()).length,
        failed: tests.filter(t => t.isFailed()).length,
        successRate: (tests.filter(t => t.isPassed()).length / tests.length) * 100
      })),
      severities: Object.entries(testRun.getTestsBySeverity()).map(([severity, tests]) => ({
        severity,
        count: tests.length,
        passed: tests.filter(t => t.isPassed()).length,
        failed: tests.filter(t => t.isFailed()).length
      })),
      recommendations: this.generateRecommendations(testRun)
    };
  }

  generateRecommendations(testRun) {
    const recommendations = [];

    const failureRate = testRun.getTotalFailedCount() / testRun.getTotalTestCount();
    if (failureRate > 0.1) {
      recommendations.push({
        type: 'high_failure_rate',
        priority: 'high',
        message: `High failure rate detected: ${(failureRate * 100).toFixed(1)}%. Consider reviewing test stability and environment setup.`
      });
    }

    const criticalFailures = testRun.getCriticalFailures();
    if (criticalFailures.length > 0) {
      recommendations.push({
        type: 'critical_failures',
        priority: 'critical',
        message: `${criticalFailures.length} critical test failures detected. Immediate attention required.`
      });
    }

    const performance = testRun.getPerformanceMetrics();
    if (performance.p99Duration > 5000) {
      recommendations.push({
        type: 'slow_tests',
        priority: 'medium',
        message: `Slow tests detected (99th percentile: ${performance.p99Duration}ms). Consider optimizing test performance.`
      });
    }

    const skippedTests = testRun.getTotalSkippedCount();
    const totalTests = testRun.getTotalTestCount();
    if (skippedTests / totalTests > 0.2) {
      recommendations.push({
        type: 'many_skipped',
        priority: 'low',
        message: `High number of skipped tests: ${skippedTests}/${totalTests}. Consider reviewing test coverage.`
      });
    }

    return recommendations;
  }

  async reportRealTimeResult(result) {
    // Console output for real-time results
    const status = result.type === TestResultType.PASS ? '✓' :
                   result.type === TestResultType.FAIL ? '✗' :
                   result.type === TestResultType.SKIP ? '○' : '?';

    const duration = result.getExecutionTime();
    const durationStr = duration > 1000 ? `${(duration / 1000).toFixed(1)}s` : `${duration}ms`;

    console.log(`${status} ${result.name} (${durationStr})`);

    if (result.isFailed() && this.verbose) {
      console.log(`  Error: ${result.getFailureReason()}`);
      if (this.includeStackTrace && result.stackTrace) {
        console.log(`  Stack: ${result.stackTrace}`);
      }
    }
  }
}

/**
 * Console Reporter
 */
class ConsoleReporter {
  constructor({ verbose = false, theme = 'default' } = {}) {
    this.verbose = verbose;
    this.theme = theme;
    this.colors = this.getThemeColors(theme);
  }

  getThemeColors(theme) {
    const themes = {
      default: {
        success: '\x1b[32m',
        error: '\x1b[31m',
        warning: '\x1b[33m',
        info: '\x1b[36m',
        reset: '\x1b[0m',
        bold: '\x1b[1m'
      },
      minimal: {
        success: '',
        error: '',
        warning: '',
        info: '',
        reset: '',
        bold: ''
      }
    };
    return themes[theme] || themes.default;
  }

  async reportTestRunStart(testRun) {
    console.log(this.colors.info + this.colors.bold + '=== Test Run Started ===' + this.colors.reset);
    console.log(`Run ID: ${testRun.id}`);
    console.log(`Name: ${testRun.name}`);
    console.log(`Start Time: ${new Date(testRun.startTime).toISOString()}`);
    console.log('');
  }

  async reportTestSuiteStart(suite) {
    console.log(this.colors.info + `=== Suite: ${suite.name} ===` + this.colors.reset);
    console.log(`Category: ${suite.category}`);
    console.log(`File: ${suite.file}`);
    console.log('');
  }

  async reportTestResult(result) {
    const status = result.type === TestResultType.PASS ? this.colors.success + '✓' :
                   result.type === TestResultType.FAIL ? this.colors.error + '✗' :
                   result.type === TestResultType.SKIP ? this.colors.warning + '○' :
                   this.colors.info + '?';

    const duration = result.getExecutionTime();
    const durationStr = duration > 1000 ? `${(duration / 1000).toFixed(1)}s` : `${duration}ms`;

    console.log(`${status} ${result.name} (${durationStr})${this.colors.reset}`);

    if (result.isFailed() && this.verbose) {
      console.log(`  ${this.colors.error}Error: ${result.getFailureReason()}${this.colors.reset}`);
      if (result.stackTrace) {
        console.log(`  ${this.colors.error}Stack: ${result.stackTrace}${this.colors.reset}`);
      }
    }
  }

  async reportTestSuiteEnd(suite) {
    const duration = suite.getDuration();
    const durationStr = duration > 1000 ? `${(duration / 1000).toFixed(1)}s` : `${duration}ms`;

    console.log('');
    console.log(this.colors.info + `=== Suite Completed: ${suite.name} ===` + this.colors.reset);
    console.log(`Results: ${suite.getPassedCount()} passed, ${suite.getFailedCount()} failed, ${suite.getSkippedCount()} skipped`);
    console.log(`Duration: ${durationStr}`);
    console.log(`Success Rate: ${suite.getSuccessRate().toFixed(1)}%`);
    console.log('');
  }

  async generateReport(testRun) {
    const duration = testRun.getDuration();
    const durationStr = duration > 1000 ? `${(duration / 1000).toFixed(1)}s` : `${duration}ms`;

    console.log(this.colors.bold + this.colors.info + '=== Test Run Summary ===' + this.colors.reset);
    console.log(`Total Tests: ${testRun.getTotalTestCount()}`);
    console.log(`Passed: ${this.colors.success + testRun.getTotalPassedCount() + this.colors.reset}`);
    console.log(`Failed: ${this.colors.error + testRun.getTotalFailedCount() + this.colors.reset}`);
    console.log(`Skipped: ${this.colors.warning + testRun.getTotalSkippedCount() + this.colors.reset}`);
    console.log(`Success Rate: ${testRun.getOverallSuccessRate().toFixed(1)}%`);
    console.log(`Duration: ${durationStr}`);

    if (testRun.getTotalFailedCount() > 0) {
      console.log('');
      console.log(this.colors.error + 'Failed Tests:' + this.colors.reset);
      testRun.getFailedTests().forEach(test => {
        console.log(`  - ${test.name}: ${test.getFailureReason()}`);
      });
    }

    return { format: 'console', output: 'console' };
  }
}

/**
 * JSON Reporter
 */
class JsonReporter {
  constructor({
    outputDir = './test-reports',
    includeScreenshots = true,
    includeLogs = true,
    includeMetrics = true,
    includeStackTrace = true
  } = {}) {
    this.outputDir = outputDir;
    this.includeScreenshots = includeScreenshots;
    this.includeLogs = includeLogs;
    this.includeMetrics = includeMetrics;
    this.includeStackTrace = includeStackTrace;
  }

  async reportTestRunStart(testRun) {
    // No action needed for JSON reporter on start
  }

  async reportTestSuiteStart(suite) {
    // No action needed for JSON reporter on start
  }

  async reportTestResult(result) {
    // No action needed for JSON reporter during execution
  }

  async reportTestSuiteEnd(suite) {
    // No action needed for JSON reporter during execution
  }

  async generateReport(testRun) {
    const reportData = {
      run: {
        id: testRun.id,
        name: testRun.name,
        description: testRun.description,
        startTime: testRun.startTime,
        endTime: testRun.endTime,
        duration: testRun.getDuration(),
        metadata: testRun.metadata,
        tags: testRun.tags,
        config: testRun.config,
        environment: testRun.environment,
        systemInfo: testRun.systemInfo
      },
      summary: {
        totalTests: testRun.getTotalTestCount(),
        passed: testRun.getTotalPassedCount(),
        failed: testRun.getTotalFailedCount(),
        skipped: testRun.getTotalSkippedCount(),
        successRate: testRun.getOverallSuccessRate()
      },
      performance: testRun.getPerformanceMetrics(),
      suites: testRun.getSuites().map(suite => ({
        id: suite.id,
        name: suite.name,
        description: suite.description,
        category: suite.category,
        file: suite.file,
        startTime: suite.startTime,
        endTime: suite.endTime,
        duration: suite.getDuration(),
        testCount: suite.getTestCount(),
        passedCount: suite.getPassedCount(),
        failedCount: suite.getFailedCount(),
        skippedCount: suite.getSkippedCount(),
        successRate: suite.getSuccessRate(),
        setupError: suite.setupError,
        teardownError: suite.teardownError,
        metadata: suite.metadata,
        tags: suite.tags,
        results: suite.getResults().map(result => this.serializeTestResult(result))
      })),
      categories: testRun.getTestsByCategory(),
      severities: testRun.getTestsBySeverity(),
      tags: testRun.getTestsByTag(),
      criticalFailures: testRun.getCriticalFailures().map(f => this.serializeTestResult(f)),
      highPriorityFailures: testRun.getHighPriorityFailures().map(f => this.serializeTestResult(f))
    };

    // Ensure output directory exists
    await fs.mkdir(this.outputDir, { recursive: true });

    // Write report file
    const reportPath = path.join(this.outputDir, `test-report-${testRun.id}.json`);
    await fs.writeFile(reportPath, JSON.stringify(reportData, null, 2));

    return { format: 'json', path: reportPath };
  }

  serializeTestResult(result) {
    const serialized = {
      id: result.id,
      name: result.name,
      category: result.category,
      type: result.type,
      severity: result.severity,
      duration: result.duration,
      startTime: result.startTime,
      endTime: result.endTime,
      description: result.description,
      file: result.file,
      line: result.line,
      column: result.column,
      metadata: result.metadata,
      tags: result.tags,
      dependencies: result.dependencies,
      assertions: result.assertions,
      environment: result.environment,
      config: result.config
    };

    if (result.isFailed()) {
      serialized.error = result.error;
      if (this.includeStackTrace) {
        serialized.stackTrace = result.stackTrace;
      }
    }

    if (this.includeScreenshots) {
      serialized.screenshots = result.screenshots;
    }

    if (this.includeLogs) {
      serialized.logs = result.logs;
    }

    if (this.includeMetrics) {
      serialized.metrics = result.metrics;
    }

    return serialized;
  }
}

/**
 * HTML Reporter
 */
class HtmlReporter {
  constructor({
    outputDir = './test-reports',
    includeScreenshots = true,
    includeLogs = true,
    includeMetrics = true,
    theme = 'default'
  } = {}) {
    this.outputDir = outputDir;
    this.includeScreenshots = includeScreenshots;
    this.includeLogs = includeLogs;
    this.includeMetrics = includeMetrics;
    this.theme = theme;
  }

  async reportTestRunStart(testRun) {
    // No action needed for HTML reporter on start
  }

  async reportTestSuiteStart(suite) {
    // No action needed for HTML reporter on start
  }

  async reportTestResult(result) {
    // No action needed for HTML reporter during execution
  }

  async reportTestSuiteEnd(suite) {
    // No action needed for HTML reporter during execution
  }

  async generateReport(testRun) {
    const html = this.generateHtmlReport(testRun);

    // Ensure output directory exists
    await fs.mkdir(this.outputDir, { recursive: true });

    // Write report file
    const reportPath = path.join(this.outputDir, `test-report-${testRun.id}.html`);
    await fs.writeFile(reportPath, html);

    return { format: 'html', path: reportPath };
  }

  generateHtmlReport(testRun) {
    const summary = {
      total: testRun.getTotalTestCount(),
      passed: testRun.getTotalPassedCount(),
      failed: testRun.getTotalFailedCount(),
      skipped: testRun.getTotalSkippedCount(),
      successRate: testRun.getOverallSuccessRate()
    };

    const criticalFailures = testRun.getCriticalFailures();
    const highPriorityFailures = testRun.getHighPriorityFailures();

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Report - ${testRun.name}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: #2c3e50;
            color: white;
            padding: 30px;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
        }
        .header p {
            margin: 10px 0 0 0;
            opacity: 0.8;
        }
        .summary {
            padding: 30px;
            background: #ecf0f1;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .summary-card h3 {
            margin: 0 0 10px 0;
            color: #34495e;
            font-size: 14px;
            text-transform: uppercase;
        }
        .summary-card .value {
            font-size: 32px;
            font-weight: bold;
            margin: 10px 0;
        }
        .summary-card.passed .value { color: #27ae60; }
        .summary-card.failed .value { color: #e74c3c; }
        .summary-card.skipped .value { color: #f39c12; }
        .summary-card.rate .value { color: #3498db; }
        .content {
            padding: 30px;
        }
        .section {
            margin-bottom: 40px;
        }
        .section h2 {
            color: #2c3e50;
            border-bottom: 2px solid #3498db;
            padding-bottom: 10px;
        }
        .suite {
            margin-bottom: 30px;
            border: 1px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
        }
        .suite-header {
            background: #34495e;
            color: white;
            padding: 15px 20px;
            font-weight: bold;
        }
        .suite-summary {
            background: #ecf0f1;
            padding: 15px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test {
            padding: 15px 20px;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test:last-child {
            border-bottom: none;
        }
        .test.passed {
            background: #d5f4e6;
        }
        .test.failed {
            background: #fadbd8;
        }
        .test.skipped {
            background: #fef9e7;
        }
        .test-name {
            font-weight: 500;
        }
        .test-duration {
            color: #666;
            font-size: 14px;
        }
        .test-error {
            color: #e74c3c;
            font-size: 14px;
            margin-top: 5px;
        }
        .alert {
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 5px;
        }
        .alert-critical {
            background: #fadbd8;
            border: 1px solid #e74c3c;
            color: #c0392b;
        }
        .alert-warning {
            background: #fef9e7;
            border: 1px solid #f39c12;
            color: #d68910;
        }
        .timestamp {
            color: #666;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Test Report</h1>
            <p>${testRun.name}</p>
            <p class="timestamp">Generated: ${new Date().toISOString()}</p>
            <p class="timestamp">Duration: ${(testRun.getDuration() / 1000).toFixed(1)}s</p>
        </div>

        ${criticalFailures.length > 0 ? `
        <div class="summary">
            <div class="alert alert-critical">
                <strong>Critical Failures Detected:</strong> ${criticalFailures.length} critical test failures require immediate attention.
            </div>
        </div>
        ` : ''}

        ${highPriorityFailures.length > 0 ? `
        <div class="summary">
            <div class="alert alert-warning">
                <strong>High Priority Failures:</strong> ${highPriorityFailures.length} high priority test failures detected.
            </div>
        </div>
        ` : ''}

        <div class="summary">
            <div class="summary-grid">
                <div class="summary-card total">
                    <h3>Total Tests</h3>
                    <div class="value">${summary.total}</div>
                </div>
                <div class="summary-card passed">
                    <h3>Passed</h3>
                    <div class="value">${summary.passed}</div>
                </div>
                <div class="summary-card failed">
                    <h3>Failed</h3>
                    <div class="value">${summary.failed}</div>
                </div>
                <div class="summary-card skipped">
                    <h3>Skipped</h3>
                    <div class="value">${summary.skipped}</div>
                </div>
                <div class="summary-card rate">
                    <h3>Success Rate</h3>
                    <div class="value">${summary.successRate.toFixed(1)}%</div>
                </div>
            </div>
        </div>

        <div class="content">
            <div class="section">
                <h2>Test Suites</h2>
                ${testRun.getSuites().map(suite => this.generateSuiteHtml(suite)).join('')}
            </div>
        </div>
    </div>
</body>
</html>`;
  }

  generateSuiteHtml(suite) {
    return `
        <div class="suite">
            <div class="suite-header">
                ${suite.name}
                <span style="float: right; opacity: 0.8;">${suite.category}</span>
            </div>
            <div class="suite-summary">
                <span>
                    ${suite.getPassedCount()} passed,
                    ${suite.getFailedCount()} failed,
                    ${suite.getSkippedCount()} skipped
                </span>
                <span>${(suite.getDuration() / 1000).toFixed(1)}s</span>
            </div>
            ${suite.getResults().map(result => this.generateTestHtml(result)).join('')}
        </div>`;
  }

  generateTestHtml(result) {
    const statusClass = result.type === TestResultType.PASS ? 'passed' :
                        result.type === TestResultType.FAIL ? 'failed' : 'skipped';

    const statusIcon = result.type === TestResultType.PASS ? '✓' :
                      result.type === TestResultType.FAIL ? '✗' : '○';

    return `
        <div class="test ${statusClass}">
            <div>
                <div class="test-name">${statusIcon} ${result.name}</div>
                ${result.isFailed() ? `<div class="test-error">${result.error}</div>` : ''}
            </div>
            <div class="test-duration">${result.duration}ms</div>
        </div>`;
  }
}

/**
 * Markdown Reporter
 */
class MarkdownReporter {
  constructor({
    outputDir = './test-reports',
    includeMetrics = true
  } = {}) {
    this.outputDir = outputDir;
    this.includeMetrics = includeMetrics;
  }

  async reportTestRunStart(testRun) {
    // No action needed for Markdown reporter on start
  }

  async reportTestSuiteStart(suite) {
    // No action needed for Markdown reporter on start
  }

  async reportTestResult(result) {
    // No action needed for Markdown reporter during execution
  }

  async reportTestSuiteEnd(suite) {
    // No action needed for Markdown reporter during execution
  }

  async generateReport(testRun) {
    const markdown = this.generateMarkdownReport(testRun);

    // Ensure output directory exists
    await fs.mkdir(this.outputDir, { recursive: true });

    // Write report file
    const reportPath = path.join(this.outputDir, `test-report-${testRun.id}.md`);
    await fs.writeFile(reportPath, markdown);

    return { format: 'markdown', path: reportPath };
  }

  generateMarkdownReport(testRun) {
    const summary = {
      total: testRun.getTotalTestCount(),
      passed: testRun.getTotalPassedCount(),
      failed: testRun.getTotalFailedCount(),
      skipped: testRun.getTotalSkippedCount(),
      successRate: testRun.getOverallSuccessRate()
    };

    const performance = testRun.getPerformanceMetrics();
    const criticalFailures = testRun.getCriticalFailures();

    let markdown = `# Test Report: ${testRun.name}\n\n`;
    markdown += `**Generated:** ${new Date().toISOString()}\n`;
    markdown += `**Duration:** ${(testRun.getDuration() / 1000).toFixed(1)}s\n`;
    markdown += `**Run ID:** ${testRun.id}\n\n`;

    // Critical failures alert
    if (criticalFailures.length > 0) {
      markdown += `> **⚠️ CRITICAL FAILURES:** ${criticalFailures.length} critical test failures require immediate attention.\n\n`;
    }

    // Summary
    markdown += `## Summary\n\n`;
    markdown += `- **Total Tests:** ${summary.total}\n`;
    markdown += `- **Passed:** ✅ ${summary.passed}\n`;
    markdown += `- **Failed:** ❌ ${summary.failed}\n`;
    markdown += `- **Skipped:** ⏭️ ${summary.skipped}\n`;
    markdown += `- **Success Rate:** ${summary.successRate.toFixed(1)}%\n\n`;

    // Performance metrics
    if (this.includeMetrics) {
      markdown += `## Performance Metrics\n\n`;
      markdown += `- **Total Duration:** ${(performance.totalDuration / 1000).toFixed(1)}s\n`;
      markdown += `- **Average Duration:** ${performance.averageDuration.toFixed(1)}ms\n`;
      markdown += `- **Max Duration:** ${performance.maxDuration.toFixed(1)}ms\n`;
      markdown += `- **P95 Duration:** ${performance.p95Duration.toFixed(1)}ms\n`;
      markdown += `- **P99 Duration:** ${performance.p99Duration.toFixed(1)}ms\n\n`;
    }

    // Test suites
    markdown += `## Test Suites\n\n`;
    testRun.getSuites().forEach(suite => {
      markdown += `### ${suite.name}\n\n`;
      markdown += `- **Category:** ${suite.category}\n`;
      markdown += `- **File:** ${suite.file}\n`;
      markdown += `- **Tests:** ${suite.getTestCount()}\n`;
      markdown += `- **Passed:** ${suite.getPassedCount()}\n`;
      markdown += `- **Failed:** ${suite.getFailedCount()}\n`;
      markdown += `- **Skipped:** ${suite.getSkippedCount()}\n`;
      markdown += `- **Success Rate:** ${suite.getSuccessRate().toFixed(1)}%\n`;
      markdown += `- **Duration:** ${(suite.getDuration() / 1000).toFixed(1)}s\n\n`;

      if (suite.getFailedCount() > 0) {
        markdown += `#### Failed Tests\n\n`;
        suite.getFailedTests().forEach(test => {
          markdown += `- **${test.name}:** ${test.error}\n`;
        });
        markdown += `\n`;
      }
    });

    return markdown;
  }
}

/**
 * JUnit XML Reporter
 */
class JUnitReporter {
  constructor({ outputDir = './test-reports' } = {}) {
    this.outputDir = outputDir;
  }

  async reportTestRunStart(testRun) {
    // No action needed for JUnit reporter on start
  }

  async reportTestSuiteStart(suite) {
    // No action needed for JUnit reporter on start
  }

  async reportTestResult(result) {
    // No action needed for JUnit reporter during execution
  }

  async reportTestSuiteEnd(suite) {
    // No action needed for JUnit reporter during execution
  }

  async generateReport(testRun) {
    const xml = this.generateJUnitXml(testRun);

    // Ensure output directory exists
    await fs.mkdir(this.outputDir, { recursive: true });

    // Write report file
    const reportPath = path.join(this.outputDir, `junit-report-${testRun.id}.xml`);
    await fs.writeFile(reportPath, xml);

    return { format: 'junit', path: reportPath };
  }

  generateJUnitXml(testRun) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += `<testsuites name="${testRun.name}" tests="${testRun.getTotalTestCount()}" failures="${testRun.getTotalFailedCount()}" errors="0" time="${testRun.getDuration() / 1000}">\n`;

    testRun.getSuites().forEach(suite => {
      xml += `  <testsuite name="${suite.name}" tests="${suite.getTestCount()}" failures="${suite.getFailedCount()}" errors="0" time="${suite.getDuration() / 1000}" timestamp="${new Date(suite.startTime).toISOString()}">\n`;

      suite.getResults().forEach(result => {
        xml += `    <testcase name="${result.name}" classname="${suite.name}" time="${result.duration / 1000}">\n`;

        if (result.isFailed()) {
          xml += `      <failure message="${this.escapeXml(result.error)}" type="${result.type}">\n`;
          if (result.stackTrace) {
            xml += `        ${this.escapeXml(result.stackTrace)}\n`;
          }
          xml += `      </failure>\n`;
        }

        if (result.type === TestResultType.SKIP) {
          xml += `      <skipped/>\n`;
        }

        xml += `    </testcase>\n`;
      });

      if (suite.setupError) {
        xml += `    <system-err>${this.escapeXml(suite.setupError)}</system-err>\n`;
      }

      if (suite.teardownError) {
        xml += `    <system-err>${this.escapeXml(suite.teardownError)}</system-err>\n`;
      }

      xml += `  </testsuite>\n`;
    });

    xml += `</testsuites>\n`;
    return xml;
  }

  escapeXml(text) {
    if (!text) return '';
    return text.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

/**
 * XML Reporter
 */
class XmlReporter {
  constructor({ outputDir = './test-reports' } = {}) {
    this.outputDir = outputDir;
  }

  async reportTestRunStart(testRun) {
    // No action needed for XML reporter on start
  }

  async reportTestSuiteStart(suite) {
    // No action needed for XML reporter on start
  }

  async reportTestResult(result) {
    // No action needed for XML reporter during execution
  }

  async reportTestSuiteEnd(suite) {
    // No action needed for XML reporter during execution
  }

  async generateReport(testRun) {
    const xml = this.generateXmlReport(testRun);

    // Ensure output directory exists
    await fs.mkdir(this.outputDir, { recursive: true });

    // Write report file
    const reportPath = path.join(this.outputDir, `test-report-${testRun.id}.xml`);
    await fs.writeFile(reportPath, xml);

    return { format: 'xml', path: reportPath };
  }

  generateXmlReport(testRun) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += `<testrun id="${testRun.id}" name="${testRun.name}">\n`;

    xml += `  <metadata>\n`;
    xml += `    <starttime>${testRun.startTime}</starttime>\n`;
    xml += `    <endtime>${testRun.endTime}</endtime>\n`;
    xml += `    <duration>${testRun.getDuration()}</duration>\n`;
    if (testRun.description) {
      xml += `    <description>${this.escapeXml(testRun.description)}</description>\n`;
    }
    xml += `  </metadata>\n`;

    xml += `  <summary>\n`;
    xml += `    <totaltests>${testRun.getTotalTestCount()}</totaltests>\n`;
    xml += `    <passed>${testRun.getTotalPassedCount()}</passed>\n`;
    xml += `    <failed>${testRun.getTotalFailedCount()}</failed>\n`;
    xml += `    <skipped>${testRun.getTotalSkippedCount()}</skipped>\n`;
    xml += `    <successrate>${testRun.getOverallSuccessRate()}</successrate>\n`;
    xml += `  </summary>\n`;

    xml += `  <testsuites>\n`;
    testRun.getSuites().forEach(suite => {
      xml += `    <testsuite id="${suite.id}" name="${suite.name}" category="${suite.category}">\n`;
      xml += `      <duration>${suite.getDuration()}</duration>\n`;

      suite.getResults().forEach(result => {
        xml += `      <test id="${result.id}" name="${result.name}" type="${result.type}" severity="${result.severity}">\n`;
        xml += `        <duration>${result.duration}</duration>\n`;

        if (result.isFailed()) {
          xml += `        <error>${this.escapeXml(result.error)}</error>\n`;
          if (result.stackTrace) {
            xml += `        <stacktrace>${this.escapeXml(result.stackTrace)}</stacktrace>\n`;
          }
        }

        xml += `      </test>\n`;
      });

      xml += `    </testsuite>\n`;
    });
    xml += `  </testsuites>\n`;
    xml += `</testrun>\n`;

    return xml;
  }

  escapeXml(text) {
    if (!text) return '';
    return text.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

// Export default instance
export default TestReporter;