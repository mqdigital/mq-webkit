/**
 * Test Coverage Analysis System
 * Phase 3.9 - Task T064
 *
 * Provides comprehensive code coverage analysis, reporting, and
 * optimization recommendations for test suites.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Coverage Types
 */
export const CoverageType = {
  STATEMENT: 'statement',
  BRANCH: 'branch',
  FUNCTION: 'function',
  LINE: 'line',
  PATH: 'path'
};

/**
 * Coverage Status
 */
export const CoverageStatus = {
  COVERED: 'covered',
  UNCOVERED: 'uncovered',
  PARTIAL: 'partial'
};

/**
 * Coverage Severity Levels
 */
export const CoverageSeverity = {
  EXCELLENT: 'excellent',
  GOOD: 'good',
  FAIR: 'fair',
  POOR: 'poor',
  CRITICAL: 'critical'
};

/**
 * Coverage Threshold Categories
 */
export const ThresholdCategory = {
  OVERALL: 'overall',
  CRITICAL_PATHS: 'critical_paths',
  BUSINESS_LOGIC: 'business_logic',
  ERROR_HANDLING: 'error_handling',
  SECURITY: 'security',
  PERFORMANCE: 'performance'
};

/**
 * Coverage Data Point
 */
export class CoverageDataPoint {
  constructor({
    type,
    filePath,
    line,
    column,
    functionName,
    branch,
    status = CoverageStatus.COVERED,
    hits = 0,
    metadata = {}
  }) {
    this.type = type;
    this.filePath = filePath;
    this.line = line;
    this.column = column;
    this.functionName = functionName;
    this.branch = branch;
    this.status = status;
    this.hits = hits;
    this.metadata = metadata;
  }
}

/**
 * Coverage File Analysis
 */
export class CoverageFileAnalysis {
  constructor({
    filePath,
    totalStatements = 0,
    coveredStatements = 0,
    totalBranches = 0,
    coveredBranches = 0,
    totalFunctions = 0,
    coveredFunctions = 0,
    totalLines = 0,
    coveredLines = 0,
    uncoveredLines = [],
    partialCoverageLines = [],
    criticalFunctions = [],
    securityFunctions = [],
    businessLogicFunctions = [],
    errorHandlingFunctions = [],
    performanceFunctions = []
  }) {
    this.filePath = filePath;
    this.totalStatements = totalStatements;
    this.coveredStatements = coveredStatements;
    this.totalBranches = totalBranches;
    this.coveredBranches = coveredBranches;
    this.totalFunctions = totalFunctions;
    this.coveredFunctions = coveredFunctions;
    this.totalLines = totalLines;
    this.coveredLines = coveredLines;
    this.uncoveredLines = uncoveredLines;
    this.partialCoverageLines = partialCoverageLines;
    this.criticalFunctions = criticalFunctions;
    this.securityFunctions = securityFunctions;
    this.businessLogicFunctions = businessLogicFunctions;
    this.errorHandlingFunctions = errorHandlingFunctions;
    this.performanceFunctions = performanceFunctions;
  }

  getStatementCoverage() {
    return this.totalStatements > 0 ? (this.coveredStatements / this.totalStatements) * 100 : 0;
  }

  getBranchCoverage() {
    return this.totalBranches > 0 ? (this.coveredBranches / this.totalBranches) * 100 : 0;
  }

  getFunctionCoverage() {
    return this.totalFunctions > 0 ? (this.coveredFunctions / this.totalFunctions) * 100 : 0;
  }

  getLineCoverage() {
    return this.totalLines > 0 ? (this.coveredLines / this.totalLines) * 100 : 0;
  }

  getOverallCoverage() {
    const weights = {
      statement: 0.4,
      branch: 0.3,
      function: 0.2,
      line: 0.1
    };

    return (
      this.getStatementCoverage() * weights.statement +
      this.getBranchCoverage() * weights.branch +
      this.getFunctionCoverage() * weights.function +
      this.getLineCoverage() * weights.line
    );
  }

