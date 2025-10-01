import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestSessionManager } from '../../tests/framework/test-session.js';
import { TestStatus } from '../../tests/framework/enums/test-status.js';

describe('Contract: POST /test-sessions/{sessionId}/execute', () => {
  let sessionManager;

  beforeEach(() => {
    sessionManager = new TestSessionManager();
  });

  afterEach(async () => {
    await sessionManager.cleanup();
  });

  describe('Success Cases', () => {
    it('should start execution of a valid session', async () => {
      // Arrange
      const sessionData = {
        name: 'Execution Test Session',
        description: 'Test session execution',
        environment: 'testing',
        tests: ['simple-test-1', 'simple-test-2'],
        status: TestStatus.CREATED
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {
        configuration: {
          timeout: 5000,
          retries: 2,
          parallel: true
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('sessionId', sessionId);
      expect(data).toHaveProperty('status', TestStatus.RUNNING);
      expect(data).toHaveProperty('executionId');
      expect(data).toHaveProperty('startedAt');
      expect(data).toHaveProperty('estimatedDuration');
      expect(data).toHaveProperty('progress');
      expect(data.progress).toHaveProperty('total', 2);
      expect(data.progress).toHaveProperty('completed', 0);
      expect(data.progress).toHaveProperty('percentage', 0);
    });

    it('should execute session with custom configuration', async () => {
      // Arrange
      const sessionData = {
        name: 'Custom Config Session',
        description: 'Test custom execution configuration',
        environment: 'testing',
        tests: ['config-test-1', 'config-test-2', 'config-test-3'],
        configuration: {
          timeout: 3000,
          retries: 1,
          parallel: false
        }
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {
        configuration: {
          timeout: 10000,
          retries: 5,
          parallel: true,
          verbose: true,
          debug: true
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.configuration).toEqual(executeData.configuration);
      expect(data.estimatedDuration).toBeGreaterThan(0);
    });

    it('should execute session with test filtering', async () => {
      // Arrange
      const sessionData = {
        name: 'Filtered Execution Session',
        description: 'Test filtered execution',
        environment: 'testing',
        tests: ['test-1', 'test-2', 'test-3', 'test-4']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {
        filters: {
          include: ['test-1', 'test-3'],
          exclude: []
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('filteredTests');
      expect(data.filteredTests).toEqual(['test-1', 'test-3']);
      expect(data.progress.total).toBe(2);
    });

    it('should handle immediate test completion', async () => {
      // Arrange
      const sessionData = {
        name: 'Immediate Completion Session',
        description: 'Test immediate completion',
        environment: 'testing',
        tests: ['instant-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({})
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      // For immediate completion, status might be COMPLETED
      expect([TestStatus.RUNNING, TestStatus.COMPLETED]).toContain(data.status);
    });

    it('should return execution metadata', async () => {
      // Arrange
      const sessionData = {
        name: 'Metadata Session',
        description: 'Test execution metadata',
        environment: 'testing',
        tests: ['metadata-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({})
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('executionId');
      expect(data).toHaveProperty('startedAt');
      expect(data).toHaveProperty('nodeId');
      expect(data).toHaveProperty('workerId');
      expect(data).toHaveProperty('environment');
    });
  });

  describe('Error Cases', () => {
    it('should return 404 for non-existent sessionId', async () => {
      // Arrange
      const executeData = {
        configuration: {
          timeout: 5000,
          retries: 2
        }
      };

      // Act
      const response = await fetch('/test-sessions/non-existent-id/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(404);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('not found');
    });

    it('should return 400 for session with invalid status', async () => {
      // Arrange
      const sessionData = {
        name: 'Invalid Status Session',
        description: 'Test invalid status execution',
        environment: 'testing',
        tests: ['invalid-status-test'],
        status: TestStatus.COMPLETED
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('status');
    });

    it('should return 400 for session already running', async () => {
      // Arrange
      const sessionData = {
        name: 'Already Running Session',
        description: 'Test already running execution',
        environment: 'testing',
        tests: ['already-running-test'],
        status: TestStatus.RUNNING
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('running');
    });

    it('should return 400 for empty tests array', async () => {
      // Arrange
      const sessionData = {
        name: 'Empty Tests Session',
        description: 'Test empty tests execution',
        environment: 'testing',
        tests: []
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('tests');
    });

    it('should return 400 for invalid configuration', async () => {
      // Arrange
      const sessionData = {
        name: 'Invalid Config Session',
        description: 'Test invalid configuration',
        environment: 'testing',
        tests: ['invalid-config-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const invalidConfig = {
        configuration: {
          timeout: -1, // Invalid timeout
          retries: 'invalid' // Invalid retries type
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(invalidConfig)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('configuration');
    });

    it('should return 401 for missing authorization', async () => {
      // Arrange
      const sessionData = {
        name: 'Auth Test Session',
        description: 'Test authorization',
        environment: 'testing',
        tests: ['auth-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(401);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('authorization');
    });

    it('should return 403 for invalid authorization', async () => {
      // Arrange
      const sessionData = {
        name: 'Invalid Auth Test Session',
        description: 'Test invalid authorization',
        environment: 'testing',
        tests: ['invalid-auth-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(403);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('forbidden');
    });
  });

  describe('Edge Cases', () => {
    it('should handle session execution with expired timeout', async () => {
      // Arrange
      const sessionData = {
        name: 'Expired Timeout Session',
        description: 'Test expired timeout handling',
        environment: 'testing',
        tests: ['timeout-test'],
        expiresAt: new Date(Date.now() + 1000).toISOString() // Expires in 1 second
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {
        configuration: {
          timeout: 5000 // Longer than session expiration
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('warning');
      expect(data.warning).toContain('timeout');
    });

    it('should handle large number of tests', async () => {
      // Arrange
      const largeTests = Array.from({ length: 1000 }, (_, i) => `large-test-${i}`);
      const sessionData = {
        name: 'Large Tests Session',
        description: 'Test large number of tests',
        environment: 'testing',
        tests: largeTests
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.progress.total).toBe(1000);
      expect(data.estimatedDuration).toBeGreaterThan(0);
    });

    it('should handle execution with complex filters', async () => {
      // Arrange
      const sessionData = {
        name: 'Complex Filters Session',
        description: 'Test complex execution filters',
        environment: 'testing',
        tests: ['test-1', 'test-2', 'test-3', 'test-4', 'test-5']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {
        filters: {
          include: ['test-1', 'test-2', 'test-3'],
          exclude: ['test-2'],
          patterns: ['test-[13]']
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('filteredTests');
      expect(Array.isArray(data.filteredTests)).toBe(true);
    });

    it('should handle execution with environment variables', async () => {
      // Arrange
      const sessionData = {
        name: 'Environment Vars Session',
        description: 'Test environment variables',
        environment: 'testing',
        tests: ['env-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {
        environment: {
          NODE_ENV: 'test',
          DEBUG: 'true',
          CUSTOM_VAR: 'custom-value'
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('environment');
      expect(data.environment).toEqual(executeData.environment);
    });
  });

  describe('Performance Cases', () => {
    it('should start execution quickly', async () => {
      // Arrange
      const sessionData = {
        name: 'Quick Start Session',
        description: 'Test quick execution start',
        environment: 'testing',
        tests: ['quick-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const startTime = Date.now();
      const response = await fetch(`/test-sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(executeData)
      });
      const endTime = Date.now();

      // Assert
      expect(response.status).toBe(200);
      expect(endTime - startTime).toBeLessThan(500); // Less than 500ms
    });

    it('should handle concurrent execution requests', async () => {
      // Arrange
      const sessionData = {
        name: 'Concurrent Execution Session',
        description: 'Test concurrent execution requests',
        environment: 'testing',
        tests: ['concurrent-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      const executeData = {};

      // Act
      const requests = Array.from({ length: 5 }, () =>
        fetch(`/test-sessions/${sessionId}/execute`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-token'
          },
          body: JSON.stringify(executeData)
        })
      );

      const responses = await Promise.all(requests);

      // Assert
      // Only first request should succeed, others should fail with 400 (already running)
      const successResponses = responses.filter(r => r.status === 200);
      const errorResponses = responses.filter(r => r.status === 400);

      expect(successResponses).toHaveLength(1);
      expect(errorResponses).toHaveLength(4);
    });
  });
});