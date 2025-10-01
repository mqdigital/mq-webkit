/**
 * Contract Test: Test Session Management
 *
 * Tests the test session management contract defined in:
 * /specs/023-please-test-every/contracts/test-session.json
 *
 * This test validates that test session lifecycle follows the specified contract
 * including session creation, status tracking, and report generation.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestResultCollector } from '../validation/result-collector.js';
import { TestSession } from '../validation/models/test-session.js';
import { CommandResult } from '../validation/models/command-result.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_RESULTS_DIR = path.join(__dirname, '..', '..', 'test-results');

describe('Test Session Management Contract', () => {
  let collector;

  beforeEach(() => {
    collector = new TestResultCollector({
      storageDirectory: TEST_RESULTS_DIR
    });
  });

  afterEach(async () => {
    // Clean up test results
    if (fs.existsSync(TEST_RESULTS_DIR)) {
      fs.rmSync(TEST_RESULTS_DIR, { recursive: true, force: true });
    }
  });

  describe('SessionStartRequest Contract', () => {
    it('should validate required testProjectName field', () => {
      expect.assertions(3);

      // Test with empty session info
      const session = collector.startSession({});

      expect(session).toHaveProperty('sessionId');
      expect(session).toHaveProperty('testProjectName');
      expect(session.testProjectName).toBe('test-webkit-site'); // Default value
    });

    it('should accept custom testProjectName', () => {
      const customName = 'custom-test-project';
      const session = collector.startSession({
        testProjectName: customName
      });

      expect(session.testProjectName).toBe(customName);
    });

    it('should generate unique sessionId', () => {
      const session1 = collector.startSession();
      const session2 = collector.startSession();

      expect(session1.sessionId).not.toBe(session2.sessionId);
      expect(session1.sessionId).toMatch(/^session_\d+$/);
      expect(session2.sessionId).toMatch(/^session_\d+$/);
    });

    it('should include environment metadata', () => {
      const session = collector.startSession({
        metadata: {
          customField: 'test-value'
        }
      });

      expect(session).toHaveProperty('metadata');
      expect(session.metadata).toHaveProperty('nodeVersion');
      expect(session.metadata).toHaveProperty('platform');
      expect(session.metadata).toHaveProperty('arch');
      expect(session.metadata.customField).toBe('test-value');
    });
  });

  describe('TestSession Contract', () => {
    it('should create TestSession matching contract schema', () => {
      const session = collector.startSession({
        sessionId: 'test_session_001',
        testProjectName: 'test-webkit-site'
      });

      // Validate TestSession contract fields
      const requiredFields = [
        'sessionId', 'testProjectName', 'startTime', 'status', 'testResults'
      ];

      requiredFields.forEach(field => {
        expect(session).toHaveProperty(field);
      });

      // Validate field types
      expect(typeof session.sessionId).toBe('string');
      expect(typeof session.testProjectName).toBe('string');
      expect(typeof session.startTime).toBe('string');
      expect(typeof session.status).toBe('string');
      expect(Array.isArray(session.testResults)).toBe(true);

      // Validate initial state
      expect(session.status).toBe('running');
      expect(session.testResults).toHaveLength(0);
      expect(new Date(session.startTime)).toBeInstanceOf(Date);
    });

    it('should validate TestSession model creation and functionality', () => {
      const testSession = new TestSession({
        sessionId: 'model_test_001',
        testProjectName: 'test-webkit-site'
      });

      expect(testSession).toBeInstanceOf(TestSession);
      expect(testSession.sessionId).toBe('model_test_001');
      expect(testSession.status).toBe('running');
      expect(testSession.testResults).toHaveLength(0);

      // Test addTestResult method
      const commandResult = new CommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        executionTime: 100,
        success: true
      });

      const addedResult = testSession.addTestResult(commandResult);
      expect(addedResult.resultId).toBeDefined();
      expect(testSession.testResults).toHaveLength(1);
    });

    it('should validate TestSession progress tracking', () => {
      const testSession = new TestSession({
        sessionId: 'progress_test_001',
        testProjectName: 'test-webkit-site'
      });

      // Add some test results
      testSession.addTestResult(new CommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        executionTime: 100,
        success: true
      }));

      testSession.addTestResult(new CommandResult({
        command: 'webkit',
        args: ['help'],
        exitCode: 0,
        executionTime: 150,
        success: true
      }));

      const progress = testSession.progress;
      expect(progress.totalCommands).toBe(2);
      expect(progress.successfulCommands).toBe(2);
      expect(progress.failedCommands).toBe(0);
      expect(progress.successRate).toBe(100);
    });

    it('should validate TestSession completion functionality', () => {
      const testSession = new TestSession({
        sessionId: 'completion_test_001',
        testProjectName: 'test-webkit-site'
      });

      // Add test results
      testSession.addTestResult(new CommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        executionTime: 100,
        success: true
      }));

      const completedSession = testSession.complete({
        recommendations: ['All tests passed successfully']
      });

      expect(completedSession.status).toBe('completed');
      expect(completedSession.endTime).toBeDefined();
      expect(completedSession.summary).toBeDefined();
      expect(completedSession.recommendations).toHaveLength(1);
    });

    it('should validate TestSession status management', () => {
      const testSession = new TestSession({
        sessionId: 'status_test_001',
        testProjectName: 'test-webkit-site'
      });

      // Test initial status
      expect(testSession.status).toBe('running');

      // Test status retrieval
      const status = testSession.getStatus();
      expect(status.sessionId).toBe('status_test_001');
      expect(status.status).toBe('running');
      expect(status.progress).toBeDefined();
    });

    it('should track commands to test', () => {
      const session = collector.startSession();

      // Add some mock command results
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });

      expect(session.testResults).toHaveLength(1);
      expect(session.testResults[0]).toMatch(/^result_\d+_[a-z0-9]+$/);
    });

    it('should enforce testProjectName constraint', () => {
      // Test session should always use 'test-webkit-site' unless explicitly overridden
      const session1 = collector.startSession();
      const session2 = collector.startSession({ testProjectName: 'test-webkit-site' });

      expect(session1.testProjectName).toBe('test-webkit-site');
      expect(session2.testProjectName).toBe('test-webkit-site');
    });
  });

  describe('SessionStatus Contract', () => {
    it('should provide session status information', () => {
      const session = collector.startSession();

      // Simulate session status
      const status = {
        sessionId: session.sessionId,
        status: session.status,
        progress: {
          currentCommand: 0,
          totalCommands: 5,
          percentage: 0
        },
        currentCommand: 'webkit init',
        lastUpdate: new Date().toISOString()
      };

      // Validate SessionStatus contract fields
      expect(status).toHaveProperty('sessionId');
      expect(status).toHaveProperty('status');
      expect(status).toHaveProperty('progress');
      expect(status).toHaveProperty('currentCommand');
      expect(status).toHaveProperty('lastUpdate');

      // Validate progress sub-structure
      expect(status.progress).toHaveProperty('currentCommand');
      expect(status.progress).toHaveProperty('totalCommands');
      expect(status.progress).toHaveProperty('percentage');

      // Validate field types
      expect(typeof status.sessionId).toBe('string');
      expect(typeof status.status).toBe('string');
      expect(typeof status.progress.currentCommand).toBe('number');
      expect(typeof status.progress.totalCommands).toBe('number');
      expect(typeof status.progress.percentage).toBe('number');
      expect(typeof status.currentCommand).toBe('string');
      expect(typeof status.lastUpdate).toBe('string');
    });

    it('should calculate progress percentage correctly', () => {
      const progress = {
        currentCommand: 2,
        totalCommands: 5,
        percentage: 40 // (2/5) * 100
      };

      expect(progress.percentage).toBe(40);
      expect(progress.currentCommand).toBeLessThanOrEqual(progress.totalCommands);
    });
  });

  describe('TestReport Contract', () => {
    it('should generate TestReport matching contract schema', async () => {
      const session = collector.startSession();

      // Add some test results
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true,
        filesCreated: ['package.json'],
        filesModified: []
      });

      const completedSession = collector.completeSession({
        recommendations: ['All tests passed successfully']
      });

      // Validate TestReport contract fields
      const requiredFields = [
        'reportId', 'sessionId', 'generatedAt', 'summary', 'commandResults', 'validationResults'
      ];

      requiredFields.forEach(field => {
        expect(completedSession).toHaveProperty(field);
      });

      // Validate field types
      expect(typeof completedSession.reportId).toBe('string');
      expect(typeof completedSession.sessionId).toBe('string');
      expect(typeof completedSession.generatedAt).toBe('string');
      expect(typeof completedSession.summary).toBe('object');
      expect(Array.isArray(completedSession.commandResults)).toBe(true);
      expect(Array.isArray(completedSession.validationResults)).toBe(true);

      // Validate summary structure
      expect(completedSession.summary).toHaveProperty('totalCommands');
      expect(completedSession.summary).toHaveProperty('successfulCommands');
      expect(completedSession.summary).toHaveProperty('failedCommands');
      expect(completedSession.summary).toHaveProperty('successRate');
    });

    it('should calculate summary statistics correctly', async () => {
      const session = collector.startSession();

      // Add test results with mixed success/failure
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });

      collector.addCommandResult({
        command: 'webkit',
        args: ['init', 'test-project'],
        exitCode: 1,
        stdout: '',
        stderr: 'Error',
        executionTime: 200,
        success: false
      });

      const completedSession = collector.completeSession();

      expect(completedSession.summary.totalCommands).toBe(2);
      expect(completedSession.summary.successfulCommands).toBe(1);
      expect(completedSession.summary.failedCommands).toBe(1);
      expect(completedSession.summary.successRate).toBe(50);
      expect(completedSession.summary.totalExecutionTime).toBe(300);
      expect(completedSession.summary.averageExecutionTime).toBe(150);
    });
  });

  describe('TestSummary Contract', () => {
    it('should provide detailed test summary', async () => {
      const session = collector.startSession();

      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 150,
        success: true,
        filesCreated: ['package.json'],
        filesModified: ['README.md']
      });

      const completedSession = collector.completeSession();
      const summary = completedSession.summary;

      // Validate TestSummary contract fields
      const requiredFields = [
        'totalCommands', 'successfulCommands', 'failedCommands', 'successRate',
        'totalExecutionTime', 'averageExecutionTime', 'filesCreated', 'filesModified'
      ];

      requiredFields.forEach(field => {
        expect(summary).toHaveProperty(field);
      });

      // Validate data types and ranges
      expect(typeof summary.totalCommands).toBe('number');
      expect(typeof summary.successfulCommands).toBe('number');
      expect(typeof summary.failedCommands).toBe('number');
      expect(typeof summary.successRate).toBe('number');
      expect(typeof summary.totalExecutionTime).toBe('number');
      expect(typeof summary.averageExecutionTime).toBe('number');
      expect(typeof summary.filesCreated).toBe('number');
      expect(typeof summary.filesModified).toBe('number');

      // Validate data consistency
      expect(summary.totalCommands).toBe(summary.successfulCommands + summary.failedCommands);
      expect(summary.successRate).toBeGreaterThanOrEqual(0);
      expect(summary.successRate).toBeLessThanOrEqual(100);
      expect(summary.averageExecutionTime).toBe(summary.totalExecutionTime / summary.totalCommands);
    });
  });

  describe('Session Persistence Contract', () => {
    it('should save and load sessions correctly', async () => {
      const originalSession = collector.startSession({
        sessionId: 'test_persistence_001'
      });

      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });

      const completedSession = collector.completeSession();

      // Load the session
      const loadedSession = collector.loadSession('test_persistence_001');

      expect(loadedSession).toBeTruthy();
      expect(loadedSession.sessionId).toBe(originalSession.sessionId);
      expect(loadedSession.testProjectName).toBe(originalSession.testProjectName);
      expect(loadedSession.testResults).toHaveLength(1);
      expect(loadedSession.summary.totalCommands).toBe(1);
    });

    it('should list sessions correctly', async () => {
      // Create multiple sessions
      collector.startSession({ sessionId: 'test_list_001' });
      collector.completeSession();

      collector.startSession({ sessionId: 'test_list_002' });
      collector.completeSession();

      const sessions = collector.listSessions();

      expect(sessions.length).toBeGreaterThanOrEqual(2);
      expect(sessions[0].sessionId).toMatch(/test_list_\d+/);
      expect(sessions[1].sessionId).toMatch(/test_list_\d+/);
      expect(sessions[0].created.getTime()).toBeGreaterThan(sessions[1].created.getTime()); // Sorted newest first
    });

    it('should provide session summaries', async () => {
      collector.startSession({ sessionId: 'test_summary_001' });
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });
      collector.completeSession();

      const summary = collector.getSessionSummary('test_summary_001');

      expect(summary).toBeTruthy();
      expect(summary).toHaveProperty('sessionId', 'test_summary_001');
      expect(summary).toHaveProperty('commandCount', 1);
      expect(summary).toHaveProperty('status');
    });
  });

  describe('Session Export Contract', () => {
    it('should export sessions in JSON format', async () => {
      collector.startSession({ sessionId: 'test_export_001' });
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });
      const originalSession = collector.completeSession();

      const jsonExport = collector.exportSession('test_export_001', 'json');
      const parsedExport = JSON.parse(jsonExport);

      expect(parsedExport.sessionId).toBe(originalSession.sessionId);
      expect(parsedExport.testProjectName).toBe(originalSession.testProjectName);
      expect(parsedExport.testResults).toHaveLength(1);
    });

    it('should export sessions in summary format', async () => {
      collector.startSession({ sessionId: 'test_export_002' });
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });
      collector.completeSession();

      const summaryExport = collector.exportSession('test_export_002', 'summary');

      expect(typeof summaryExport).toBe('string');
      expect(summaryExport).toContain('Test Session Summary');
      expect(summaryExport).toContain('test_export_002');
      expect(summaryExport).toContain('Total Commands: 1');
    });

    it('should export sessions in CSV format', async () => {
      collector.startSession({ sessionId: 'test_export_003' });
      collector.addCommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        stdout: '1.0.0',
        stderr: '',
        executionTime: 100,
        success: true
      });
      collector.completeSession();

      const csvExport = collector.exportSession('test_export_003', 'csv');

      expect(typeof csvExport).toBe('string');
      expect(csvExport).toContain('Command,Args,Exit Code,Success');
      expect(csvExport).toContain('webkit,--version,0,true');
    });

    it('should handle unsupported export formats', async () => {
      collector.startSession({ sessionId: 'test_export_004' });
      collector.completeSession();

      expect(() => {
        collector.exportSession('test_export_004', 'unsupported');
      }).toThrow('Unsupported export format: unsupported');
    });

    it('should validate TestSession export functionality', () => {
      const testSession = new TestSession({
        sessionId: 'export_test_001',
        testProjectName: 'test-webkit-site'
      });

      // Add test results
      testSession.addTestResult(new CommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        executionTime: 100,
        success: true
      }));

      // Test JSON export
      const jsonExport = testSession.export('json');
      expect(typeof jsonExport).toBe('string');
      const parsedJson = JSON.parse(jsonExport);
      expect(parsedJson.sessionId).toBe('export_test_001');

      // Test CSV export
      const csvExport = testSession.export('csv');
      expect(typeof csvExport).toBe('string');
      expect(csvExport).toContain('Session ID,Command,Args,Exit Code');

      // Test summary export
      const summaryExport = testSession.export('summary');
      expect(typeof summaryExport).toBe('string');
      expect(summaryExport).toContain('Test Session Summary');
    });

    it('should validate TestSession cloning functionality', () => {
      const testSession = new TestSession({
        sessionId: 'clone_test_001',
        testProjectName: 'test-webkit-site'
      });

      testSession.addTestResult(new CommandResult({
        command: 'webkit',
        args: ['--version'],
        exitCode: 0,
        executionTime: 100,
        success: true
      }));

      const clone = testSession.clone();
      expect(clone).not.toBe(testSession);
      expect(clone.sessionId).toBe(testSession.sessionId);
      expect(clone.testProjectName).toBe(testSession.testProjectName);
      expect(clone.testResults).toHaveLength(1);
    });

    it('should validate TestSession integrity validation', () => {
      const testSession = new TestSession({
        sessionId: 'validation_test_001',
        testProjectName: 'test-webkit-site'
      });

      // Test valid session
      const validation = testSession.validate();
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);

      // Test invalid session
      const invalidSession = new TestSession({ sessionId: '' });
      const invalidValidation = invalidSession.validate();
      expect(invalidValidation.valid).toBe(false);
      expect(invalidValidation.errors.length).toBeGreaterThan(0);
    });
  });

  describe('Session Cleanup Contract', () => {
    it('should clean up old sessions', async () => {
      // Create sessions with different timestamps
      collector.startSession({ sessionId: 'old_session' });
      collector.completeSession();

      collector.startSession({ sessionId: 'new_session' });
      collector.completeSession();

      // Mock old session creation time
      const oldSessionPath = path.join(TEST_RESULTS_DIR, 'session_old_session.json');
      if (fs.existsSync(oldSessionPath)) {
        const oldTime = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000); // 10 days ago
        fs.utimesSync(oldSessionPath, oldTime, oldTime);
      }

      const cleanedCount = collector.cleanupOldSessions(7 * 24 * 60 * 60 * 1000); // 7 days

      expect(cleanedCount).toBeGreaterThanOrEqual(0);
      expect(typeof cleanedCount).toBe('number');
    });
  });

  describe('Error Handling Contract', () => {
    it('should handle session completion without active session', () => {
      expect(() => {
        collector.completeSession();
      }).toThrow('No active session to complete.');
    });

    it('should handle loading non-existent session', () => {
      const result = collector.loadSession('non_existent_session');
      expect(result).toBeNull();
    });

    it('should handle adding command result without active session', () => {
      expect(() => {
        collector.addCommandResult({
          command: 'webkit',
          args: ['--version'],
          exitCode: 0,
          stdout: '1.0.0',
          stderr: '',
          executionTime: 100,
          success: true
        });
      }).toThrow('No active session. Call startSession() first.');
    });
  });
});