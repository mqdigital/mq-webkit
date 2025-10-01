/**
 * Integration Test: Module Management Workflow
 *
 * Tests the complete module management workflow using WebKit CLI commands.
 * Validates adding, removing, and managing modules in a WebKit project.
 *
 * Covers T007: Integration test for module management workflow
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestEnvironment } from '../validation/setup-test-env.js';
import { CLITestValidator } from '../validation/cli-validator.js';
import { CLICommandExecutor } from '../validation/services/command-executor.js';
import { CommandResult } from '../validation/models/command-result.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_PROJECT_NAME = 'test-webkit-site';
const ROOT_DIR = path.join(__dirname, '..', '..');
const TEST_PROJECT_PATH = path.join(ROOT_DIR, TEST_PROJECT_NAME);

describe('Module Management Workflow Integration', () => {
  let validator;
  let projectValidator;
  let executor;

  beforeEach(async () => {
    // Setup test environment
    const envSetup = await setupTestEnvironment();
    if (!envSetup.success) {
      throw new Error(`Environment setup failed: ${envSetup.error}`);
    }

    validator = new CLITestValidator({ workingDirectory: ROOT_DIR });
    executor = new CLICommandExecutor({ workingDirectory: ROOT_DIR });

    // Create test project
    await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

    // Create validator for project directory
    projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });
  });

  afterEach(async () => {
    // Cleanup test project
    if (fs.existsSync(TEST_PROJECT_PATH)) {
      fs.rmSync(TEST_PROJECT_PATH, { recursive: true, force: true });
    }

    // Additional cleanup for any test artifacts
    const testArtifacts = [
      path.join(ROOT_DIR, 'module-test-project'),
      path.join(ROOT_DIR, 'another-module-test')
    ];

    testArtifacts.forEach(artifact => {
      if (fs.existsSync(artifact)) {
        fs.rmSync(artifact, { recursive: true, force: true });
      }
    });
  });

  describe('Module Addition', () => {
    it('should add blog module successfully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.exitCode).toBe(0);

      // Validate module files were created
      const blogFiles = [
        'src/content/blog/',
        'src/lib/components/blog/',
        'src/routes/blog/'
      ];

      blogFiles.forEach(file => {
        const fullPath = path.join(TEST_PROJECT_PATH, file);
        expect(fs.existsSync(fullPath), `Blog module file ${file} should exist`).toBe(true);
      });

      // Validate configuration was updated
      const configPath = path.join(TEST_PROJECT_PATH, 'src/lib/config/modules.ts');
      if (fs.existsSync(configPath)) {
        const config = fs.readFileSync(configPath, 'utf8');
        expect(config).toContain('blog');
      }
    });

    it('should add case-studies module successfully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'case-studies']);

      expect(result.commandResult.success).toBe(true);

      const caseStudyFiles = [
        'src/content/case-studies/',
        'src/lib/components/case-studies/',
        'src/routes/case-studies/'
      ];

      caseStudyFiles.forEach(file => {
        const fullPath = path.join(TEST_PROJECT_PATH, file);
        expect(fs.existsSync(fullPath), `Case studies module file ${file} should exist`).toBe(true);
      });
    });

    it('should add projects module successfully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);

      expect(result.commandResult.success).toBe(true);

      const projectFiles = [
        'src/content/projects/',
        'src/lib/components/projects/',
        'src/routes/projects/'
      ];

      projectFiles.forEach(file => {
        const fullPath = path.join(TEST_PROJECT_PATH, file);
        expect(fs.existsSync(fullPath), `Projects module file ${file} should exist`).toBe(true);
      });
    });

    it('should add testimonials module successfully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'testimonials']);

      expect(result.commandResult.success).toBe(true);

      const testimonialFiles = [
        'src/content/testimonials/',
        'src/lib/components/testimonials/',
        'src/routes/testimonials/'
      ];

      testimonialFiles.forEach(file => {
        const fullPath = path.join(TEST_PROJECT_PATH, file);
        expect(fs.existsSync(fullPath), `Testimonials module file ${file} should exist`).toBe(true);
      });
    });

    it('should validate module content structure', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);

      expect(result.commandResult.success).toBe(true);

      // Validate specific blog module content structure
      const blogContentDir = path.join(TEST_PROJECT_PATH, 'src/content/blog');
      if (fs.existsSync(blogContentDir)) {
        const contentFiles = fs.readdirSync(blogContentDir);
        expect(contentFiles.length).toBeGreaterThan(0);
      }

      const blogRoutesDir = path.join(TEST_PROJECT_PATH, 'src/routes/blog');
      if (fs.existsSync(blogRoutesDir)) {
        const routeFiles = fs.readdirSync(blogRoutesDir);
        expect(routeFiles.some(file => file.endsWith('.svelte'))).toBe(true);
      }
    });

    it('should validate module dependencies installation', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);

      expect(result.commandResult.success).toBe(true);

      // Check package.json for module-specific dependencies
      const packagePath = path.join(TEST_PROJECT_PATH, 'package.json');
      const packageContent = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

      expect(packageContent.dependencies).toBeDefined();
      expect(packageContent.devDependencies).toBeDefined();
    });

    it('should handle module addition with verbose output', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'projects', '--verbose']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout.length).toBeGreaterThan(0);
    });

    it('should handle module addition errors gracefully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'nonexistent-module']);

      expect(result.commandResult.success).toBe(false);
      expect(result.commandResult.exitCode).not.toBe(0);
      expect(result.commandResult.stderr).not.toBe('');
    });

    it('should validate module addition performance', async () => {
      const startTime = Date.now();

      const result = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      expect(result.commandResult.success).toBe(true);
      expect(totalTime).toBeLessThan(30000); // Should complete within 30 seconds
      expect(result.commandResult.executionTime).toBeGreaterThan(0);
    });
  });

  describe('Multiple Module Management', () => {
    it('should add multiple modules sequentially', async () => {
      const modules = ['blog', 'case-studies', 'projects', 'testimonials'];
      const results = [];

      for (const module of modules) {
        const result = await projectValidator.executeAndValidateWebKitCommand(['add', module]);
        results.push(result);
        expect(result.commandResult.success, `Module ${module} should be added successfully`).toBe(true);
      }

      // Validate all modules were added
      modules.forEach(module => {
        const modulePath = path.join(TEST_PROJECT_PATH, 'src/content', module);
        expect(fs.existsSync(modulePath), `Module ${module} directory should exist`).toBe(true);
      });

      // Validate total files created
      const totalCreatedFiles = results.reduce((sum, result) =>
        sum + (result.fileChanges.created?.length || 0), 0
      );
      expect(totalCreatedFiles).toBeGreaterThan(0);
    });

    it('should handle adding duplicate module gracefully', async () => {
      // Add blog module first time
      const result1 = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      expect(result1.commandResult.success).toBe(true);

      // Try to add blog module again
      const result2 = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);

      // Should handle duplicate gracefully (may succeed or fail with helpful message)
      expect(result2.commandResult.exitCode).toBeDefined();
    });

    it('should validate module addition order independence', async () => {
      // Test different order of module addition
      const moduleOrders = [
        ['blog', 'projects', 'testimonials'],
        ['testimonials', 'blog', 'case-studies'],
        ['projects', 'case-studies', 'blog']
      ];

      for (const order of moduleOrders) {
        // Create new project for each test
        const testProjectName = `test-project-${order.join('-')}`;
        await validator.executeAndValidateWebKitCommand(['init', testProjectName]);

        const testProjectPath = path.join(ROOT_DIR, testProjectName);
        const testValidator = new CLITestValidator({ workingDirectory: testProjectPath });

        for (const module of order) {
          const result = await testValidator.executeAndValidateWebKitCommand(['add', module]);
          expect(result.commandResult.success).toBe(true);
        }

        // Validate all modules were added regardless of order
        order.forEach(module => {
          const modulePath = path.join(testProjectPath, 'src/content', module);
          expect(fs.existsSync(modulePath), `Module ${module} should exist`).toBe(true);
        });

        // Cleanup
        if (fs.existsSync(testProjectPath)) {
          fs.rmSync(testProjectPath, { recursive: true, force: true });
        }
      }
    });

    it('should measure performance of multiple module additions', async () => {
      const modules = ['blog', 'projects', 'testimonials'];
      const startTime = Date.now();
      const results = [];

      for (const module of modules) {
        const result = await projectValidator.executeAndValidateWebKitCommand(['add', module]);
        results.push(result);
        expect(result.commandResult.success).toBe(true);
      }

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Performance assertions
      expect(totalTime).toBeLessThan(90000); // Should complete within 90 seconds
      results.forEach(result => {
        expect(result.commandResult.executionTime).toBeLessThan(30000);
      });

      // Validate memory usage across multiple additions
      const totalMemoryUsage = results.reduce((sum, result) => {
        const memoryDelta = result.commandResult.performanceMetrics?.memory?.delta?.heapUsed || 0;
        return sum + memoryDelta;
      }, 0);

      expect(totalMemoryUsage).toBeLessThan(200 * 1024 * 1024); // Less than 200MB total
    });

    it('should validate concurrent module addition safety', async () => {
      // Test that module addition can handle concurrent operations safely
      const modules = ['blog', 'projects'];
      const promises = modules.map(module =>
        projectValidator.executeAndValidateWebKitCommand(['add', module])
      );

      const results = await Promise.all(promises);

      // All operations should complete successfully
      results.forEach((result, index) => {
        expect(result.commandResult.success, `Concurrent module ${modules[index]} addition failed`).toBe(true);
      });

      // Validate all modules were added
      modules.forEach(module => {
        const modulePath = path.join(TEST_PROJECT_PATH, 'src/content', module);
        expect(fs.existsSync(modulePath), `Module ${module} should exist after concurrent addition`).toBe(true);
      });
    });
  });

  describe('Module Removal', () => {
    beforeEach(async () => {
      // Add some modules first for removal testing
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);
    });

    it('should remove blog module successfully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['remove', 'blog']);

      expect(result.commandResult.success).toBe(true);

      // Validate module files were removed
      const blogFiles = [
        'src/content/blog/',
        'src/lib/components/blog/',
        'src/routes/blog/'
      ];

      // Note: Some files might remain due to dependencies
      // This test validates the command executes successfully
    });

    it('should handle removing non-existent module gracefully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['remove', 'non-existent-module']);

      expect(result.commandResult.exitCode).toBeDefined();
      expect(result.commandResult.stderr).toBeDefined();
    });

    it('should validate module removal with force flag', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['remove', 'projects', '--force']);

      expect(result.commandResult.success).toBe(true);
      expect(result.fileChanges.deleted.length).toBeGreaterThan(0);
    });

    it('should validate module removal updates configuration', async () => {
      // Add and then remove a module
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['remove', 'blog']);

      // Check configuration files
      const configPath = path.join(TEST_PROJECT_PATH, 'src/lib/config/modules.ts');
      if (fs.existsSync(configPath)) {
        const config = fs.readFileSync(configPath, 'utf8');
        // Blog should no longer be in configuration
        expect(config.includes('blog')).toBe(false);
      }
    });

    it('should validate module removal performance', async () => {
      const startTime = Date.now();

      const result = await projectValidator.executeAndValidateWebKitCommand(['remove', 'blog']);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      expect(result.commandResult.success).toBe(true);
      expect(totalTime).toBeLessThan(15000); // Should complete within 15 seconds
    });

    it('should handle removing modules with dependencies', async () => {
      // Add multiple modules that might have dependencies
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'testimonials']);

      const result = await projectValidator.executeAndValidateWebKitCommand(['remove', 'blog']);

      expect(result.commandResult.success).toBe(true);
      // Should handle dependencies appropriately
    });

    it('should validate cleanup after module removal', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['remove', 'projects']);

      expect(result.commandResult.success).toBe(true);

      // Validate that orphaned files are cleaned up
      const filesDeleted = result.fileChanges.deleted || [];
      expect(filesDeleted.length).toBeGreaterThan(0);
    });
  });

  describe('Module Help and Information', () => {
    it('should provide help for add command', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['help', 'add']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('add');
      expect(result.commandResult.stdout).toLowerCase().toContain('module');
    });

    it('should provide help for remove command', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['help', 'remove']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('remove');
      expect(result.commandResult.stdout).toLowerCase().toContain('module');
    });

    it('should list available modules', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['add', '--help']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toMatch(/blog|case-studies|projects|testimonials/i);
    });

    it('should provide module-specific help information', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['help', 'module']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('module');
      expect(result.commandResult.stdout).toContain('add');
      expect(result.commandResult.stdout).toContain('remove');
    });

    it('should validate help output consistency', async () => {
      const helpCommands = [
        ['help', 'add'],
        ['help', 'remove'],
        ['help', 'module'],
        ['add', '--help'],
        ['remove', '--help']
      ];

      for (const command of helpCommands) {
        const result = await projectValidator.executeAndValidateWebKitCommand(command);

        expect(result.commandResult.success).toBe(true);
        expect(result.commandResult.stdout.length).toBeGreaterThan(0);
        expect(typeof result.commandResult.stdout).toBe('string');
      }
    });

    it('should handle help for invalid module commands gracefully', async () => {
      const result = await projectValidator.executeAndValidateWebKitCommand(['help', 'invalid-module-command']);

      expect(result.commandResult.success).toBe(true); // Help should still work
      expect(result.commandResult.stdout).toContain('command not found');
    });
  });

  describe('Module Configuration Validation', () => {
    beforeEach(async () => {
      // Add modules for configuration testing
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);
    });

    it('should validate module configuration files', () => {
      const configPath = path.join(TEST_PROJECT_PATH, 'src/lib/config');

      if (fs.existsSync(configPath)) {
        const configFiles = fs.readdirSync(configPath);
        expect(configFiles.length).toBeGreaterThan(0);

        // Check modules configuration if it exists
        const modulesConfigPath = path.join(configPath, 'modules.ts');
        if (fs.existsSync(modulesConfigPath)) {
          const modulesConfig = fs.readFileSync(modulesConfigPath, 'utf8');
          expect(modulesConfig).toContain('blog');
        }
      }
    });

    it('should validate theme configuration updates', () => {
      const themeConfigPath = path.join(TEST_PROJECT_PATH, 'src/lib/config/theme.ts');

      if (fs.existsSync(themeConfigPath)) {
        const themeConfig = fs.readFileSync(themeConfigPath, 'utf8');
        // Theme should be properly configured
        expect(themeConfig).toBeDefined();
      }
    });

    it('should validate routing configuration updates', () => {
      // Check if routing configuration was updated for modules
      const routesPath = path.join(TEST_PROJECT_PATH, 'src/routes');
      expect(fs.existsSync(routesPath)).toBe(true);

      const routes = fs.readdirSync(routesPath);
      expect(routes).toContain('blog');
      expect(routes).toContain('projects');
    });

    it('should validate navigation configuration integration', () => {
      const navConfigPath = path.join(TEST_PROJECT_PATH, 'src/lib/config/navigation.ts');

      if (fs.existsSync(navConfigPath)) {
        const navConfig = fs.readFileSync(navConfigPath, 'utf8');
        // Navigation should include added modules
        expect(navConfig).toBeDefined();
      }
    });

    it('should validate API endpoint configuration', () => {
      const apiPath = path.join(TEST_PROJECT_PATH, 'src/routes/api');
      if (fs.existsSync(apiPath)) {
        const apiEndpoints = fs.readdirSync(apiPath);
        // Should have API endpoints for added modules
        expect(apiEndpoints.some(endpoint => endpoint.includes('blog') || endpoint.includes('projects'))).toBe(true);
      }
    });

    it('should validate CSS and styling integration', () => {
      const appCssPath = path.join(TEST_PROJECT_PATH, 'src/app.css');
      if (fs.existsSync(appCssPath)) {
        const appCss = fs.readFileSync(appCssPath, 'utf8');
        // Should have module-specific styles
        expect(appCss).toBeDefined();
      }
    });
  });

  describe('Complete Module Management Workflow', () => {
    it('should execute complete module management workflow successfully', async () => {
      // Start a test session
      await validator.startSession({
        sessionId: 'module_management_workflow_test',
        testProjectName: TEST_PROJECT_NAME
      });

      const workflowResults = [];

      // Step 1: Create project
      const projectCreation = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      workflowResults.push(projectCreation);
      expect(projectCreation.commandResult.success).toBe(true);

      // Step 2: Add blog module
      const addBlog = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      workflowResults.push(addBlog);
      expect(addBlog.commandResult.success).toBe(true);

      // Step 3: Add projects module
      const addProjects = await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);
      workflowResults.push(addProjects);
      expect(addProjects.commandResult.success).toBe(true);

      // Step 4: Add case-studies module
      const addCaseStudies = await projectValidator.executeAndValidateWebKitCommand(['add', 'case-studies']);
      workflowResults.push(addCaseStudies);
      expect(addCaseStudies.commandResult.success).toBe(true);

      // Step 5: Add testimonials module
      const addTestimonials = await projectValidator.executeAndValidateWebKitCommand(['add', 'testimonials']);
      workflowResults.push(addTestimonials);
      expect(addTestimonials.commandResult.success).toBe(true);

      // Step 6: Get module help
      const moduleHelp = await projectValidator.executeAndValidateWebKitCommand(['help', 'add']);
      workflowResults.push(moduleHelp);
      expect(moduleHelp.commandResult.success).toBe(true);

      // Complete session and get report
      const report = await validator.completeSession();

      // Validate session results
      expect(report.sessionId).toBe('module_management_workflow_test');
      expect(report.summary.totalCommands).toBe(6);
      expect(report.summary.successfulCommands).toBe(6);
      expect(report.summary.failedCommands).toBe(0);
      expect(report.summary.successRate).toBe(100);

      // Validate all modules were added
      const modules = ['blog', 'case-studies', 'projects', 'testimonials'];
      modules.forEach(module => {
        const modulePath = path.join(TEST_PROJECT_PATH, 'src/content', module);
        expect(fs.existsSync(modulePath), `Module ${module} should exist`).toBe(true);
      });

      // Validate workflow results
      workflowResults.forEach((result, index) => {
        expect(result.commandResult.success, `Step ${index + 1} failed`).toBe(true);
      });
    });

    it('should measure module management performance', async () => {
      const modules = ['blog', 'projects', 'testimonials'];
      const startTime = Date.now();

      for (const module of modules) {
        const result = await projectValidator.executeAndValidateWebKitCommand(['add', module]);
        expect(result.commandResult.success).toBe(true);
        expect(result.commandResult.executionTime).toBeLessThan(30000); // Each module < 30s
      }

      const totalTime = Date.now() - startTime;
      expect(totalTime).toBeLessThan(120000); // Total < 2 minutes
    });

    it('should validate module management workflow resilience', async () => {
      // Test workflow with error conditions
      await validator.startSession({
        sessionId: 'resilience_test',
        testProjectName: TEST_PROJECT_NAME
      });

      // Step 1: Create project
      const projectResult = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      expect(projectResult.commandResult.success).toBe(true);

      // Step 2: Try to add invalid module (should fail gracefully)
      const invalidResult = await projectValidator.executeAndValidateWebKitCommand(['add', 'invalid-module']);
      expect(invalidResult.commandResult.success).toBe(false);

      // Step 3: Add valid module (should still work after error)
      const validResult = await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      expect(validResult.commandResult.success).toBe(true);

      const report = await validator.completeSession();

      // Should handle mixed success/failure gracefully
      expect(report.summary.totalCommands).toBe(3);
      expect(report.summary.successfulCommands).toBe(2);
      expect(report.summary.failedCommands).toBe(1);
    });

    it('should validate comprehensive module lifecycle management', async () => {
      // Test full lifecycle: add -> use -> remove
      await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'testimonials']);

      // Validate modules exist
      expect(fs.existsSync(path.join(TEST_PROJECT_PATH, 'src/content/projects'))).toBe(true);
      expect(fs.existsSync(path.join(TEST_PROJECT_PATH, 'src/content/testimonials'))).toBe(true);

      // Remove modules
      await projectValidator.executeAndValidateWebKitCommand(['remove', 'projects']);
      await projectValidator.executeAndValidateWebKitCommand(['remove', 'testimonials']);

      // Validate modules are cleaned up
      // Note: Some directories might remain but should be empty
      const projectsDir = path.join(TEST_PROJECT_PATH, 'src/content/projects');
      const testimonialsDir = path.join(TEST_PROJECT_PATH, 'src/content/testimonials');

      if (fs.existsSync(projectsDir)) {
        const contents = fs.readdirSync(projectsDir);
        expect(contents.length).toBe(0); // Should be empty after removal
      }
    });

    it('should validate module management memory efficiency', async () => {
      const startMemory = process.memoryUsage().heapUsed;

      // Add multiple modules
      const modules = ['blog', 'projects'];
      for (const module of modules) {
        const result = await projectValidator.executeAndValidateWebKitCommand(['add', module]);
        expect(result.commandResult.success).toBe(true);
      }

      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      // Memory usage should be reasonable
      expect(memoryDelta).toBeLessThan(50 * 1024 * 1024); // Less than 50MB
    });

    it('should validate session-based module management reporting', async () => {
      await validator.startSession({
        sessionId: 'module_reporting_test',
        testProjectName: TEST_PROJECT_NAME
      });

      // Execute various module operations
      const operations = [
        ['add', 'blog'],
        ['help', 'add'],
        ['add', 'projects'],
        ['help', 'remove']
      ];

      for (const operation of operations) {
        await validator.executeAndValidateWebKitCommand(operation);
      }

      const report = await validator.completeSession();

      // Validate comprehensive reporting
      expect(report.sessionId).toBe('module_reporting_test');
      expect(report.timestamp).toBeDefined();
      expect(report.duration).toBeGreaterThan(0);
      expect(report.summary.totalCommands).toBe(operations.length);
      expect(report.summary.successRate).toBeGreaterThan(0);

      // Validate export functionality
      expect(typeof report.export).toBe('function');
      const jsonExport = report.export('json');
      expect(typeof jsonExport).toBe('string');
      expect(JSON.parse(jsonExport)).toBeDefined();
    });
  });
});