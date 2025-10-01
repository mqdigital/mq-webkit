import { v4 as uuidv4 } from 'uuid';
import { TestSession } from '../test-session.js';
import { TestResult } from '../test-result.js';
import { TestStatus } from '../enums/test-status.js';

/**
 * Test Session Management Service
 *
 * Manages test session lifecycle and coordination:
 * - Session creation and initialization
 * - Session lifecycle management
 * - Test execution coordination
 * - Session state management
 * - Session persistence and recovery
 * - Session monitoring and health checks
 * - Session cleanup and resource management
 * - Session metrics collection
 */
export class TestSessionService {
  constructor({
    sessionStore = new Map(),
    activeSessionLimit = 10,
    sessionTimeout = 300000, // 5 minutes
    persistenceService = null,
    metricsService = null
  } = {}) {
    this.sessionStore = sessionStore;
    this.activeSessionLimit = activeSessionLimit;
    this.sessionTimeout = sessionTimeout;
    this.persistenceService = persistenceService;
    this.metricsService = metricsService;

    // Runtime properties
    this.activeSessions = new Set();
    this.sessionHistory = [];
    this.sessionStats = {
      totalSessions: 0,
      activeSessions: 0,
      completedSessions: 0,
      failedSessions: 0,
      averageSessionDuration: 0
    };
  }

  /**
   * Create a new test session
   */
  async createSession(config = {}) {
    if (this.activeSessions.size >= this.activeSessionLimit) {
      throw new Error(`Maximum active sessions limit reached: ${this.activeSessionLimit}`);
    }

    const sessionId = uuidv4();
    const session = new TestSession({
      id: sessionId,
      name: config.name || `Test Session ${Date.now()}`,
      description: config.description || '',
      testCases: config.testCases || [],
      timeout: config.timeout || this.sessionTimeout,
      environment: config.environment || {},
      metadata: config.metadata || {}
    });

    // Initialize session
    await session.initialize();

    // Store session
    this.sessionStore.set(sessionId, session);
    this.activeSessions.add(sessionId);

    // Update statistics
    this.sessionStats.totalSessions++;
    this.sessionStats.activeSessions++;

    // Persist session if service available
    if (this.persistenceService) {
      await this.persistenceService.saveSession(session);
    }

    return session;
  }

  /**
   * Get session by ID
   */
  async getSession(sessionId) {
    const session = this.sessionStore.get(sessionId);

    if (!session) {
      // Try to recover from persistence
      if (this.persistenceService) {
        const recoveredSession = await this.persistenceService.loadSession(sessionId);
        if (recoveredSession) {
          this.sessionStore.set(sessionId, recoveredSession);
          return recoveredSession;
        }
      }
      throw new Error(`Session not found: ${sessionId}`);
    }

    return session;
  }

  /**
   * Get all active sessions
   */
  getActiveSessions() {
    return Array.from(this.activeSessions)
      .map(sessionId => this.sessionStore.get(sessionId))
      .filter(session => session && session.status === TestStatus.RUNNING);
  }

  /**
   * Get all sessions with optional filtering
   */
  getAllSessions(filters = {}) {
    const sessions = Array.from(this.sessionStore.values());

    return sessions.filter(session => {
      if (filters.status && session.status !== filters.status) return false;
      if (filters.name && !session.name.includes(filters.name)) return false;
      if (filters.createdAfter && new Date(session.createdAt) < filters.createdAfter) return false;
      if (filters.createdBefore && new Date(session.createdAt) > filters.createdBefore) return false;
      return true;
    });
  }

  /**
   * Start a session
   */
  async startSession(sessionId, context = {}) {
    const session = await this.getSession(sessionId);

    if (session.status !== TestStatus.PENDING) {
      throw new Error(`Session cannot be started from status: ${session.status}`);
    }

    await session.start(context);

    // Monitor session timeout
    this.setupSessionTimeout(session);

    return session;
  }

  /**
   * Pause a session
   */
  async pauseSession(sessionId) {
    const session = await this.getSession(sessionId);

    if (session.status !== TestStatus.RUNNING) {
      throw new Error(`Session cannot be paused from status: ${session.status}`);
    }

    await session.pause();
    return session;
  }

  /**
   * Resume a session
   */
  async resumeSession(sessionId, context = {}) {
    const session = await this.getSession(sessionId);

    if (session.status !== TestStatus.PAUSED) {
      throw new Error(`Session cannot be resumed from status: ${session.status}`);
    }

    await session.resume(context);
    return session;
  }

  /**
   * Stop a session
   */
  async stopSession(sessionId, reason = 'Manual stop') {
    const session = await this.getSession(sessionId);

    if (session.status === TestStatus.COMPLETED || session.status === TestStatus.FAILED) {
      throw new Error(`Session already completed with status: ${session.status}`);
    }

    await session.stop(reason);
    this.activeSessions.delete(sessionId);

    // Update statistics
    this.sessionStats.activeSessions--;
    if (session.status === TestStatus.COMPLETED) {
      this.sessionStats.completedSessions++;
    } else {
      this.sessionStats.failedSessions++;
    }

    // Add to history
    this.sessionHistory.push({
      sessionId,
      status: session.status,
      duration: session.getDuration(),
      completedAt: new Date()
    });

    // Update average session duration
    this.updateAverageSessionDuration();

    return session;
  }

  /**
   * Add test to session
   */
  async addTestToSession(sessionId, test) {
    const session = await this.getSession(sessionId);

    if (session.status !== TestStatus.PENDING) {
      throw new Error(`Tests cannot be added to session with status: ${session.status}`);
    }

    await session.addTest(test);
    return session;
  }

