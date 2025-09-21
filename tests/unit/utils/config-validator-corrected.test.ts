import { describe, it, expect } from 'vitest';
import { ValidationError, ConfigValidator } from '../../../src/utils/config-validator.js';

describe('ConfigValidator', () => {
  describe('ValidationError', () => {
    it('should create validation error with message', () => {
      const error = new ValidationError('Test error message');
      expect(error.message).toBe('Test error message');
      expect(error.name).toBe('ValidationError');
      expect(error.suggestions).toEqual([]);
    });

    it('should create validation error with message and suggestions', () => {
      const suggestions = ['Suggestion 1', 'Suggestion 2'];
      const error = new ValidationError('Test error message', suggestions);
      expect(error.message).toBe('Test error message');
      expect(error.suggestions).toEqual(suggestions);
    });

    it('should handle empty suggestions array', () => {
      const error = new ValidationError('Test error message', []);
      expect(error.suggestions).toEqual([]);
    });

    it('should handle undefined suggestions (defaults to empty array)', () => {
      const error = new ValidationError('Test error message');
      expect(error.suggestions).toEqual([]);
    });
  });

  describe('Project Configuration Validation', () => {
    it('should validate complete project configuration', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 3000,
        dependencies: {
          'svelte': '^4.0.0'
        }
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.warnings).toHaveLength(0);
      expect(result.score).toBe(100);
    });

    it('should reject invalid project configuration', () => {
      const config = {
        projectName: '',
        template: 'base',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('required');
    });

    it('should validate project name format', () => {
      const config = {
        projectName: 'invalid name!',
        template: 'base',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.includes('Invalid project name'))).toBe(true);
    });

    it('should validate template availability', () => {
      const config = {
        projectName: 'test-project',
        template: 'nonexistent-template',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.includes('Invalid template'))).toBe(true);
    });

    it('should validate theme availability', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'nonexistent-theme'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.includes('Invalid theme'))).toBe(true);
    });

    it('should validate port configuration', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 99999
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.includes('Invalid port'))).toBe(true);
    });

    it('should generate warnings for long project names', () => {
      const config = {
        projectName: 'a'.repeat(60),
        template: 'base',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.warnings.some(w => w.message.includes('very long'))).toBe(true);
    });

    it('should generate warnings for privileged ports', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 80
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.warnings.some(w => w.message.includes('elevated privileges'))).toBe(true);
    });
  });

  describe('Daisy UI Configuration Validation', () => {
    it('should validate complete Daisy UI configuration', () => {
      const config = {
        enabled: true,
        theme: 'light',
        themes: ['light', 'dark', 'corporate']
      };

      const result = ConfigValidator.validateDaisyUIConfig(config);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.score).toBe(100);
    });

    it('should require theme field', () => {
      const config = {
        enabled: true,
        themes: ['light', 'dark']
      };

      const result = ConfigValidator.validateDaisyUIConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.includes('Theme is required'))).toBe(true);
    });

    it('should require themes array', () => {
      const config = {
        enabled: true,
        theme: 'light'
      };

      const result = ConfigValidator.validateDaisyUIConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.contains('Themes must be an array'))).toBe(true);
    });

    it('should validate theme compatibility', () => {
      const config = {
        enabled: true,
        theme: 'invalid-theme',
        themes: ['light', 'dark']
      };

      const result = ConfigValidator.validateDaisyUIConfig(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.contains('Invalid Daisy UI theme'))).toBe(true);
    });

    it('should generate warning when Daisy UI is disabled', () => {
      const config = {
        enabled: false,
        theme: 'light',
        themes: ['light', 'dark']
      };

      const result = ConfigValidator.validateDaisyUIConfig(config);
      expect(result.warnings.some(w => w.message.contains('Daisy UI is disabled'))).toBe(true);
    });
  });

  describe('Schema Validation', () => {
    it('should validate using Zod schema', () => {
      const schema = z.object({
        name: z.string().min(1),
        age: z.number().min(0)
      });

      const validData = { name: 'John', age: 30 };
      const result = ConfigValidator.validateSchema(validData, schema);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle Zod validation errors', () => {
      const schema = z.object({
        name: z.string().min(1),
        age: z.number().min(0)
      });

      const invalidData = { name: '', age: -5 };
      const result = ConfigValidator.validateSchema(invalidData, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should provide context in schema validation errors', () => {
      const schema = z.object({
        name: z.string().min(1)
      });

      const invalidData = { name: '' };
      const result = ConfigValidator.validateSchema(invalidData, schema, 'User validation');
      expect(result.errors.some(e => e.message.contains('User validation'))).toBe(true);
    });
  });

  describe('File Path Validation', () => {
    it('should validate correct file paths', () => {
      const paths = {
        source: './src',
        public: './public',
        output: './dist'
      };

      const result = ConfigValidator.validateFilePaths(paths);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty paths', () => {
      const paths = {
        source: '',
        public: './public',
        output: './dist'
      };

      const result = ConfigValidator.validateFilePaths(paths);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.contains('must be a non-empty string'))).toBe(true);
    });

    it('should reject dangerous paths', () => {
      const paths = {
        source: '../src',
        public: './public',
        output: '/etc'
      };

      const result = ConfigValidator.validateFilePaths(paths);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.contains('Invalid path'))).toBe(true);
    });

    it('should warn about very long paths', () => {
      const longPath = './' + 'a'.repeat(300);
      const paths = {
        source: longPath,
        public: './public',
        output: './dist'
      };

      const result = ConfigValidator.validateFilePaths(paths);
      expect(result.warnings.some(w => w.message.contains('very long'))).toBe(true);
    });
  });

  describe('Migration Compatibility Validation', () => {
    it('should detect compatible configurations', () => {
      const oldConfig = { projectName: 'test', theme: 'light' };
      const newConfig = { projectName: 'test', theme: 'light' };

      const result = ConfigValidator.validateMigrationCompatibility(oldConfig, newConfig);
      expect(result.compatible).toBe(true);
      expect(result.migrationNeeded).toBe(false);
      expect(result.conflicts).toHaveLength(0);
    });

    it('should detect deprecated fields', () => {
      const oldConfig = { projectName: 'test', oldField: 'value' };
      const newConfig = { projectName: 'test', newField: 'value' };

      const result = ConfigValidator.validateMigrationCompatibility(oldConfig, newConfig);
      expect(result.deprecatedFields).toContain('oldField');
      expect(result.newFields).toContain('newField');
      expect(result.migrationNeeded).toBe(true);
    });

    it('should detect value conflicts', () => {
      const oldConfig = { projectName: 'test', theme: 'light' };
      const newConfig = { projectName: 'test', theme: 'dark' };

      const result = ConfigValidator.validateMigrationCompatibility(oldConfig, newConfig);
      expect(result.compatible).toBe(false);
      expect(result.conflicts.length).toBeGreaterThan(0);
    });
  });

  describe('Validation Scoring', () => {
    it('should calculate perfect score for valid configuration', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.score).toBe(100);
    });

    it('should reduce score for errors', () => {
      const config = {
        projectName: '',
        template: 'base',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.score).toBeLessThan(100);
    });

    it('should reduce score for warnings', () => {
      const config = {
        projectName: 'a'.repeat(60),
        template: 'base',
        theme: 'light',
        port: 80
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.score).toBeLessThan(100);
      expect(result.score).toBeGreaterThan(80);
    });

    it('should not allow negative scores', () => {
      const config = {
        projectName: '',
        template: 'invalid',
        theme: 'invalid',
        port: 99999
      };

      const result = ConfigValidator.validateProjectConfig(config);
      expect(result.score).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Validation Options', () => {
    it('should respect strict mode', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const result = ConfigValidator.validateProjectConfig(config, { strict: true });
      expect(result.isValid).toBe(true);
    });

    it('should allow skipping dependency validation', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: { 'invalid-dep': 'invalid-version' }
      };

      const result = ConfigValidator.validateProjectConfig(config, { checkDependencies: false });
      expect(result.errors.filter(e => e.message.contains('dependency'))).toHaveLength(0);
    });

    it('should allow skipping path validation', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        paths: { source: '' }
      };

      const result = ConfigValidator.validateProjectConfig(config, { checkPaths: false });
      expect(result.errors.filter(e => e.message.contains('path'))).toHaveLength(0);
    });
  });
});