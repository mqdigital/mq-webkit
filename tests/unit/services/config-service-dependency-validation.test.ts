import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConfigurationService } from '../../../src/services/config-service.js';
import { ValidationError } from '../../../src/utils/config-validator.js';

describe('ConfigurationService - Dependency Validation', () => {
  let configService: ConfigurationService;

  beforeEach(() => {
    configService = new ConfigurationService();
  });

  describe('Dependency Validation Override Options', () => {
    it('should skip dependency validation when skipDependencyCheck is true', () => {
      const configServiceWithSkip = new ConfigurationService({ skipDependencyCheck: true });

      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0',
          'another-broken-dep': '2.0.0'
        }
      };

      const result = configServiceWithSkip.validateConfiguration(config);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should allow incompatible dependencies with warnings when allowIncompatibleDeps is true', () => {
      const configServiceWithAllow = new ConfigurationService({ allowIncompatibleDeps: true });

      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      const result = configServiceWithAllow.validateConfiguration(config);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should respect override flags in combination', () => {
      const configServiceWithBoth = new ConfigurationService({
        skipDependencyCheck: true,
        allowIncompatibleDeps: true
      });

      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0',
          'another-broken-dep': '2.0.0'
        }
      };

      const result = configServiceWithBoth.validateConfiguration(config);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should use default validation when no overrides are provided', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      const result = configService.validateConfiguration(config);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Constructor with Options', () => {
    it('should accept skipDependencyCheck option', () => {
      const service = new ConfigurationService({ skipDependencyCheck: true });

      const config = {
        projectName: 'test',
        template: 'base',
        theme: 'light',
        dependencies: { 'any-dep': '1.0.0' }
      };

      expect(() => service.validateConfiguration(config)).not.toThrow();
    });

    it('should accept allowIncompatibleDeps option', () => {
      const service = new ConfigurationService({ allowIncompatibleDeps: true });

      const config = {
        projectName: 'test',
        template: 'base',
        theme: 'light',
        dependencies: { 'any-dep': '1.0.0' }
      };

      expect(() => service.validateConfiguration(config)).not.toThrow();
    });

    it('should accept both override options', () => {
      const service = new ConfigurationService({
        skipDependencyCheck: true,
        allowIncompatibleDeps: true
      });

      const config = {
        projectName: 'test',
        template: 'base',
        theme: 'light',
        dependencies: { 'any-dep': '1.0.0' }
      };

      expect(() => service.validateConfiguration(config)).not.toThrow();
    });

    it('should handle undefined options', () => {
      const service = new ConfigurationService(undefined);

      expect(service).toBeDefined();
    });
  });

  describe('Warning Messages', () => {
    it('should log warning when allowing incompatible dependencies', () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const configServiceWithAllow = new ConfigurationService({ allowIncompatibleDeps: true });

      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      configServiceWithAllow.validateConfiguration(config);

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'Warning: Allowing incompatible dependency: incompatible-package'
      );

      consoleWarnSpy.mockRestore();
    });

    it('should not log warnings when skipping dependency validation', () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const configServiceWithSkip = new ConfigurationService({ skipDependencyCheck: true });

      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      configServiceWithSkip.validateConfiguration(config);

      expect(consoleWarnSpy).not.toHaveBeenCalled();

      consoleWarnSpy.mockRestore();
    });
  });

  describe('Backward Compatibility', () => {
    it('should work with existing code that doesn\'t pass options', () => {
      const service = new ConfigurationService();

      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      expect(() => service.validateConfiguration(config)).not.toThrow();
      expect(() => service.createProjectConfig(config)).not.toThrow();
    });

    it('should maintain existing validation behavior for non-dependency issues', () => {
      const service = new ConfigurationService({ allowIncompatibleDeps: true });

      const config = {
        projectName: 'invalid-project-name!', // Invalid name
        template: 'base',
        theme: 'light'
      };

      expect(() => service.validateConfiguration(config)).toThrow(ValidationError);
    });
  });
});