  getCriticalPathCoverage() {
    if (this.criticalFunctions.length === 0) return 100;
    const coveredCritical = this.criticalFunctions.filter(f => f.covered).length;
    return (coveredCritical / this.criticalFunctions.length) * 100;
  }

  getSecurityCoverage() {
    if (this.securityFunctions.length === 0) return 100;
    const coveredSecurity = this.securityFunctions.filter(f => f.covered).length;
    return (coveredSecurity / this.securityFunctions.length) * 100;
  }

  getBusinessLogicCoverage() {
    if (this.businessLogicFunctions.length === 0) return 100;
    const coveredBusiness = this.businessLogicFunctions.filter(f => f.covered).length;
    return (coveredBusiness / this.businessLogicFunctions.length) * 100;
  }

  getErrorHandlingCoverage() {
    if (this.errorHandlingFunctions.length === 0) return 100;
    const coveredErrorHandling = this.errorHandlingFunctions.filter(f => f.covered).length;
    return (coveredErrorHandling / this.errorHandlingFunctions.length) * 100;
  }

  getPerformanceCoverage() {
    if (this.performanceFunctions.length === 0) return 100;
    const coveredPerformance = this.performanceFunctions.filter(f => f.covered).length;
    return (coveredPerformance / this.performanceFunctions.length) * 100;
  }
}

/**
 * Coverage Threshold
 */
export class CoverageThreshold {
  constructor({
    category,
    type,
    minValue = 0,
    targetValue = 80,
    excellentValue = 90,
    warningThreshold = 70,
    criticalThreshold = 50,
    weight = 1.0,
    required = false
  }) {
    this.category = category;
    this.type = type;
    this.minValue = minValue;
    this.targetValue = targetValue;
    this.excellentValue = excellentValue;
    this.warningThreshold = warningThreshold;
    this.criticalThreshold = criticalThreshold;
    this.weight = weight;
    this.required = required;
  }

  evaluate(coverage) {
    const evaluation = {
      passed: coverage >= this.minValue,
      severity: CoverageSeverity.EXCELLENT,
      score: 100,
      message: '',
      details: {}
    };

    if (coverage >= this.excellentValue) {
      evaluation.severity = CoverageSeverity.EXCELLENT;
      evaluation.score = 100;
      evaluation.message = `Excellent coverage: ${coverage.toFixed(1)}% (target: ${this.targetValue}%)`;
    } else if (coverage >= this.targetValue) {
      evaluation.severity = CoverageSeverity.GOOD;
      evaluation.score = 85;
      evaluation.message = `Good coverage: ${coverage.toFixed(1)}% (target: ${this.targetValue}%)`;
    } else if (coverage >= this.warningThreshold) {
      evaluation.severity = CoverageSeverity.FAIR;
      evaluation.score = 60;
      evaluation.message = `Fair coverage: ${coverage.toFixed(1)}% (target: ${this.targetValue}%)`;
    } else if (coverage >= this.criticalThreshold) {
      evaluation.severity = CoverageSeverity.POOR;
      evaluation.score = 30;
      evaluation.message = `Poor coverage: ${coverage.toFixed(1)}% (target: ${this.targetValue}%)`;
    } else {
      evaluation.severity = CoverageSeverity.CRITICAL;
      evaluation.score = 10;
      evaluation.message = `Critical coverage: ${coverage.toFixed(1)}% (target: ${this.targetValue}%)`;
    }

    evaluation.details = {
      deviation: Math.abs(coverage - this.targetValue),
      improvementNeeded: Math.max(0, this.targetValue - coverage),
      weight: this.weight,
      required: this.required
    };

    return evaluation;
  }
}

/**
 * Coverage Analyzer
 */
