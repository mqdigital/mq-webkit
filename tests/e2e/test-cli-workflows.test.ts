import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SystemOrchestrator } from '../../src/services/system-orchestrator.js';
import { existsSync, unlinkSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { spawn } from 'child_process';
import { promisify } from 'util';

const exec = promisify(require('child_process').exec);

describe('End-to-End CLI Workflow Tests', () => {
  let orchestrator: SystemOrchestrator;
  let testConfigPath: string;
  let testPluginDir: string;
  let testOutputDir: string;
  let testProjectDir: string;

  beforeEach(() => {
    // Create test directories
    const testDir = join(homedir(), '.webkit-e2e-test');
    testConfigPath = join(testDir, 'config.json');
    testPluginDir = join(testDir, 'plugins');
    testOutputDir = join(testDir, 'output');
    testProjectDir = join(testDir, 'project');

    [testDir, testPluginDir, testOutputDir, testProjectDir].forEach(dir => {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    });

    orchestrator = new SystemOrchestrator({
      configPath: testConfigPath,
      pluginDir: testPluginDir,
      environment: 'test',
      enablePlugins: true,
      enablePerformance: true,
      enableLogging: true,
      logLevel: 'info',
    });
  });

  afterEach(() => {
    // Clean up test files
    try {
      const filesToClean = [testConfigPath];
      filesToClean.forEach(file => {
        if (existsSync(file)) {
          unlinkSync(file);
        }
      });
      orchestrator?.shutdown();
    } catch (error) {
      console.warn('Cleanup failed:', error);
    }
  });

  describe('Complete Page Creation Workflow', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should create a complete website page from CLI to file output', async () => {
      const pageDefinition = {
        pageName: 'complete-test-page',
        title: 'Complete Test Page',
        description: 'A complete page created through end-to-end workflow',
        components: [
          {
            id: 'header',
            type: 'header',
            properties: {
              title: 'Welcome to Our Site',
              subtitle: 'Building amazing experiences',
            },
          },
          {
            id: 'hero',
            type: 'hero',
            properties: {
              title: 'Hero Section',
              description: 'This is a hero section with compelling content',
              backgroundImage: '/images/hero-bg.jpg',
              ctaText: 'Get Started',
              ctaLink: '/get-started',
            },
          },
          {
            id: 'features',
            type: 'features',
            properties: {
              title: 'Our Features',
              features: [
                {
                  title: 'Fast Performance',
                  description: 'Lightning fast load times',
                  icon: 'bolt',
                },
                {
                  title: 'Easy to Use',
                  description: 'Intuitive user interface',
                  icon: 'user',
                },
                {
                  title: 'Secure',
                  description: 'Enterprise-grade security',
                  icon: 'shield',
                },
              ],
            },
          },
          {
            id: 'content',
            type: 'content',
            properties: {
              title: 'Main Content',
              content: `
                <h2>About Our Solution</h2>
                <p>This comprehensive solution provides everything you need to build modern web applications.</p>
                <p>With our powerful CLI tools, you can create, manage, and deploy websites with ease.</p>
              `,
            },
          },
          {
            id: 'footer',
            type: 'footer',
            properties: {
              copyright: '2024 Test Company. All rights reserved.',
              links: [
                { text: 'Privacy Policy', url: '/privacy' },
                { text: 'Terms of Service', url: '/terms' },
                { text: 'Contact Us', url: '/contact' },
              ],
            },
          },
        ],
        constraints: [
          {
            type: 'before' as const,
            componentId: 'hero',
            relatedComponent: 'header',
          },
          {
            type: 'after' as const,
            componentId: 'features',
            relatedComponent: 'hero',
          },
          {
            type: 'before' as const,
            componentId: 'content',
            relatedComponent: 'features',
          },
          {
            type: 'after' as const,
            componentId: 'footer',
            relatedComponent: 'content',
          },
        ],
      };

      // Execute the complete workflow
      const result = await orchestrator.executeWorkflow('page-creation', pageDefinition);

      // Verify workflow execution
      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.page!.name).toBe(pageDefinition.pageName);
      expect(result.page!.components).toHaveLength(pageDefinition.components.length);
      expect(result.filePath).toBeDefined();

      // Verify file was created
      expect(existsSync(result.filePath!)).toBe(true);

      // Verify file contents
      const fileContent = readFileSync(result.filePath!, 'utf8');
      expect(fileContent).toContain(pageDefinition.title);
      expect(fileContent).toContain(pageDefinition.description);

      // Verify all components are present
      pageDefinition.components.forEach(component => {
        expect(fileContent).toContain(component.properties.title || component.id);
      });

      console.log(`Created page: ${result.filePath}`);
      console.log(`Page size: ${fileContent.length} characters`);
    });

    it('should handle complex component ordering with dependencies', async () => {
      const complexPage = {
        pageName: 'complex-ordering-test',
        title: 'Complex Component Ordering',
        components: [
          { id: 'nav', type: 'nav', properties: { title: 'Navigation' } },
          { id: 'sidebar', type: 'sidebar', properties: { title: 'Sidebar' } },
          { id: 'main', type: 'main', properties: { title: 'Main Content' } },
          { id: 'aside', type: 'aside', properties: { title: 'Aside' } },
          { id: 'footer', type: 'footer', properties: { title: 'Footer' } },
        ],
        constraints: [
          { type: 'before' as const, componentId: 'sidebar', relatedComponent: 'main' },
          { type: 'after' as const, componentId: 'main', relatedComponent: 'sidebar' },
          { type: 'before' as const, componentId: 'aside', relatedComponent: 'main' },
          { type: 'after' as const, componentId: 'aside', relatedComponent: 'main' },
          { type: 'after' as const, componentId: 'footer', relatedComponent: 'main' },
        ],
      };

      const result = await orchestrator.executeWorkflow('page-creation', complexPage);

      expect(result.success).toBe(true);
      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);

      // Verify ordering was resolved correctly
      const fileContent = readFileSync(result.filePath!, 'utf8');
      const navIndex = fileContent.indexOf('Navigation');
      const sidebarIndex = fileContent.indexOf('Sidebar');
      const mainIndex = fileContent.indexOf('Main Content');
      const asideIndex = fileContent.indexOf('Aside');
      const footerIndex = fileContent.indexOf('Footer');

      // Verify constraints were satisfied
      expect(sidebarIndex).toBeGreaterThan(-1);
      expect(mainIndex).toBeGreaterThan(sidebarIndex);
      expect(asideIndex).toBeGreaterThan(-1);
      expect(footerIndex).toBeGreaterThan(mainIndex);
    });

    it('should create multiple pages in a single workflow session', async () => {
      const pages = [
        {
          pageName: 'home',
          title: 'Home Page',
          components: [
            { id: 'header', type: 'header', properties: { title: 'Welcome Home' } },
            { id: 'hero', type: 'hero', properties: { title: 'Hero Section' } },
            { id: 'footer', type: 'footer', properties: { title: 'Footer' } },
          ],
        },
        {
          pageName: 'about',
          title: 'About Page',
          components: [
            { id: 'header', type: 'header', properties: { title: 'About Us' } },
            { id: 'content', type: 'content', properties: { title: 'Our Story' } },
            { id: 'footer', type: 'footer', properties: { title: 'Footer' } },
          ],
        },
        {
          pageName: 'contact',
          title: 'Contact Page',
          components: [
            { id: 'header', type: 'header', properties: { title: 'Contact' } },
            { id: 'form', type: 'form', properties: { title: 'Contact Form' } },
            { id: 'footer', type: 'footer', properties: { title: 'Footer' } },
          ],
        },
      ];

      const results = [];
      for (const page of pages) {
        const result = await orchestrator.executeWorkflow('page-creation', page);
        results.push(result);
      }

      // Verify all pages were created successfully
      results.forEach((result, index) => {
        expect(result.success).toBe(true);
        expect(result.page).toBeDefined();
        expect(result.page!.name).toBe(pages[index].pageName);
        expect(existsSync(result.filePath!)).toBe(true);
      });

      // Verify files have different paths
      const filePaths = results.map(r => r.filePath);
      expect(new Set(filePaths).size).toBe(filePaths.length);
    });
  });

  describe('Interactive CLI Workflows', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should guide user through interactive page creation', async () => {
      const interactiveOptions = {
        pageName: 'interactive-test',
        components: ['header', 'content'],
        interactive: true,
        stepByStep: true,
      };

      const result = await orchestrator.executeWorkflow('interactive', interactiveOptions);

      expect(result.success).toBe(true);
      expect(result.sessionId).toBeDefined();
      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);

      // Verify interactive session was created
      expect(result.sessionId).toMatch(/^[a-f0-9-]+$/);
    });

    it('should handle user input validation in interactive mode', async () => {
      const validationOptions = {
        pageName: 'validation-test',
        components: ['header'],
        validateInput: true,
        strictMode: true,
      };

      const result = await orchestrator.executeWorkflow('interactive', validationOptions);

      expect(result.success).toBe(true);
      expect(result.validation).toBeDefined();
      expect(result.validation!.errors).toHaveLength(0);
    });
  });

  describe('Non-Interactive CLI Workflows', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should execute complete CLI command chains non-interactively', async () => {
      const commandChain = [
        { command: 'parameter', args: ['set'], flags: { parameter: 'site.title', value: 'My Awesome Site' } },
        { command: 'parameter', args: ['set'], flags: { parameter: 'site.description', value: 'Built with CLI' } },
        { command: 'parameter', args: ['validate'], flags: { parameter: 'site.title', value: 'My Awesome Site' } },
        { command: 'workflow', args: ['page-creation'], flags: {
          pageName: 'non-interactive-test',
          components: 'header,content,footer',
          title: 'Non-Interactive Test'
        } },
      ];

      const results = [];
      for (const cmd of commandChain) {
        const result = await orchestrator.executeCLICommand(cmd.command, cmd.args, cmd.flags);
        results.push(result);
      }

      // Verify all commands executed successfully
      results.forEach(result => {
        expect(result.success).toBe(true);
      });

      // Verify final page was created
      const lastResult = results[results.length - 1];
      expect(lastResult.filePath).toBeDefined();
      expect(existsSync(lastResult.filePath!)).toBe(true);
    });

    it('should handle bulk operations in non-interactive mode', async () => {
      const bulkOperations = {
        mode: 'bulk',
        pages: [
          { name: 'page1', components: ['header', 'footer'] },
          { name: 'page2', components: ['header', 'content', 'footer'] },
          { name: 'page3', components: ['header', 'hero', 'content', 'footer'] },
        ],
        commonSettings: {
          theme: 'default',
          outputDir: testOutputDir,
        },
      };

      const result = await orchestrator.executeWorkflow('non-interactive', {
        commandLine: 'bulk-create --pages=3 --theme=default',
        bulkData: bulkOperations,
      });

      expect(result.success).toBe(true);
      expect(result.steps).toBeDefined();
      expect(result.steps!.length).toBeGreaterThan(0);

      // Verify all pages were created
      bulkOperations.pages.forEach(page => {
        const expectedPath = join(testOutputDir, `${page.name}.html`);
        expect(existsSync(expectedPath)).toBe(true);
      });
    });
  });

  describe('Error Recovery and Resilience', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should recover from invalid component definitions', async () => {
      const invalidPage = {
        pageName: 'error-recovery-test',
        components: [
          { id: 'valid-header', type: 'header', properties: { title: 'Valid Header' } },
          { id: 'invalid-component', type: 'nonexistent-type', properties: {} },
          { id: 'valid-footer', type: 'footer', properties: { title: 'Valid Footer' } },
        ],
      };

      const result = await orchestrator.executeWorkflow('page-creation', invalidPage);

      // Should handle the error gracefully
      expect(result).toBeDefined();
      expect(result.error).toBeDefined();
      expect(result.steps).toBeDefined();

      // Valid components should still be processed
      expect(result.steps!.some(step => step.componentId === 'valid-header')).toBe(true);
      expect(result.steps!.some(step => step.componentId === 'valid-footer')).toBe(true);
    });

    it('should handle file system errors gracefully', async () => {
      const pageWithInvalidPath = {
        pageName: 'fs-error-test',
        components: [
          { id: 'header', type: 'header', properties: { title: 'Test' } },
        ],
        outputPath: '/invalid/path/that/does/not/exist/output.html',
      };

      const result = await orchestrator.executeWorkflow('page-creation', pageWithInvalidPath);

      expect(result).toBeDefined();
      expect(result.error).toBeDefined();
      expect(result.error).toContain('file system');
    });
  });

  describe('Integration with External Tools', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should integrate with external build tools', async () => {
      // Create a mock build process
      const buildWorkflow = {
        pageName: 'build-integration-test',
        components: ['header', 'content', 'footer'],
        postBuildCommands: [
          'echo "Build completed"',
          'ls -la',
        ],
        buildConfig: {
          minify: true,
          optimize: true,
          sourceMaps: false,
        },
      };

      const result = await orchestrator.executeWorkflow('page-creation', buildWorkflow);

      expect(result.success).toBe(true);
      expect(result.buildInfo).toBeDefined();
      expect(result.buildInfo!.commands).toHaveLength(2);
    });

    it('should handle template integration', async () => {
      const templateWorkflow = {
        pageName: 'template-test',
        template: 'modern-landing',
        components: ['hero', 'features', 'testimonial', 'cta'],
        templateOverrides: {
          colors: {
            primary: '#3b82f6',
            secondary: '#1e40af',
          },
          fonts: {
            heading: 'Inter',
            body: 'Roboto',
          },
        },
      };

      const result = await orchestrator.executeWorkflow('page-creation', templateWorkflow);

      expect(result.success).toBe(true);
      expect(result.template).toBeDefined();
      expect(result.template!.name).toBe(templateWorkflow.template);
    });
  });

  describe('Performance and Scalability', () => {
    beforeEach(async () => {
      await orchestrator.initialize();
    });

    it('should handle large-scale page creation', async () => {
      const largePage = {
        pageName: 'large-scale-test',
        components: Array.from({ length: 50 }, (_, i) => ({
          id: `component-${i}`,
          type: i % 5 === 0 ? 'section' : 'content',
          properties: {
            title: `Component ${i}`,
            content: `Content for component ${i}`.repeat(10),
          },
        })),
      };

      const startTime = Date.now();
      const result = await orchestrator.executeWorkflow('page-creation', largePage);
      const endTime = Date.now();

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.page!.components).toHaveLength(50);

      const duration = endTime - startTime;
      console.log(`Large-scale page creation: ${duration}ms for 50 components`);

      // Should complete within reasonable time
      expect(duration).toBeLessThan(5000); // 5 seconds
    });

    it('should maintain performance with multiple concurrent workflows', async () => {
      const concurrentWorkflows = 10;
      const workflowPromises = [];

      for (let i = 0; i < concurrentWorkflows; i++) {
        workflowPromises.push(
          orchestrator.executeWorkflow('page-creation', {
            pageName: `concurrent-test-${i}`,
            components: ['header', 'content', 'footer'],
            title: `Concurrent Test ${i}`,
          })
        );
      }

      const startTime = Date.now();
      const results = await Promise.all(workflowPromises);
      const endTime = Date.now();

      // Verify all workflows completed successfully
      results.forEach((result, index) => {
        expect(result.success).toBe(true);
        expect(result.page!.name).toBe(`concurrent-test-${index}`);
      });

      const duration = endTime - startTime;
      const avgDuration = duration / concurrentWorkflows;

      console.log(`Concurrent workflows: ${duration}ms total, ${avgDuration.toFixed(2)}ms average`);

      // Should handle concurrent execution efficiently
      expect(avgDuration).toBeLessThan(1000); // 1 second average
    });
  });
});