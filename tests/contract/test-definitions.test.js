import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestDefinitionService } from '../../tests/framework/services/test-definition-service.js';

describe('Contract: GET /test-definitions', () => {
  let testDefinitionService;

  beforeEach(() => {
    testDefinitionService = new TestDefinitionService();
  });

  afterEach(async () => {
    await testDefinitionService.cleanup();
  });

  describe('Success Cases', () => {
    it('should return all test definitions', async () => {
      // Act
      const response = await fetch('/test-definitions', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(Array.isArray(data.definitions)).toBe(true);
      expect(data).toHaveProperty('totalCount');
      expect(data).toHaveProperty('categories');
      expect(data).toHaveProperty('metadata');
    });

    it('should return test definitions with pagination', async () => {
      // Act
      const response = await fetch('/test-definitions?page=1&limit=10', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(data).toHaveProperty('pagination');
      expect(data.pagination).toHaveProperty('page', 1);
      expect(data.pagination).toHaveProperty('limit', 10);
      expect(data.pagination).toHaveProperty('totalPages');
      expect(data.pagination).toHaveProperty('totalCount');
    });

    it('should filter test definitions by category', async () => {
      // Act
      const response = await fetch('/test-definitions?category=unit', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(Array.isArray(data.definitions)).toBe(true);
      data.definitions.forEach(definition => {
        expect(definition.category).toBe('unit');
      });
    });

    it('should search test definitions by name', async () => {
      // Act
      const response = await fetch('/test-definitions?search=session', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(Array.isArray(data.definitions)).toBe(true);
      data.definitions.forEach(definition => {
        expect(definition.name.toLowerCase()).toContain('session');
      });
    });

    it('should return test definitions with expected structure', async () => {
      // Act
      const response = await fetch('/test-definitions', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      if (data.definitions.length > 0) {
        const definition = data.definitions[0];
        const expectedFields = [
          'id', 'name', 'description', 'category', 'type',
          'parameters', 'environment', 'timeout', 'retries',
          'tags', 'createdAt', 'updatedAt', 'version'
        ];

        expectedFields.forEach(field => {
          expect(definition).toHaveProperty(field);
        });
      }
    });

    it('should handle empty result set', async () => {
      // Act
      const response = await fetch('/test-definitions?category=nonexistent', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.definitions).toEqual([]);
      expect(data.totalCount).toBe(0);
    });

    it('should return categories and metadata', async () => {
      // Act
      const response = await fetch('/test-definitions', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('categories');
      expect(Array.isArray(data.categories)).toBe(true);
      expect(data).toHaveProperty('metadata');
      expect(data.metadata).toHaveProperty('version');
      expect(data.metadata).toHaveProperty('lastUpdated');
    });
  });

  describe('Error Cases', () => {
    it('should return 401 for missing authorization', async () => {
      // Act
      const response = await fetch('/test-definitions', {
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
      // Act
      const response = await fetch('/test-definitions', {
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

    it('should return 400 for invalid page parameter', async () => {
      // Act
      const response = await fetch('/test-definitions?page=invalid', {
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
      expect(data.message).toContain('page');
    });

    it('should return 400 for invalid limit parameter', async () => {
      // Act
      const response = await fetch('/test-definitions?limit=invalid', {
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
      expect(data.message).toContain('limit');
    });

    it('should return 400 for limit exceeding maximum', async () => {
      // Act
      const response = await fetch('/test-definitions?limit=1000', {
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
      expect(data.message).toContain('limit');
    });
  });

  describe('Edge Cases', () => {
    it('should handle page out of range', async () => {
      // Act
      const response = await fetch('/test-definitions?page=999&limit=10', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.definitions).toEqual([]);
      expect(data.pagination.page).toBe(999);
    });

    it('should handle special characters in search', async () => {
      // Act
      const response = await fetch('/test-definitions?search=test%20with%20spaces', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(Array.isArray(data.definitions)).toBe(true);
    });

    it('should handle empty search parameter', async () => {
      // Act
      const response = await fetch('/test-definitions?search=', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(Array.isArray(data.definitions)).toBe(true);
    });

    it('should handle multiple filter parameters', async () => {
      // Act
      const response = await fetch('/test-definitions?category=unit&type=integration&tag=essential', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(Array.isArray(data.definitions)).toBe(true);
    });
  });

  describe('Performance Cases', () => {
    it('should respond within acceptable time limit', async () => {
      // Act
      const startTime = Date.now();
      const response = await fetch('/test-definitions', {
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
      // Act
      const requests = Array.from({ length: 10 }, () =>
        fetch('/test-definitions', {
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

    it('should handle large limit parameter', async () => {
      // Act
      const response = await fetch('/test-definitions?limit=100', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('definitions');
      expect(data.definitions.length).toBeLessThanOrEqual(100);
    });
  });

  describe('Sorting Cases', () => {
    it('should sort by name ascending', async () => {
      // Act
      const response = await fetch('/test-definitions?sort=name&order=asc', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      if (data.definitions.length > 1) {
        const names = data.definitions.map(d => d.name);
        const sortedNames = [...names].sort((a, b) => a.localeCompare(b));
        expect(names).toEqual(sortedNames);
      }
    });

    it('should sort by name descending', async () => {
      // Act
      const response = await fetch('/test-definitions?sort=name&order=desc', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      if (data.definitions.length > 1) {
        const names = data.definitions.map(d => d.name);
        const sortedNames = [...names].sort((a, b) => b.localeCompare(a));
        expect(names).toEqual(sortedNames);
      }
    });

    it('should sort by creation date', async () => {
      // Act
      const response = await fetch('/test-definitions?sort=createdAt&order=desc', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      // Assert
      expect(response.status).toBe(200);
      const data = await response.json();

      if (data.definitions.length > 1) {
        const dates = data.definitions.map(d => new Date(d.createdAt));
        const sortedDates = [...dates].sort((a, b) => b - a);
        expect(dates).toEqual(sortedDates);
      }
    });
  });
});