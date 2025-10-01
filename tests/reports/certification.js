/**
 * Production Readiness Certification
 *
 * Provides comprehensive certification and validation for WebKit CLI
 * production readiness. Evaluates test results against quality standards
 * and generates certification reports.
 *
 * This module is part of the reporting and analysis system and provides
 * production readiness assessment and certification capabilities.
 */

/**
 * ProductionReadinessCertification class for assessing and certifying production readiness
 */
export class ProductionReadinessCertification {
  /**
   * Create a new ProductionReadinessCertification instance
   * @param {Object} options - Certification options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   */
  constructor({ logger = console, config = {} } = {}) {
    this.logger = logger;
    this.config = config;
    this.standards = this.initializeStandards();
    this.certificationHistory = [];
  }

  /**
   * Initialize certification standards
   * @returns {Object} Certification standards
   */
  initializeStandards() {
    return {
      // Test coverage standards
      testCoverage: {
        minimumOverallCoverage: 80, // 80% minimum test coverage
        criticalPathCoverage: 95, // 95% coverage for critical paths
        unitTestCoverage: 85, // 85% unit test coverage
        integrationTestCoverage: 75, // 75% integration test coverage
        minimumTestCount: 50 // Minimum number of tests
      },

      // Quality standards
      quality: {
        minimumSuccessRate: 95, // 95% minimum success rate
        maximumFlakeRate: 5, // 5% maximum flake rate
        maximumCriticalFailures: 0, // No critical test failures
        maximumTimeoutRate: 2, // 2% maximum timeout rate
        minimumTestStability: 90 // 90% minimum test stability
      },

      // Performance standards
      performance: {
        maximumAverageExecutionTime: 10000, // 10 seconds maximum average execution time
        maximumSlowTestPercentage: 10, // 10% maximum slow tests (>30s)
        maximumMemoryUsage: 500 * 1024 * 1024, // 500MB maximum memory usage
        minimumPerformanceConsistency: 85 // 85% minimum performance consistency
      },

      // Security standards
      security: {
        securityTestsRequired: true, // Security tests are required
        vulnerabilityScanRequired: true, // Vulnerability scanning is required
        maximumSecurityViolations: 0, // No security violations allowed
        minimumSecurityCoverage: 100 // 100% security test coverage required
      },

      // Reliability standards
      reliability: {
        minimumUptime: 99.9, // 99.9% minimum uptime requirement
        maximumErrorRate: 0.1, // 0.1% maximum error rate
        minimumMTBF: 86400, // 24 hours minimum mean time between failures
        disasterRecoveryTested: true, // Disaster recovery must be tested
        rollbackTested: true // Rollback capability must be tested
      },

      // Documentation standards
      documentation: {
        apiDocumentationComplete: true, // API documentation must be complete
        userGuideAvailable: true, // User guide must be available
        deploymentGuideAvailable: true, // Deployment guide must be available
        troubleshootingGuideAvailable: true, // Troubleshooting guide must be available
        minimumDocumentationCoverage: 90 // 90% documentation coverage
      }
    };
  }

