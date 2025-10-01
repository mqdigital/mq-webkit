import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestSessionManager } from '../../tests/framework/test-session.js';
import { TestStatus } from '../../tests/framework/enums/test-status.js';

describe('Contract: GET /test-sessions/{sessionId}', () => {
  let sessionManager;

  beforeEach(() => {
    sessionManager = new TestSessionManager();
  });

  afterEach(async () => {
    await sessionManager.cleanup();
  });

  describe('Success Cases', () => {
    it('should return existing session with valid sessionId', async () => {
      // Arrange
      const sessionData = {
        name: 'Test Session',
        description: 'Contract test session',
        environment: 'testing',
        tests: ['test1', 'test2']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('id', sessionId);
      expect(data).toHaveProperty('name', sessionData.name);
      expect(data).toHaveProperty('description', sessionData.description);
      expect(data).toHaveProperty('environment', sessionData.environment);
      expect(data).toHaveProperty('status');
      expect(data).toHaveProperty('createdAt');
      expect(data).toHaveProperty('updatedAt');
      expect(data).toHaveProperty('tests');
      expect(Array.isArray(data.tests)).toBe(true);
    });

    it('should return session with all expected fields', async () => {
      // Arrange
      const sessionData = {
        name: 'Complete Session Test',
        description: 'Test all session fields',
        environment: 'production',
        tests: ['comprehensive-test'],
        configuration: {
          timeout: 5000,
          retries: 3,
          parallel: true
        }
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      // Verify all expected fields
      const expectedFields = [
        'id', 'name', 'description', 'environment', 'status',
        'createdAt', 'updatedAt', 'tests', 'configuration',
        'metadata', 'results', 'progress'
      ];

      expectedFields.forEach(field => {
        expect(data).toHaveProperty(field);
      });
    });

    it('should return session with current status', async () => {
      // Arrange
      const sessionData = {
        name: 'Status Test Session',
        description: 'Test session status retrieval',
        environment: 'testing',
        tests: ['status-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.status).toBeDefined();
      expect(Object.values(TestStatus)).toContain(data.status);
    });
  });

  describe('Error Cases', () => {
    it('should return 404 for non-existent sessionId', async () => {
      // Act
      const response = await fetch('/test-sessions/non-existent-id', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(404);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('not found');
    });

    it('should return 400 for invalid sessionId format', async () => {
      // Act
      const response = await fetch('/test-sessions/invalid-id-format', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('invalid');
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

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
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

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid-token'
        }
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
    it('should handle expired sessions gracefully', async () => {
      // Arrange
      const sessionData = {
        name: 'Expired Session',
        description: 'Test expired session handling',
        environment: 'testing',
        tests: ['expired-test'],
        expiresAt: new Date(Date.now() - 1000).toISOString() // Expired
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.status).toBe(TestStatus.EXPIRED);
    });

    it('should return session with empty test array', async () => {
      // Arrange
      const sessionData = {
        name: 'Empty Tests Session',
        description: 'Test session with no tests',
        environment: 'testing',
        tests: []
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.tests).toEqual([]);
    });

    it('should handle large session data', async () => {
      // Arrange
      const largeTests = Array.from({ length: 1000 }, (_, i) => `large-test-${i}`);
      const sessionData = {
        name: 'Large Session',
        description: 'Test large session data handling',
        environment: 'testing',
        tests: largeTests
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.tests).toHaveLength(1000);
      expect(data.tests[0]).toBe('large-test-0');
      expect(data.tests[999]).toBe('large-test-999');
    });
  });

  describe('Performance Cases', () => {
    it('should respond within acceptable time limit', async () => {
      // Arrange
      const sessionData = {
        name: 'Performance Test Session',
        description: 'Test response time',
        environment: 'testing',
        tests: ['performance-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const startTime = Date.now();
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });
      const endTime = Date.now();

      // Assert
      expect(response.status).toBe(200);
      expect(endTime - startTime).toBeLessThan(1000); // Less than 1 second
    });

    it('should handle concurrent requests', async () => {
      // Arrange
      const sessionData = {
        name: 'Concurrent Test Session',
        description: 'Test concurrent session access',
        environment: 'testing',
        tests: ['concurrent-test']
      };

      const createdSession = await sessionManager.createSession(sessionData);
      const sessionId = createdSession.id;

      // Act
      const requests = Array.from({ length: 10 }, () =>
        fetch(`/test-sessions/${sessionId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-token'
          }
        })
      );

      const responses = await Promise.all(requests);

      // Assert
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });
});