/**
 * Session Executor
 *
 * Executes test sessions for the WebKit CLI testing framework.
 * Manages test session lifecycle, execution, and result collection.
 *
 * This executor is part of the test execution engine and provides
 * comprehensive test session management capabilities.
 */

import { TestSession } from '../models/test-session.js';
import { TestResult } from '../models/test-result.js';
import { TestStatus } from '../enums/test-status.js';

/**
 * SessionExecutor class for managing test session execution
 */
export class SessionExecutor {
  /**
   * Create a new SessionExecutor instance
   * @param {Object} options - Executor options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   */
  constructor({ logger = console, config = {} } = {}) {
    this.logger = logger;
    this.config = config;
    this.activeSessions = new Map();
    this.sessionHistory = [];
  }

  /**
   * Execute a test session
   * @param {TestSession} session - Test session to execute
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Execution result
   */
  async executeSession(session, options = {}) {
    const sessionId = session.id;
    const startTime = Date.now();

    try {
      // Validate session
      const validation = session.validate();
      if (!validation.isValid) {
        throw new Error(`Invalid session: ${validation.errors.join(', ')}`);
      }

      // Initialize session execution
      this.activeSessions.set(sessionId, {
        session,
        startTime,
        status: TestStatus.RUNNING,
        progress: 0
      });

      this.logger.info(`Starting test session: ${session.name} (${sessionId})`);

      // Execute test configurations
      const results = await this.executeConfigurations(session, options);

      // Calculate session metrics
      const metrics = this.calculateSessionMetrics(results);

      // Complete session
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      const executionResult = {
        sessionId,
        sessionName: session.name,
        status: TestStatus.COMPLETED,
        startTime,
        endTime,
        executionTime,
        results,
        metrics,
        summary: this.generateSessionSummary(results, metrics)
      };

      // Update session
      session.addResults(results);
      session.updateMetrics(metrics);
      session.markCompleted();

      // Clean up active session
      this.activeSessions.delete(sessionId);
      this.sessionHistory.push(executionResult);

      this.logger.info(`Completed test session: ${session.name} in ${executionTime}ms`);

      return executionResult;

    } catch (error) {
      // Handle execution error
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      const errorResult = {
        sessionId,
        sessionName: session.name,
        status: TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        error: error.message,
        results: [],
        metrics: {
          totalTests: 0,
          passedTests: 0,
          failedTests: 0,
          skippedTests: 0,
          successRate: 0
        }
      };

      // Mark session as failed
      session.markFailed(error.message);

      // Clean up active session
      this.activeSessions.delete(sessionId);
      this.sessionHistory.push(errorResult);

      this.logger.error(`Failed test session: ${session.name} - ${error.message}`);

      return errorResult;
    }
  }

  /**
   * Execute test configurations in a session
   * @param {TestSession} session - Test session
   * @param {Object} options - Execution options
   * @returns {Promise<Array>} Array of test results
   */
  async executeConfigurations(session, options = {}) {
    const results = [];
    const configurations = session.configurations || [];

    for (let i = 0; i < configurations.length; i++) {
      const config = configurations[i];

      // Update progress
      this.updateSessionProgress(session.id, (i / configurations.length) * 100);

      try {
        const configResult = await this.executeConfiguration(config, session, options);
        results.push(configResult);
      } catch (error) {
        const errorResult = {
          configurationId: config.id,
          configurationName: config.name,
          status: TestStatus.FAILED,
          error: error.message,
          executionTime: 0,
          testResults: []
        };
        results.push(errorResult);
        this.logger.error(`Failed configuration ${config.name}: ${error.message}`);
      }
    }

    return results;
  }

  /**
   * Execute a single test configuration
   * @param {Object} configuration - Test configuration
   * @param {TestSession} session - Test session
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Configuration execution result
   */
  async executeConfiguration(configuration, session, options = {}) {
    const startTime = Date.now();
    const testDefinitions = configuration.testDefinitions || [];
    const testResults = [];

    this.logger.info(`Executing configuration: ${configuration.name}`);

    // Execute test definitions
    for (const testDef of testDefinitions) {
      try {
        const testResult = await this.executeTestDefinition(testDef, configuration, options);
        testResults.push(testResult);
      } catch (error) {
        const errorResult = {
          testId: testDef.id,
          testName: testDef.name,
          status: TestStatus.FAILED,
          error: error.message,
          executionTime: 0
        };
        testResults.push(errorResult);
      }
    }

    const endTime = Date.now();
    const executionTime = endTime - startTime;

    // Calculate configuration metrics
    const passedTests = testResults.filter(r => r.status === TestStatus.PASSED).length;
    const failedTests = testResults.filter(r => r.status === TestStatus.FAILED).length;
    const skippedTests = testResults.filter(r => r.status === TestStatus.SKIPPED).length;

    return {
      configurationId: configuration.id,
      configurationName: configuration.name,
      status: failedTests > 0 ? TestStatus.FAILED : TestStatus.PASSED,
      startTime,
      endTime,
      executionTime,
      testResults,
      metrics: {
        totalTests: testResults.length,
        passedTests,
        failedTests,
        skippedTests,
        successRate: testResults.length > 0 ? (passedTests / testResults.length) * 100 : 0
      }
    };
  }