  /**
   * Assess production readiness
   * @param {Object} testData - Test data and metrics
   * @param {Object} options - Assessment options
   * @returns {Promise<Object>} Certification result
   */
  async assessProductionReadiness(testData, options = {}) {
    this.logger.info('Starting production readiness assessment...');

    const assessmentId = `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const startTime = Date.now();

    try {
      // Perform comprehensive assessment
      const coverageAssessment = this.assessTestCoverage(testData);
      const qualityAssessment = this.assessQuality(testData);
      const performanceAssessment = this.assessPerformance(testData);
      const securityAssessment = this.assessSecurity(testData);
      const reliabilityAssessment = this.assessReliability(testData);
      const documentationAssessment = this.assessDocumentation(testData);

      // Calculate overall score
      const overallScore = this.calculateOverallScore({
        coverage: coverageAssessment,
        quality: qualityAssessment,
        performance: performanceAssessment,
        security: securityAssessment,
        reliability: reliabilityAssessment,
        documentation: documentationAssessment
      });

      // Determine certification status
      const certificationStatus = this.determineCertificationStatus(overallScore, {
        coverage: coverageAssessment,
        quality: qualityAssessment,
        performance: performanceAssessment,
        security: securityAssessment,
        reliability: reliabilityAssessment,
        documentation: documentationAssessment
      });

      // Generate recommendations
      const recommendations = this.generateRecommendations({
        coverage: coverageAssessment,
        quality: qualityAssessment,
        performance: performanceAssessment,
        security: securityAssessment,
        reliability: reliabilityAssessment,
        documentation: documentationAssessment
      });

      const endTime = Date.now();
      const assessmentTime = endTime - startTime;

      const certification = {
        id: assessmentId,
        timestamp: new Date().toISOString(),
        assessmentTime,
        overallScore,
        status: certificationStatus.status,
        level: certificationStatus.level,
        validUntil: this.calculateExpiryDate(certificationStatus.level),
        assessments: {
          coverage: coverageAssessment,
          quality: qualityAssessment,
          performance: performanceAssessment,
          security: securityAssessment,
          reliability: reliabilityAssessment,
          documentation: documentationAssessment
        },
        recommendations,
        metadata: {
          testDataSummary: this.summarizeTestData(testData),
          standardsVersion: '1.0.0',
          assessor: options.assessor || 'automated'
        }
      };

      // Store in history
      this.certificationHistory.push(certification);

      this.logger.info(`Production readiness assessment completed: ${certification.status} (${overallScore.toFixed(1)}/100)`);

      return certification;

    } catch (error) {
      this.logger.error(`Production readiness assessment failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Assess test coverage
   * @param {Object} testData - Test data
   * @returns {Object} Coverage assessment
   */
  assessTestCoverage(testData) {
    const metrics = testData.metrics || {};
    const standards = this.standards.testCoverage;

    const overallCoverage = metrics.overallCoverage || 0;
    const criticalPathCoverage = metrics.criticalPathCoverage || 0;
    const unitTestCoverage = metrics.unitTestCoverage || 0;
    const integrationTestCoverage = metrics.integrationTestCoverage || 0;
    const totalTests = metrics.totalTests || 0;

    const checks = [
      {
        name: 'Overall Coverage',
        value: overallCoverage,
        standard: standards.minimumOverallCoverage,
        passed: overallCoverage >= standards.minimumOverallCoverage
      },
      {
        name: 'Critical Path Coverage',
        value: criticalPathCoverage,
        standard: standards.criticalPathCoverage,
        passed: criticalPathCoverage >= standards.criticalPathCoverage
      },
      {
        name: 'Unit Test Coverage',
        value: unitTestCoverage,
        standard: standards.unitTestCoverage,
        passed: unitTestCoverage >= standards.unitTestCoverage
      },
      {
        name: 'Integration Test Coverage',
        value: integrationTestCoverage,
        standard: standards.integrationTestCoverage,
        passed: integrationTestCoverage >= standards.integrationTestCoverage
      },
      {
        name: 'Test Count',
        value: totalTests,
        standard: standards.minimumTestCount,
        passed: totalTests >= standards.minimumTestCount
      }
    ];

    const passedChecks = checks.filter(c => c.passed).length;
    const score = (passedChecks / checks.length) * 100;

    return {
      category: 'Test Coverage',
      score,
      passed: score >= 80, // 80% passing threshold for category
      checks,
      summary: {
        overallCoverage,
        criticalPathCoverage,
        unitTestCoverage,
        integrationTestCoverage,
        totalTests
      },
      criticalIssues: checks.filter(c => !c.passed && c.name.includes('Critical')).map(c => ({
        check: c.name,
        value: c.value,
        standard: c.standard,
        severity: 'critical'
      }))
    };
  }

  /**
   * Assess quality metrics
   * @param {Object} testData - Test data
   * @returns {Object} Quality assessment
   */
  assessQuality(testData) {
    const metrics = testData.metrics || {};
    const standards = this.standards.quality;

    const successRate = metrics.successRate || 0;
    const flakeRate = metrics.flakeRate || 0;
    const criticalFailures = metrics.criticalFailures || 0;
    const timeoutRate = metrics.timeoutRate || 0;
    const testStability = metrics.testStability || 0;

    const checks = [
      {
        name: 'Success Rate',
        value: successRate,
        standard: standards.minimumSuccessRate,
        passed: successRate >= standards.minimumSuccessRate
      },
      {
        name: 'Flake Rate',
        value: flakeRate,
        standard: standards.maximumFlakeRate,
        passed: flakeRate <= standards.maximumFlakeRate
      },
      {
        name: 'Critical Failures',
        value: criticalFailures,
        standard: standards.maximumCriticalFailures,
        passed: criticalFailures <= standards.maximumCriticalFailures
      },
      {
        name: 'Timeout Rate',
        value: timeoutRate,
        standard: standards.maximumTimeoutRate,
        passed: timeoutRate <= standards.maximumTimeoutRate
      },
      {
        name: 'Test Stability',
        value: testStability,
        standard: standards.minimumTestStability,
        passed: testStability >= standards.minimumTestStability
      }
    ];

    const passedChecks = checks.filter(c => c.passed).length;
    const score = (passedChecks / checks.length) * 100;

    return {
      category: 'Quality',
      score,
      passed: score >= 80,
      checks,
      summary: {
        successRate,
        flakeRate,
        criticalFailures,
        timeoutRate,
        testStability
      },
      criticalIssues: checks.filter(c => !c.passed && (
        c.name === 'Critical Failures' || c.name === 'Success Rate'
      )).map(c => ({
        check: c.name,
        value: c.value,
        standard: c.standard,
        severity: 'critical'
      }))
    };
  }

  /**
   * Assess performance metrics
   * @param {Object} testData - Test data
   * @returns {Object} Performance assessment
   */
  assessPerformance(testData) {
    const metrics = testData.metrics || {};
    const standards = this.standards.performance;

    const avgExecutionTime = metrics.averageExecutionTime || 0;
    const slowTestPercentage = metrics.slowTestPercentage || 0;
    const memoryUsage = metrics.averageMemoryUsage || 0;
    const performanceConsistency = metrics.performanceConsistency || 0;

    const checks = [
      {
        name: 'Average Execution Time',
        value: avgExecutionTime,
        standard: standards.maximumAverageExecutionTime,
        passed: avgExecutionTime <= standards.maximumAverageExecutionTime
      },
      {
        name: 'Slow Test Percentage',
        value: slowTestPercentage,
        standard: standards.maximumSlowTestPercentage,
        passed: slowTestPercentage <= standards.maximumSlowTestPercentage
      },
      {
        name: 'Memory Usage',
        value: memoryUsage,
        standard: standards.maximumMemoryUsage,
        passed: memoryUsage <= standards.maximumMemoryUsage
      },
      {
        name: 'Performance Consistency',
        value: performanceConsistency,
        standard: standards.minimumPerformanceConsistency,
        passed: performanceConsistency >= standards.minimumPerformanceConsistency
      }
    ];

    const passedChecks = checks.filter(c => c.passed).length;
    const score = (passedChecks / checks.length) * 100;

    return {
      category: 'Performance',
      score,
      passed: score >= 80,
      checks,
      summary: {
        avgExecutionTime,
        slowTestPercentage,
        memoryUsage,
        performanceConsistency
      },
      criticalIssues: checks.filter(c => !c.passed && c.name === 'Memory Usage').map(c => ({
        check: c.name,
        value: c.value,
        standard: c.standard,
        severity: 'critical'
      }))
    };
  }

  /**
   * Assess security metrics
   * @param {Object} testData - Test data
   * @returns {Object} Security assessment
   */
  assessSecurity(testData) {
    const securityData = testData.security || {};
    const standards = this.standards.security;

    const securityTests = securityData.securityTests || false;
    const vulnerabilityScan = securityData.vulnerabilityScan || false;
    const securityViolations = securityData.securityViolations || 0;
    const securityCoverage = securityData.securityCoverage || 0;

    const checks = [
      {
        name: 'Security Tests',
        value: securityTests,
        standard: standards.securityTestsRequired,
        passed: securityTests === standards.securityTestsRequired
      },
      {
        name: 'Vulnerability Scan',
        value: vulnerabilityScan,
        standard: standards.vulnerabilityScanRequired,
        passed: vulnerabilityScan === standards.vulnerabilityScanRequired
      },
      {
        name: 'Security Violations',
        value: securityViolations,
        standard: standards.maximumSecurityViolations,
        passed: securityViolations <= standards.maximumSecurityViolations
      },
      {
        name: 'Security Coverage',
        value: securityCoverage,
        standard: standards.minimumSecurityCoverage,
        passed: securityCoverage >= standards.minimumSecurityCoverage
      }
    ];

    const passedChecks = checks.filter(c => c.passed).length;
    const score = (passedChecks / checks.length) * 100;

    return {
      category: 'Security',
      score,
      passed: score >= 80,
      checks,
      summary: {
        securityTests,
        vulnerabilityScan,
        securityViolations,
        securityCoverage
      },
      criticalIssues: checks.filter(c => !c.passed).map(c => ({
        check: c.name,
        value: c.value,
        standard: c.standard,
        severity: 'critical'
      }))
    };
  }

  /**
   * Assess reliability metrics
   * @param {Object} testData - Test data
   * @returns {Object} Reliability assessment
   */
  assessReliability(testData) {
    const reliabilityData = testData.reliability || {};
    const standards = this.standards.reliability;

    const uptime = reliabilityData.uptime || 0;
    const errorRate = reliabilityData.errorRate || 100;
    const mtbf = reliabilityData.mtbf || 0;
    const disasterRecoveryTested = reliabilityData.disasterRecoveryTested || false;
    const rollbackTested = reliabilityData.rollbackTested || false;

    const checks = [
      {
        name: 'Uptime',
        value: uptime,
        standard: standards.minimumUptime,
        passed: uptime >= standards.minimumUptime
      },
      {
        name: 'Error Rate',
        value: errorRate,
        standard: standards.maximumErrorRate,
        passed: errorRate <= standards.maximumErrorRate
      },
      {
        name: 'Mean Time Between Failures',
        value: mtbf,
        standard: standards.minimumMTBF,
        passed: mtbf >= standards.minimumMTBF
      },
      {
        name: 'Disaster Recovery Tested',
        value: disasterRecoveryTested,
        standard: standards.disasterRecoveryTested,
        passed: disasterRecoveryTested === standards.disasterRecoveryTested
      },
      {
        name: 'Rollback Tested',
        value: rollbackTested,
        standard: standards.rollbackTested,
        passed: rollbackTested === standards.rollbackTested
      }
    ];

    const passedChecks = checks.filter(c => c.passed).length;
    const score = (passedChecks / checks.length) * 100;

    return {
      category: 'Reliability',
      score,
      passed: score >= 80,
      checks,
      summary: {
        uptime,
        errorRate,
        mtbf,
        disasterRecoveryTested,
        rollbackTested
      },
      criticalIssues: checks.filter(c => !c.passed && (
        c.name === 'Uptime' || c.name === 'Error Rate'
      )).map(c => ({
        check: c.name,
        value: c.value,
        standard: c.standard,
        severity: 'critical'
      }))
    };
  }

  /**
   * Assess documentation metrics
   * @param {Object} testData - Test data
   * @returns {Object} Documentation assessment
   */
  assessDocumentation(testData) {
    const documentationData = testData.documentation || {};
    const standards = this.standards.documentation;

    const apiDocumentation = documentationData.apiDocumentationComplete || false;
    const userGuide = documentationData.userGuideAvailable || false;
    const deploymentGuide = documentationData.deploymentGuideAvailable || false;
    const troubleshootingGuide = documentationData.troubleshootingGuideAvailable || false;
    const documentationCoverage = documentationData.documentationCoverage || 0;

    const checks = [
      {
        name: 'API Documentation',
        value: apiDocumentation,
        standard: standards.apiDocumentationComplete,
        passed: apiDocumentation === standards.apiDocumentationComplete
      },
      {
        name: 'User Guide',
        value: userGuide,
        standard: standards.userGuideAvailable,
        passed: userGuide === standards.userGuideAvailable
      },
      {
        name: 'Deployment Guide',
        value: deploymentGuide,
        standard: standards.deploymentGuideAvailable,
        passed: deploymentGuide === standards.deploymentGuideAvailable
      },
      {
        name: 'Troubleshooting Guide',
        value: troubleshootingGuide,
        standard: standards.troubleshootingGuideAvailable,
        passed: troubleshootingGuide === standards.troubleshootingGuideAvailable
      },
      {
        name: 'Documentation Coverage',
        value: documentationCoverage,
        standard: standards.minimumDocumentationCoverage,
        passed: documentationCoverage >= standards.minimumDocumentationCoverage
      }
    ];

    const passedChecks = checks.filter(c => c.passed).length;
    const score = (passedChecks / checks.length) * 100;

    return {
      category: 'Documentation',
      score,
      passed: score >= 80,
      checks,
      summary: {
        apiDocumentation,
        userGuide,
        deploymentGuide,
        troubleshootingGuide,
        documentationCoverage
      },
      criticalIssues: [] // Documentation issues are typically not critical
    };
  }

  /**
   * Calculate overall score
   * @param {Object} assessments - Individual assessments
   * @returns {number} Overall score
   */
  calculateOverallScore(assessments) {
    const weights = {
      coverage: 0.2,
      quality: 0.3,
      performance: 0.15,
      security: 0.2,
      reliability: 0.1,
      documentation: 0.05
    };

    let overallScore = 0;

    Object.keys(weights).forEach(category => {
      const assessment = assessments[category];
      const weight = weights[category];
      overallScore += assessment.score * weight;
    });

    return Math.round(overallScore * 100) / 100;
  }

  /**
   * Determine certification status
   * @param {number} overallScore - Overall score
   * @param {Object} assessments - Individual assessments
   * @returns {Object} Certification status
   */
  determineCertificationStatus(overallScore, assessments) {
    // Check for critical issues that prevent certification
    const hasCriticalIssues = Object.values(assessments).some(a => a.criticalIssues.length > 0);
    const failedCategories = Object.values(assessments).filter(a => !a.passed).length;

    if (hasCriticalIssues) {
      return {
        status: 'failed',
        level: 'none',
        reason: 'Critical issues found that prevent certification'
      };
    }

    if (failedCategories > 2) {
      return {
        status: 'failed',
        level: 'none',
        reason: 'Too many failed categories'
      };
    }

    // Determine certification level based on score
    if (overallScore >= 95) {
      return {
        status: 'certified',
        level: 'platinum',
        description: 'Exceptional production readiness'
      };
    } else if (overallScore >= 85) {
      return {
        status: 'certified',
        level: 'gold',
        description: 'Excellent production readiness'
      };
    } else if (overallScore >= 75) {
      return {
        status: 'certified',
        level: 'silver',
        description: 'Good production readiness'
      };
    } else if (overallScore >= 65) {
      return {
        status: 'provisional',
        level: 'bronze',
        description: 'Conditional production readiness with monitoring'
      };
    } else {
      return {
        status: 'failed',
        level: 'none',
        reason: `Insufficient score (${overallScore.toFixed(1)}%)`
      };
    }
  }

  /**
   * Calculate certification expiry date
   * @param {string} level - Certification level
   * @returns {Date} Expiry date
   */
  calculateExpiryDate(level) {
    const now = new Date();
    let validityDays;

    switch (level) {
      case 'platinum':
        validityDays = 180; // 6 months
        break;
      case 'gold':
        validityDays = 120; // 4 months
        break;
      case 'silver':
        validityDays = 90; // 3 months
        break;
      case 'bronze':
        validityDays = 30; // 1 month
        break;
      default:
        validityDays = 0;
    }

    return new Date(now.getTime() + (validityDays * 24 * 60 * 60 * 1000));
  }

  /**
   * Generate recommendations
   * @param {Object} assessments - Individual assessments
   * @returns {Array<Object>} Recommendations
   */
  generateRecommendations(assessments) {
    const recommendations = [];

    Object.entries(assessments).forEach(([category, assessment]) => {
      if (!assessment.passed) {
        recommendations.push({
          category: assessment.category,
          priority: assessment.criticalIssues.length > 0 ? 'critical' : 'high',
          title: `Improve ${assessment.category}`,
          description: `${assessment.category} score of ${assessment.score.toFixed(1)}% is below the required threshold`,
          failedChecks: assessment.checks.filter(c => !c.passed).map(c => c.name),
          estimatedImpact: 'medium'
        });
      }

      // Add recommendations for sub-optimal scores
      if (assessment.score < 90 && assessment.passed) {
        recommendations.push({
          category: assessment.category,
          priority: 'medium',
          title: `Optimize ${assessment.category}`,
          description: `${assessment.category} can be improved from ${assessment.score.toFixed(1)}% to 90%+`,
          estimatedImpact: 'low'
        });
      }
    });

    // Sort recommendations by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return recommendations;
  }

  /**
   * Summarize test data
   * @param {Object} testData - Test data
   * @returns {Object} Test data summary
   */
  summarizeTestData(testData) {
    const metrics = testData.metrics || {};

    return {
      totalTests: metrics.totalTests || 0,
      successRate: metrics.successRate || 0,
      executionTime: metrics.totalExecutionTime || 0,
      memoryUsage: metrics.totalMemoryUsage || 0,
      testCategories: Object.keys(testData.categories || {}).length,
      assessmentTimestamp: new Date().toISOString()
    };
  }

  /**
   * Get certification by ID
   * @param {string} certificationId - Certification ID
   * @returns {Object|null} Certification or null if not found
   */
  getCertification(certificationId) {
    return this.certificationHistory.find(c => c.id === certificationId) || null;
  }

  /**
   * Get latest certification
   * @returns {Object|null} Latest certification or null if none exist
   */
  getLatestCertification() {
    if (this.certificationHistory.length === 0) return null;

    return this.certificationHistory.reduce((latest, current) =>
      current.timestamp > latest.timestamp ? current : latest
    );
  }

  /**
   * Get certification history
   * @param {number} limit - Maximum number of certifications to return
   * @returns {Array<Object>} Certification history
   */
  getCertificationHistory(limit = 50) {
    return this.certificationHistory.slice(-limit);
  }

  /**
   * Check if current certification is valid
   * @returns {boolean} True if current certification is valid
   */
  isCurrentCertificationValid() {
    const latest = this.getLatestCertification();
    if (!latest) return false;

    return new Date() < new Date(latest.validUntil);
  }

  /**
   * Generate certification report
   * @param {string} certificationId - Certification ID
   * @param {string} format - Report format ('html', 'pdf', 'json')
   * @returns {Promise<string>} Generated report
   */
  async generateCertificationReport(certificationId, format = 'html') {
    const certification = this.getCertification(certificationId);
    if (!certification) {
      throw new Error(`Certification not found: ${certificationId}`);
    }

    switch (format) {
      case 'html':
        return this.generateHTMLReport(certification);
      case 'json':
        return JSON.stringify(certification, null, 2);
      default:
        throw new Error(`Unsupported report format: ${format}`);
    }
  }

  /**
   * Generate HTML certification report
   * @param {Object} certification - Certification data
   * @returns {string} HTML report
   */
  generateHTMLReport(certification) {
    const statusColor = {
      certified: '#10b981',
      provisional: '#f59e0b',
      failed: '#ef4444'
    };

    const levelColor = {
      platinum: '#8b5cf6',
      gold: '#f59e0b',
      silver: '#6b7280',
      bronze: '#92400e',
      none: '#ef4444'
    };

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Production Readiness Certification</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }
        .container { max-width: 800px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .header { padding: 30px; border-bottom: 1px solid #e5e7eb; text-align: center; }
        .content { padding: 30px; }
        .status { padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; font-size: 1.2em; font-weight: bold; }
        .score { font-size: 3em; font-weight: bold; margin: 20px 0; text-align: center; }
        .assessment { margin: 20px 0; padding: 20px; border-radius: 8px; background: #f8fafc; }
        .assessment h3 { margin-top: 0; color: #1f2937; }
        .check { margin: 10px 0; padding: 10px; border-radius: 4px; }
        .check.passed { background: #d1fae5; color: #065f46; }
        .check.failed { background: #fee2e2; color: #991b1b; }
        .recommendations { margin: 20px 0; }
        .recommendation { padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #3b82f6; background: #eff6ff; }
        .recommendation.critical { border-left-color: #ef4444; background: #fef2f2; }
        .recommendation.high { border-left-color: #f59e0b; background: #fffbeb; }
        .footer { padding: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 0.9em; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Production Readiness Certification</h1>
            <p>Certificate ID: ${certification.id}</p>
            <p>Generated: ${new Date(certification.timestamp).toLocaleString()}</p>
            <div class="status" style="background-color: ${statusColor[certification.status]}20; color: ${statusColor[certification.status]};">
                ${certification.status.toUpperCase()} - ${certification.level.toUpperCase()}
            </div>
        </div>

        <div class="content">
            <div class="score" style="color: ${levelColor[certification.level]};">
                ${certification.overallScore.toFixed(1)}%
            </div>

            <p style="text-align: center; font-size: 1.1em; color: #6b7280;">
                Valid until ${new Date(certification.validUntil).toLocaleDateString()}
            </p>

            ${Object.values(certification.assessments).map(assessment => `
                <div class="assessment">
                    <h3>${assessment.category}</h3>
                    <p><strong>Score:</strong> ${assessment.score.toFixed(1)}%</p>
                    <div>
                        ${assessment.checks.map(check => `
                            <div class="check ${check.passed ? 'passed' : 'failed'}">
                                <strong>${check.name}:</strong> ${check.value.toFixed(1)}% (Standard: ${check.standard}${typeof check.standard === 'string' ? '' : '%'})
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}

            ${certification.recommendations.length > 0 ? `
                <div class="recommendations">
                    <h3>Recommendations</h3>
                    ${certification.recommendations.map(rec => `
                        <div class="recommendation ${rec.priority}">
                            <strong>${rec.title}</strong> (${rec.priority})
                            <p>${rec.description}</p>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <div class="footer">
                <p>This certification was generated by the WebKit CLI Testing Framework</p>
                <p>Standards Version: ${certification.metadata.standardsVersion}</p>
            </div>
        </div>
    </div>
</body>
</html>
    `;
  }

  /**
   * Update certification standards
   * @param {Object} newStandards - New standards to apply
   */
  updateStandards(newStandards) {
    this.standards = { ...this.standards, ...newStandards };
    this.logger.info('Updated certification standards');
  }

  /**
   * Clear certification history
   */
  clearHistory() {
    this.certificationHistory = [];
    this.logger.info('Cleared certification history');
  }
}

export default ProductionReadinessCertification;