export class CoverageAnalyzer {
  constructor(options = {}) {
    this.options = {
      thresholds: options.thresholds || this.getDefaultThresholds(),
      includeUncoveredLines: options.includeUncoveredLines !== false,
      includeFunctionAnalysis: options.includeFunctionAnalysis !== false,
      includeCriticalPathAnalysis: options.includeCriticalPathAnalysis !== false,
      generateRecommendations: options.generateRecommendations !== false,
      minConfidence: options.minConfidence || 0.7,
      ...options
    };

    this.fileAnalyses = new Map();
    this.overallAnalysis = null;
    this.recommendations = [];
    this.thresholds = new Map();

    this.initializeThresholds();
  }

  getDefaultThresholds() {
    return [
      new CoverageThreshold({
        category: ThresholdCategory.OVERALL,
        type: CoverageType.STATEMENT,
        minValue: 50,
        targetValue: 80,
        excellentValue: 90,
        warningThreshold: 70,
        criticalThreshold: 50,
        weight: 0.4,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.OVERALL,
        type: CoverageType.BRANCH,
        minValue: 40,
        targetValue: 75,
        excellentValue: 85,
        warningThreshold: 60,
        criticalThreshold: 40,
        weight: 0.3,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.OVERALL,
        type: CoverageType.FUNCTION,
        minValue: 60,
        targetValue: 85,
        excellentValue: 95,
        warningThreshold: 75,
        criticalThreshold: 60,
        weight: 0.2,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.OVERALL,
        type: CoverageType.LINE,
        minValue: 50,
        targetValue: 80,
        excellentValue: 90,
        warningThreshold: 70,
        criticalThreshold: 50,
        weight: 0.1,
        required: false
      }),
      new CoverageThreshold({
        category: ThresholdCategory.CRITICAL_PATHS,
        type: CoverageType.FUNCTION,
        minValue: 80,
        targetValue: 95,
        excellentValue: 100,
        warningThreshold: 85,
        criticalThreshold: 70,
        weight: 1.5,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.SECURITY,
        type: CoverageType.FUNCTION,
        minValue: 85,
        targetValue: 100,
        excellentValue: 100,
        warningThreshold: 90,
        criticalThreshold: 75,
        weight: 2.0,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.BUSINESS_LOGIC,
        type: CoverageType.FUNCTION,
        minValue: 75,
        targetValue: 90,
        excellentValue: 95,
        warningThreshold: 80,
        criticalThreshold: 65,
        weight: 1.2,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.ERROR_HANDLING,
        type: CoverageType.BRANCH,
        minValue: 70,
        targetValue: 85,
        excellentValue: 95,
        warningThreshold: 75,
        criticalThreshold: 60,
        weight: 1.0,
        required: true
      }),
      new CoverageThreshold({
        category: ThresholdCategory.PERFORMANCE,
        type: CoverageType.FUNCTION,
        minValue: 60,
        targetValue: 80,
        excellentValue: 90,
        warningThreshold: 70,
        criticalThreshold: 50,
        weight: 0.8,
        required: false
      })
    ];
  }

  initializeThresholds() {
    for (const threshold of this.options.thresholds) {
      const key = `${threshold.category}_${threshold.type}`;
      this.thresholds.set(key, threshold);
    }
  }

  async analyzeCoverage(coverageData) {
    this.fileAnalyses.clear();
    this.recommendations = [];

    // Parse coverage data
    const parsedData = await this.parseCoverageData(coverageData);

    // Analyze each file
    for (const [filePath, fileData] of Object.entries(parsedData)) {
      const analysis = await this.analyzeFile(filePath, fileData);
      this.fileAnalyses.set(filePath, analysis);
    }

    // Generate overall analysis
    this.overallAnalysis = await this.generateOverallAnalysis();

    // Generate recommendations
    if (this.options.generateRecommendations) {
      await this.generateRecommendations();
    }

    return this.getAnalysisReport();
  }

  async parseCoverageData(coverageData) {
    // This method should be implemented based on the coverage tool format
    // For now, return the data as-is or parse common formats
    if (typeof coverageData === 'string') {
      try {
        return JSON.parse(coverageData);
      } catch (error) {
        throw new Error('Invalid coverage data format');
      }
    }

    return coverageData;
  }

