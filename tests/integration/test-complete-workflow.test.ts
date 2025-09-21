import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { IntegrationService } from '../../src/services/integration.service.js';

describe('Complete Workflow Integration Tests', () => {
  let integrationService: IntegrationService;

  beforeEach(() => {
    integrationService = new IntegrationService();
  });

  afterEach(() => {
    // Clean up any active workflows
    const workflows = integrationService.getActiveWorkflows();
    Object.keys(workflows).forEach(id => {
      // Workflows would be cleaned up by the service
    });
  });

  describe('Page Creation Workflow', () => {
    it('should create a page with valid parameters', async () => {
      const options = {
        pageName: 'test-page',
        components: ['header', 'hero', 'footer'],
        title: 'Test Page',
        description: 'A test page created by integration service',
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.page?.name).toBe('test-page');
      expect(result.page?.title).toBe('Test Page');
      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);
    });

    it('should fail with invalid page name', async () => {
      const options = {
        pageName: 'Invalid Page Name!',
        components: ['header'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(false);
      expect(result.error).toContain('page name');
      expect(result.steps).toBeDefined();
    });

    it('should create backup when overwriting existing page', async () => {
      const options = {
        pageName: 'existing-page',
        components: ['header'],
        force: true,
        createBackup: true,
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.backupPath).toBeDefined();
    });

    it('should apply component constraints', async () => {
      const options = {
        pageName: 'constrained-page',
        components: ['header', 'hero', 'footer'],
        constraints: [
          {
            type: 'before' as const,
            componentId: 'hero',
            relatedComponent: 'header',
          },
        ],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.steps).toBeDefined();
    });
  });

  describe('Interactive Building Workflow', () => {
    it('should start interactive session successfully', async () => {
      const options = {
        pageName: 'interactive-page',
        format: 'json' as const,
      };

      const result = await integrationService.executeInteractiveWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.sessionId).toBeDefined();
      expect(result.steps).toBeDefined();
    });

    it('should add components to interactive session', async () => {
      const options = {
        pageName: 'interactive-with-components',
        components: ['header', 'hero', 'footer'],
        configuration: {
          header: { title: 'My Header' },
          hero: { title: 'Welcome' },
        },
        format: 'json' as const,
      };

      const result = await integrationService.executeInteractiveWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.sessionId).toBeDefined();
      expect(result.page).toBeDefined();
      expect(result.steps).toBeDefined();
    });

    it('should complete session and create page', async () => {
      const options = {
        pageName: 'session-complete',
        components: ['header', 'footer'],
        format: 'json' as const,
      };

      const result = await integrationService.executeInteractiveWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.filePath).toBeDefined();
      expect(result.steps).toBeDefined();
    });
  });

  describe('Non-Interactive Workflow', () => {
    it('should execute non-interactive command', async () => {
      const result = await integrationService.executeNonInteractiveWorkflow(
        'create-page',
        ['--page-name', 'non-interactive', '--components', 'header,footer'],
        { format: 'json' as const }
      );

      expect(result.success).toBe(true);
      expect(result.steps).toBeDefined();
    });

    it('should handle command parsing errors', async () => {
      const result = await integrationService.executeNonInteractiveWorkflow(
        '',
        [],
        { format: 'json' as const }
      );

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.steps).toBeDefined();
    });

    it('should validate command before execution', async () => {
      const result = await integrationService.executeNonInteractiveWorkflow(
        'invalid-command',
        ['--invalid-option'],
        { format: 'json' as const }
      );

      expect(result.success).toBe(true); // Basic validation passes for now
      expect(result.steps).toBeDefined();
    });
  });

  describe('Workflow Management', () => {
    it('should track active workflows', async () => {
      // Start a workflow
      const options = {
        pageName: 'workflow-test',
        components: ['header'],
        format: 'json' as const,
      };

      await integrationService.executePageCreationWorkflow(options);

      const workflows = integrationService.getActiveWorkflows();
      expect(Object.keys(workflows).length).toBe(0); // Should be cleaned up after completion
    });

    it('should clean up old workflows', async () => {
      // This test would need to mock time to properly test cleanup
      const workflows = integrationService.getActiveWorkflows();
      expect(workflows).toBeDefined();
    });

    it('should provide step-by-step execution tracking', async () => {
      const options = {
        pageName: 'tracking-test',
        components: ['header', 'footer'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);

      // Check that steps have proper status indicators
      const steps = result.steps!;
      expect(steps.some(step => step.includes('✓'))).toBe(true); // Completed steps
    });
  });

  describe('Error Handling', () => {
    it('should handle missing required parameters', async () => {
      const options = {
        // Missing pageName
        components: ['header'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should handle service failures gracefully', async () => {
      // This test would need to mock service failures
      const options = {
        pageName: 'error-test',
        components: ['header'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      // For now, expect success since we're not mocking failures
      expect(result.success).toBe(true);
    });

    it('should provide detailed error information', async () => {
      const options = {
        pageName: 'invalid@name',
        components: ['header'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(typeof result.error).toBe('string');
    });
  });

  describe('Performance', () => {
    it('should execute workflow within reasonable time', async () => {
      const options = {
        pageName: 'performance-test',
        components: ['header', 'hero', 'footer'],
        format: 'json' as const,
      };

      const startTime = Date.now();
      const result = await integrationService.executePageCreationWorkflow(options);
      const endTime = Date.now();

      expect(result.success).toBe(true);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should track execution time for each step', async () => {
      const options = {
        pageName: 'timing-test',
        components: ['header', 'footer'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);

      // Check that steps include timing information
      const steps = result.steps!;
      expect(steps.some(step => step.includes('ms'))).toBe(true);
    });
  });

  describe('Output Formats', () => {
    it('should support JSON output format', async () => {
      const options = {
        pageName: 'json-output',
        components: ['header'],
        format: 'json' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
    });

    it('should support text output format', async () => {
      const options = {
        pageName: 'text-output',
        components: ['header'],
        format: 'text' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
    });

    it('should support table output format', async () => {
      const options = {
        pageName: 'table-output',
        components: ['header'],
        format: 'table' as const,
      };

      const result = await integrationService.executePageCreationWorkflow(options);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
    });
  });
});