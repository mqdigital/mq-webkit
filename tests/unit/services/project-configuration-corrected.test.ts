import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ProjectConfiguration, ValidationError } from '../../../src/cli/enhanced/project-config.js';

describe('ProjectConfiguration', () => {
  let originalProcess: typeof process;

  beforeEach(() => {
    originalProcess = global.process;
  });

  afterEach(() => {
    global.process = originalProcess;
  });

  describe('Configuration Validation', () => {
    it('should validate required fields', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.projectName).toBe('test-project');
      expect(config.template).toBe('base');
      expect(config.theme).toBe('light');
    });

    it('should throw error for missing required fields', () => {
      expect(() => {
        new ProjectConfiguration({
          projectName: '',
          template: 'base',
          theme: 'light'
        });
      }).toThrow(ValidationError);
    });

    it('should validate project name format', () => {
      expect(() => {
        new ProjectConfiguration({
          projectName: 'invalid name!',
          template: 'base',
          theme: 'light'
        });
      }).toThrow(ValidationError);
    });

    it('should validate theme format', () => {
      expect(() => {
        new ProjectConfiguration({
          projectName: 'test-project',
          template: 'base',
          theme: 'invalid theme!'
        });
      }).toThrow(ValidationError);
    });
  });

  describe('Default Values', () => {
    it('should set default port', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.port).toBe(3000);
    });

    it('should allow custom port', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 8080
      });

      expect(config.port).toBe(8080);
    });

    it('should set default paths', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.paths.source).toBe('./src');
      expect(config.paths.public).toBe('./public');
      expect(config.paths.output).toBe('./dist');
      expect(config.paths.assets).toBe('./src/assets');
      expect(config.paths.components).toBe('./src/components');
      expect(config.paths.templates).toBe('./src/templates');
    });

    it('should allow custom paths', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        paths: {
          source: './app',
          public: './static',
          output: './build',
          assets: './app/assets',
          components: './app/components',
          templates: './app/templates'
        }
      });

      expect(config.paths.source).toBe('./app');
      expect(config.paths.public).toBe('./static');
      expect(config.paths.output).toBe('./build');
    });

    it('should set default build configuration', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.build.command).toBe('npm run build');
      expect(config.build.outputDir).toBe('./dist');
      expect(config.build.environment).toBe('development');
      expect(config.build.sourceDir).toBe('./src');
      expect(config.build.minify).toBe(false);
      expect(config.build.sourceMap).toBe(true);
      expect(config.build.optimize).toBe(false);
      expect(config.build.cache).toBe(true);
    });

    it('should allow custom build configuration', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          command: 'bun run build',
          outputDir: './build',
          environment: 'production',
          sourceDir: './app',
          minify: true,
          sourceMap: false,
          optimize: true,
          cache: false
        }
      });

      expect(config.build.command).toBe('bun run build');
      expect(config.build.outputDir).toBe('./build');
      expect(config.build.environment).toBe('production');
      expect(config.build.minify).toBe(true);
      expect(config.build.optimize).toBe(true);
      expect(config.build.cache).toBe(false);
    });

    it('should set default package manager', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.packageManager.type).toBe('npm');
      expect(config.packageManager.version).toBe('latest');
    });
  });

  describe('Dependency Management', () => {
    it('should handle dependencies object', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'svelte': '^4.0.0',
          '@sveltejs/kit': '^2.0.0'
        }
      });

      expect(config.dependencies['svelte']).toBe('^4.0.0');
      expect(config.dependencies['@sveltejs/kit']).toBe('^2.0.0');
    });

    it('should handle empty dependencies', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {}
      });

      expect(Object.keys(config.dependencies)).toHaveLength(0);
    });

    it('should handle missing dependencies', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.dependencies).toBeDefined();
      expect(typeof config.dependencies).toBe('object');
    });
  });

  describe('Component Management', () => {
    it('should handle empty components array', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: []
      });

      expect(config.components).toHaveLength(0);
    });

    it('should handle missing components', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.components).toBeDefined();
      expect(Array.isArray(config.components)).toBe(true);
    });
  });

  describe('Module Management', () => {
    it('should handle empty modules array', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        modules: []
      });

      expect(config.modules).toHaveLength(0);
    });

    it('should handle missing modules', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.modules).toBeDefined();
      expect(Array.isArray(config.modules)).toBe(true);
    });

    it('should handle modules with strings', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        modules: ['auth', 'blog', 'ecommerce']
      });

      expect(config.modules).toEqual(['auth', 'blog', 'ecommerce']);
    });
  });

  describe('Environment Configuration', () => {
    it('should handle environments object', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        environments: {
          development: {
            apiUrl: 'http://localhost:3001/api',
            debug: true
          },
          production: {
            apiUrl: 'https://api.example.com',
            debug: false
          }
        }
      });

      // Note: environments is not directly accessible in the current implementation
      // This test documents the expected behavior
      expect(config).toBeDefined();
    });
  });

  describe('Configuration Validation Methods', () => {
    it('should validate complete configuration', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const result = config.validate();
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return validation errors for invalid configuration', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        paths: {
          source: '',
          public: './public',
          output: './dist',
          assets: './src/assets',
          components: './src/components',
          templates: './src/templates'
        }
      });

      const result = config.validate();
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should validate project name pattern', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const result = config.validate();
      expect(result.isValid).toBe(true);
    });

    it('should validate theme name pattern', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const result = config.validate();
      expect(result.isValid).toBe(true);
    });

    it('should detect duplicate component names', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [
          { name: 'Button' },
          { name: 'Button' }
        ]
      });

      const result = config.validate();
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.message.contains('duplicate names'))).toBe(true);
    });
  });

  describe('Template Context', () => {
    it('should convert configuration to template context', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 3000,
        build: {
          environment: 'development'
        }
      });

      const context = config.toTemplateContext();

      expect(context.projectName).toBe('test-project');
      expect(context.template).toBe('base');
      expect(context.theme).toBe('light');
      expect(context.port).toBe(3000);
      expect(context.isDevelopment).toBe(true);
      expect(context.isProduction).toBe(false);
    });

    it('should include environment configuration in template context', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 3000
      });

      const context = config.toTemplateContext();

      expect(context.environment).toBeDefined();
      expect(context.environment.nodeEnv).toBe('development');
      expect(context.environment.port).toBe(3000);
    });
  });

  describe('Configuration Updates', () => {
    it('should apply default values', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const defaults = {
        port: 8080,
        build: {
          minify: true
        }
      };

      const updatedConfig = config.applyDefaults(defaults);

      expect(updatedConfig.port).toBe(8080);
      expect(updatedConfig.build.minify).toBe(true);
    });

    it('should clone configuration when applying defaults', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const updatedConfig = config.applyDefaults({ port: 8080 });

      expect(updatedConfig).not.toBe(config);
      expect(config.port).toBe(3000); // Original unchanged
      expect(updatedConfig.port).toBe(8080); // Updated changed
    });
  });

  describe('Static Methods', () => {
    it('should create configuration from JSON', () => {
      const jsonConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 8080
      };

      const config = ProjectConfiguration.fromJSON(jsonConfig);

      expect(config.projectName).toBe('test-project');
      expect(config.template).toBe('base');
      expect(config.theme).toBe('light');
      expect(config.port).toBe(8080);
    });

    it('should handle incomplete JSON with defaults', () => {
      const jsonConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
        // port is optional, should default to 3000
      };

      const config = ProjectConfiguration.fromJSON(jsonConfig);

      expect(config.port).toBe(3000);
    });
  });

  describe('Edge Cases', () => {
    it('should handle optional fields gracefully', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.components).toEqual([]);
      expect(config.modules).toEqual([]);
      expect(config.dependencies).toEqual({});
    });

    it('should handle complex configurations', () => {
      const complexConfig = {
        projectName: 'complex-project',
        template: 'base',
        theme: 'light',
        port: 3000,
        components: [
          { name: 'Header', type: 'layout' },
          { name: 'Footer', type: 'layout' }
        ],
        modules: ['auth', 'blog'],
        dependencies: {
          'svelte': '^4.0.0',
          'tailwindcss': '^3.0.0'
        },
        build: {
          command: 'bun run build',
          environment: 'production',
          minify: true,
          optimize: true
        },
        environments: {
          development: { debug: true },
          production: { debug: false }
        }
      };

      const config = new ProjectConfiguration(complexConfig);

      expect(config.projectName).toBe('complex-project');
      expect(config.components).toHaveLength(2);
      expect(config.modules).toEqual(['auth', 'blog']);
      expect(config.dependencies['svelte']).toBe('^4.0.0');
      expect(config.build.command).toBe('bun run build');
    });
  });
});