  /**
   * Remove test from session
   */
  async removeTestFromSession(sessionId, testId) {
    const session = await this.getSession(sessionId);

    if (session.status !== TestStatus.PENDING) {
      throw new Error(`Tests cannot be removed from session with status: ${session.status}`);
    }

    await session.removeTest(testId);
    return session;
  }

  /**
   * Get session results
   */
  async getSessionResults(sessionId) {
    const session = await this.getSession(sessionId);
    return session.getResults();
  }

  /**
   * Get session status
   */
  async getSessionStatus(sessionId) {
    const session = await this.getSession(sessionId);
    return session.getStatus();
  }

  /**
   * Monitor session health
   */
  async monitorSessionHealth() {
    const healthChecks = [];

    for (const sessionId of this.activeSessions) {
      try {
        const session = this.sessionStore.get(sessionId);
        if (!session) {
          this.activeSessions.delete(sessionId);
          continue;
        }

        const health = await this.checkSessionHealth(session);
        healthChecks.push({ sessionId, health });

        // Handle unhealthy sessions
        if (!health.isHealthy) {
          await this.handleUnhealthySession(session, health);
        }
      } catch (error) {
        healthChecks.push({
          sessionId,
          health: {
            isHealthy: false,
            issues: [`Health check failed: ${error.message}`]
          }
        });
      }
    }

    return healthChecks;
  }

  /**
   * Clean up expired or completed sessions
   */
  async cleanupSessions() {
    const now = Date.now();
    const removedSessions = [];

    for (const [sessionId, session] of this.sessionStore) {
      const shouldRemove =
        session.status === TestStatus.COMPLETED ||
        session.status === TestStatus.FAILED ||
        (session.status === TestStatus.RUNNING && now - session.startTime > this.sessionTimeout * 2);

      if (shouldRemove) {
        this.sessionStore.delete(sessionId);
        this.activeSessions.delete(sessionId);
        removedSessions.push(sessionId);

        // Clean up session resources
        await session.cleanup();
      }
    }

    return removedSessions;
  }

  /**
   * Get session statistics
   */
  getSessionStatistics() {
    const activeSessions = this.getActiveSessions();
    const totalTestCases = activeSessions.reduce((sum, session) => sum + session.testCases.length, 0);
    const completedTests = activeSessions.reduce((sum, session) => {
      return sum + session.results.filter(r => r.status === TestStatus.PASSED).length;
    }, 0);

    return {
      ...this.sessionStats,
      activeSessionCount: activeSessions.length,
      totalTestCases,
      completedTests,
      successRate: totalTestCases > 0 ? (completedTests / totalTestCases) * 100 : 0
    };
  }

  /**
   * Export session data
   */
  async exportSession(sessionId, format = 'json') {
    const session = await this.getSession(sessionId);

    switch (format) {
      case 'json':
        return session.toJSON();
      case 'summary':
        return session.getSummary();
      case 'results':
        return session.getResults();
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Import session data
   */
  async importSession(sessionData) {
    const session = TestSession.fromJSON(sessionData);
    this.sessionStore.set(session.id, session);

    if (session.status === TestStatus.RUNNING) {
      this.activeSessions.add(session.id);
    }

    return session;
  }

  // Private helper methods

  /**
   * Setup session timeout
   */
  setupSessionTimeout(session) {
    if (this.sessionTimeout <= 0) return;

    const timeoutId = setTimeout(async () => {
      try {
        if (session.status === TestStatus.RUNNING) {
          await this.stopSession(session.id, 'Session timeout');
        }
      } catch (error) {
        console.error(`Session timeout cleanup failed for ${session.id}:`, error);
      }
    }, this.sessionTimeout);

    session.timeoutId = timeoutId;
  }

  /**
   * Check session health
   */
  async checkSessionHealth(session) {
    const issues = [];
    let isHealthy = true;

    // Check if session is stale
    if (session.status === TestStatus.RUNNING && session.startTime) {
      const elapsed = Date.now() - session.startTime;
      if (elapsed > this.sessionTimeout) {
        issues.push('Session has exceeded timeout limit');
        isHealthy = false;
      }
    }

    // Check memory usage (if available)
    if (session.memoryUsage && session.memoryUsage > 100 * 1024 * 1024) { // 100MB
      issues.push('High memory usage detected');
      isHealthy = false;
    }

    // Check error rate
    if (session.results.length > 0) {
      const errorRate = session.results.filter(r => r.status === TestStatus.FAILED).length / session.results.length;
      if (errorRate > 0.8) { // 80% error rate
        issues.push('High error rate detected');
        isHealthy = false;
      }
    }

    return { isHealthy, issues };
  }

  /**
   * Handle unhealthy session
   */
  async handleUnhealthySession(session, health) {
    try {
      // Log health issues
      console.warn(`Session ${session.id} health issues:`, health.issues);

      // Stop session with reason
      await this.stopSession(session.id, `Health check failed: ${health.issues.join(', ')}`);
    } catch (error) {
      console.error(`Failed to handle unhealthy session ${session.id}:`, error);
    }
  }

  /**
   * Update average session duration
   */
  updateAverageSessionDuration() {
    const completedSessions = this.sessionHistory.filter(h => h.duration > 0);
    if (completedSessions.length === 0) return;

    const totalDuration = completedSessions.reduce((sum, h) => sum + h.duration, 0);
    this.sessionStats.averageSessionDuration = totalDuration / completedSessions.length;
  }

  /**
   * Get session history
   */
  getSessionHistory(limit = 50) {
    return this.sessionHistory.slice(-limit);
  }
}