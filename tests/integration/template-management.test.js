import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CLIIntegrationTestManager } from '../framework/validation/cli-integration.js';

describe('Integration: Template Management', () => {
  let testManager;

  beforeEach(() => {
    testManager = new CLIIntegrationTestManager();
  });

  afterEach(async () => {
    await testManager.cleanup();
  });

  describe('Template Listing and Discovery', () => {
    it('should list all available templates', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['list', 'templates']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Available Templates');
      expect(result.output).toContain('blog');
      expect(result.output).toContain('portfolio');
      expect(result.output).toContain('business');
      expect(result.output).toContain('documentation');
      expect(result.output).toContain('ecommerce');
    });

    it('should display template information with details', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['list', 'templates', '--detailed']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Available Templates');
      expect(result.output).toContain('Description');
      expect(result.output).toContain('Modules');
      expect(result.output).toContain('Features');
    });

    it('should show template information for specific template', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'info', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Blog Template');
      expect(result.output).toContain('Description');
      expect(result.output).toContain('Modules included');
      expect(result.output).toContain('Features');
    });

    it('should handle template search functionality', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['list', 'templates', '--search', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('blog');
      expect(result.output).toContain('Search results');
    });
  });

  describe('Template Usage in Project Creation', () => {
    it('should create project using blog template', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'blog-project', '--template', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Project created successfully');
      expect(result.output).toContain('Blog template applied');

      // Verify project structure
      const structureResult = await testManager.executeCommand('ls', ['-la', './blog-project']);
      expect(structureResult.exitCode).toBe(0);
      expect(structureResult.output).toContain('src');
      expect(structureResult.output).toContain('package.json');
    });

    it('should create project using portfolio template', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'portfolio-project', '--template', 'portfolio']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Project created successfully');
      expect(result.output).toContain('Portfolio template applied');
    });

    it('should create project using business template', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'business-project', '--template', 'business']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Project created successfully');
      expect(result.output).toContain('Business template applied');
    });

    it('should validate template compatibility', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'test-project', '--template', 'blog', '--validate']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template validation passed');
      expect(result.output).toContain('Compatible modules');
    });
  });

  describe('Template Configuration and Customization', () => {
    it('should handle template configuration files', async () => {
      // Arrange
      const configContent = JSON.stringify({
        template: 'blog',
        theme: 'custom',
        modules: ['blog', 'projects'],
        settings: {
          comments: true,
          rss: true,
          seo: true
        }
      });

      await testManager.writeFile('template-config.json', configContent);

      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'config-project', '--config', 'template-config.json']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Configuration loaded');
      expect(result.output).toContain('Project created');
    });

    it('should apply template customizations', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'custom-project', '--template', 'blog', '--theme', 'custom', '--color-scheme', 'dark']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Custom theme applied');
      expect(result.output).toContain('Color scheme updated');
    });

    it('should handle template overrides', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'override-project', '--template', 'blog', '--override-modules', 'projects,testimonials']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template overrides applied');
      expect(result.output).toContain('Custom modules loaded');
    });
  });

  describe('Template Management Operations', () => {
    it('should list installed templates', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['list', 'templates', '--installed']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Installed Templates');
      expect(result.output).toContain('blog');
      expect(result.output).toContain('portfolio');
    });

    it('should show template usage statistics', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'stats']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template Usage Statistics');
      expect(result.output).toContain('Most used templates');
      expect(result.output).toContain('Recent projects');
    });

    it('should handle template version management', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'version', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Blog Template Versions');
      expect(result.output).toContain('Current version');
      expect(result.output).toContain('Available versions');
    });

    it('should update template to latest version', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'update', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template updated successfully');
      expect(result.output).toContain('Latest version applied');
    });
  });

  describe('Template Validation and Error Handling', () => {
    it('should handle invalid template names', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'test-project', '--template', 'invalid-template']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Unknown template');
      expect(result.output).toContain('Available templates');
    });

    it('should handle template dependency conflicts', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', 'conflict-project', '--template', 'blog', '--modules', 'conflicting-module']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Template conflict detected');
      expect(result.output).toContain('Dependency resolution failed');
    });

    it('should handle template creation failures', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['init', '/invalid/path/project', '--template', 'blog']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Invalid project path');
      expect(result.output).toContain('Template creation failed');
    });

    it('should provide helpful error messages for template issues', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'info', 'nonexistent-template']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Template not found');
      expect(result.output).toContain('Available templates');
      expect(result.output).toContain('Use "webkit list templates" to see available options');
    });
  });

  describe('Template Features and Modules', () => {
    it('should verify template modules are properly installed', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'modules-test', '--template', 'blog']);

      // Act
      const result = await testManager.executeCommand('webkit', ['list', 'modules'], {
        cwd: './modules-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('blog');
      expect(result.output).toContain('Installed modules');
    });

    it('should handle template-specific features', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'features', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Blog Template Features');
      expect(result.output).toContain('RSS feeds');
      expect(result.output).toContain('Comments');
      expect(result.output).toContain('Categories');
      expect(result.output).toContain('Tags');
    });

    it('should enable/disable template features', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'configure', 'blog', '--enable-features', 'comments,rss', '--disable-features', 'analytics']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template features configured');
      expect(result.output).toContain('Enabled: comments, rss');
      expect(result.output).toContain('Disabled: analytics');
    });
  });

  describe('Template Performance and Optimization', ()    => {
    it('should handle template creation performance', async () => {
      // Act
      const startTime = Date.now();
      const result = await testManager.executeCommand('webkit', ['init', 'perf-test', '--template', 'blog']);
      const endTime = Date.now();

      // Assert
      expect(result.exitCode).toBe(0);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should optimize template-based projects', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'optimize-test', '--template', 'blog']);

      // Act
      const result = await testManager.executeCommand('webkit', ['build', '--optimize'], {
        cwd: './optimize-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Build optimized');
      expect(result.output).toContain('Template optimizations applied');
    });

    it('should handle template caching', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'cache-test-1', '--template', 'blog']);

      // Act - Second creation should be faster due to caching
      const startTime = Date.now();
      const result = await testManager.executeCommand('webkit', ['init', 'cache-test-2', '--template', 'blog']);
      const endTime = Date.now();

      // Assert
      expect(result.exitCode).toBe(0);
      expect(endTime - startTime).toBeLessThan(2000); // Should be faster with cache
      expect(result.output).toContain('Template cache used');
    });
  });

  describe('Template Integration with Other Commands', () => {
    it('should integrate template with build command', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'integration-test', '--template', 'blog']);

      // Act
      const result = await testManager.executeCommand('webkit', ['build'], {
        cwd: './integration-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Build completed');
      expect(result.output).toContain('Template-based build');
    });

    it('should integrate template with development server', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'dev-test', '--template', 'blog']);

      // Act
      const result = await testManager.executeCommand('webkit', ['dev', '--dry-run'], {
        cwd: './dev-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Development server configuration');
      expect(result.output).toContain('Template-specific routes');
    });

    it('should handle template-based content creation', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'content-test', '--template', 'blog']);

      // Act
      const result = await testManager.executeCommand('webkit', ['create', 'post', '--title', 'Test Post'], {
        cwd: './content-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Post created successfully');
      expect(result.output).toContain('Blog post template applied');
    });
  });

  describe('Template Documentation and Help', () => {
    it('should provide template-specific help', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'template']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template Management');
      expect(result.output).toContain('webkit template info');
      expect(result.output).toContain('webkit template update');
      expect(result.output).toContain('webkit template configure');
    });

    it('should show template usage examples', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'init']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Examples:');
      expect(result.output).toContain('webkit init my-project --template blog');
      expect(result.output).toContain('webkit init my-project --template portfolio');
    });

    it('should document template configuration options', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'info', 'blog', '--help']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template Configuration Options');
      expect(result.output).toContain('--theme');
      expect(result.output).toContain('--color-scheme');
      expect(result.output).toContain('--features');
    });
  });

  describe('Template Maintenance and Updates', () => {
    it('should check for template updates', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'check-updates']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Checking for template updates');
      expect(result.output).toContain('Update status');
    });

    it('should handle template rollback', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'rollback', 'blog', '--version', '1.0.0']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Template rolled back');
      expect(result.output).toContain('Version 1.0.0');
    });

    it('should show template change history', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['template', 'history', 'blog']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Blog Template History');
      expect(result.output).toContain('Version changes');
      expect(result.output).toContain('Update dates');
    });
  });
});