  async analyzeFile(filePath, fileData) {
    const analysis = new CoverageFileAnalysis({
      filePath,
      totalStatements: fileData.totalStatements || 0,
      coveredStatements: fileData.coveredStatements || 0,
      totalBranches: fileData.totalBranches || 0,
      coveredBranches: fileData.coveredBranches || 0,
      totalFunctions: fileData.totalFunctions || 0,
      coveredFunctions: fileData.coveredFunctions || 0,
      totalLines: fileData.totalLines || 0,
      coveredLines: fileData.coveredLines || 0,
      uncoveredLines: fileData.uncoveredLines || [],
      partialCoverageLines: fileData.partialCoverageLines || []
    });

    // Analyze functions if requested
    if (this.options.includeFunctionAnalysis && fileData.functions) {
      this.analyzeFunctions(analysis, fileData.functions);
    }

    return analysis;
  }

  analyzeFunctions(analysis, functions) {
    for (const func of functions) {
      const functionInfo = {
        name: func.name,
        line: func.line,
        covered: func.covered,
        hits: func.hits,
        type: this.classifyFunction(func.name, func.line),
        critical: this.isCriticalFunction(func.name, func.line)
      };

      if (functionInfo.type === 'security') {
        analysis.securityFunctions.push(functionInfo);
      } else if (functionInfo.type === 'business_logic') {
        analysis.businessLogicFunctions.push(functionInfo);
      } else if (functionInfo.type === 'error_handling') {
        analysis.errorHandlingFunctions.push(functionInfo);
      } else if (functionInfo.type === 'performance') {
        analysis.performanceFunctions.push(functionInfo);
      }

      if (functionInfo.critical) {
        analysis.criticalFunctions.push(functionInfo);
      }
    }
  }

  classifyFunction(functionName, line) {
    // Simple heuristic classification based on function name and context
    const nameLower = functionName.toLowerCase();

    if (nameLower.includes('security') || nameLower.includes('auth') || nameLower.includes('validate') || nameLower.includes('sanitize')) {
      return 'security';
    }

    if (nameLower.includes('error') || nameLower.includes('catch') || nameLower.includes('handle') || nameLower.includes('exception')) {
      return 'error_handling';
    }

    if (nameLower.includes('performance') || nameLower.includes('cache') || nameLower.includes('optimize') || nameLower.includes('benchmark')) {
      return 'performance';
    }

    if (nameLower.includes('business') || nameLower.includes('logic') || nameLower.includes('calculate') || nameLower.includes('process')) {
      return 'business_logic';
    }

    return 'utility';
  }

  isCriticalFunction(functionName, line) {
    // Simple heuristic to identify critical functions
    const nameLower = functionName.toLowerCase();
    const criticalPatterns = [
      'main', 'init', 'start', 'setup', 'configure',
      'security', 'auth', 'login', 'validate',
      'save', 'create', 'update', 'delete',
      'execute', 'run', 'process'
    ];

    return criticalPatterns.some(pattern => nameLower.includes(pattern));
  }

