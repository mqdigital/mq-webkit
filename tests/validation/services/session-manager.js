/**
 * Test Session Management Service
 *
 * Provides comprehensive test session lifecycle management including creation,
 * monitoring, persistence, and cleanup of test sessions.
 */

import { v4 as uuidv4 } from 'uuid';
import { TestSession } from '../models/test-session.js';
import { CommandResult } from '../models/command-result.js';
import { CLICommandExecutor } from './command-executor.js';
import fs from 'fs';
import path from 'path';

/**
 * Test Session Management Service
 *
 * Manages the complete lifecycle of test sessions including creation,
 * execution monitoring, result collection, and cleanup.
 */
export class TestSessionManager {
  constructor(options = {}) {
    this.managerId = options.managerId || `session_mgr_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.storagePath = options.storagePath || path.join(process.cwd(), 'test-sessions');
    this.maxSessions = options.maxSessions || 100;
    this.autoCleanup = options.autoCleanup !== false;
    this.sessionTimeout = options.sessionTimeout || 30 * 60 * 1000; // 30 minutes
    this.enablePersistence = options.enablePersistence !== false;
    this.executor = options.executor || new CLICommandExecutor();
    this.eventHandlers = {};

    // Active sessions
    this.activeSessions = new Map();
    this.sessionHistory = [];

    // Initialize storage
    this.initializeStorage();

    // Start session monitoring
    this.startSessionMonitoring();

    // Session statistics
    this.statistics = {
      totalSessions: 0,
      completedSessions: 0,
      failedSessions: 0,
      averageSessionDuration: 0,
      totalSessionTime: 0
    };
  }

  /**
   * Initialize session storage
   */
  initializeStorage() {
    try {
      if (!fs.existsSync(this.storagePath)) {
        fs.mkdirSync(this.storagePath, { recursive: true });
      }

      // Load existing sessions if persistence is enabled
      if (this.enablePersistence) {
        this.loadExistingSessions();
      }

      console.log(`✅ Test session manager initialized: ${this.storagePath}`);
    } catch (error) {
      console.error(`❌ Failed to initialize session manager: ${error.message}`);
      throw error;
    }
  }

  /**
   * Load existing sessions from storage
   */
  loadExistingSessions() {
    try {
      const files = fs.readdirSync(this.storagePath);
      const sessionFiles = files.filter(f => f.startsWith('session_') && f.endsWith('.json'));

      let loadedCount = 0;
      sessionFiles.forEach(file => {
        try {
          const filePath = path.join(this.storagePath, file);
          const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

          const session = new TestSession({
            sessionId: data.sessionId,
            testProjectName: data.testProjectName,
            startTime: data.startTime,
            endTime: data.endTime,
            status: data.status,
            testResults: data.testResults || [],
            metadata: data.metadata || {},
            summary: data.summary,
            recommendations: data.recommendations || [],
            sessionTags: data.sessionTags || []
          });

          this.sessionHistory.push(session);
          loadedCount++;
        } catch (error) {
          console.warn(`⚠️ Failed to load session ${file}: ${error.message}`);
        }
      });

      console.log(`📂 Loaded ${loadedCount} existing sessions`);
      this.statistics.totalSessions = this.sessionHistory.length;

    } catch (error) {
      console.warn(`⚠️ Could not load existing sessions: ${error.message}`);
    }
  }

  /**
   * Start a new test session
   */
  startSession(sessionInfo = {}) {
    const sessionId = sessionInfo.sessionId || `session_${Date.now()}_${uuidv4().slice(0, 8)}`;
    const testProjectName = sessionInfo.testProjectName || 'test-webkit-site';

    // Check for existing active session
    if (this.activeSessions.has(sessionId)) {
      throw new Error(`Session ${sessionId} already exists`);
    }

    // Create new session
    const session = new TestSession({
      sessionId,
      testProjectName,
      metadata: {
        ...sessionInfo.metadata,
        managerId: this.managerId,
        createdBy: 'session-manager'
      },
      sessionTags: sessionInfo.tags || []
    });

    // Add to active sessions
    this.activeSessions.set(sessionId, session);

    // Register session event handlers
    this.registerSessionHandlers(session);

    this.log('info', `Started test session: ${sessionId} for project: ${testProjectName}`);
    this.triggerEvent('sessionStarted', session);

    return session;
  }

  /**
   * Execute a command within a session
   */
  async executeInSession(sessionId, command, args = [], options = {}) {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (session.status !== 'running') {
      throw new Error(`Session ${sessionId} is not running (status: ${session.status})`);
    }

    try {
      // Set up result collection
      const resultCollector = options.resultCollector || this.createResultCollector(session);

      // Execute command
      const result = await this.executor.executeCommand(command, args, {
        ...options,
        sessionId,
        sessionPhase: session.sessionTags?.phase || 'unknown'
      });

      // Add result to session
      session.testResults.push(result);

      // Update session summary
      this.updateSessionSummary(session);

      // Collect result if collector is available
      if (resultCollector) {
        await resultCollector.collectResult(result, {
          sessionId,
          sessionPhase: session.sessionTags?.phase
        });
      }

      // Check session timeout
      this.checkSessionTimeout(session);

      this.log('info', `Executed command in session ${sessionId}: ${command} ${args.join(' ')} (${result.success ? 'SUCCESS' : 'FAILED'})`);
      this.triggerEvent('commandExecuted', { session, result });

      return result;

    } catch (error) {
      this.log('error', `Command execution failed in session ${sessionId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Execute multiple commands in a session
   */
  async executeCommandsInSession(sessionId, commands, options = {}) {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const results = [];
    let commandsExecuted = 0;

    for (const command of commands) {
      try {
        const result = await this.executeInSession(sessionId, command.command, command.args, {
          ...options,
          commandId: command.id
        });
        results.push(result);
        commandsExecuted++;

        // Stop on failure if configured
        if (!result.success && options.stopOnFailure !== false) {
          this.log('warn', `Stopping command execution due to failure in session ${sessionId}`);
          break;
        }

      } catch (error) {
        this.log('error', `Command failed in session ${sessionId}: ${error.message}`);

        if (options.stopOnFailure !== false) {
          break;
        }
      }
    }

    return {
      sessionId,
      totalCommands: commands.length,
      commandsExecuted,
      results,
      successRate: commandsExecuted > 0
        ? (results.filter(r => r.success).length / commandsExecuted) * 100
        : 0
    };
  }

  /**
   * Complete a session
   */
  async completeSession(sessionId, summary = {}) {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Update session status
    session.endTime = new Date().toISOString();
    session.status = 'completed';
    session.summary = this.calculateSessionSummary(session);
    session.recommendations = summary.recommendations || [];

    // Move from active to history
    this.activeSessions.delete(sessionId);
    this.sessionHistory.push(session);

    // Update statistics
    this.updateStatistics(session);

    // Save session if persistence is enabled
    if (this.enablePersistence) {
      await this.saveSession(session);
    }

    // Trigger event
    this.triggerEvent('sessionCompleted', session);

    this.log('info', `Completed test session: ${sessionId}`);
    return session;
  }

  /**
   * Fail a session
   */
  async failSession(sessionId, error, summary = {}) {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Update session status
    session.endTime = new Date().toISOString();
    session.status = 'failed';
    session.summary = this.calculateSessionSummary(session);
    session.recommendations = summary.recommendations || [];
    session.error = {
      message: error.message,
      stack: error.stack,
      type: error.constructor.name
    };

    // Move from active to history
    this.activeSessions.delete(sessionId);
    this.sessionHistory.push(session);

    // Update statistics
    this.updateStatistics(session);

    // Save session if persistence is enabled
    if (this.enablePersistence) {
      await this.saveSession(session);
    }

    // Trigger event
    this.triggerEvent('sessionFailed', session);

    this.log('error', `Failed test session: ${sessionId} - ${error.message}`);
    return session;
  }

  /**
   * Get session by ID
   */
  getSession(sessionId) {
    // Check active sessions first
    const activeSession = this.activeSessions.get(sessionId);
    if (activeSession) {
      return activeSession;
    }

    // Check session history
    const historicalSession = this.sessionHistory.find(s => s.sessionId === sessionId);
    return historicalSession || null;
  }

  /**
   * Get all active sessions
   */
  getActiveSessions() {
    return Array.from(this.activeSessions.values());
  }

  /**
   * Get session history
   */
  getSessionHistory(options = {}) {
    let history = [...this.sessionHistory];

    // Apply filters
    if (options.status) {
      history = history.filter(s => s.status === options.status);
    }

    if (options.testProjectName) {
      history = history.filter(s => s.testProjectName === options.testProjectName);
    }

    if (options.after) {
      history = history.filter(s => new Date(s.startTime) > new Date(options.after));
    }

    if (options.before) {
      history = history.filter(s => new Date(s.startTime) < new Date(options.before));
    }

    // Apply sorting
    if (options.sortBy) {
      history.sort((a, b) => {
        const aValue = a[options.sortBy];
        const bValue = b[options.sortBy];
        const order = options.sortOrder === 'desc' ? -1 : 1;
        return aValue > bValue ? order : -order;
      });
    }

    // Apply pagination
    if (options.limit) {
      const offset = options.offset || 0;
      history = history.slice(offset, offset + options.limit);
    }

    return history;
  }

  /**
   * Get session statistics
   */
  getSessionStatistics() {
    const activeCount = this.activeSessions.size;
    const historyCount = this.sessionHistory.length;

    const statusDistribution = {
      running: activeCount,
      completed: this.sessionHistory.filter(s => s.status === 'completed').length,
      failed: this.sessionHistory.filter(s => s.status === 'failed').length
    };

    const projectDistribution = {};
    this.sessionHistory.forEach(session => {
      projectDistribution[session.testProjectName] = (projectDistribution[session.testProjectName] || 0) + 1;
    });

    return {
      managerId: this.managerId,
      totalSessions: this.statistics.totalSessions,
      activeSessions: activeCount,
      historicalSessions: historyCount,
      statusDistribution,
      projectDistribution,
      performance: {
        averageSessionDuration: this.statistics.averageSessionDuration,
        completedSessionRate: historyCount > 0
          ? (statusDistribution.completed / historyCount) * 100
          : 0
      },
      storage: {
        path: this.storagePath,
        persistenceEnabled: this.enablePersistence
      }
    };
  }

  /**
   * Save session to storage
   */
  async saveSession(session) {
    try {
      const filename = `session_${session.sessionId}.json`;
      const filepath = path.join(this.storagePath, filename);

      const sessionData = {
        sessionId: session.sessionId,
        testProjectName: session.testProjectName,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        testResults: session.testResults,
        metadata: session.metadata,
        summary: session.summary,
        recommendations: session.recommendations,
        sessionTags: session.sessionTags,
        savedAt: new Date().toISOString()
      };

      fs.writeFileSync(filepath, JSON.stringify(sessionData, null, 2));
      this.log('debug', `Saved session to ${filepath}`);

      return filepath;
    } catch (error) {
      this.log('error', `Failed to save session ${session.sessionId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Load session from storage
   */
  loadSession(sessionId) {
    try {
      const filename = `session_${sessionId}.json`;
      const filepath = path.join(this.storagePath, filename);

      if (!fs.existsSync(filepath)) {
        return null;
      }

      const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      const session = new TestSession({
        sessionId: data.sessionId,
        testProjectName: data.testProjectName,
        startTime: data.startTime,
        endTime: data.endTime,
        status: data.status,
        testResults: data.testResults || [],
        metadata: data.metadata || {},
        summary: data.summary,
        recommendations: data.recommendations || [],
        sessionTags: data.sessionTags || []
      });

      return session;
    } catch (error) {
      this.log('error', `Failed to load session ${sessionId}: ${error.message}`);
      return null;
    }
  }

  /**
   * Clean up old sessions
   */
  async cleanupOldSessions(maxAge = 7 * 24 * 60 * 60 * 1000) { // 7 days
    const cutoffDate = new Date(Date.now() - maxAge);
    let cleanedCount = 0;

    // Clean session history
    const originalLength = this.sessionHistory.length;
    this.sessionHistory = this.sessionHistory.filter(session => {
      const sessionDate = new Date(session.startTime);
      return sessionDate > cutoffDate;
    });
    cleanedCount += originalLength - this.sessionHistory.length;

    // Clean storage files
    if (this.enablePersistence) {
      const files = fs.readdirSync(this.storagePath);
      const sessionFiles = files.filter(f => f.startsWith('session_') && f.endsWith('.json'));

      for (const file of sessionFiles) {
        const filepath = path.join(this.storagePath, file);
        const stats = fs.statSync(filepath);

        if (stats.birthtime < cutoffDate) {
          try {
            fs.unlinkSync(filepath);
            cleanedCount++;
            this.log('debug', `Cleaned up old session file: ${file}`);
          } catch (error) {
            this.log('warn', `Failed to cleanup session file ${file}: ${error.message}`);
          }
        }
      }
    }

    this.log('info', `Cleaned up ${cleanedCount} old sessions`);
    return cleanedCount;
  }

  /**
   * Start session monitoring
   */
  startSessionMonitoring() {
    if (this.sessionTimeout > 0) {
      setInterval(() => {
        this.checkSessionTimeouts();
      }, 60000); // Check every minute
    }
  }

  /**
   * Check session timeouts
   */
  checkSessionTimeouts() {
    const now = Date.now();
    const timedOutSessions = [];

    this.activeSessions.forEach((session, sessionId) => {
      const sessionStart = new Date(session.startTime).getTime();
      const sessionAge = now - sessionStart;

      if (sessionAge > this.sessionTimeout) {
        timedOutSessions.push(sessionId);
      }
    });

    // Timeout sessions
    timedOutSessions.forEach(sessionId => {
      this.log('warn', `Session ${sessionId} timed out after ${this.sessionTimeout}ms`);
      this.failSession(sessionId, new Error('Session timeout'));
    });

    return timedOutSessions;
  }

  /**
   * Check individual session timeout
   */
  checkSessionTimeout(session) {
    if (this.sessionTimeout <= 0) return false;

    const now = Date.now();
    const sessionStart = new Date(session.startTime).getTime();
    const sessionAge = now - sessionStart;

    return sessionAge > this.sessionTimeout;
  }

  /**
   * Update session summary
   */
  updateSessionSummary(session) {
    session.summary = this.calculateSessionSummary(session);
  }

  /**
   * Calculate session summary
   */
  calculateSessionSummary(session) {
    const results = session.testResults || [];
    const totalCommands = results.length;
    const successfulCommands = results.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;
    const successRate = totalCommands > 0 ? (successfulCommands / totalCommands) * 100 : 0;

    const totalExecutionTime = results.reduce((sum, r) => sum + (r.executionTime || 0), 0);
    const averageExecutionTime = totalCommands > 0 ? totalExecutionTime / totalCommands : 0;

    const totalFilesCreated = results.reduce((sum, r) => sum + (r.filesCreated?.length || 0), 0);
    const totalFilesModified = results.reduce((sum, r) => sum + (r.filesModified?.length || 0), 0);

    return {
      totalCommands,
      successfulCommands,
      failedCommands,
      successRate: Math.round(successRate * 100) / 100,
      totalExecutionTime,
      averageExecutionTime: Math.round(averageExecutionTime * 100) / 100,
      filesCreated: totalFilesCreated,
      filesModified: totalFilesModified
    };
  }

  /**
   * Update statistics
   */
  updateStatistics(session) {
    this.statistics.totalSessions++;

    if (session.status === 'completed') {
      this.statistics.completedSessions++;
    } else if (session.status === 'failed') {
      this.statistics.failedSessions++;
    }

    // Calculate session duration
    if (session.startTime && session.endTime) {
      const duration = new Date(session.endTime) - new Date(session.startTime);
      this.statistics.totalSessionTime += duration;
      this.statistics.averageSessionDuration =
        this.statistics.totalSessionTime / this.statistics.totalSessions;
    }
  }

  /**
   * Create result collector for session
   */
  createResultCollector(session) {
    // This could be enhanced to create a dedicated result collector
    // For now, return null to indicate no collector
    return null;
  }

  /**
   * Register session event handlers
   */
  registerSessionHandlers(session) {
    // Add any session-specific event handlers here
    // This could include monitoring, logging, etc.
  }

  /**
   * Log message
   */
  log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      managerId: this.managerId,
      data
    };

    if (level === 'error' || level === 'warn') {
      console.error(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data);
    } else {
      console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data);
    }

    this.triggerEvent('log', logEntry);
  }

  /**
   * Trigger event handlers
   */
  triggerEvent(eventName, data) {
    const handlers = this.eventHandlers[eventName];
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Event handler error for ${eventName}:`, error);
        }
      });
    }
  }

  /**
   * Register event handler
   */
  on(eventName, handler) {
    if (!this.eventHandlers[eventName]) {
      this.eventHandlers[eventName] = [];
    }
    this.eventHandlers[eventName].push(handler);
  }

  /**
   * Remove event handler
   */
  off(eventName, handler) {
    if (this.eventHandlers[eventName]) {
      const index = this.eventHandlers[eventName].indexOf(handler);
      if (index > -1) {
        this.eventHandlers[eventName].splice(index, 1);
      }
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    const health = {
      managerId: this.managerId,
      status: 'healthy',
      checks: {},
      timestamp: new Date().toISOString()
    };

    // Check storage
    try {
      const stats = fs.statSync(this.storagePath);
      health.checks.storage = {
        exists: true,
        writable: stats.mode & 0o200,
        path: this.storagePath
      };
    } catch (error) {
      health.checks.storage = {
        exists: false,
        error: error.message
      };
      health.status = 'degraded';
    }

    // Check active sessions
    health.checks.sessions = {
      activeCount: this.activeSessions.size,
      timedOutCount: this.checkSessionTimeouts().length,
      maxSessions: this.maxSessions
    };

    // Check executor
    try {
      const executorHealth = await this.executor.healthCheck();
      health.checks.executor = executorHealth;
      if (executorHealth.status !== 'healthy') {
        health.status = 'degraded';
      }
    } catch (error) {
      health.checks.executor = {
        status: 'error',
        error: error.message
      };
      health.status = 'degraded';
    }

    return health;
  }

  /**
   * Shutdown manager
   */
  async shutdown() {
    this.log('info', 'Shutting down session manager...');

    // Complete all active sessions
    const activeSessionIds = Array.from(this.activeSessions.keys());
    for (const sessionId of activeSessionIds) {
      try {
        await this.completeSession(sessionId, {
          recommendations: ['Session completed due to manager shutdown']
        });
      } catch (error) {
        this.log('error', `Failed to complete session ${sessionId}: ${error.message}`);
        await this.failSession(sessionId, error);
      }
    }

    // Save final statistics
    if (this.enablePersistence) {
      try {
        const statsPath = path.join(this.storagePath, 'manager_stats.json');
        fs.writeFileSync(statsPath, JSON.stringify({
          statistics: this.statistics,
          shutdownAt: new Date().toISOString()
        }, null, 2));
      } catch (error) {
        this.log('error', `Failed to save manager statistics: ${error.message}`);
      }
    }

    this.log('info', 'Session manager shutdown complete');
  }
}

/**
 * TestSessionManager Factory
 */
export function createSessionManager(options = {}) {
  return new TestSessionManager(options);
}

// Export for use as module
export default TestSessionManager;