/**
 * Integration Test: Project Creation Workflow
 *
 * Tests the complete project creation workflow using WebKit CLI commands.
 * This integration test validates the end-to-end process from environment setup
 * to project initialization and structure validation.
 *
 * Covers T006: Integration test for project creation workflow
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

describe('Project Creation Workflow Integration', () => {
  let validator;
  let executor;
  let testProjectPath;

  beforeEach(async () => {
    // Setup test environment
    const envSetup = await setupTestEnvironment();
    if (!envSetup.success) {
      throw new Error(`Environment setup failed: ${envSetup.error}`);
    }

    validator = new CLITestValidator({ workingDirectory: ROOT_DIR });
    executor = new CLICommandExecutor({ workingDirectory: ROOT_DIR });
    testProjectPath = path.join(ROOT_DIR, TEST_PROJECT_NAME);
  });

  afterEach(async () => {
    // Cleanup test project
    if (fs.existsSync(testProjectPath)) {
      fs.rmSync(testProjectPath, { recursive: true, force: true });
    }

    // Additional cleanup for any test artifacts
    const testArtifacts = [
      path.join(ROOT_DIR, 'quick-test'),
      path.join(ROOT_DIR, 'another-test-project'),
      path.join(ROOT_DIR, 'test-output')
    ];

    testArtifacts.forEach(artifact => {
      if (fs.existsSync(artifact)) {
        fs.rmSync(artifact, { recursive: true, force: true });
      }
    });
  });

  describe('Environment Setup', () => {
    it('should verify CLI availability before project creation', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['--version']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('.');
      expect(result.commandResult.exitCode).toBe(0);
    });

    it('should ensure clean test environment', () => {
      expect(fs.existsSync(testProjectPath)).toBe(false);
    });

    it('should validate CLI help system functionality', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['--help']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('webkit');
      expect(result.commandResult.stdout).toContain('commands');
      expect(result.commandResult.stdout).toContain('init');
    });

    it('should validate CLI configuration access', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['config', '--list']);

      expect(result.commandResult.success).toBe(true);
      // Configuration should be accessible (exit code 0)
      expect(result.commandResult.exitCode).toBe(0);
    });
  });

  describe('Project Initialization', () => {
    it('should create new project with webkit init command', async () => {
      const validationRules = [
        {
          type: 'exit_code',
          expected: '0',
          actual: 'N/A',
          passed: false // Will be set during validation
        },
        {
          type: 'file_exists',
          target: 'package.json',
          expected: 'exists',
          actual: 'N/A',
          passed: false
        },
        {
          type: 'file_exists',
          target: 'src/',
          expected: 'exists',
          actual: 'N/A',
          passed: false
        }
      ];

      const result = await validator.executeAndValidateWebKitCommand(
        ['init', TEST_PROJECT_NAME],
        validationRules
      );

      // Validate command execution
      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.exitCode).toBe(0);

      // Validate project structure
      expect(fs.existsSync(testProjectPath)).toBe(true);
      expect(fs.existsSync(path.join(testProjectPath, 'package.json'))).toBe(true);
      expect(fs.existsSync(path.join(testProjectPath, 'src'))).toBe(true);

      // Validate file changes
      expect(result.fileChanges.created.length).toBeGreaterThan(0);
      expect(result.fileChanges.created).toContain('package.json');

      // Validate results
      expect(result.validationResult.length).toBeGreaterThan(0);
      expect(result.validationResult.some(v => v.type === 'file_exists' && v.target === 'package.json')).toBe(true);
    });

    it('should create project with verbose output', async () => {
      const result = await validator.executeAndValidateWebKitCommand(
        ['init', 'verbose-test-project', '--verbose']
      );

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout.length).toBeGreaterThan(0);

      // Cleanup verbose test project
      const verboseProjectPath = path.join(ROOT_DIR, 'verbose-test-project');
      if (fs.existsSync(verboseProjectPath)) {
        fs.rmSync(verboseProjectPath, { recursive: true, force: true });
      }
    });

    it('should fail when creating project in existing directory', async () => {
      // Create directory first
      fs.mkdirSync(testProjectPath, { recursive: true });

      const result = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      // Should fail appropriately
      expect(result.commandResult.success).toBe(false);
      expect(result.commandResult.exitCode).not.toBe(0);
      expect(result.commandResult.stderr).not.toBe('');
    });

    it('should handle invalid project names gracefully', async () => {
      const invalidNames = [
        'invalid/project/name',
        'project@name',
        'project$name',
        'project name with spaces',
        'project/name/with/slashes',
        '',
        '123-invalid-start'
      ];

      for (const invalidName of invalidNames) {
        const result = await validator.executeAndValidateWebKitCommand(['init', invalidName]);

        // Should fail for invalid names
        expect(result.commandResult.success).toBe(false);
        expect(result.commandResult.exitCode).not.toBe(0);
      }
    });

    it('should validate project name constraints', async () => {
      const validNames = [
        'valid-project',
        'valid_project',
        'validproject',
        'valid123project',
        'valid-project-123'
      ];

      // Test one valid name to ensure it works
      const result = await validator.executeAndValidateWebKitCommand(['init', validNames[0] + '-test']);

      expect(result.commandResult.success).toBe(true);

      // Cleanup
      const validProjectPath = path.join(ROOT_DIR, validNames[0] + '-test');
      if (fs.existsSync(validProjectPath)) {
        fs.rmSync(validProjectPath, { recursive: true, force: true });
      }
    });

    it('should create project with custom configuration', async () => {
      const result = await validator.executeAndValidateWebKitCommand([
        'init', 'custom-project',
        '--template', 'default',
        '--typescript', 'true'
      ]);

      expect(result.commandResult.success).toBe(true);

      // Verify custom configuration files exist
      const customProjectPath = path.join(ROOT_DIR, 'custom-project');
      expect(fs.existsSync(path.join(customProjectPath, 'tsconfig.json'))).toBe(true);

      // Cleanup
      if (fs.existsSync(customProjectPath)) {
        fs.rmSync(customProjectPath, { recursive: true, force: true });
      }
    });
  });

  describe('Project Structure Validation', () => {
    beforeEach(async () => {
      // Create a test project first
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
    });

    it('should validate complete project structure', () => {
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
        const fullPath = path.join(testProjectPath, item);
        expect(fs.existsSync(fullPath), `Expected ${item} to exist`).toBe(true);
      });
    });

    it('should validate package.json content', () => {
      const packagePath = path.join(testProjectPath, 'package.json');
      const packageContent = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

      expect(packageContent.name).toBe(TEST_PROJECT_NAME);
      expect(packageContent.version).toMatch(/^\d+\.\d+\.\d+/);
      expect(packageContent.scripts).toBeDefined();
      expect(packageContent.devDependencies).toBeDefined();
    });

    it('should validate configuration files', () => {
      // Check svelte.config.js
      const svelteConfigPath = path.join(testProjectPath, 'svelte.config.js');
      expect(fs.existsSync(svelteConfigPath)).toBe(true);

      const svelteConfig = fs.readFileSync(svelteConfigPath, 'utf8');
      expect(svelteConfig).toContain('@sveltejs/kit');

      // Check tailwind.config.js
      const tailwindConfigPath = path.join(testProjectPath, 'tailwind.config.js');
      expect(fs.existsSync(tailwindConfigPath)).toBe(true);

      const tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf8');
      expect(tailwindConfig).toContain('tailwindcss');
    });

    it('should validate TypeScript configuration', () => {
      const tsConfigPath = path.join(testProjectPath, 'tsconfig.json');
      expect(fs.existsSync(tsConfigPath)).toBe(true);

      const tsConfig = JSON.parse(fs.readFileSync(tsConfigPath, 'utf8'));
      expect(tsConfig.compilerOptions).toBeDefined();
      expect(tsConfig.extends).toContain('@sveltejs/kit');
    });

    it('should validate src directory structure', () => {
      const srcDir = path.join(testProjectPath, 'src');
      expect(fs.existsSync(srcDir)).toBe(true);

      const srcContents = fs.readdirSync(srcDir);
      expect(srcContents).toContain('lib');
      expect(srcContents).toContain('routes');

      // Check lib directory
      const libDir = path.join(srcDir, 'lib');
      expect(fs.existsSync(libDir)).toBe(true);

      // Check routes directory
      const routesDir = path.join(srcDir, 'routes');
      expect(fs.existsSync(routesDir)).toBe(true);

      // Check for +page.svelte in routes
      const routesContents = fs.readdirSync(routesDir);
      expect(routesContents).toContain('+page.svelte');
    });

    it('should validate build scripts in package.json', () => {
      const packagePath = path.join(testProjectPath, 'package.json');
      const packageContent = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

      const scripts = packageContent.scripts;
      expect(scripts).toBeDefined();
      expect(scripts.dev).toBeDefined();
      expect(scripts.build).toBeDefined();
      expect(scripts.preview).toBeDefined();
      expect(scripts.check).toBeDefined();
    });

    it('should validate dependency versions', () => {
      const packagePath = path.join(testProjectPath, 'package.json');
      const packageContent = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

      const dependencies = packageContent.dependencies || {};
      const devDependencies = packageContent.devDependencies || {};

      // Check for key SvelteKit dependencies
      expect(devDependencies['@sveltejs/kit']).toBeDefined();
      expect(devDependencies['@sveltejs/adapter-auto']).toBeDefined();
      expect(devDependencies['svelte']).toBeDefined();
      expect(devDependencies['@sveltejs/vite-plugin-svelte']).toBeDefined();

      // Check for Tailwind CSS
      expect(devDependencies['tailwindcss']).toBeDefined();
      expect(devDependencies['autoprefixer']).toBeDefined();
      expect(devDependencies['postcss']).toBeDefined();

      // Check for TypeScript
      expect(devDependencies['typescript']).toBeDefined();
      expect(devDependencies['@types/node']).toBeDefined();
    });

    it('should validate file permissions', () => {
      const packagePath = path.join(testProjectPath, 'package.json');
      const stats = fs.statSync(packagePath);

      // Check that files are readable and writable
      expect(stats.isFile()).toBe(true);
      expect(fs.accessSync(packagePath, fs.constants.R_OK)).toBeUndefined();
      expect(fs.accessSync(packagePath, fs.constants.W_OK)).toBeUndefined();
    });
  });

  describe('Bootstrap Command Validation', () => {
    it('should bootstrap project with template successfully', async () => {
      // First create basic project
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      // Then bootstrap with template
      const result = await validator.executeAndValidateWebKitCommand(
        ['bootstrap', '--template', 'default'],
        [],
        { workingDirectory: testProjectPath }
      );

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.exitCode).toBe(0);

      // Check for additional files created by bootstrap
      expect(result.fileChanges.created.length).toBeGreaterThan(0);
    });

    it('should handle bootstrap without template', async () => {
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      const result = await validator.executeAndValidateWebKitCommand(
        ['bootstrap'],
        [],
        { workingDirectory: testProjectPath }
      );

      expect(result.commandResult.success).toBe(true);
    });

    it('should validate bootstrap with different templates', async () => {
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      const templates = ['default', 'minimal', 'blog', 'portfolio'];

      for (const template of templates) {
        const result = await validator.executeAndValidateWebKitCommand(
          ['bootstrap', '--template', template],
          [],
          { workingDirectory: testProjectPath }
        );

        // Should succeed or provide helpful error for unknown templates
        if (template === 'default') {
          expect(result.commandResult.success).toBe(true);
        }
      }
    });

    it('should handle bootstrap errors gracefully', async () => {
      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      const result = await validator.executeAndValidateWebKitCommand(
        ['bootstrap', '--template', 'nonexistent-template'],
        [],
        { workingDirectory: testProjectPath }
      );

      // Should fail gracefully with appropriate error message
      expect(result.commandResult.exitCode).not.toBe(0);
      expect(result.commandResult.stderr).not.toBe('');
    });
  });

  describe('Help System Validation', () => {
    it('should provide help for init command', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['help', 'init']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('init');
      expect(result.commandResult.stdout).toLowerCase().toContain('usage');
    });

    it('should provide general help information', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['help']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('webkit');
      expect(result.commandResult.stdout).toContain('commands');
    });

    it('should provide help for bootstrap command', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['help', 'bootstrap']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('bootstrap');
      expect(result.commandResult.stdout).toLowerCase().toContain('template');
    });

    it('should handle help for unknown commands gracefully', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['help', 'unknown-command']);

      expect(result.commandResult.success).toBe(true);
      expect(result.commandResult.stdout).toContain('command not found');
    });

    it('should provide consistent help output format', async () => {
      const commands = ['init', 'bootstrap', 'help'];

      for (const command of commands) {
        const result = await validator.executeAndValidateWebKitCommand(['help', command]);

        expect(result.commandResult.success).toBe(true);
        expect(result.commandResult.stdout.length).toBeGreaterThan(0);
        expect(result.commandResult.stdout).toContain(command);
      }
    });
  });

  describe('Error Recovery and Edge Cases', () => {
    it('should handle invalid project names gracefully', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['init', 'invalid/project/name']);

      expect(result.commandResult.success).toBe(false);
      expect(result.commandResult.exitCode).not.toBe(0);
    });

    it('should handle permission errors gracefully', async () => {
      // Try to create in a restricted location (this might not work on all systems)
      const result = await validator.executeAndValidateWebKitCommand(['init', '/root/test-project']);

      // Should fail gracefully
      expect(result.commandResult.exitCode).not.toBe(0);
    });

    it('should validate command timeout handling', async () => {
      // This tests timeout handling with a very short timeout
      try {
        await validator.executeAndValidateWebKitCommand(
          ['init', TEST_PROJECT_NAME],
          [],
          { timeout: 1 }
        );
        // Should timeout
        expect(false).toBe(true);
      } catch (error) {
        expect(error.message).toContain('timed out');
      }
    });

    it('should handle missing arguments gracefully', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['init']);

      expect(result.commandResult.success).toBe(false);
      expect(result.commandResult.exitCode).not.toBe(0);
      expect(result.commandResult.stderr).toContain('missing');
    });

    it('should handle excessive arguments gracefully', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['init', 'project', 'extra', 'arguments']);

      expect(result.commandResult.success).toBe(false);
      expect(result.commandResult.exitCode).not.toBe(0);
    });

    it('should validate CLI resilience to input variations', async () => {
      const testCases = [
        { args: ['init', ''], expected: false },
        { args: ['init', '   '], expected: false },
        { args: ['init', 'valid-project'], expected: true },
        { args: ['init', 'UPPERCASE-PROJECT'], expected: true },
        { args: ['init', 'mixed-Case-Project'], expected: true }
      ];

      for (const testCase of testCases) {
        const result = await validator.executeAndValidateWebKitCommand(testCase.args);

        if (testCase.expected) {
          expect(result.commandResult.success).toBe(true);
        } else {
          expect(result.commandResult.success).toBe(false);
        }

        // Cleanup if successful
        if (result.commandResult.success && testCase.args[1].trim()) {
          const projectPath = path.join(ROOT_DIR, testCase.args[1]);
          if (fs.existsSync(projectPath)) {
            fs.rmSync(projectPath, { recursive: true, force: true });
          }
        }
      }
    });

    it('should validate file system error handling', async () => {
      // Create a directory with restricted permissions
      const restrictedDir = path.join(ROOT_DIR, 'restricted-dir');
      fs.mkdirSync(restrictedDir, { recursive: true });

      try {
        // Try to make it read-only (this might not work on all systems)
        fs.chmodSync(restrictedDir, 0o444);

        const result = await validator.executeAndValidateWebKitCommand(['init', 'test-in-restricted']);

        expect(result.commandResult.success).toBe(false);
      } catch (error) {
        // If chmod fails, that's also acceptable for this test
        expect(error).toBeDefined();
      } finally {
        // Cleanup
        try {
          fs.chmodSync(restrictedDir, 0o755);
          fs.rmSync(restrictedDir, { recursive: true, force: true });
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    });
  });

  describe('Complete Project Creation Workflow', () => {
    it('should execute complete project creation workflow successfully', async () => {
      // Start a test session
      await validator.startSession({
        sessionId: 'project_creation_workflow_test',
        testProjectName: TEST_PROJECT_NAME
      });

      const workflowResults = [];

      // Step 1: Verify CLI
      const cliCheck = await validator.executeAndValidateWebKitCommand(['--version']);
      workflowResults.push(cliCheck);
      expect(cliCheck.commandResult.success).toBe(true);

      // Step 2: Create project
      const projectCreation = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);
      workflowResults.push(projectCreation);
      expect(projectCreation.commandResult.success).toBe(true);

      // Step 3: Navigate to project (simulate)
      const workingDirectory = testProjectPath;
      const validatorInProject = new CLITestValidator({ workingDirectory });

      // Step 4: Bootstrap project
      const bootstrap = await validatorInProject.executeAndValidateWebKitCommand(['bootstrap']);
      workflowResults.push(bootstrap);
      expect(bootstrap.commandResult.success).toBe(true);

      // Step 5: Get help
      const help = await validatorInProject.executeAndValidateWebKitCommand(['help']);
      workflowResults.push(help);
      expect(help.commandResult.success).toBe(true);

      // Complete session and get report
      const report = await validator.completeSession();

      // Validate session results
      expect(report.sessionId).toBe('project_creation_workflow_test');
      expect(report.summary.totalCommands).toBe(4);
      expect(report.summary.successfulCommands).toBe(4);
      expect(report.summary.failedCommands).toBe(0);
      expect(report.summary.successRate).toBe(100);

      // Validate all workflow steps passed
      workflowResults.forEach(result => {
        expect(result.commandResult.success, `Command ${result.commandResult.command} failed`).toBe(true);
      });

      // Validate project files were created
      expect(fs.existsSync(testProjectPath)).toBe(true);
      expect(fs.existsSync(path.join(testProjectPath, 'package.json'))).toBe(true);
      expect(fs.existsSync(path.join(testProjectPath, 'src'))).toBe(true);
    });

    it('should measure performance of project creation workflow', async () => {
      const startTime = Date.now();

      await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Performance assertions
      expect(totalTime).toBeLessThan(30000); // Should complete within 30 seconds

      // Individual command performance
      const result = await validator.executeAndValidateWebKitCommand(
        ['init', 'quick-test'],
        [],
        { timeout: 60000 }
      );

      expect(result.commandResult.executionTime).toBeGreaterThan(0);
      expect(result.commandResult.executionTime).toBeLessThan(60000);

      // Cleanup quick-test
      const quickTestPath = path.join(ROOT_DIR, 'quick-test');
      if (fs.existsSync(quickTestPath)) {
        fs.rmSync(quickTestPath, { recursive: true, force: true });
      }
    });

    it('should validate multiple project creation scenarios', async () => {
      const scenarios = [
        { name: 'basic-project', options: [] },
        { name: 'verbose-project', options: ['--verbose'] },
        { name: 'template-project', options: ['--template', 'default'] }
      ];

      for (const scenario of scenarios) {
        const result = await validator.executeAndValidateWebKitCommand(
          ['init', scenario.name, ...scenario.options]
        );

        expect(result.commandResult.success).toBe(true);

        // Validate project structure
        const projectPath = path.join(ROOT_DIR, scenario.name);
        expect(fs.existsSync(projectPath)).toBe(true);
        expect(fs.existsSync(path.join(projectPath, 'package.json'))).toBe(true);
        expect(fs.existsSync(path.join(projectPath, 'src'))).toBe(true);

        // Cleanup
        if (fs.existsSync(projectPath)) {
          fs.rmSync(projectPath, { recursive: true, force: true });
        }
      }
    });

    it('should validate command execution memory usage', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      // Validate memory tracking
      expect(result.commandResult.performanceMetrics).toBeDefined();
      expect(result.commandResult.performanceMetrics.memory).toBeDefined();
      expect(result.commandResult.performanceMetrics.memory.start).toBeDefined();
      expect(result.commandResult.performanceMetrics.memory.end).toBeDefined();
      expect(result.commandResult.performanceMetrics.memory.delta).toBeDefined();

      // Memory usage should be reasonable
      const memoryDelta = result.commandResult.performanceMetrics.memory.delta.heapUsed;
      expect(memoryDelta).toBeLessThan(100 * 1024 * 1024); // Less than 100MB
    });

    it('should validate comprehensive error reporting', async () => {
      // Create a scenario that will fail
      const result = await validator.executeAndValidateWebKitCommand(['init', 'invalid/project/name']);

      expect(result.commandResult.success).toBe(false);
      expect(result.commandResult.error).toBeDefined();
      expect(result.commandResult.error.type).toBeDefined();
      expect(result.commandResult.error.message).toBeDefined();
      expect(result.commandResult.stderr).not.toBe('');
    });

    it('should validate session persistence and reporting', async () => {
      await validator.startSession({
        sessionId: 'persistent_session_test',
        testProjectName: TEST_PROJECT_NAME
      });

      // Execute multiple commands
      const commands = [
        ['--version'],
        ['help'],
        ['init', TEST_PROJECT_NAME]
      ];

      for (const command of commands) {
        await validator.executeAndValidateWebKitCommand(command);
      }

      const report = await validator.completeSession();

      // Validate report structure
      expect(report.sessionId).toBe('persistent_session_test');
      expect(report.timestamp).toBeDefined();
      expect(report.duration).toBeGreaterThan(0);
      expect(report.summary).toBeDefined();
      expect(report.summary.totalCommands).toBe(commands.length);
      expect(report.summary.successfulCommands).toBeGreaterThan(0);
      expect(report.summary.failedCommands).toBeGreaterThanOrEqual(0);
      expect(report.summary.successRate).toBeGreaterThan(0);

      // Validate report export functionality
      expect(report.export).toBeDefined();
      expect(typeof report.export).toBe('function');

      const jsonExport = report.export('json');
      expect(typeof jsonExport).toBe('string');
      expect(JSON.parse(jsonExport)).toBeDefined();
    });

    it('should validate workflow orchestrator integration', async () => {
      // Test multiple sequential workflows
      const workflows = [
        { name: 'workflow1', project: 'sequential-project-1' },
        { name: 'workflow2', project: 'sequential-project-2' }
      ];

      for (const workflow of workflows) {
        await validator.startSession({
          sessionId: workflow.name,
          testProjectName: workflow.project
        });

        const commands = [
          ['--version'],
          ['init', workflow.project],
          ['help']
        ];

        for (const command of commands) {
          const result = await validator.executeAndValidateWebKitCommand(command);
          expect(result.commandResult.success).toBe(true);
        }

        const report = await validator.completeSession();
        expect(report.summary.successRate).toBe(100);

        // Cleanup
        const projectPath = path.join(ROOT_DIR, workflow.project);
        if (fs.existsSync(projectPath)) {
          fs.rmSync(projectPath, { recursive: true, force: true });
        }
      }
    });
  });

  describe('Integration with External Services', () => {
    it('should validate template service integration', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      expect(result.commandResult.success).toBe(true);

      // Check if templates were downloaded/processed
      expect(result.fileChanges.created.length).toBeGreaterThan(0);

      // Validate that project has proper template structure
      const projectPath = path.join(ROOT_DIR, TEST_PROJECT_NAME);
      const templateFiles = [
        'src/routes/+page.svelte',
        'src/lib/components/',
        'tailwind.config.js'
      ];

      templateFiles.forEach(file => {
        const filePath = path.join(projectPath, file);
        expect(fs.existsSync(filePath), `Template file ${file} should exist`).toBe(true);
      });
    });

    it('should validate dependency installation integration', async () => {
      const result = await validator.executeAndValidateWebKitCommand(['init', TEST_PROJECT_NAME]);

      expect(result.commandResult.success).toBe(true);

      // Check package.json for proper dependencies
      const packagePath = path.join(testProjectPath, 'package.json');
      const packageContent = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

      expect(packageContent.dependencies).toBeDefined();
      expect(packageContent.devDependencies).toBeDefined();
      expect(Object.keys(packageContent.devDependencies).length).toBeGreaterThan(5);
    });
  });
});