  async generateOverallAnalysis() {
    const fileAnalyses = Array.from(this.fileAnalyses.values());

    if (fileAnalyses.length === 0) {
      return null;
    }

    const totalStatements = fileAnalyses.reduce((sum, analysis) => sum + analysis.totalStatements, 0);
    const coveredStatements = fileAnalyses.reduce((sum, analysis) => sum + analysis.coveredStatements, 0);
    const totalBranches = fileAnalyses.reduce((sum, analysis) => sum + analysis.totalBranches, 0);
    const coveredBranches = fileAnalyses.reduce((sum, analysis) => sum + analysis.coveredBranches, 0);
    const totalFunctions = fileAnalyses.reduce((sum, analysis) => sum + analysis.totalFunctions, 0);
    const coveredFunctions = fileAnalyses.reduce((sum, analysis) => sum + analysis.coveredFunctions, 0);
    const totalLines = fileAnalyses.reduce((sum, analysis) => sum + analysis.totalLines, 0);
    const coveredLines = fileAnalyses.reduce((sum, analysis) => sum + analysis.coveredLines, 0);

    const overallAnalysis = new CoverageFileAnalysis({
      filePath: 'overall',
      totalStatements,
      coveredStatements,
      totalBranches,
      coveredBranches,
      totalFunctions,
      coveredFunctions,
      totalLines,
      coveredLines
    });

    // Calculate aggregated critical path coverage
    const allCriticalFunctions = fileAnalyses.flatMap(analysis => analysis.criticalFunctions);
    if (allCriticalFunctions.length > 0) {
      const coveredCritical = allCriticalFunctions.filter(f => f.covered).length;
      overallAnalysis.criticalFunctions = allCriticalFunctions;
    }

    return overallAnalysis;
  }

  async generateRecommendations() {
    if (!this.overallAnalysis) return;

    // Evaluate against thresholds
    const evaluations = this.evaluateThresholds();

    // Generate recommendations based on evaluations
    for (const [thresholdKey, evaluation] of evaluations) {
      if (!evaluation.passed) {
        this.recommendations.push({
          category: thresholdKey.split('_')[0],
          type: thresholdKey.split('_')[1],
          severity: evaluation.severity,
          priority: evaluation.severity === CoverageSeverity.CRITICAL ? 'high' : 'medium',
          title: `${evaluation.severity} ${evaluation.type} coverage`,
          description: evaluation.message,
          currentCoverage: evaluation.currentCoverage,
          targetCoverage: evaluation.details.targetValue,
          improvementNeeded: evaluation.details.improvementNeeded,
          weight: evaluation.details.weight,
          required: evaluation.details.required,
          recommendations: this.getCoverageRecommendations(evaluation)
        });
      }
    }

    // Generate specific recommendations based on analysis
    await this.generateSpecificRecommendations();
  }

  evaluateThresholds() {
    const evaluations = new Map();

    for (const [thresholdKey, threshold] of this.thresholds) {
      let coverage = 0;

      switch (threshold.category) {
        case ThresholdCategory.OVERALL:
          coverage = this.overallAnalysis[`get${threshold.type.charAt(0).toUpperCase() + threshold.type.slice(1)}Coverage`]();
          break;
        case ThresholdCategory.CRITICAL_PATHS:
          coverage = this.overallAnalysis.getCriticalPathCoverage();
          break;
        case ThresholdCategory.SECURITY:
          coverage = this.overallAnalysis.getSecurityCoverage();
          break;
        case ThresholdCategory.BUSINESS_LOGIC:
          coverage = this.overallAnalysis.getBusinessLogicCoverage();
          break;
        case ThresholdCategory.ERROR_HANDLING:
          coverage = this.overallAnalysis.getErrorHandlingCoverage();
          break;
        case ThresholdCategory.PERFORMANCE:
          coverage = this.overallAnalysis.getPerformanceCoverage();
          break;
      }

      const evaluation = threshold.evaluate(coverage);
      evaluation.currentCoverage = coverage;
      evaluations.set(thresholdKey, evaluation);
    }

    return evaluations;
  }