  /**
   * Execute a single test definition
   * @param {Object} testDefinition - Test definition
   * @param {Object} configuration - Test configuration
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Test execution result
   */
  async executeTestDefinition(testDefinition, configuration, options = {}) {
    const startTime = Date.now();

    try {
      // This is a placeholder for actual test execution
      // In a real implementation, this would execute the actual test
      const testResult = await this.mockTestExecution(testDefinition, options);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      return {
        testId: testDefinition.id,
        testName: testDefinition.name,
        status: testResult.status,
        startTime,
        endTime,
        executionTime,
        output: testResult.output,
        error: testResult.error,
        metrics: testResult.metrics
      };

    } catch (error) {
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      return {
        testId: testDefinition.id,
        testName: testDefinition.name,
        status: TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        error: error.message,
        metrics: {
          memoryUsage: 0,
          cpuUsage: 0
        }
      };
    }
  }

  /**
   * Mock test execution (placeholder for real implementation)
   * @param {Object} testDefinition - Test definition
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Mock test result
   */
  async mockTestExecution(testDefinition, options = {}) {
    // Simulate test execution delay
    await new Promise(resolve => setTimeout(resolve, 10 + Math.random() * 50));

    // Simulate test success/failure based on test name
    const isSuccess = !testDefinition.name.toLowerCase().includes('fail');

    return {
      status: isSuccess ? TestStatus.PASSED : TestStatus.FAILED,
      output: isSuccess ? 'Test passed successfully' : 'Test failed as expected',
      error: isSuccess ? null : 'Simulated test failure',
      metrics: {
        memoryUsage: Math.floor(Math.random() * 1000000),
        cpuUsage: Math.floor(Math.random() * 100)
      }
    };
  }

  /**
   * Calculate session metrics from results
   * @param {Array} results - Configuration results
   * @returns {Object} Session metrics
   */
  calculateSessionMetrics(results) {
    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    let skippedTests = 0;
    let totalExecutionTime = 0;

    results.forEach(configResult => {
      totalTests += configResult.metrics.totalTests || 0;
      passedTests += configResult.metrics.passedTests || 0;
      failedTests += configResult.metrics.failedTests || 0;
      skippedTests += configResult.metrics.skippedTests || 0;
      totalExecutionTime += configResult.executionTime || 0;
    });

    return {
      totalTests,
      passedTests,
      failedTests,
      skippedTests,
      successRate: totalTests > 0 ? (passedTests / totalTests) * 100 : 0,
      totalExecutionTime,
      averageExecutionTime: results.length > 0 ? totalExecutionTime / results.length : 0
    };
  }

  /**
   * Generate session summary
   * @param {Array} results - Configuration results
   * @param {Object} metrics - Session metrics
   * @returns {Object} Session summary
   */
  generateSessionSummary(results, metrics) {
    return {
      totalConfigurations: results.length,
      passedConfigurations: results.filter(r => r.status === TestStatus.PASSED).length,
      failedConfigurations: results.filter(r => r.status === TestStatus.FAILED).length,
      ...metrics,
      overallStatus: metrics.failedTests > 0 ? TestStatus.FAILED : TestStatus.PASSED
    };
  }

  /**
   * Update session progress
   * @param {string} sessionId - Session ID
   * @param {number} progress - Progress percentage
   */
  updateSessionProgress(sessionId, progress) {
    const activeSession = this.activeSessions.get(sessionId);
    if (activeSession) {
      activeSession.progress = Math.min(100, Math.max(0, progress));
    }
  }

  /**
   * Get active session status
   * @param {string} sessionId - Session ID
   * @returns {Object|null} Session status or null if not found
   */
  getSessionStatus(sessionId) {
    const activeSession = this.activeSessions.get(sessionId);
    if (activeSession) {
      return {
        sessionId,
        sessionName: activeSession.session.name,
        status: activeSession.status,
        progress: activeSession.progress,
        startTime: activeSession.startTime
      };
    }
    return null;
  }

  /**
   * Get all active sessions
   * @returns {Array} Array of active session statuses
   */
  getActiveSessions() {
    return Array.from(this.activeSessions.values()).map(session => ({
      sessionId: session.session.id,
      sessionName: session.session.name,
      status: session.status,
      progress: session.progress,
      startTime: session.startTime
    }));
  }

  /**
   * Cancel a running session
   * @param {string} sessionId - Session ID to cancel
   * @returns {boolean} True if session was cancelled
   */
  cancelSession(sessionId) {
    const activeSession = this.activeSessions.get(sessionId);
    if (activeSession) {
      activeSession.status = TestStatus.CANCELLED;
      activeSession.session.markCancelled();
      this.activeSessions.delete(sessionId);
      this.logger.info(`Cancelled test session: ${activeSession.session.name}`);
      return true;
    }
    return false;
  }

  /**
   * Get session history
   * @param {number} limit - Maximum number of history items to return
   * @returns {Array} Session history
   */
  getSessionHistory(limit = 50) {
    return this.sessionHistory.slice(-limit);
  }

  /**
   * Clear session history
   */
  clearHistory() {
    this.sessionHistory = [];
    this.logger.info('Cleared session history');
  }

  /**
   * Get execution statistics
   * @returns {Object} Execution statistics
   */
  getStatistics() {
    const totalSessions = this.sessionHistory.length;
    const successfulSessions = this.sessionHistory.filter(s => s.status === TestStatus.COMPLETED).length;
    const failedSessions = this.sessionHistory.filter(s => s.status === TestStatus.FAILED).length;

    return {
      totalSessions,
      successfulSessions,
      failedSessions,
      successRate: totalSessions > 0 ? (successfulSessions / totalSessions) * 100 : 0,
      activeSessions: this.activeSessions.size,
      averageExecutionTime: totalSessions > 0
        ? this.sessionHistory.reduce((sum, s) => sum + s.executionTime, 0) / totalSessions
        : 0
    };
  }
}

export default SessionExecutor;