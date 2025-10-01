import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestSessionManager } from '../../tests/framework/test-session.js';
import { TestStatus } from '../../tests/framework/enums/test-status.js';

describe('Contract: PUT /test-sessions/{sessionId}', () => {
  let sessionManager;

  beforeEach(() => {
    sessionManager = new TestSessionManager();
  });

  afterEach(async () => {
    await sessionManager.cleanup();
  });

  describe('Success Cases', () => {
    it('should update session name and description', async () => {
      // Arrange
      const initialData = {
        name: 'Original Session',
        description: 'Original description',
        environment: 'testing',
        tests: ['test1', 'test2']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        name: 'Updated Session',
        description: 'Updated description'
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('id', sessionId);
      expect(data).toHaveProperty('name', updateData.name);
      expect(data).toHaveProperty('description', updateData.description);
      expect(data).toHaveProperty('environment', initialData.environment);
      expect(data).toHaveProperty('tests');
      expect(data.updatedAt).not.toBe(data.createdAt);
    });

    it('should update session configuration', async () => {
      // Arrange
      const initialData = {
        name: 'Config Update Session',
        description: 'Test configuration update',
        environment: 'testing',
        tests: ['config-test'],
        configuration: {
          timeout: 3000,
          retries: 2,
          parallel: false
        }
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        configuration: {
          timeout: 5000,
          retries: 5,
          parallel: true,
          verbose: true
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.configuration).toEqual(updateData.configuration);
    });

    it('should update session status', async () => {
      // Arrange
      const initialData = {
        name: 'Status Update Session',
        description: 'Test status update',
        environment: 'testing',
        tests: ['status-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        status: TestStatus.RUNNING
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.status).toBe(TestStatus.RUNNING);
    });

    it('should update tests array', async () => {
      // Arrange
      const initialData = {
        name: 'Tests Update Session',
        description: 'Test tests array update',
        environment: 'testing',
        tests: ['original-test-1', 'original-test-2']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        tests: ['updated-test-1', 'updated-test-2', 'updated-test-3']
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.tests).toEqual(updateData.tests);
    });

    it('should update multiple fields simultaneously', async () => {
      // Arrange
      const initialData = {
        name: 'Multi-field Session',
        description: 'Original description',
        environment: 'testing',
        tests: ['original-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        name: 'Updated Multi-field Session',
        description: 'Updated description',
        environment: 'production',
        status: TestStatus.PAUSED,
        configuration: {
          timeout: 4000,
          retries: 3
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.name).toBe(updateData.name);
      expect(data.description).toBe(updateData.description);
      expect(data.environment).toBe(updateData.environment);
      expect(data.status).toBe(updateData.status);
      expect(data.configuration).toEqual(updateData.configuration);
    });
  });

  describe('Error Cases', () => {
    it('should return 404 for non-existent sessionId', async () => {
      // Arrange
      const updateData = {
        name: 'Updated Session',
        description: 'Updated description'
      };

      // Act
      const response = await fetch('/test-sessions/non-existent-id', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(404);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('not found');
    });

    it('should return 400 for invalid update data', async () => {
      // Arrange
      const initialData = {
        name: 'Validation Test Session',
        description: 'Test validation',
        environment: 'testing',
        tests: ['validation-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const invalidUpdateData = {
        name: '', // Empty name should be invalid
        environment: 'invalid-environment'
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(invalidUpdateData)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('validation');
    });

    it('should return 400 for invalid sessionId format', async () => {
      // Arrange
      const updateData = {
        name: 'Updated Session',
        description: 'Updated description'
      };

      // Act
      const response = await fetch('/test-sessions/invalid-id-format', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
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
      const initialData = {
        name: 'Auth Test Session',
        description: 'Test authorization',
        environment: 'testing',
        tests: ['auth-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        name: 'Updated Session'
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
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
      const initialData = {
        name: 'Invalid Auth Test Session',
        description: 'Test invalid authorization',
        environment: 'testing',
        tests: ['invalid-auth-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        name: 'Updated Session'
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(403);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('forbidden');
    });

    it('should return 400 for malformed JSON', async () => {
      // Arrange
      const initialData = {
        name: 'JSON Test Session',
        description: 'Test JSON parsing',
        environment: 'testing',
        tests: ['json-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: 'invalid json {'
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('json');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty update object', async () => {
      // Arrange
      const initialData = {
        name: 'Empty Update Session',
        description: 'Test empty update',
        environment: 'testing',
        tests: ['empty-update-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const emptyUpdateData = {};

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(emptyUpdateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      // Should return original data without changes
      expect(data.name).toBe(initialData.name);
      expect(data.description).toBe(initialData.description);
    });

    it('should update session with expired status', async () => {
      // Arrange
      const initialData = {
        name: 'Expired Update Session',
        description: 'Test expired session update',
        environment: 'testing',
        tests: ['expired-update-test'],
        expiresAt: new Date(Date.now() - 1000).toISOString() // Expired
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        status: TestStatus.COMPLETED
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.status).toBe(TestStatus.COMPLETED);
    });

    it('should handle large update payload', async () => {
      // Arrange
      const initialData = {
        name: 'Large Update Session',
        description: 'Test large update payload',
        environment: 'testing',
        tests: ['original-test']
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const largeTests = Array.from({ length: 1000 }, (_, i) => `large-test-${i}`);
      const updateData = {
        tests: largeTests,
        configuration: {
          timeout: 10000,
          retries: 10,
          parallel: true,
          verbose: true,
          debug: true
        }
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.tests).toHaveLength(1000);
      expect(data.configuration).toEqual(updateData.configuration);
    });
  });

  describe('Business Logic Cases', () => {
    it('should prevent updating completed sessions', async () => {
      // Arrange
      const initialData = {
        name: 'Completed Session',
        description: 'Test completed session update restriction',
        environment: 'testing',
        tests: ['completed-test'],
        status: TestStatus.COMPLETED
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const updateData = {
        status: TestStatus.RUNNING
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(updateData)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('completed');
    });

    it('should validate status transitions', async () => {
      // Arrange
      const initialData = {
        name: 'Status Transition Session',
        description: 'Test status transition validation',
        environment: 'testing',
        tests: ['transition-test'],
        status: TestStatus.RUNNING
      };

      const createdSession = await sessionManager.createSession(initialData);
      const sessionId = createdSession.id;

      const invalidTransition = {
        status: TestStatus.CREATED // Cannot go back to CREATED
      };

      // Act
      const response = await fetch(`/test-sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(invalidTransition)
      });

      // Assert
      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data).toHaveProperty('error');
      expect(data).toHaveProperty('message');
      expect(data.message).toContain('transition');
    });
  });
});