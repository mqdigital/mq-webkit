import { describe, it, expect, beforeEach } from 'vitest';
import { ProjectConfiguration } from '../../src/cli/enhanced/project-config.js';
import { DaisyUIConfig } from '../../src/cli/enhanced/daisyui-config.js';
import { BaseConfiguration, SchemaBuilders } from '../../src/utils/configuration-base.js';
import { ServiceFactory } from '../../src/utils/service-factory.js';
import { BaseCLICommand } from '../../src/utils/cli-command-base.js';

describe('Configuration Refactoring Tests', () => {
  describe('BaseConfiguration Class', () => {
    it('should provide common functionality to all configuration classes', () => {
      // Test that SchemaBuilders work correctly
      const stringSchema = SchemaBuilders.stringField(1, 50);
      expect(stringSchema.parse('test')).toBe('test');
      expect(() => stringSchema.parse('')).toThrow();

      const portSchema = SchemaBuilders.portNumber();
      expect(portSchema.parse(3000)).toBe(3000);
      expect(() => portSchema.parse(0)).toThrow();
      expect(() => portSchema.parse(70000)).toThrow();
    });

    it('should handle validation patterns correctly', () => {
      // Test project name pattern
      expect(BaseConfiguration.validatePattern('test-project', /^[a-zA-Z][a-zA-Z0-9-]*$/, 'projectName')).toBeNull();
      expect(BaseConfiguration.validatePattern('123-project', /^[a-zA-Z][a-zA-Z0-9-]*$/, 'projectName')).not.toBeNull();
    });
  });

  describe('ProjectConfiguration Refactoring', () => {
    it('should inherit from BaseConfiguration and use shared utilities', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: {
          id: 'test-template-id',
          name: 'base',
          description: 'Base template',
          version: '1.0.0',
          type: 'website' as any,
          framework: 'sveltekit' as any,
          config: {},
          metadata: {
            title: 'Base Template',
            description: 'A base template for testing'
          },
          files: [],
          dependencies: []
        },
        theme: 'light',
        components: [],
        modules: ['core'],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      });

      // Should have base class methods
      expect(config).toHaveProperty('config');
      expect(config).toHaveProperty('validate');
      expect(config).toHaveProperty('update');
      expect(config).toHaveProperty('reset');
      expect(config).toHaveProperty('toJSON');
      expect(config).toHaveProperty('clone');
    });

    it('should validate using base class and custom rules', () => {
      const validConfig = new ProjectConfiguration({
        projectName: 'test-project',
        template: {
          id: 'test-template-id',
          name: 'base',
          description: 'Base template',
          version: '1.0.0',
          type: 'website' as any,
          framework: 'sveltekit' as any,
          config: {},
          metadata: {
            title: 'Base Template',
            description: 'A base template for testing'
          },
          files: [],
          dependencies: []
        },
        theme: 'light',
        components: [],
        modules: ['core'],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      });

      const validation = validConfig.validate();
      expect(validation.isValid).toBe(true);

      // Test invalid project name
      const invalidConfig = new ProjectConfiguration({
        projectName: '123-invalid', // Invalid - starts with number
        template: {
          id: 'test-template-id',
          name: 'base',
          description: 'Base template',
          version: '1.0.0',
          type: 'website' as any,
          framework: 'sveltekit' as any,
          config: {},
          metadata: {
            title: 'Base Template',
            description: 'A base template for testing'
          },
          files: [],
          dependencies: []
        },
        theme: 'light',
        components: [],
        modules: ['core'],
        dependencies: {},
        paths: {
          source: './src',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        },
        build: {
          command: 'npm run build',
          outputDir: './dist',
          environment: 'development',
          sourceDir: './src',
          minify: false,
          sourceMap: true,
          optimize: false,
          cache: true
        },
        port: 3000,
        packageManager: {
          type: 'npm',
          version: 'latest'
        }
      });

      const invalidValidation = invalidConfig.validate();
      expect(invalidValidation.isValid).toBe(false);
      expect(invalidValidation.errors.some(e => e.field === 'projectName')).toBe(true);
    });

    it('should support updates and cloning', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: {
          id: 'test-template-id',
          name: 'base',
          description: 'Base template',
          version: '1.0.0',
          type: 'website' as any,
          framework: 'sveltekit' as any,
          config: {},
          metadata: {
            title: 'Base Template',
            description: 'A base template for testing'
          },
          files: [],
          dependencies: []
        },
        theme: 'light',
        components: [],
        modules: ['core'],
        dependencies: {},
        port: 3000
      });

      // Test update
      config.update({ theme: 'dark' });
      expect(config.config.theme).toBe('dark');

      // Test clone
      const cloned = config.clone();
      expect(cloned.config).toEqual(config.config);
      expect(cloned).not.toBe(config);
    });
  });

  describe('DaisyUIConfig Refactoring', () => {
    it('should inherit from BaseConfiguration and use shared utilities', () => {
      const config = new DaisyUIConfig({
        enabled: true,
        theme: 'light',
        themes: [],
        components: [],
        customThemes: {}
      });

      // Should have base class methods
      expect(config).toHaveProperty('config');
      expect(config).toHaveProperty('validate');
      expect(config).toHaveProperty('update');
      expect(config).toHaveProperty('reset');
      expect(config).toHaveProperty('toJSON');
      expect(config).toHaveProperty('clone');
    });

    it('should validate using base class and DaisyUI-specific rules', () => {
      const config = new DaisyUIConfig({
        enabled: true,
        theme: 'light',
        themes: [
          { name: 'light', primary: '#000000', secondary: '#111111', accent: '#222222', neutral: '#333333', base100: '#ffffff', info: '#444444', success: '#555555', warning: '#666666', error: '#777777' }
        ],
        components: [
          { name: 'button', enabled: true }
        ],
        customThemes: {}
      });

      const validation = config.validate();
      expect(validation.isValid).toBe(true);

      // Test with duplicate theme names
      const duplicateConfig = new DaisyUIConfig({
        enabled: true,
        theme: 'light',
        themes: [
          { name: 'duplicate', primary: '#000000', secondary: '#111111', accent: '#222222', neutral: '#333333', base100: '#ffffff', info: '#444444', success: '#555555', warning: '#666666', error: '#777777' },
          { name: 'duplicate', primary: '#000000', secondary: '#111111', accent: '#222222', neutral: '#333333', base100: '#ffffff', info: '#444444', success: '#555555', warning: '#666666', error: '#777777' }
        ],
        components: [],
        customThemes: {}
      });

      const duplicateValidation = duplicateConfig.validate();
      expect(duplicateValidation.isValid).toBe(false);
      expect(duplicateValidation.errors.some(e => e.field === 'themes')).toBe(true);
    });
  });

  describe('ServiceFactory Refactoring', () => {
    it('should provide centralized service creation', () => {
      const factory = ServiceFactory.getInstance();

      // Should create services consistently
      const configService1 = factory.getConfigurationService();
      const configService2 = factory.getConfigurationService();
      expect(configService1).toBe(configService2); // Should be same instance

      const daisyUIService = factory.getDaisyUIService(configService1);
      expect(daisyUIService).toBeDefined();

      const healthService = factory.getHealthService(configService1, daisyUIService);
      expect(healthService).toBeDefined();

      // Should create complete service set
      const serviceSet = factory.createCLIServiceSet();
      expect(serviceSet.configService).toBeDefined();
      expect(serviceSet.daisyUIService).toBeDefined();
      expect(serviceSet.healthService).toBeDefined();
      expect(serviceSet.templateService).toBeDefined();
      expect(serviceSet.loggingService).toBeDefined();
      expect(serviceSet.errorHandler).toBeDefined();
    });

    it('should support service cache management', () => {
      const factory = ServiceFactory.getInstance();

      // Clear cache
      factory.clearCache();

      // Should recreate services after cache clear
      const configService1 = factory.getConfigurationService();
      factory.clearServiceCache('config-service');
      const configService2 = factory.getConfigurationService();
      expect(configService1).not.toBe(configService2); // Should be different instances
    });
  });

  describe('Code Duplication Reduction', () => {
    it('should eliminate schema duplication', () => {
      // Test that both config classes use the same SchemaBuilders
      const projectConfig = new ProjectConfiguration({
        projectName: 'test',
        template: {
          id: 'test-template-id',
          name: 'base',
          description: 'Base template',
          version: '1.0.0',
          type: 'website' as any,
          framework: 'sveltekit' as any,
          config: {},
          metadata: {
            title: 'Base Template',
            description: 'A base template for testing'
          },
          files: [],
          dependencies: []
        },
        theme: 'light',
        components: [],
        modules: ['core'],
        dependencies: {},
        port: 3000
      });

      const daisyUIConfig = new DaisyUIConfig({
        enabled: true,
        theme: 'light',
        themes: [],
        components: [],
        customThemes: {}
      });

      const projectSchema = projectConfig.getSchema();
      const daisyUISchema = daisyUIConfig.getSchema();

      expect(projectSchema).toBeDefined();
      expect(daisyUISchema).toBeDefined();

      // Both should use consistent validation patterns
      expect(projectSchema).toBeDefined();
      expect(daisyUISchema).toBeDefined();
    });

    it('should share validation logic', () => {
      // Both configs should have similar validation interfaces
      const projectConfig = new ProjectConfiguration({
        projectName: 'test',
        template: {
          id: 'test-template-id',
          name: 'base',
          description: 'Base template',
          version: '1.0.0',
          type: 'website' as any,
          framework: 'sveltekit' as any,
          config: {},
          metadata: {
            title: 'Base Template',
            description: 'A base template for testing'
          },
          files: [],
          dependencies: []
        },
        theme: 'light',
        components: [],
        modules: ['core'],
        dependencies: {},
        port: 3000
      });

      const daisyUIConfig = new DaisyUIConfig({
        enabled: true,
        theme: 'light',
        themes: [],
        components: [],
        customThemes: {}
      });

      // Both should have the same validation interface
      expect(typeof projectConfig.validate).toBe('function');
      expect(typeof daisyUIConfig.validate).toBe('function');

      // Both should return similar validation result structure
      const projectValidation = projectConfig.validate();
      const daisyUIValidation = daisyUIConfig.validate();

      expect(projectValidation).toHaveProperty('isValid');
      expect(projectValidation).toHaveProperty('errors');
      expect(daisyUIValidation).toHaveProperty('isValid');
      expect(daisyUIValidation).toHaveProperty('errors');
    });

    it('should provide consistent error handling', () => {
      // Both configs should handle errors consistently
      expect(() => {
        new ProjectConfiguration({
          projectName: '', // Invalid - empty string
          template: {
            id: 'test-template-id',
            name: 'base',
            description: 'Base template',
            version: '1.0.0',
            type: 'website' as any,
            framework: 'sveltekit' as any,
            config: {},
            metadata: {
              title: 'Base Template',
              description: 'A base template for testing'
            },
            files: [],
            dependencies: []
          },
          theme: 'light',
          components: [],
          modules: ['core'],
          dependencies: {},
          port: 3000
        });
      }).toThrow();

      expect(() => {
        new DaisyUIConfig({
          enabled: true,
          theme: '', // Invalid - empty string
          themes: [],
          components: [],
          customThemes: {}
        });
      }).toThrow();
    });
  });

  describe('CLI Command Base Class', () => {
    it('should provide common CLI functionality', () => {
      // Test that BaseCLICommand exists and has expected methods
      expect(BaseCLICommand).toBeDefined();

      // Test command creation
      const command = new (class TestCommand extends BaseCLICommand {
        constructor() { super('test'); }
        showHelp(): void { /* implementation */ }
        async run(args: any): Promise<any> { return args; }
      })();

      expect(command).toHaveProperty('showSuccess');
      expect(command).toHaveProperty('showWarning');
      expect(command).toHaveProperty('showError');
      expect(command).toHaveProperty('showInfo');
      expect(command).toHaveProperty('showSection');
      expect(command).toHaveProperty('showProgress');
      expect(command).toHaveProperty('showListItem');
    });
  });
});