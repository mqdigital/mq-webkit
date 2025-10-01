/**
 * Test Result Collection System
 *
 * Provides comprehensive test result collection, aggregation, and management
 * for the WebKit CLI testing framework. Handles result collection from multiple
 * sources and provides unified access to test data.
 */

import { v4 as uuidv4 } from 'uuid';
import { CommandResult } from '../models/command-result.js';
import { TestSession } from '../models/test-session.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Test Result Collector
 *
 * Central system for collecting, organizing, and managing test results
 * from various test sources and validation systems.
 */
export class TestResultCollector {
  constructor(options = {}) {
    this.collectorId = options.collectorId || `collector_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.storagePath = options.storagePath || path.join(__dirname, '..', '..', 'test-results');
    this.results = new Map();
    this.sessions = new Map();
    this.aggregates = new Map();
    this.filters = options.filters || {};
    this.autoSave = options.autoSave !== false;
    this.maxResults = options.maxResults || 10000;
    this.compressionEnabled = options.compressionEnabled || true;
    this.eventHandlers = options.eventHandlers || {};
    this.performanceTracking = options.performanceTracking || true;

    // Initialize storage
    this.initializeStorage();

    // Performance metrics
    this.metrics = {
      totalCollected: 0,
      totalSessions: 0,
      averageCollectionTime: 0,
      lastCollectionTime: null,
      collectionRate: 0
    };
  }

  /**
   * Initialize storage system
   */
  initializeStorage() {
    try {
      // Create storage directory if it doesn't exist
      if (!fs.existsSync(this.storagePath)) {
        fs.mkdirSync(this.storagePath, { recursive: true });
      }

      // Load existing results if available
      this.loadExistingResults();

      console.log(`✅ Test result collector initialized: ${this.storagePath}`);
    } catch (error) {
      console.error(`❌ Failed to initialize result collector: ${error.message}`);
      throw error;
    }
  }

  /**
   * Load existing results from storage
   */
  loadExistingResults() {
    try {
      const resultsPath = path.join(this.storagePath, 'results.json');
      if (fs.existsSync(resultsPath)) {
        const data = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));

        // Restore results
        if (data.results) {
          data.results.forEach(result => {
            this.results.set(result.resultId, result);
          });
        }

        // Restore sessions
        if (data.sessions) {
          data.sessions.forEach(session => {
            this.sessions.set(session.sessionId, session);
          });
        }

        // Restore metrics
        if (data.metrics) {
          this.metrics = { ...this.metrics, ...data.metrics };
        }

        console.log(`📊 Loaded ${this.results.size} existing results`);
      }
    } catch (error) {
      console.warn(`⚠️ Could not load existing results: ${error.message}`);
    }
  }

  /**
   * Collect a single command result
   */
  async collectResult(result, options = {}) {
    const startTime = performance.now();

    try {
      // Validate result structure
      const validatedResult = this.validateResult(result);

      // Apply filters
      if (!this.passesFilters(validatedResult, this.filters)) {
        return { collected: false, reason: 'Filtered out' };
      }

      // Add collection metadata
      validatedResult.collectedAt = new Date().toISOString();
      validatedResult.collectorId = this.collectorId;
      validatedResult.collectionSource = options.source || 'unknown';

      // Store result
      this.results.set(validatedResult.resultId, validatedResult);

      // Update metrics
      this.metrics.totalCollected++;
      this.metrics.lastCollectionTime = validatedResult.collectedAt;

      // Auto-save if enabled
      if (this.autoSave) {
        await this.saveResults();
      }

      // Trigger event handlers
      this.triggerEvent('resultCollected', validatedResult);

      // Update collection rate
      this.updateCollectionRate(startTime);

      // Check storage limits
      this.enforceStorageLimits();

      return {
        collected: true,
        resultId: validatedResult.resultId,
        collectionTime: performance.now() - startTime
      };

    } catch (error) {
      console.error(`❌ Failed to collect result: ${error.message}`);
      return {
        collected: false,
        reason: error.message,
        collectionTime: performance.now() - startTime
      };
    }
  }

  /**
   * Collect multiple results in batch
   */
  async collectResults(results, options = {}) {
    const batchId = uuidv4();
    const startTime = performance.now();
    const collectionResults = [];

    try {
      for (const result of results) {
        const collectionResult = await this.collectResult(result, {
          ...options,
          batchId
        });
        collectionResults.push(collectionResult);
      }

      // Trigger batch event
      this.triggerEvent('batchCollected', {
        batchId,
        results: collectionResults,
        totalResults: results.length,
        collectionTime: performance.now() - startTime
      });

      return {
        batchId,
        totalResults: results.length,
        successfulCollections: collectionResults.filter(r => r.collected).length,
        failedCollections: collectionResults.filter(r => !r.collected).length,
        collectionResults,
        totalCollectionTime: performance.now() - startTime
      };

    } catch (error) {
      console.error(`❌ Failed to collect batch results: ${error.message}`);
      return {
        batchId,
        totalResults: results.length,
        successfulCollections: 0,
        failedCollections: results.length,
        error: error.message,
        collectionTime: performance.now() - startTime
      };
    }
  }

  /**
   * Collect a test session
   */
  async collectSession(session, options = {}) {
    try {
      // Validate session structure
      const validatedSession = this.validateSession(session);

      // Add collection metadata
      validatedSession.collectedAt = new Date().toISOString();
      validatedSession.collectorId = this.collectorId;

      // Store session
      this.sessions.set(validatedSession.sessionId, validatedSession);

      // Collect all results from the session
      if (validatedSession.testResults && validatedSession.testResults.length > 0) {
        await this.collectResults(validatedSession.testResults, {
          ...options,
          source: 'session',
          sessionId: validatedSession.sessionId
        });
      }

      // Update metrics
      this.metrics.totalSessions++;

      // Auto-save if enabled
      if (this.autoSave) {
        await this.saveResults();
      }

      // Trigger event handlers
      this.triggerEvent('sessionCollected', validatedSession);

      return {
        collected: true,
        sessionId: validatedSession.sessionId,
        resultsCount: validatedSession.testResults?.length || 0
      };

    } catch (error) {
      console.error(`❌ Failed to collect session: ${error.message}`);
      return {
        collected: false,
        reason: error.message
      };
    }
  }

  /**
   * Start a new test session
   */
  startSession(sessionInfo = {}) {
    const sessionId = sessionInfo.sessionId || `session_${Date.now()}_${uuidv4().slice(0, 8)}`;
    const testProjectName = sessionInfo.testProjectName || 'test-webkit-site';

    this.currentSession = {
      sessionId,
      testProjectName,
      startTime: new Date().toISOString(),
      status: 'running',
      testResults: [],
      metadata: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        ...sessionInfo.metadata
      }
    };

    console.log(`📊 Starting result collection for session: ${sessionId}`);
    return this.currentSession;
  }

  /**
   * Retrieve results by criteria
   */
  getResults(criteria = {}) {
    let results = Array.from(this.results.values());

    // Apply filters
    if (criteria.command) {
      results = results.filter(r => r.command === criteria.command);
    }

    if (criteria.success !== undefined) {
      results = results.filter(r => r.success === criteria.success);
    }

    if (criteria.sessionId) {
      results = results.filter(r => r.sessionId === criteria.sessionId);
    }

    if (criteria.after) {
      results = results.filter(r => new Date(r.timestamp) > new Date(criteria.after));
    }

    if (criteria.before) {
      results = results.filter(r => new Date(r.timestamp) < new Date(criteria.before));
    }

    if (criteria.tags && criteria.tags.length > 0) {
      results = results.filter(r =>
        criteria.tags.some(tag => r.tags?.includes(tag))
      );
    }

    // Apply sorting
    if (criteria.sortBy) {
      results.sort((a, b) => {
        const aValue = a[criteria.sortBy];
        const bValue = b[criteria.sortBy];

        if (criteria.sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        } else {
          return aValue > bValue ? 1 : -1;
        }
      });
    }

    // Apply pagination
    if (criteria.limit) {
      const offset = criteria.offset || 0;
      results = results.slice(offset, offset + criteria.limit);
    }

    return results;
  }

  /**
   * Get sessions by criteria
   */
  getSessions(criteria = {}) {
    let sessions = Array.from(this.sessions.values());

    // Apply filters
    if (criteria.status) {
      sessions = sessions.filter(s => s.status === criteria.status);
    }

    if (criteria.testProjectName) {
      sessions = sessions.filter(s => s.testProjectName === criteria.testProjectName);
    }

    if (criteria.after) {
      sessions = sessions.filter(s => new Date(s.startTime) > new Date(criteria.after));
    }

    if (criteria.before) {
      sessions = sessions.filter(s => new Date(s.startTime) < new Date(criteria.before));
    }

    return sessions;
  }

  /**
   * Get aggregated statistics
   */
  getAggregates(timeRange = null) {
    const cacheKey = timeRange ? `aggregates_${timeRange}` : 'aggregates_all';

    if (this.aggregates.has(cacheKey)) {
      return this.aggregates.get(cacheKey);
    }

    const results = this.getResults(timeRange ? { after: timeRange } : {});
    const sessions = this.getSessions(timeRange ? { after: timeRange } : {});

    const aggregates = {
      totalResults: results.length,
      totalSessions: sessions.length,
      successRate: this.calculateSuccessRate(results),
      averageExecutionTime: this.calculateAverageExecutionTime(results),
      commandDistribution: this.calculateCommandDistribution(results),
      sessionDistribution: this.calculateSessionDistribution(sessions),
      errorDistribution: this.calculateErrorDistribution(results),
      performanceMetrics: this.calculatePerformanceMetrics(results),
      timeRange: timeRange || 'all',
      generatedAt: new Date().toISOString()
    };

    // Cache the result
    this.aggregates.set(cacheKey, aggregates);

    return aggregates;
  }

  /**
   * Export results in various formats
   */
  exportResults(format = 'json', options = {}) {
    const results = this.getResults(options.criteria || {});
    const sessions = this.getSessions(options.criteria || {});
    const aggregates = this.getAggregates(options.timeRange);

    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify({
          results,
          sessions,
          aggregates,
          metadata: {
            exportTime: new Date().toISOString(),
            collectorId: this.collectorId,
            totalResults: results.length,
            totalSessions: sessions.length
          }
        }, null, 2);

      case 'csv':
        return this.exportToCSV(results);

      case 'summary':
        return this.generateSummary(results, sessions, aggregates);

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clear results and reset collector
   */
  async clear(options = {}) {
    try {
      const clearResults = options.clearResults !== false;
      const clearSessions = options.clearSessions !== false;
      const clearStorage = options.clearStorage !== false;

      if (clearResults) {
        this.results.clear();
      }

      if (clearSessions) {
        this.sessions.clear();
      }

      if (clearStorage) {
        await this.clearStorage();
      }

      // Reset metrics
      this.metrics = {
        totalCollected: 0,
        totalSessions: 0,
        averageCollectionTime: 0,
        lastCollectionTime: null,
        collectionRate: 0
      };

      this.aggregates.clear();

      this.triggerEvent('cleared', { clearResults, clearSessions, clearStorage });

      return { cleared: true };

    } catch (error) {
      console.error(`❌ Failed to clear collector: ${error.message}`);
      return { cleared: false, error: error.message };
    }
  }

  /**
   * Save results to persistent storage
   */
  async saveResults() {
    try {
      const data = {
        results: Array.from(this.results.values()),
        sessions: Array.from(this.sessions.values()),
        metrics: this.metrics,
        savedAt: new Date().toISOString()
      };

      const resultsPath = path.join(this.storagePath, 'results.json');
      fs.writeFileSync(resultsPath, JSON.stringify(data, null, 2));

      return { saved: true, path: resultsPath };

    } catch (error) {
      console.error(`❌ Failed to save results: ${error.message}`);
      return { saved: false, error: error.message };
    }
  }

  /**
   * Validate result structure
   */
  validateResult(result) {
    if (!result || typeof result !== 'object') {
      throw new Error('Result must be an object');
    }

    if (!result.resultId) {
      result.resultId = `result_${Date.now()}_${uuidv4().slice(0, 8)}`;
    }

    if (!result.command) {
      throw new Error('Result must have a command');
    }

    if (!result.timestamp) {
      result.timestamp = new Date().toISOString();
    }

    if (result.success === undefined) {
      result.success = result.exitCode === 0;
    }

    return result;
  }

  /**
   * Validate session structure
   */
  validateSession(session) {
    if (!session || typeof session !== 'object') {
      throw new Error('Session must be an object');
    }

    if (!session.sessionId) {
      session.sessionId = `session_${Date.now()}_${uuidv4().slice(0, 8)}`;
    }

    if (!session.testProjectName) {
      throw new Error('Session must have a testProjectName');
    }

    if (!session.startTime) {
      session.startTime = new Date().toISOString();
    }

    return session;
  }

  /**
   * Check if result passes filters
   */
  passesFilters(result, filters) {
    if (filters.commands && !filters.commands.includes(result.command)) {
      return false;
    }

    if (filters.success !== undefined && result.success !== filters.success) {
      return false;
    }

    if (filters.minExecutionTime && result.executionTime < filters.minExecutionTime) {
      return false;
    }

    if (filters.maxExecutionTime && result.executionTime > filters.maxExecutionTime) {
      return false;
    }

    return true;
  }

  /**
   * Calculate success rate
   */
  calculateSuccessRate(results) {
    if (results.length === 0) return 0;
    const successful = results.filter(r => r.success).length;
    return Math.round((successful / results.length) * 100);
  }

  /**
   * Calculate average execution time
   */
  calculateAverageExecutionTime(results) {
    if (results.length === 0) return 0;
    const totalTime = results.reduce((sum, r) => sum + (r.executionTime || 0), 0);
    return Math.round(totalTime / results.length);
  }

  /**
   * Calculate command distribution
   */
  calculateCommandDistribution(results) {
    const distribution = {};
    results.forEach(result => {
      distribution[result.command] = (distribution[result.command] || 0) + 1;
    });
    return distribution;
  }

  /**
   * Calculate session distribution
   */
  calculateSessionDistribution(sessions) {
    const distribution = {};
    sessions.forEach(session => {
      distribution[session.status] = (distribution[session.status] || 0) + 1;
    });
    return distribution;
  }

  /**
   * Calculate error distribution
   */
  calculateErrorDistribution(results) {
    const distribution = {};
    const failedResults = results.filter(r => !r.success);

    failedResults.forEach(result => {
      const errorType = result.error?.type || 'unknown';
      distribution[errorType] = (distribution[errorType] || 0) + 1;
    });

    return distribution;
  }

  /**
   * Calculate performance metrics
   */
  calculatePerformanceMetrics(results) {
    if (results.length === 0) return {};

    const executionTimes = results.map(r => r.executionTime || 0).filter(t => t > 0);

    return {
      minExecutionTime: Math.min(...executionTimes),
      maxExecutionTime: Math.max(...executionTimes),
      medianExecutionTime: this.calculateMedian(executionTimes),
      p95ExecutionTime: this.calculatePercentile(executionTimes, 95),
      p99ExecutionTime: this.calculatePercentile(executionTimes, 99)
    };
  }

  /**
   * Calculate median
   */
  calculateMedian(values) {
    if (values.length === 0) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  /**
   * Calculate percentile
   */
  calculatePercentile(values, percentile) {
    if (values.length === 0) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }

  /**
   * Export to CSV format
   */
  exportToCSV(results) {
    if (results.length === 0) return 'No results available';

    const headers = [
      'Result ID', 'Session ID', 'Command', 'Args', 'Exit Code', 'Success',
      'Execution Time (ms)', 'Files Created', 'Files Modified', 'Timestamp'
    ];

    const rows = results.map(result => [
      result.resultId,
      result.sessionId || '',
      result.command,
      (result.args || []).join(' '),
      result.exitCode,
      result.success,
      result.executionTime || 0,
      result.filesCreated?.length || 0,
      result.filesModified?.length || 0,
      result.timestamp
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Generate summary report
   */
  generateSummary(results, sessions, aggregates) {
    return `
# Test Results Summary

## Overview
- **Total Results**: ${aggregates.totalResults}
- **Total Sessions**: ${aggregates.totalSessions}
- **Success Rate**: ${aggregates.successRate}%
- **Average Execution Time**: ${aggregates.averageExecutionTime}ms

## Command Distribution
${Object.entries(aggregates.commandDistribution)
  .map(([command, count]) => `- ${command}: ${count}`)
  .join('\n')}

## Session Distribution
${Object.entries(aggregates.sessionDistribution)
  .map(([status, count]) => `- ${status}: ${count}`)
  .join('\n')}

## Performance Metrics
- **Min Execution Time**: ${aggregates.performanceMetrics.minExecutionTime || 0}ms
- **Max Execution Time**: ${aggregates.performanceMetrics.maxExecutionTime || 0}ms
- **Median Execution Time**: ${aggregates.performanceMetrics.medianExecutionTime || 0}ms
- **95th Percentile**: ${aggregates.performanceMetrics.p95ExecutionTime || 0}ms

*Generated at ${aggregates.generatedAt}*
    `.trim();
  }

  /**
   * Update collection rate
   */
  updateCollectionRate(startTime) {
    const collectionTime = performance.now() - startTime;
    this.metrics.averageCollectionTime =
      (this.metrics.averageCollectionTime * (this.metrics.totalCollected - 1) + collectionTime) /
      this.metrics.totalCollected;
    this.metrics.collectionRate = 1000 / this.metrics.averageCollectionTime; // results per second
  }

  /**
   * Enforce storage limits
   */
  enforceStorageLimits() {
    if (this.results.size > this.maxResults) {
      // Remove oldest results
      const sortedResults = Array.from(this.results.entries())
        .sort(([,a], [,b]) => new Date(a.timestamp) - new Date(b.timestamp));

      const toRemove = sortedResults.slice(0, this.results.size - this.maxResults);
      toRemove.forEach(([resultId]) => this.results.delete(resultId));

      console.log(`🗑️ Removed ${toRemove.length} old results to enforce storage limits`);
    }
  }

  /**
   * Clear storage files
   */
  async clearStorage() {
    const files = [
      'results.json',
      'results.json.backup',
      'aggregates.json'
    ];

    for (const file of files) {
      const filePath = path.join(this.storagePath, file);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  /**
   * Trigger event handlers
   */
  triggerEvent(eventName, data) {
    const handlers = this.eventHandlers[eventName];
    if (handlers) {
      if (Array.isArray(handlers)) {
        handlers.forEach(handler => handler(data));
      } else {
        handlers(data);
      }
    }
  }

  /**
   * Get collector status
   */
  getStatus() {
    return {
      collectorId: this.collectorId,
      storagePath: this.storagePath,
      totalResults: this.results.size,
      totalSessions: this.sessions.size,
      metrics: this.metrics,
      autoSave: this.autoSave,
      maxResults: this.maxResults,
      compressionEnabled: this.compressionEnabled,
      uptime: process.uptime()
    };
  }

  /**
   * Add a command result to the current session (legacy method)
   */
  addCommandResult(commandResult) {
    if (!this.currentSession) {
      throw new Error('No active session. Call startSession() first.');
    }

    const resultWithId = {
      ...commandResult,
      resultId: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: commandResult.timestamp || new Date().toISOString()
    };

    this.currentSession.testResults.push(resultWithId);
    console.log(`📝 Result collected: ${resultWithId.command} ${resultWithId.args.join(' ')} (${resultWithId.success ? 'SUCCESS' : 'FAILED'})`);

    return resultWithId;
  }

  /**
   * Add validation results to a command result
   */
  addValidationResults(commandResultId, validationResults) {
    if (!this.currentSession) {
      throw new Error('No active session. Call startSession() first.');
    }

    const commandResult = this.currentSession.testResults.find(r => r.resultId === commandResultId);
    if (!commandResult) {
      throw new Error(`Command result not found: ${commandResultId}`);
    }

    commandResult.validationResults = validationResults;
    console.log(`✅ Validation results added for: ${commandResult.command}`);
  }

  /**
   * Complete the current session
   */
  completeSession(sessionSummary = {}) {
    if (!this.currentSession) {
      throw new Error('No active session to complete.');
    }

    this.currentSession.endTime = new Date().toISOString();
    this.currentSession.status = 'completed';
    this.currentSession.summary = this.calculateSessionSummary();
    this.currentSession.recommendations = sessionSummary.recommendations || [];

    // Save session to storage
    this.saveSession(this.currentSession);

    console.log(`📊 Session completed and saved: ${this.currentSession.sessionId}`);

    const completedSession = { ...this.currentSession };
    this.currentSession = null;

    return completedSession;
  }

  /**
   * Calculate session summary statistics
   */
  calculateSessionSummary() {
    if (!this.currentSession || !this.currentSession.testResults) {
      return null;
    }

    const results = this.currentSession.testResults;
    const totalCommands = results.length;
    const successfulCommands = results.filter(r => r.success).length;
    const failedCommands = totalCommands - successfulCommands;
    const successRate = totalCommands > 0 ? (successfulCommands / totalCommands) * 100 : 0;

    const totalExecutionTime = results.reduce((sum, r) => sum + (r.executionTime || 0), 0);
    const averageExecutionTime = totalCommands > 0 ? totalExecutionTime / totalCommands : 0;

    const totalFilesCreated = results.reduce((sum, r) => sum + (r.filesCreated?.length || 0), 0);
    const totalFilesModified = results.reduce((sum, r) => sum + (r.filesModified?.length || 0), 0);

    // Calculate validation success rate
    let totalValidations = 0;
    let successfulValidations = 0;

    results.forEach(result => {
      if (result.validationResults) {
        totalValidations += result.validationResults.length;
        successfulValidations += result.validationResults.filter(v => v.passed).length;
      }
    });

    const validationSuccessRate = totalValidations > 0 ? (successfulValidations / totalValidations) * 100 : 100;

    return {
      totalCommands,
      successfulCommands,
      failedCommands,
      successRate: Math.round(successRate * 100) / 100,
      totalExecutionTime,
      averageExecutionTime: Math.round(averageExecutionTime * 100) / 100,
      filesCreated: totalFilesCreated,
      filesModified: totalFilesModified,
      totalValidations,
      successfulValidations,
      validationSuccessRate: Math.round(validationSuccessRate * 100) / 100
    };
  }

  /**
   * Save session to file
   */
  saveSession(session) {
    const filename = `session_${session.sessionId}.json`;
    const filepath = path.join(this.storagePath, filename);

    try {
      fs.writeFileSync(filepath, JSON.stringify(session, null, 2));
      console.log(`💾 Session saved to: ${filepath}`);
      return filepath;
    } catch (error) {
      console.error('❌ Failed to save session:', error.message);
      throw error;
    }
  }

  /**
   * Load a session from file
   */
  loadSession(sessionId) {
    const filename = `session_${sessionId}.json`;
    const filepath = path.join(this.storagePath, filename);

    try {
      const data = fs.readFileSync(filepath, 'utf8');
      const session = JSON.parse(data);
      console.log(`📂 Session loaded from: ${filepath}`);
      return session;
    } catch (error) {
      console.error('❌ Failed to load session:', error.message);
      return null;
    }
  }

  /**
   * List all saved sessions
   */
  listSessions() {
    try {
      const files = fs.readdirSync(this.storagePath);
      const sessionFiles = files.filter(f => f.startsWith('session_') && f.endsWith('.json'));

      const sessions = sessionFiles.map(file => {
        const filepath = path.join(this.storagePath, file);
        const stats = fs.statSync(filepath);
        const sessionId = file.replace('session_', '').replace('.json', '');

        return {
          sessionId,
          filename: file,
          filepath,
          created: stats.birthtime,
          modified: stats.mtime,
          size: stats.size
        };
      });

      // Sort by creation date (newest first)
      sessions.sort((a, b) => b.created - a.created);

      return sessions;
    } catch (error) {
      console.error('❌ Failed to list sessions:', error.message);
      return [];
    }
  }

  /**
   * Get session summary
   */
  getSessionSummary(sessionId) {
    const session = this.loadSession(sessionId);
    if (!session) {
      return null;
    }

    return {
      sessionId: session.sessionId,
      testProjectName: session.testProjectName,
      startTime: session.startTime,
      endTime: session.endTime,
      status: session.status,
      summary: session.summary,
      commandCount: session.testResults?.length || 0
    };
  }

  /**
   * Generate session report
   */
  generateSessionReport(sessionId) {
    const session = this.loadSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    return {
      session,
      report: this.generateDetailedReport(session)
    };
  }

  /**
   * Generate detailed report
   */
  generateDetailedReport(session) {
    const report = {
      generatedAt: new Date().toISOString(),
      session: {
        sessionId: session.sessionId,
        testProjectName: session.testProjectName,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        duration: this.calculateDuration(session.startTime, session.endTime)
      },
      summary: session.summary,
      metadata: session.metadata,
      commandResults: session.testResults?.map(result => ({
        command: result.command,
        args: result.args,
        exitCode: result.exitCode,
        success: result.success,
        executionTime: result.executionTime,
        filesCreated: result.filesCreated?.length || 0,
        filesModified: result.filesModified?.length || 0,
        validations: result.validationResults?.length || 0,
        successfulValidations: result.validationResults?.filter(v => v.passed).length || 0
      })) || [],
      recommendations: session.recommendations || []
    };

    return report;
  }

  /**
   * Calculate duration between two timestamps
   */
  calculateDuration(startTime, endTime) {
    if (!startTime || !endTime) return null;

    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = end - start; // milliseconds

    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    return {
      milliseconds: duration,
      seconds: seconds % 60,
      minutes: minutes % 60,
      hours,
      formatted: `${hours}h ${minutes % 60}m ${seconds % 60}s`
    };
  }

  /**
   * Export session data in different formats
   */
  exportSession(sessionId, format = 'json') {
    const session = this.loadSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(session, null, 2);

      case 'summary':
        return this.generateSummaryReport(session);

      case 'csv':
        return this.generateCSVReport(session);

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Generate summary report
   */
  generateSummaryReport(session) {
    const summary = session.summary || {};
    const duration = this.calculateDuration(session.startTime, session.endTime);

    return `
# Test Session Summary

**Session ID**: ${session.sessionId}
**Test Project**: ${session.testProjectName}
**Status**: ${session.status}
**Duration**: ${duration?.formatted || 'N/A'}

## Results
- **Total Commands**: ${summary.totalCommands || 0}
- **Successful Commands**: ${summary.successfulCommands || 0}
- **Failed Commands**: ${summary.failedCommands || 0}
- **Success Rate**: ${summary.successRate || 0}%

## Performance
- **Total Execution Time**: ${summary.totalExecutionTime || 0}ms
- **Average Execution Time**: ${summary.averageExecutionTime || 0}ms

## File Operations
- **Files Created**: ${summary.filesCreated || 0}
- **Files Modified**: ${summary.filesModified || 0}

## Validation
- **Total Validations**: ${summary.totalValidations || 0}
- **Successful Validations**: ${summary.successfulValidations || 0}
- **Validation Success Rate**: ${summary.validationSuccessRate || 0}%

## Recommendations
${(session.recommendations || []).map(r => `- ${r}`).join('\n')}

---
*Generated at ${new Date().toISOString()}*
    `.trim();
  }

  /**
   * Generate CSV report
   */
  generateCSVReport(session) {
    if (!session.testResults || session.testResults.length === 0) {
      return 'No test results available';
    }

    const headers = [
      'Command', 'Args', 'Exit Code', 'Success', 'Execution Time (ms)',
      'Files Created', 'Files Modified', 'Validations', 'Successful Validations'
    ];

    const rows = session.testResults.map(result => [
      result.command,
      result.args.join(' '),
      result.exitCode,
      result.success,
      result.executionTime,
      result.filesCreated?.length || 0,
      result.filesModified?.length || 0,
      result.validationResults?.length || 0,
      result.validationResults?.filter(v => v.passed).length || 0
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Clean up old sessions
   */
  cleanupOldSessions(maxAge = 7 * 24 * 60 * 60 * 1000) { // 7 days default
    const sessions = this.listSessions();
    const cutoffDate = new Date(Date.now() - maxAge);

    let cleanedCount = 0;

    sessions.forEach(session => {
      if (session.created < cutoffDate) {
        try {
          fs.unlinkSync(session.filepath);
          console.log(`🗑️ Cleaned up old session: ${session.sessionId}`);
          cleanedCount++;
        } catch (error) {
          console.error(`❌ Failed to cleanup session ${session.sessionId}:`, error.message);
        }
      }
    });

    console.log(`🧹 Cleanup completed: ${cleanedCount} old sessions removed`);
    return cleanedCount;
  }

  /**
   * Archive old results to compressed storage
   */
  async archiveOldResults(maxAge = 30 * 24 * 60 * 60 * 1000) { // 30 days default
    const cutoffDate = new Date(Date.now() - maxAge);
    const resultsToArchive = Array.from(this.results.values())
      .filter(r => new Date(r.timestamp) < cutoffDate);

    if (resultsToArchive.length === 0) {
      return { archived: 0, message: 'No results to archive' };
    }

    const archiveData = {
      archivedAt: new Date().toISOString(),
      results: resultsToArchive,
      count: resultsToArchive.length
    };

    const archivePath = path.join(this.storagePath, `archive_${Date.now()}.json`);

    try {
      fs.writeFileSync(archivePath, JSON.stringify(archiveData, null, 2));

      // Remove archived results from active storage
      resultsToArchive.forEach(result => {
        this.results.delete(result.resultId);
      });

      console.log(`📦 Archived ${resultsToArchive.length} results to ${archivePath}`);

      // Save the updated results
      await this.saveResults();

      return {
        archived: resultsToArchive.length,
        archivePath,
        message: `Archived ${resultsToArchive.length} results`
      };
    } catch (error) {
      console.error(`❌ Failed to archive results: ${error.message}`);
      return { archived: 0, error: error.message };
    }
  }

  /**
   * Get collector health and diagnostics
   */
  getHealth() {
    const health = {
      status: 'healthy',
      collectorId: this.collectorId,
      storagePath: this.storagePath,
      storage: {
        exists: fs.existsSync(this.storagePath),
        writable: false,
        size: 0,
        fileCount: 0
      },
      memory: {
        results: this.results.size,
        sessions: this.sessions.size,
        aggregates: this.aggregates.size
      },
      performance: {
        uptime: process.uptime(),
        collectionRate: this.metrics.collectionRate,
        averageCollectionTime: this.metrics.averageCollectionTime
      },
      issues: []
    };

    // Check storage health
    if (health.storage.exists) {
      try {
        const testFile = path.join(this.storagePath, '.health_check');
        fs.writeFileSync(testFile, 'health check');
        fs.unlinkSync(testFile);
        health.storage.writable = true;

        // Calculate storage size
        const files = fs.readdirSync(this.storagePath);
        health.storage.fileCount = files.length;
        health.storage.size = files.reduce((size, file) => {
          const filePath = path.join(this.storagePath, file);
          const stats = fs.statSync(filePath);
          return size + stats.size;
        }, 0);
      } catch (error) {
        health.issues.push(`Storage not writable: ${error.message}`);
        health.status = 'degraded';
      }
    } else {
      health.issues.push('Storage directory does not exist');
      health.status = 'unhealthy';
    }

    // Check memory usage
    if (health.memory.results > this.maxResults * 0.9) {
      health.issues.push('Approaching memory limits');
      health.status = 'degraded';
    }

    // Check performance
    if (health.performance.averageCollectionTime > 1000) {
      health.issues.push('High collection time detected');
      health.status = 'degraded';
    }

    return health;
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
   * Get real-time statistics
   */
  getRealtimeStats() {
    const now = Date.now();
    const oneMinuteAgo = now - 60 * 1000;
    const oneHourAgo = now - 60 * 60 * 1000;

    const recentResults = Array.from(this.results.values())
      .filter(r => new Date(r.timestamp) > oneMinuteAgo);

    const hourlyResults = Array.from(this.results.values())
      .filter(r => new Date(r.timestamp) > oneHourAgo);

    return {
      now: new Date().toISOString(),
      lastMinute: {
        count: recentResults.length,
        successRate: this.calculateSuccessRate(recentResults),
        averageExecutionTime: this.calculateAverageExecutionTime(recentResults)
      },
      lastHour: {
        count: hourlyResults.length,
        successRate: this.calculateSuccessRate(hourlyResults),
        averageExecutionTime: this.calculateAverageExecutionTime(hourlyResults)
      },
      currentSession: this.currentSession ? {
        sessionId: this.currentSession.sessionId,
        testProjectName: this.currentSession.testProjectName,
        resultsCount: this.currentSession.testResults?.length || 0,
        duration: now - new Date(this.currentSession.startTime)
      } : null
    };
  }
}

/**
 * Factory function for creating result collectors
 */
export function createResultCollector(options = {}) {
  return new TestResultCollector(options);
}

// Export for use as module
export default TestResultCollector;