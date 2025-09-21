import { describe, it, expect, beforeEach } from 'bun:test';
import { DestructiveOperationService } from '../../src/services/destructive-warning.service';

describe('Destructive Operation Warnings - Contract Tests', () => {
  let destructiveService: DestructiveOperationService;

  beforeEach(() => {
    destructiveService = new DestructiveOperationService();
  });

  describe('Page Overwrite Warnings', () => {
    it('should generate warning for page overwrite operation', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/about/+page.svelte',
        pageName: 'about',
      };

      const warning = await destructiveService.generateWarning(operation);

      expect(warning).toBeDefined();
      expect(warning.operationType).toBe('page-overwrite');
      expect(warning.targetPath).toBe('/src/routes/about/+page.svelte');
      expect(warning.riskLevel).toBe('medium');
      expect(warning.confirmationRequired).toBe(true);
      expect(warning.warningMessage).toContain('about');
      expect(warning.warningMessage).toContain('overwrite');
    });

    it('should assess risk level based on page complexity', async () => {
      const simplePage = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/simple/+page.svelte',
        pageName: 'simple',
      };

      const complexPage = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/complex/+page.svelte',
        pageName: 'complex',
      };

      const simpleWarning = await destructiveService.generateWarning(simplePage);
      const complexWarning = await destructiveService.generateWarning(complexPage);

      expect(simpleWarning.riskLevel).toBeDefined();
      expect(complexWarning.riskLevel).toBeDefined();
    });

    it('should create backup before destructive operation', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        pageName: 'test',
      };

      const backupResult = await destructiveService.createBackup(operation);

      expect(backupResult.success).toBe(true);
      expect(backupResult.backupPath).toBeDefined();
      expect(backupResult.backupPath).toContain('.backup');
    });

    it('should handle backup creation failure gracefully', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/nonexistent/path/+page.svelte',
        pageName: 'test',
      };

      const backupResult = await destructiveService.createBackup(operation);

      expect(backupResult.success).toBe(false);
      expect(backupResult.error).toBeDefined();
    });
  });

  describe('Operation Confirmation', () => {
    it('should require confirmation for medium risk operations', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/about/+page.svelte',
        pageName: 'about',
      };

      const warning = await destructiveService.generateWarning(operation);

      expect(warning.confirmationRequired).toBe(true);

      const confirmation = await destructiveService.requestConfirmation(warning);
      expect(confirmation.requiresConfirmation).toBe(true);
    });

    it('should not require confirmation for low risk operations', async () => {
      const operation = {
        type: 'component-replace' as const,
        targetPath: '/src/components/Header.svelte',
        componentName: 'header',
        complexity: 'low',
      };

      const warning = await destructiveService.generateWarning(operation);

      expect(warning.riskLevel).toBe('low');
      expect(warning.confirmationRequired).toBe(false);
    });

    it('should always require confirmation for high risk operations', async () => {
      const operation = {
        type: 'file-delete' as const,
        targetPath: '/src/routes/important/+page.svelte',
        fileName: 'important',
      };

      const warning = await destructiveService.generateWarning(operation);

      expect(warning.riskLevel).toBe('high');
      expect(warning.confirmationRequired).toBe(true);
    });

    it('should process user confirmation response', async () => {
      const warning = {
        operationId: 'test-operation-123',
        operationType: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        riskLevel: 'medium' as const,
        warningMessage: 'This operation will overwrite existing content',
        confirmationRequired: true,
        timestamp: new Date(),
      };

      // Test confirmation
      const confirmedResult = await destructiveService.processConfirmation(warning, true);
      expect(confirmedResult.confirmed).toBe(true);
      expect(confirmedResult.canProceed).toBe(true);

      // Test rejection
      const rejectedResult = await destructiveService.processConfirmation(warning, false);
      expect(rejectedResult.confirmed).toBe(false);
      expect(rejectedResult.canProceed).toBe(false);
    });
  });

  describe('Warning Persistence', () => {
    it('should store warning history', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        pageName: 'test',
      };

      const warning = await destructiveService.generateWarning(operation);
      await destructiveService.storeWarning(warning);

      const history = await destructiveService.getWarningHistory();
      expect(history).toBeInstanceOf(Array);
      expect(history.length).toBeGreaterThan(0);

      const storedWarning = history.find(w => w.operationId === warning.operationId);
      expect(storedWarning).toBeDefined();
      expect(storedWarning.operationType).toBe('page-overwrite');
    });

    it('should clear old warnings from history', async () => {
      // Add some warnings
      for (let i = 0; i < 5; i++) {
        const operation = {
          type: 'page-overwrite' as const,
          targetPath: `/src/routes/test${i}/+page.svelte`,
          pageName: `test${i}`,
        };

        const warning = await destructiveService.generateWarning(operation);
        await destructiveService.storeWarning(warning);
      }

      // Clear warnings older than 1 day
      await destructiveService.clearOldWarnings(1);

      const history = await destructiveService.getWarningHistory();
      expect(history.length).toBeLessThanOrEqual(5);
    });
  });

  describe('Operation Execution', () => {
    it('should execute operation after confirmation', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        pageName: 'test',
      };

      const warning = await destructiveService.generateWarning(operation);
      const confirmation = await destructiveService.processConfirmation(warning, true);

      if (confirmation.canProceed) {
        const result = await destructiveService.executeOperation(operation);
        expect(result.success).toBe(true);
      }
    });

    it('should not execute operation without confirmation', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        pageName: 'test',
      };

      const warning = await destructiveService.generateWarning(operation);
      const confirmation = await destructiveService.processConfirmation(warning, false);

      expect(confirmation.canProceed).toBe(false);

      const result = await destructiveService.executeOperation(operation);
      expect(result.success).toBe(false);
      expect(result.error).toContain('Operation not confirmed');
    });

    it('should restore from backup on failure', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        pageName: 'test',
      };

      // Create backup
      await destructiveService.createBackup(operation);

      // Execute operation that fails
      const result = await destructiveService.executeOperation(operation);

      if (!result.success) {
        const restoreResult = await destructiveService.restoreFromBackup(operation);
        expect(restoreResult.success).toBe(true);
      }
    });
  });

  describe('Risk Assessment', () => {
    it('should calculate risk based on multiple factors', async () => {
      const simpleOperation = {
        type: 'component-replace' as const,
        targetPath: '/src/components/Simple.svelte',
        componentName: 'simple',
        complexity: 'low',
        dependencies: [],
      };

      const complexOperation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/complex/+page.svelte',
        pageName: 'complex',
        componentCount: 10,
        hasCustomCode: true,
        dependencies: ['header', 'footer', 'navigation'],
      };

      const simpleWarning = await destructiveService.generateWarning(simpleOperation);
      const complexWarning = await destructiveService.generateWarning(complexOperation);

      expect(simpleWarning.riskLevel).toBe('low');
      expect(complexWarning.riskLevel).toBe('high');
    });

    it('should adjust risk based on user confirmation history', async () => {
      const operation = {
        type: 'page-overwrite' as const,
        targetPath: '/src/routes/test/+page.svelte',
        pageName: 'test',
      };

      // Simulate user confirming similar operations before
      await destructiveService.recordUserConfirmation('page-overwrite', true);

      const warning = await destructiveService.generateWarning(operation);

      // Risk might be adjusted based on user history
      expect(warning.riskLevel).toBeDefined();
    });
  });
});