  getCoverageRecommendations(evaluation) {
    const recommendations = {
      [CoverageType.STATEMENT]: [
        'Add test cases for uncovered statements',
        'Review and test all code paths',
        'Consider edge cases and boundary conditions'
      ],
      [CoverageType.BRANCH]: [
        'Add test cases for all conditional branches',
        'Test both true and false conditions',
        'Review complex conditional logic'
      ],
      [CoverageType.FUNCTION]: [
        'Add unit tests for uncovered functions',
        'Test function parameters and return values',
        'Review function dependencies and side effects'
      ],
      [CoverageType.LINE]: [
        'Add tests for uncovered lines',
        'Review and test all execution paths',
        'Consider integration tests for complex flows'
      ]
    };

    const baseRecommendations = recommendations[evaluation.type] || ['Review and improve test coverage'];

    // Add category-specific recommendations
    const categoryRecommendations = {
      [ThresholdCategory.SECURITY]: [
        'Security functions must be thoroughly tested',
        'Add authentication and authorization tests',
        'Test input validation and sanitization'
      ],
      [ThresholdCategory.CRITICAL_PATHS]: [
        'Critical paths must have comprehensive coverage',
        'Add integration tests for critical workflows',
        'Test error scenarios and edge cases'
      ],
      [ThresholdCategory.BUSINESS_LOGIC]: [
        'Business logic requires thorough testing',
        'Test all business rules and validations',
        'Add scenario-based tests'
      ],
      [ThresholdCategory.ERROR_HANDLING]: [
        'Error handling paths must be tested',
        'Add exception handling tests',
        'Test error recovery mechanisms'
      ],
      [ThresholdCategory.PERFORMANCE]: [
        'Performance functions should be tested',
        'Add performance benchmark tests',
        'Test under various load conditions'
      ]
    };

    return [
      ...baseRecommendations,
      ...(categoryRecommendations[evaluation.category] || [])
    ];
  }

  async generateSpecificRecommendations() {
    // Analyze uncovered lines patterns
    const allUncoveredLines = Array.from(this.fileAnalyses.values())
      .flatMap(analysis => analysis.uncoveredLines);

    if (allUncoveredLines.length > 10) {
      this.recommendations.push({
        category: 'pattern_analysis',
        type: 'uncovered_lines',
        severity: CoverageSeverity.POOR,
        priority: 'medium',
        title: 'Multiple uncovered lines detected',
        description: `Found ${allUncoveredLines.length} uncovered lines across ${this.fileAnalyses.size} files`,
        recommendations: [
          'Review uncovered code for testability',
          'Consider refactoring complex logic',
          'Add integration tests for complex workflows'
        ]
      });
    }

    // Analyze security coverage
    const securityCoverage = this.overallAnalysis.getSecurityCoverage();
    if (securityCoverage < 100) {
      this.recommendations.push({
        category: 'security',
        type: 'critical',
        severity: CoverageSeverity.CRITICAL,
        priority: 'high',
        title: 'Security functions not fully covered',
        description: `Security coverage is ${securityCoverage.toFixed(1)}% - should be 100%`,
        recommendations: [
          'All security functions must be tested',
          'Add authentication and authorization tests',
          'Test input validation and sanitization functions'
        ]
      });
    }

    // Analyze critical path coverage
    const criticalPathCoverage = this.overallAnalysis.getCriticalPathCoverage();
    if (criticalPathCoverage < 95) {
      this.recommendations.push({
        category: 'critical_paths',
        type: 'essential',
        severity: CoverageSeverity.POOR,
        priority: 'high',
        title: 'Critical paths not fully covered',
        description: `Critical path coverage is ${criticalPathCoverage.toFixed(1)}% - should be 95%+`,
        recommendations: [
          'Add tests for all critical business functions',
          'Test error scenarios and edge cases',
          'Consider end-to-end testing for critical workflows'
        ]
      });
    }
  }

  getAnalysisReport() {
    const report = {
      timestamp: new Date().toISOString(),
      overall: this.overallAnalysis ? {
        statementCoverage: this.overallAnalysis.getStatementCoverage(),
        branchCoverage: this.overallAnalysis.getBranchCoverage(),
        functionCoverage: this.overallAnalysis.getFunctionCoverage(),
        lineCoverage: this.overallAnalysis.getLineCoverage(),
        overallCoverage: this.overallAnalysis.getOverallCoverage(),
        criticalPathCoverage: this.overallAnalysis.getCriticalPathCoverage(),
        securityCoverage: this.overallAnalysis.getSecurityCoverage(),
        businessLogicCoverage: this.overallAnalysis.getBusinessLogicCoverage(),
        errorHandlingCoverage: this.overallAnalysis.getErrorHandlingCoverage(),
        performanceCoverage: this.overallAnalysis.getPerformanceCoverage()
      } : null,
      files: Object.fromEntries(this.fileAnalyses),
      thresholds: this.evaluateThresholds(),
      recommendations: this.recommendations,
      summary: this.generateSummary()
    };

    return report;
  }

