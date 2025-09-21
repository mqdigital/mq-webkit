import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ProjectConfiguration } from '../../../src/cli/enhanced/project-config.js';

describe('ProjectConfiguration', () => {
  let originalProcess: typeof process;

  beforeEach(() => {
    originalProcess = global.process;
    vi.clearAllMocks();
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
      }).toThrow('Project name is required');

      expect(() => {
        new ProjectConfiguration({
          projectName: 'test-project',
          template: '',
          theme: 'light'
        });
      }).toThrow('Template is required');

      expect(() => {
        new ProjectConfiguration({
          projectName: 'test-project',
          template: 'base',
          theme: ''
        });
      }).toThrow('Theme is required');
    });

    it('should validate project name format', () => {
      expect(() => {
        new ProjectConfiguration({
          projectName: 'invalid name!',
          template: 'base',
          theme: 'light'
        });
      }).toThrow('Invalid project name format');

      expect(() => {
        new ProjectConfiguration({
          projectName: '123-project',
          template: 'base',
          theme: 'light'
        });
      }).toThrow('Project name must start with a letter');
    });

    it('should validate template availability', () => {
      expect(() => {
        new ProjectConfiguration({
          projectName: 'test-project',
          template: 'nonexistent-template',
          theme: 'light'
        });
      }).toThrow('Template nonexistent-template is not available');
    });

    it('should validate theme compatibility with template', () => {
      expect(() => {
        new ProjectConfiguration({
          projectName: 'test-project',
          template: 'base',
          theme: 'incompatible-theme'
        });
      }).toThrow('Theme incompatible-theme is not compatible with template base');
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

    it('should allow custom package manager', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        packageManager: {
          type: 'bun',
          version: '1.0.0'
        }
      });

      expect(config.packageManager.type).toBe('bun');
      expect(config.packageManager.version).toBe('1.0.0');
    });
  });

  describe('Dependency Management', () => {
    it('should validate dependencies', () => {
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

    it('should validate devDependencies', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        devDependencies: {
          'typescript': '^5.0.0',
          'vitest': '^1.0.0'
        }
      });

      expect(config.devDependencies['typescript']).toBe('^5.0.0');
      expect(config.devDependencies['vitest']).toBe('^1.0.0');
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

    it('should validate component configurations', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        components: [
          {
            name: 'Button',
            type: 'svelte',
            path: './src/components/Button.svelte',
            props: ['variant', 'size', 'disabled']
          }
        ]
      });

      expect(config.components[0].name).toBe('Button');
      expect(config.components[0].type).toBe('svelte');
      expect(config.components[0].path).toBe('./src/components/Button.svelte');
      expect(config.components[0].props).toEqual(['variant', 'size', 'disabled']);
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

    it('should validate module configurations', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        modules: [
          {
            name: 'auth',
            type: 'feature',
            path: './src/modules/auth',
            enabled: true
          }
        ]
      });

      expect(config.modules[0].name).toBe('auth');
      expect(config.modules[0].type).toBe('feature');
      expect(config.modules[0].path).toBe('./src/modules/auth');
      expect(config.modules[0].enabled).toBe(true);
    });
  });

  describe('Environment Configuration', () => {
    it('should handle empty environments object', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        environments: {}
      });

      expect(Object.keys(config.environments)).toHaveLength(0);
    });

    it('should handle missing environments', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      expect(config.environments).toBeDefined();
      expect(typeof config.environments).toBe('object');
    });

    it('should validate environment configurations', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        environments: {
          development: {
            apiUrl: 'http://localhost:3001/api',
            debug: true,
            requiredNodeVersion: 18
          },
          production: {
            apiUrl: 'https://api.example.com',
            debug: false,
            requiredNodeVersion: 20
          }
        }
      });

      expect(config.environments.development.apiUrl).toBe('http://localhost:3001/api');
      expect(config.environments.development.debug).toBe(true);
      expect(config.environments.development.requiredNodeVersion).toBe(18);
      expect(config.environments.production.apiUrl).toBe('https://api.example.com');
      expect(config.environments.production.debug).toBe(false);
      expect(config.environments.production.requiredNodeVersion).toBe(20);
    });
  });

  describe('Configuration Merging', () => {
    it('should merge with default configuration', () => {
      const partialConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const config = new ProjectConfiguration(partialConfig);

      expect(config.port).toBe(3000);
      expect(config.build.minify).toBe(false);
      expect(config.build.sourceMap).toBe(true);
      expect(config.packageManager.type).toBe('npm');
    });

    it('should override defaults with provided values', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 8080,
        build: {
          minify: true,
          sourceMap: false
        },
        packageManager: {
          type: 'bun'
        }
      });

      expect(config.port).toBe(8080);
      expect(config.build.minify).toBe(true);
      expect(config.build.sourceMap).toBe(false);
      expect(config.packageManager.type).toBe('bun');
    });

    it('should preserve other default values when overriding specific ones', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        build: {
          minify: true
        }
      });

      expect(config.build.minify).toBe(true);
      expect(config.build.sourceMap).toBe(true);
      expect(config.build.optimize).toBe(false);
      expect(config.build.cache).toBe(true);
    });
  });

  describe('Configuration Export', () => {
    it('should export configuration as plain object', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const exported = config.toObject();

      expect(exported.projectName).toBe('test-project');
      expect(exported.template).toBe('base');
      expect(exported.theme).toBe('light');
      expect(exported.port).toBe(3000);
      expect(exported.paths).toBeDefined();
      expect(exported.build).toBeDefined();
      expect(exported.packageManager).toBeDefined();
    });

    it('should export configuration as JSON', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const jsonString = config.toJSON();

      expect(() => JSON.parse(jsonString)).not.toThrow();
      const parsed = JSON.parse(jsonString);
      expect(parsed.projectName).toBe('test-project');
      expect(parsed.template).toBe('base');
      expect(parsed.theme).toBe('light');
    });
  });

  describe('Configuration Validation Methods', () => {
    it('should validate complete configuration', () => {
      const config = new ProjectConfiguration({
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      });

      const isValid = config.validate();
      expect(isValid).toBe(true);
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

      const isValid = config.validate();
      expect(isValid).toBe(false);
    });

    it('should provide validation error details', () => {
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

      const errors = config.getValidationErrors();
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('source path');
    });
  });
});