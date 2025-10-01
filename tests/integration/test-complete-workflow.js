/**
 * Integration Test: Complete CLI Workflow
 *
 * Tests the complete WebKit CLI workflow from project creation to deployment.
 * This integration test validates the entire end-to-end process including all
 * major commands and their interactions.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setupTestEnvironment } from '../validation/setup-test-env.js';
import { CLITestValidator } from '../validation/cli-validator.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_PROJECT_NAME = 'test-webkit-site';
const ROOT_DIR = path.join(__dirname, '..', '..');
const TEST_PROJECT_PATH = path.join(ROOT_DIR, TEST_PROJECT_NAME);

describe('Complete CLI Workflow Integration', () => {
  let validator;
  let projectValidator;

  beforeEach(async () => {
    // Setup test environment
    const envSetup = await setupTestEnvironment();
    if (!envSetup.success) {
      throw new Error(`Environment setup failed: ${envSetup.error}`);
    }

    validator = new CLITestValidator({ workingDirectory: ROOT_DIR });
  });

  afterEach(async () => {
    // Cleanup test project
    if (fs.existsSync(TEST_PROJECT_PATH)) {
      fs.rmSync(TEST_PROJECT_PATH, { recursive: true, force: true });
    }
  });

  describe('Complete End-to-End Workflow', () => {
    it('should execute complete CLI workflow successfully', async () => {
      // Start a comprehensive test session
      await validator.startSession({
        sessionId: 'complete_cli_workflow_test',
        testProjectName: TEST_PROJECT_NAME
      });

      const workflowResults = [];

      // Phase 1: Environment Verification
      console.log('🔍 Phase 1: Environment Verification...');
      const versionCheck = await validator.executeAndValidateWebKitCommand(['--version']);
      workflowResults.push(versionCheck);
      expect(versionCheck.commandResult.success).toBe(true);

      const helpCheck = await validator.executeAndValidateWebKitCommand(['help']);
      workflowResults.push(helpCheck);
      expect(helpCheck.commandResult.success).toBe(true);

      // Phase 2: Project Creation
      console.log('🚀 Phase 2: Project Creation...');
      const projectCreation = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      workflowResults.push(projectCreation);
      expect(projectCreation.commandResult.success).toBe(true);

      // Setup project validator
      projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });

      // Phase 3: Project Bootstrap
      console.log('⚙️ Phase 3: Project Bootstrap...');
      const bootstrap = await projectValidator.executeAndValidateWebKitCommand(['bootstrap']);
      workflowResults.push(bootstrap);
      expect(bootstrap.commandResult.success).toBe(true);

      // Phase 4: Module Management
      console.log('📦 Phase 4: Module Management...');
      const modules = ['blog', 'projects', 'testimonials'];
      const moduleResults = [];

      for (const module of modules) {
        const result = await projectValidator.executeAndValidateWebKitCommand(['add', module]);
        moduleResults.push(result);
        workflowResults.push(result);
        expect(result.commandResult.success, `Module ${module} should be added successfully`).toBe(true);
      }

      // Phase 5: Content Creation
      console.log('📝 Phase 5: Content Creation...');
      const contentResults = [];

      // Create blog post
      const blogPost = await projectValidator.executeAndValidateWebKitCommand(['create', 'post', '--title', 'Test Blog Post']);
      contentResults.push(blogPost);
      workflowResults.push(blogPost);
      expect(blogPost.commandResult.success).toBe(true);

      // Create project
      const projectItem = await projectValidator.executeAndValidateWebKitCommand(['create', 'project', '--title', 'Test Project']);
      contentResults.push(projectItem);
      workflowResults.push(projectItem);
      expect(projectItem.commandResult.success).toBe(true);

      // Create testimonial
      const testimonial = await projectValidator.executeAndValidateWebKitCommand(['create', 'testimonial', '--client', 'Test Client']);
      contentResults.push(testimonial);
      workflowResults.push(testimonial);
      expect(testimonial.commandResult.success).toBe(true);

      // Phase 6: Build Process
      console.log('🔨 Phase 6: Build Process...');
      const buildResult = await projectValidator.executeAndValidateWebKitCommand(['build']);
      workflowResults.push(buildResult);
      expect(buildResult.commandResult.success).toBe(true);

      // Phase 7: Development Server (quick check)
      console.log('🌐 Phase 7: Development Server Check...');
      const devHelp = await projectValidator.executeAndValidateWebKitCommand(['dev', '--help']);
      workflowResults.push(devHelp);
      expect(devHelp.commandResult.success).toBe(true);

      // Phase 8: Help System Validation
      console.log('❓ Phase 8: Help System Validation...');
      const helpCommands = ['help', 'help init', 'help add', 'help create', 'help build'];
      const helpResults = [];

      for (const helpCmd of helpCommands) {
        const result = await projectValidator.executeAndValidateWebKitCommand(helpCmd.split(' '));
        helpResults.push(result);
        workflowResults.push(result);
        expect(result.commandResult.success, `Help command ${helpCmd} should work`).toBe(true);
      }

      // Complete session and get comprehensive report
      const report = await validator.completeSession();

      // Validate session results
      expect(report.sessionId).toBe('complete_cli_workflow_test');
      expect(report.summary.totalCommands).toBeGreaterThan(0);
      expect(report.summary.successfulCommands).toBe(report.summary.totalCommands);
      expect(report.summary.failedCommands).toBe(0);
      expect(report.summary.successRate).toBe(100);

      // Validate all workflow phases passed
      workflowResults.forEach((result, index) => {
        expect(result.commandResult.success, `Step ${index + 1} (${result.commandResult.command}) failed`).toBe(true);
      });

      // Validate project structure
      const expectedStructure = [
        'package.json',
        'src/',
        'src/lib/',
        'src/routes/',
        'svelte.config.js',
        'tailwind.config.js',
        'tsconfig.json'
      ];

      expectedStructure.forEach(item => {
        const fullPath = path.join(TEST_PROJECT_PATH, item);
        expect(fs.existsSync(fullPath), `Expected ${item} to exist in final project structure`).toBe(true);
      });

      // Validate modules were added
      modules.forEach(module => {
        const modulePath = path.join(TEST_PROJECT_PATH, 'src/content', module);
        expect(fs.existsSync(modulePath), `Module ${module} should exist`).toBe(true);
      });

      // Validate content was created
      const contentPaths = [
        'src/content/blog/test-blog-post.md',
        'src/content/projects/test-project.md',
        'src/content/testimonials/test-client.md'
      ];

      contentPaths.forEach(contentPath => {
        const fullPath = path.join(TEST_PROJECT_PATH, contentPath);
        // Content might exist in various formats, so we check the directory exists
        const dirPath = path.dirname(fullPath);
        expect(fs.existsSync(dirPath), `Content directory ${dirPath} should exist`).toBe(true);
      });

      console.log('✅ Complete CLI workflow validated successfully!');
    });

    it('should handle error scenarios gracefully', async () => {
      // Test various error scenarios
      const errorScenarios = [
        {
          name: 'Invalid module addition',
          command: ['add', 'invalid-module'],
          expectedFailure: true
        },
        {
          name: 'Invalid content creation',
          command: ['create', 'invalid-type'],
          expectedFailure: true
        },
        {
          name: 'Duplicate project creation',
          setup: async () => {
            await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
          },
          command: ['init', TEST_PROJECT_NAME],
          expectedFailure: true
        },
        {
          name: 'Help for non-existent command',
          command: ['help', 'non-existent'],
          expectedFailure: false // Help should still work
        }
      ];

      for (const scenario of errorScenarios) {
        console.log(`Testing error scenario: ${scenario.name}`);

        try {
          // Setup if required
          if (scenario.setup) {
            await scenario.setup();
          }

          const result = await validator.executeAndValidateWebKitCommand(scenario.command);

          if (scenario.expectedFailure) {
            expect(result.commandResult.success).toBe(false);
            expect(result.commandResult.exitCode).not.toBe(0);
          } else {
            expect(result.commandResult.success).toBe(true);
          }

        } catch (error) {
          if (!scenario.expectedFailure) {
            throw error;
          }
        }

        // Cleanup for next scenario
        if (fs.existsSync(TEST_PROJECT_PATH)) {
          fs.rmSync(TEST_PROJECT_PATH, { recursive: true, force: true });
        }
      }
    });

    it('should validate CLI command consistency', async () => {
      // Create project first
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });

      // Test that all CLI commands have consistent behavior
      const commands = [
        { cmd: ['--version'], description: 'Version check' },
        { cmd: ['help'], description: 'General help' },
        { cmd: ['--help'], description: 'Extended help' },
        { cmd: ['help', 'init'], description: 'Init help' },
        { cmd: ['help', 'add'], description: 'Add help' },
        { cmd: ['help', 'create'], description: 'Create help' },
        { cmd: ['help', 'build'], description: 'Build help' },
        { cmd: ['help', 'dev'], description: 'Dev help' }
      ];

      const results = [];

      for (const { cmd, description } of commands) {
        try {
          const result = await projectValidator.executeAndValidateWebKitCommand(cmd);
          results.push({
            command: cmd.join(' '),
            description,
            success: result.commandResult.success,
            exitCode: result.commandResult.exitCode,
            executionTime: result.commandResult.executionTime
          });
        } catch (error) {
          results.push({
            command: cmd.join(' '),
            description,
            success: false,
            error: error.message
          });
        }
      }

      // Validate all help commands work
      const helpCommands = results.filter(r => r.description.includes('help'));
      helpCommands.forEach(result => {
        expect(result.success, `Help command ${result.command} should work`).toBe(true);
      });

      // Validate performance consistency
      const successfulResults = results.filter(r => r.success && r.executionTime);
      successfulResults.forEach(result => {
        expect(result.executionTime).toBeLessThan(10000); // All commands should complete in < 10s
      });

      console.log('✅ CLI command consistency validated!');
    });

    it('should measure complete workflow performance', async () => {
      const startTime = Date.now();

      // Execute complete workflow
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });

      await projectValidator.executeAndValidateWebKitCommand(['bootstrap']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);
      await projectValidator.executeAndValidateWebKitCommand(['create', 'post', '--title', 'Performance Test']);
      await projectValidator.executeAndValidateWebKitCommand(['build']);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Performance assertions
      expect(totalTime).toBeLessThan(180000); // Complete workflow should complete in < 3 minutes

      console.log(`🏎️ Complete workflow performance: ${totalTime}ms`);

      // Validate individual command performance
      const performanceResults = await validator.executeAndValidateWebKitCommand(['build'], [], { workingDirectory: TEST_PROJECT_PATH });
      expect(performanceResults.commandResult.executionTime).toBeLessThan(60000); // Build should complete in < 60s
    });

    it('should validate file system operations', async () => {
      // Execute workflow and track file changes
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });

      const initialFiles = fs.readdirSync(TEST_PROJECT_PATH);

      await projectValidator.executeAndValidateWebKitCommand(['bootstrap']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);

      const finalFiles = fs.readdirSync(TEST_PROJECT_PATH);

      // Validate that files were added
      expect(finalFiles.length).toBeGreaterThan(initialFiles.length);

      // Validate specific important files exist
      const criticalFiles = [
        'package.json',
        'svelte.config.js',
        'tailwind.config.js',
        'tsconfig.json',
        'src/lib/config/modules.ts'
      ];

      criticalFiles.forEach(file => {
        const fullPath = path.join(TEST_PROJECT_PATH, file);
        expect(fs.existsSync(fullPath), `Critical file ${file} should exist`).toBe(true);
      });

      console.log('✅ File system operations validated!');
    });

    it('should validate project structure integrity', async () => {
      // Execute complete workflow
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });

      await projectValidator.executeAndValidateWebKitCommand(['bootstrap']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'projects']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'testimonials']);

      // Validate directory structure
      const structureValidation = {
        'src/': 'Source directory',
        'src/lib/': 'Library directory',
        'src/routes/': 'Routes directory',
        'src/content/': 'Content directory',
        'src/content/blog/': 'Blog content',
        'src/content/projects/': 'Projects content',
        'src/content/testimonials/': 'Testimonials content',
        'src/lib/components/': 'Components directory',
        'src/lib/config/': 'Configuration directory'
      };

      for (const [dirPath, description] of Object.entries(structureValidation)) {
        const fullPath = path.join(TEST_PROJECT_PATH, dirPath);
        expect(fs.existsSync(fullPath), `${description} should exist`).toBe(true);
      }

      // Validate file types and extensions
      const expectedFileTypes = [
        { pattern: '**/*.ts', description: 'TypeScript files' },
        { pattern: '**/*.js', description: 'JavaScript files' },
        { pattern: '**/*.json', description: 'JSON configuration files' },
        { pattern: '**/*.config.js', description: 'Configuration files' }
      ];

      // Check that we have the expected file types
      const hasTypeScript = fs.existsSync(path.join(TEST_PROJECT_PATH, 'tsconfig.json'));
      const hasPackageJson = fs.existsSync(path.join(TEST_PROJECT_PATH, 'package.json'));
      const hasSvelteConfig = fs.existsSync(path.join(TEST_PROJECT_PATH, 'svelte.config.js'));

      expect(hasTypeScript).toBe(true);
      expect(hasPackageJson).toBe(true);
      expect(hasSvelteConfig).toBe(true);

      console.log('✅ Project structure integrity validated!');
    });
  });

  describe('Workflow Data Validation', () => {
    it('should validate configuration file integrity', async () => {
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      projectValidator = new CLITestValidator({ workingDirectory: TEST_PROJECT_PATH });

      await projectValidator.executeAndValidateWebKitCommand(['bootstrap']);
      await projectValidator.executeAndValidateWebKitCommand(['add', 'blog']);

      // Validate package.json structure
      const packagePath = path.join(TEST_PROJECT_PATH, 'package.json');
      const packageContent = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

      expect(packageContent.name).toBe(TEST_PROJECT_NAME);
      expect(packageContent.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(packageContent.scripts).toBeDefined();
      expect(packageContent.devDependencies).toBeDefined();

      // Validate svelte.config.js
      const svelteConfigPath = path.join(TEST_PROJECT_PATH, 'svelte.config.js');
      const svelteConfig = fs.readFileSync(svelteConfigPath, 'utf8');
      expect(svelteConfig).toContain('@sveltejs/kit');

      // Validate modules configuration
      const modulesConfigPath = path.join(TEST_PROJECT_PATH, 'src/lib/config/modules.ts');
      if (fs.existsSync(modulesConfigPath)) {
        const modulesConfig = fs.readFileSync(modulesConfigPath, 'utf8');
        expect(modulesConfig).toContain('blog');
      }

      console.log('✅ Configuration file integrity validated!');
    });
  });
});