  generateSummary() {
    if (!this.overallAnalysis) {
      return {
        totalFiles: 0,
        overallCoverage: 0,
        status: CoverageSeverity.CRITICAL,
        recommendationsCount: 0,
        criticalRecommendations: 0,
        highPriorityRecommendations: 0
      };
    }

    const overallCoverage = this.overallAnalysis.getOverallCoverage();
    let status = CoverageSeverity.EXCELLENT;

    if (overallCoverage >= 90) status = CoverageSeverity.EXCELLENT;
    else if (overallCoverage >= 80) status = CoverageSeverity.GOOD;
    else if (overallCoverage >= 70) status = CoverageSeverity.FAIR;
    else if (overallCoverage >= 50) status = CoverageSeverity.POOR;
    else status = CoverageSeverity.CRITICAL;

    return {
      totalFiles: this.fileAnalyses.size,
      overallCoverage,
      status,
      recommendationsCount: this.recommendations.length,
      criticalRecommendations: this.recommendations.filter(r => r.priority === 'high').length,
      highPriorityRecommendations: this.recommendations.filter(r => r.priority === 'high' || r.priority === 'medium').length
    };
  }

  exportReport(format = 'json', outputPath = null) {
    const report = this.getAnalysisReport();

    switch (format) {
      case 'json':
        return this.exportJsonReport(report, outputPath);
      case 'html':
        return this.exportHtmlReport(report, outputPath);
      case 'lcov':
        return this.exportLcovReport(report, outputPath);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  exportJsonReport(report, outputPath) {
    const jsonString = JSON.stringify(report, null, 2);

    if (outputPath) {
      return fs.writeFile(outputPath, jsonString).then(() => outputPath);
    }

    return Promise.resolve(jsonString);
  }

  exportHtmlReport(report, outputPath) {
    const html = this.generateHtmlReport(report);

    if (outputPath) {
      return fs.writeFile(outputPath, html).then(() => outputPath);
    }

    return Promise.resolve(html);
  }

  generateHtmlReport(report) {
    const overall = report.overall;
    const summary = report.summary;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Code Coverage Analysis Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: #2c3e50; color: white; padding: 20px; margin: -20px -20px 20px -20px; border-radius: 8px 8px 0 0; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric { background: #f8f9fa; padding: 15px; border-radius: 6px; text-align: center; }
        .metric-value { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .metric-label { color: #666; font-size: 14px; }
        .coverage-bar { background: #e9ecef; height: 20px; border-radius: 10px; overflow: hidden; margin: 10px 0; }
        .coverage-fill { height: 100%; background: #28a745; transition: width 0.3s ease; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
        .file-analysis { background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; margin-bottom: 10px; }
        .recommendation { background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; margin-bottom: 10px; border-radius: 4px; }
        .high-priority { border-left: 4px solid #dc3545; }
        .medium-priority { border-left: 4px solid #ffc107; }
        .status-excellent { color: #27ae60; }
        .status-good { color: #3498db; }
        .status-fair { color: #f39c12; }
        .status-poor { color: #e74c3c; }
        .status-critical { color: #dc3545; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Code Coverage Analysis Report</h1>
            <p>Generated: ${new Date(report.timestamp).toLocaleString()}</p>
            <p>Status: <span class="status-${summary.status}">${summary.status.toUpperCase()}</span></p>
        </div>

        <div class="summary">
            <div class="metric">
                <div class="metric-value">${summary.totalFiles}</div>
                <div class="metric-label">Files Analyzed</div>
            </div>
            <div class="metric">
                <div class="metric-value">${summary.overallCoverage.toFixed(1)}%</div>
                <div class="metric-label">Overall Coverage</div>
            </div>
            <div class="metric">
                <div class="metric-value">${summary.recommendationsCount}</div>
                <div class="metric-label">Recommendations</div>
            </div>
            <div class="metric">
                <div class="metric-value">${summary.criticalRecommendations}</div>
                <div class="metric-label">Critical Issues</div>
            </div>
        </div>

        ${overall ? `
        <div class="section">
            <h2>Coverage Breakdown</h2>
            <div class="summary">
                <div class="metric">
                    <div class="metric-value">${overall.statementCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Statement Coverage</div>
                    <div class="coverage-bar">
                        <div class="coverage-fill" style="width: ${overall.statementCoverage}%"></div>
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-value">${overall.branchCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Branch Coverage</div>
                    <div class="coverage-bar">
                        <div class="coverage-fill" style="width: ${overall.branchCoverage}%"></div>
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-value">${overall.functionCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Function Coverage</div>
                    <div class="coverage-bar">
                        <div class="coverage-fill" style="width: ${overall.functionCoverage}%"></div>
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-value">${overall.lineCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Line Coverage</div>
                    <div class="coverage-bar">
                        <div class="coverage-fill" style="width: ${overall.lineCoverage}%"></div>
                    </div>
                </div>
            </div>
        </div>

        <div class="section">
            <h2>Specialized Coverage</h2>
            <div class="summary">
                <div class="metric">
                    <div class="metric-value">${overall.criticalPathCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Critical Paths</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${overall.securityCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Security Functions</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${overall.businessLogicCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Business Logic</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${overall.errorHandlingCoverage.toFixed(1)}%</div>
                    <div class="metric-label">Error Handling</div>
                </div>
            </div>
        </div>
        ` : ''}

        ${report.recommendations.length > 0 ? `
        <div class="section">
            <h2>Recommendations</h2>
            ${report.recommendations.map(rec => `
                <div class="recommendation ${rec.priority === 'high' ? 'high-priority' : 'medium-priority'}">
                    <h3>${rec.title}</h3>
                    <p><strong>Priority:</strong> ${rec.priority}</p>
                    <p><strong>Current:</strong> ${rec.currentCoverage.toFixed(1)}% | <strong>Target:</strong> ${rec.targetCoverage}%</p>
                    <p><strong>Description:</strong> ${rec.description}</p>
                    <p><strong>Recommendations:</strong></p>
                    <ul>
                        ${rec.recommendations.map(r => `<li>${r}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
        ` : ''}
    </div>
</body>
</html>`;
  }

  exportLcovReport(report, outputPath) {
    if (!this.overallAnalysis) {
      return Promise.resolve('');
    }

    let lcovContent = 'TN:\n'; // Test name

    for (const [filePath, analysis] of this.fileAnalyses) {
      lcovContent += `SF:${filePath}\n`; // Source file

      // Function coverage
      for (let i = 0; i < analysis.totalFunctions; i++) {
        const covered = i < analysis.coveredFunctions ? 1 : 0;
        lcovContent += `FNA:${i},${covered}\n`;
      }

      // Line coverage
      for (let i = 1; i <= analysis.totalLines; i++) {
        const covered = i <= analysis.coveredLines ? analysis.totalLines - i + 1 : 0;
        lcovContent += `DA:${i},${covered}\n`;
      }

      lcovContent += `LF:${analysis.totalLines}\n`; // Lines found
      lcovContent += `LH:${analysis.coveredLines}\n`; // Lines hit
      lcovContent += `end_of_record\n`;
    }

    if (outputPath) {
      return fs.writeFile(outputPath, lcovContent).then(() => outputPath);
    }

    return Promise.resolve(lcovContent);
  }

  clear() {
    this.fileAnalyses.clear();
    this.overallAnalysis = null;
    this.recommendations = [];
  }
}

// Export default instance
export default new CoverageAnalyzer();