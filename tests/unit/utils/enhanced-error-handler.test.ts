import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { enhancedErrorHandler, type ErrorContext } from '../../../src/utils/enhanced-error-handler.js';

describe('EnhancedErrorHandler', () => {
  let consoleSpy: any;

  beforeEach(() => {
    consoleSpy = {
      error: vi.spyOn(console, 'error').mockImplementation(() => {}),
      warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
      info: vi.spyOn(console, 'info').mockImplementation(() => {}),
      log: vi.spyOn(console, 'log').mockImplementation(() => {})
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Error Context Handling', () => {
    it('should handle errors with comprehensive context', async () => {
      const error = new Error('Test error message');
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component',
        severity: 'medium',
        userAction: 'Test user action',
        recoverySteps: [
          'Step 1: Check configuration',
          'Step 2: Restart service',
          'Step 3: Contact support'
        ],
        metadata: {
          timestamp: new Date().toISOString(),
          environment: 'test'
        }
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(recovered).toBe(false);
      expect(consoleSpy.error).toHaveBeenCalled();
    });

    it('should handle high severity errors with appropriate actions', async () => {
      const error = new Error('Critical error');
      const context: ErrorContext = {
        operation: 'critical-operation',
        component: 'critical-component',
        severity: 'high',
        userAction: 'Critical action',
        recoverySteps: ['Recovery step'],
        metadata: {}
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(recovered).toBe(false);
      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('CRITICAL ERROR')
      );
    });

    it('should handle low severity errors with minimal output', async () => {
      const error = new Error('Minor error');
      const context: ErrorContext = {
        operation: 'minor-operation',
        component: 'minor-component',
        severity: 'low',
        userAction: 'Minor action',
        recoverySteps: ['Recovery step'],
        metadata: {}
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(recovered).toBe(false);
      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('Minor error')
      );
    });
  });

  describe('Recovery Step Execution', () => {
    it('should execute recovery steps when provided', async () => {
      const error = new Error('Test error');
      const recoverySpy = vi.fn().mockResolvedValue(true);

      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component',
        severity: 'medium',
        userAction: 'Test action',
        recoverySteps: ['Recovery step 1', 'Recovery step 2'],
        recoveryFunctions: [recoverySpy],
        metadata: {}
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(recoverySpy).toHaveBeenCalled();
    });

    it('should handle recovery function failures gracefully', async () => {
      const error = new Error('Test error');
      const recoverySpy = vi.fn().mockRejectedValue(new Error('Recovery failed'));

      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component',
        severity: 'medium',
        userAction: 'Test action',
        recoverySteps: ['Recovery step 1'],
        recoveryFunctions: [recoverySpy],
        metadata: {}
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(recoverySpy).toHaveBeenCalled();
      expect(consoleSpy.warn).toHaveBeenCalledWith(
        expect.stringContaining('Recovery function failed')
      );
    });
  });

  describe('Error Logging and Metadata', () => {
    it('should log comprehensive error information', async () => {
      const error = new Error('Test error with metadata');
      const context: ErrorContext = {
        operation: 'logging-test',
        component: 'logging-component',
        severity: 'medium',
        userAction: 'Logging action',
        recoverySteps: ['Log recovery'],
        metadata: {
          customField: 'custom value',
          timestamp: '2024-01-15T10:30:00Z',
          nested: {
            value: 42
          }
        }
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('Error Details:')
      );
      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('customField: custom value')
      );
    });

    it('should handle metadata with sensitive information', async () => {
      const error = new Error('Test error');
      const context: ErrorContext = {
        operation: 'security-test',
        component: 'security-component',
        severity: 'high',
        userAction: 'Security action',
        recoverySteps: ['Security recovery'],
        metadata: {
          apiKey: 'secret-api-key',
          password: 'secret-password',
          token: 'secret-token'
        }
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('REDACTED')
      );
    });
  });

  describe('User-Friendly Error Messages', () => {
    it('should provide actionable recovery suggestions', async () => {
      const error = new Error('Configuration error');
      const context: ErrorContext = {
        operation: 'config-validation',
        component: 'config-service',
        severity: 'medium',
        userAction: 'Validate configuration',
        recoverySteps: [
          'Check if configuration file exists',
          'Validate JSON syntax',
          'Restart application'
        ],
        metadata: {}
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.info).toHaveBeenCalledWith(
        expect.stringContaining('Recovery Steps:')
      );
      expect(consoleSpy.info).toHaveBeenCalledWith(
        expect.stringContaining('Check if configuration file exists')
      );
    });

    it('should format error messages based on operation type', async () => {
      const error = new Error('Network error');
      const context: ErrorContext = {
        operation: 'network-request',
        component: 'api-client',
        severity: 'medium',
        userAction: 'API request',
        recoverySteps: ['Check network connection'],
        metadata: {}
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('Network Error:')
      );
    });
  });

  describe('Error Classification', () => {
    it('should classify network errors appropriately', async () => {
      const error = new Error('ECONNREFUSED');
      const context: ErrorContext = {
        operation: 'network-operation',
        component: 'network-component',
        severity: 'medium',
        userAction: 'Network action',
        recoverySteps: ['Check network'],
        metadata: {}
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('Network Error')
      );
    });

    it('should classify file system errors appropriately', async () => {
      const error = new Error('ENOENT: no such file or directory');
      const context: ErrorContext = {
        operation: 'file-operation',
        component: 'file-component',
        severity: 'medium',
        userAction: 'File action',
        recoverySteps: ['Check file path'],
        metadata: {}
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('File System Error')
      );
    });

    it('should classify permission errors appropriately', async () => {
      const error = new Error('EACCES: permission denied');
      const context: ErrorContext = {
        operation: 'permission-operation',
        component: 'permission-component',
        severity: 'high',
        userAction: 'Permission action',
        recoverySteps: ['Check permissions'],
        metadata: {}
      };

      await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.stringContaining('Permission Error')
      );
    });
  });

  describe('Interactive Recovery', () => {
    it('should offer interactive recovery options when available', async () => {
      const error = new Error('Interactive error');
      const context: ErrorContext = {
        operation: 'interactive-operation',
        component: 'interactive-component',
        severity: 'medium',
        userAction: 'Interactive action',
        recoverySteps: ['Manual recovery step'],
        metadata: {},
        interactive: true
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.info).toHaveBeenCalledWith(
        expect.stringContaining('Interactive Recovery Options:')
      );
    });

    it('should handle non-interactive recovery gracefully', async () => {
      const error = new Error('Non-interactive error');
      const context: ErrorContext = {
        operation: 'non-interactive-operation',
        component: 'non-interactive-component',
        severity: 'medium',
        userAction: 'Non-interactive action',
        recoverySteps: ['Automatic recovery'],
        metadata: {},
        interactive: false
      };

      const recovered = await enhancedErrorHandler.handleError(error, context);

      expect(consoleSpy.info).toHaveBeenCalledWith(
        expect.stringContaining('Automatic recovery steps:')
      );
    });
  });

  describe('Performance Considerations', () => {
    it('should handle large metadata efficiently', async () => {
      const largeMetadata = {
        items: Array(1000).fill(0).map((_, i) => ({ id: i, value: `item-${i}` })),
        timestamp: new Date().toISOString()
      };

      const error = new Error('Large metadata error');
      const context: ErrorContext = {
        operation: 'large-metadata-operation',
        component: 'large-metadata-component',
        severity: 'medium',
        userAction: 'Large metadata action',
        recoverySteps: ['Handle large metadata'],
        metadata: largeMetadata
      };

      const startTime = Date.now();
      await enhancedErrorHandler.handleError(error, context);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });

    it('should avoid circular reference issues in metadata', async () => {
      const circularMetadata: any = {
        name: 'circular',
        reference: null
      };
      circularMetadata.reference = circularMetadata;

      const error = new Error('Circular reference error');
      const context: ErrorContext = {
        operation: 'circular-reference-operation',
        component: 'circular-reference-component',
        severity: 'medium',
        userAction: 'Circular reference action',
        recoverySteps: ['Handle circular reference'],
        metadata: circularMetadata
      };

      await expect(enhancedErrorHandler.handleError(error, context)).resolves.not.toThrow();
    });
  });
});