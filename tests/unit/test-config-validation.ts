import { describe, it, expect, beforeEach } from 'vitest';
import { ConfigValidator } from '../../src/utils/config-validator.js';
import { ValidationError } from '../../src/utils/config-validator.js';

describe('Configuration Validation Utilities', () => {
  let validator: ConfigValidator;

  beforeEach(() => {
    validator = new ConfigValidator();
  });

  describe('ValidationError', () => {
    it('should create validation error with message and suggestions', () => {
      const error = new ValidationError('Invalid configuration', [
        'Check project name format',
        'Verify template availability'
      ]);

      expect(error.message).toBe('Invalid configuration');
      expect(error.suggestions).toEqual(['Check project name format', 'Verify template availability']);
      expect(error.name).toBe('ValidationError');
    });

    it('should create validation error without suggestions', () => {
      const error = new ValidationError('Simple error');

      expect(error.message).toBe('Simple error');
      expect(error.suggestions).toEqual([]);
    });

    it('should be instanceof Error', () => {
      const error = new ValidationError('Test error');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ValidationError);
    });
  });

  describe('ConfigValidator', () => {
    it('should validate project name format', () => {
      const validNames = ['my-project', 'project123', 'my-awesome-project'];
      const invalidNames = ['my project', '123project', 'my_project', ''];

      validNames.forEach(name => {
        const result = validator.validateProjectName(name);
        expect(result.valid).toBe(true);
        expect(result.errors).toEqual([]);
      });

      invalidNames.forEach(name => {
        const result = validator.validateProjectName(name);
        expect(result.valid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
      });
    });

    it('should validate port numbers', () => {
      const validPorts = [3000, 5173, 8080, 8000];
      const invalidPorts = [-1, 0, 99999, 'invalid'];

      validPorts.forEach(port => {
        const result = validator.validatePort(port);
        expect(result.valid).toBe(true);
      });

      invalidPorts.forEach(port => {
        const result = validator.validatePort(port);
        expect(result.valid).toBe(false);
      });
    });

    it('should validate theme names', () => {
      const validThemes = ['light', 'dark', 'corporate', 'synthwave'];
      const invalidThemes = ['invalid-theme', '', 'not-a-theme'];

      validThemes.forEach(theme => {
        const result = validator.validateTheme(theme);
        expect(result.valid).toBe(true);
      });

      invalidThemes.forEach(theme => {
        const result = validator.validateTheme(theme);
        expect(result.valid).toBe(false);
      });
    });

    it('should validate component lists', () => {
      const validComponents = ['navigation', 'hero', 'footer', 'contact-form'];
      const invalidComponents = ['invalid-component', '', 'not-a-component'];

      const result = validator.validateComponents(validComponents);
      expect(result.valid).toBe(true);

      const invalidResult = validator.validateComponents(invalidComponents);
      expect(invalidResult.valid).toBe(false);
    });

    it('should validate template names', () => {
      const validTemplates = ['base', 'cms', 'modern'];
      const invalidTemplates = ['invalid-template', '', 'not-a-template'];

      validTemplates.forEach(template => {
        const result = validator.validateTemplate(template);
        expect(result.valid).toBe(true);
      });

      invalidTemplates.forEach(template => {
        const result = validator.validateTemplate(template);
        expect(result.valid).toBe(false);
      });
    });

    it('should validate file paths', () => {
      const validPaths = ['src/', 'src/routes/', './src/lib/components/'];
      const invalidPaths = ['', '../invalid/', '/root/path/', 'invalid/path'];

      validPaths.forEach(path => {
        const result = validator.validatePath(path);
        expect(result.valid).toBe(true);
      });

      invalidPaths.forEach(path => {
        const result = validator.validatePath(path);
        expect(result.valid).toBe(false);
      });
    });

    it('should validate configuration objects', () => {
      const validConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 5173
      };

      const invalidConfig = {
        projectName: 'invalid project name',
        template: 'invalid-template',
        theme: 'invalid-theme',
        port: -1
      };

      const validResult = validator.validateConfiguration(validConfig);
      expect(validResult.valid).toBe(true);

      const invalidResult = validator.validateConfiguration(invalidConfig);
      expect(invalidResult.valid).toBe(false);
    });

    it('should provide detailed error messages with suggestions', () => {
      const config = {
        projectName: 'invalid project name',
        port: -1,
        theme: 'invalid-theme'
      };

      const result = validator.validateConfiguration(config);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.suggestions.length).toBeGreaterThan(0);

      // Check that errors have suggestions
      result.errors.forEach(error => {
        expect(error.message).toBeDefined();
        expect(error.suggestions.length).toBeGreaterThan(0);
      });
    });

    it('should validate Daisy UI specific configuration', () => {
      const validDaisyConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light', 'dark']
      };

      const invalidDaisyConfig = {
        enabled: true,
        theme: 'invalid-theme',
        themes: []
      };

      const validResult = validator.validateDaisyUIConfiguration(validDaisyConfig);
      expect(validResult.valid).toBe(true);

      const invalidResult = validator.validateDaisyUIConfiguration(invalidDaisyConfig);
      expect(invalidResult.valid).toBe(false);
    });

    it('should validate dependency configurations', () => {
      const validDeps = {
        dependencies: ['svelte', '@sveltejs/kit'],
        devDependencies: ['tailwindcss', 'daisyui']
      };

      const invalidDeps = {
        dependencies: ['invalid-package@invalid-version'],
        devDependencies: []
      };

      const validResult = validator.validateDependencies(validDeps);
      expect(validResult.valid).toBe(true);

      const invalidResult = validator.validateDependencies(invalidDeps);
      expect(invalidResult.valid).toBe(false);
    });

    it('should validate build configuration', () => {
      const validBuildConfig = {
        outDir: 'dist',
        assetsDir: 'assets',
        minify: true
      };

      const invalidBuildConfig = {
        outDir: '',
        assetsDir: 'assets',
        minify: 'invalid-boolean'
      };

      const validResult = validator.validateBuildConfiguration(validBuildConfig);
      expect(validResult.valid).toBe(true);

      const invalidResult = validator.validateBuildConfiguration(invalidBuildConfig);
      expect(invalidResult.valid).toBe(false);
    });

    it('should validate environment configurations', () => {
      const validEnvConfig = {
        development: {
          mode: 'development',
          sourceMaps: true
        },
        production: {
          mode: 'production',
          sourceMaps: false
        }
      };

      const invalidEnvConfig = {
        development: {
          mode: 'invalid-mode',
          sourceMaps: 'invalid-boolean'
        }
      };

      const validResult = validator.validateEnvironmentConfiguration(validEnvConfig);
      expect(validResult.valid).toBe(true);

      const invalidResult = validator.validateEnvironmentConfiguration(invalidEnvConfig);
      expect(invalidResult.valid).toBe(false);
    });

    it('should validate configuration completeness', () => {
      const incompleteConfig = {
        projectName: 'test'
        // Missing required fields
      };

      const result = validator.validateConfigurationCompleteness(incompleteConfig);
      expect(result.valid).toBe(false);
      expect(result.missingFields).toContain('template');
      expect(result.missingFields).toContain('theme');
    });

    it('should validate configuration consistency', () => {
      const inconsistentConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: ['navigation'],
        disableComponents: true // Inconsistent with components array
      };

      const result = validator.validateConfigurationConsistency(inconsistentConfig);
      expect(result.valid).toBe(false);
      expect(result.inconsistencies.length).toBeGreaterThan(0);
    });

    it('should validate migration compatibility', () => {
      const oldConfig = {
        projectName: 'old-project',
        oldField: 'old-value',
        deprecatedField: 'deprecated-value'
      };

      const result = validator.validateMigrationCompatibility(oldConfig);
      expect(result.compatible).toBe(true);
      expect(result.migrationNeeded).toBe(true);
      expect(result.deprecatedFields).toContain('oldField');
      expect(result.deprecatedFields).toContain('deprecatedField');
    });

    it('should provide validation score', () => {
      const goodConfig = {
        projectName: 'good-project',
        template: 'base',
        theme: 'light',
        port: 5173
      };

      const badConfig = {
        projectName: 'bad project name',
        template: 'invalid-template',
        theme: 'invalid-theme',
        port: -1
      };

      const goodResult = validator.validateConfiguration(goodConfig);
      const badResult = validator.validateConfiguration(badConfig);

      expect(goodResult.score).toBeGreaterThan(badResult.score);
      expect(goodResult.score).toBe(1.0); // Perfect score
      expect(badResult.score).toBeLessThan(0.5);
    });

    it('should support custom validation rules', () => {
      const customRules = {
        customField: (value: any) => ({
          valid: value === 'valid-value',
          message: 'Custom field must be "valid-value"',
          suggestions: ['Use "valid-value"']
        })
      };

      const config = {
        customField: 'invalid-value'
      };

      const result = validator.validateWithCustomRules(config, customRules);
      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('Custom field');
    });
  });
});