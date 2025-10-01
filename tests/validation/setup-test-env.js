/**
 * Test Environment Setup
 *
 * Provides comprehensive test environment setup for WebKit CLI testing.
 * Handles environment validation, cleanup, and preparation for testing.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, '..', '..');
const TEST_PROJECT_NAME = 'test-webkit-site';
const TEST_PROJECT_PATH = path.join(ROOT_DIR, TEST_PROJECT_NAME);

/**
 * Test Environment Setup Class
 *
 * Manages test environment creation, validation, and cleanup.
 */
export class TestEnvironmentSetup {
  constructor(options = {}) {
    this.rootDir = options.rootDir || ROOT_DIR;
    this.testProjectName = options.testProjectName || TEST_PROJECT_NAME;
    this.testProjectPath = options.testProjectPath || TEST_PROJECT_PATH;
    this.verbose = options.verbose || false;
    this.cleanupBeforeSetup = options.cleanupBeforeSetup || true;
  }

  /**
   * Setup test environment completely
   */
  async setup() {
    const setupResults = {
      success: false,
      steps: [],
      errors: [],
      environment: {}
    };

    try {
      // Step 1: Validate environment
      this.log('Step 1: Validating environment...');
      const envValidation = await this.validateEnvironment();
      setupResults.steps.push({
        step: 'environment_validation',
        success: envValidation.success,
        details: envValidation
      });

      if (!envValidation.success) {
        setupResults.errors.push('Environment validation failed');
        return setupResults;
      }

      // Step 2: Cleanup existing test projects
      if (this.cleanupBeforeSetup) {
        this.log('Step 2: Cleaning up existing test projects...');
        const cleanupResult = await this.cleanup();
        setupResults.steps.push({
          step: 'cleanup',
          success: cleanupResult.success,
          details: cleanupResult
        });
      }

      // Step 3: Validate CLI availability
      this.log('Step 3: Validating CLI availability...');
      const cliValidation = await this.validateCLI();
      setupResults.steps.push({
        step: 'cli_validation',
        success: cliValidation.success,
        details: cliValidation
      });

      if (!cliValidation.success) {
        setupResults.errors.push('CLI validation failed');
        return setupResults;
      }

      // Step 4: Setup test directories
      this.log('Step 4: Setting up test directories...');
      const dirSetup = await this.setupTestDirectories();
      setupResults.steps.push({
        step: 'directory_setup',
        success: dirSetup.success,
        details: dirSetup
      });

      // Step 5: Capture environment information
      this.log('Step 5: Capturing environment information...');
      const envInfo = this.captureEnvironmentInfo();
      setupResults.environment = envInfo;

      setupResults.success = true;
      this.log('✅ Test environment setup completed successfully');

    } catch (error) {
      setupResults.success = false;
      setupResults.errors.push(error.message);
      this.log(`❌ Test environment setup failed: ${error.message}`);
    }

    return setupResults;
  }

  /**
   * Validate test environment prerequisites
   */
  async validateEnvironment() {
    const validation = {
      success: true,
      checks: [],
      errors: []
    };

    try {
      // Check Node.js version
      const nodeVersion = process.version;
      const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

      validation.checks.push({
        check: 'node_version',
        passed: majorVersion >= 18,
        details: `Node.js ${nodeVersion}`,
        required: 'Node.js >= 18'
      });

      if (majorVersion < 18) {
        validation.errors.push(`Node.js version ${nodeVersion} is not supported. Please upgrade to Node.js >= 18`);
        validation.success = false;
      }

      // Check if root directory exists
      const rootExists = fs.existsSync(this.rootDir);
      validation.checks.push({
        check: 'root_directory',
        passed: rootExists,
        details: `Root directory: ${this.rootDir}`,
        required: 'Root directory must exist'
      });

      if (!rootExists) {
        validation.errors.push(`Root directory ${this.rootDir} does not exist`);
        validation.success = false;
      }

      // Check if package.json exists
      const packagePath = path.join(this.rootDir, 'package.json');
      const packageExists = fs.existsSync(packagePath);
      validation.checks.push({
        check: 'package_json',
        passed: packageExists,
        details: `package.json: ${packageExists}`,
        required: 'package.json must exist'
      });

      if (!packageExists) {
        validation.errors.push(`package.json not found in ${this.rootDir}`);
        validation.success = false;
      }

      // Check test directory structure
      const testDirs = [
        'tests',
        'tests/contract',
        'tests/integration',
        'tests/validation'
      ];

      for (const testDir of testDirs) {
        const dirPath = path.join(this.rootDir, testDir);
        const exists = fs.existsSync(dirPath);
        validation.checks.push({
          check: `test_directory_${testDir}`,
          passed: exists,
          details: `${testDir}: ${exists}`,
          required: `${testDir} directory must exist`
        });

        if (!exists) {
          validation.errors.push(`Test directory ${testDir} does not exist`);
          validation.success = false;
        }
      }

      this.log(`Environment validation: ${validation.success ? '✅ PASSED' : '❌ FAILED'}`);

    } catch (error) {
      validation.success = false;
      validation.errors.push(error.message);
    }

    return validation;
  }

  /**
   * Validate CLI availability and functionality
   */
  async validateCLI() {
    const validation = {
      success: true,
      checks: [],
      errors: [],
      cliInfo: {}
    };

    try {
      // Check if CLI is available via npx or local installation
      const cliCommands = [
        { command: 'npx webkit --version', name: 'npx webkit' },
        { command: 'node src/cli/index.js --version', name: 'local webkit' }
      ];

      for (const cliCmd of cliCommands) {
        try {
          const { execSync } = await import('child_process');
          const result = execSync(cliCmd.command, {
            encoding: 'utf8',
            cwd: this.rootDir,
            timeout: 10000
          });

          validation.checks.push({
            check: `cli_available_${cliCmd.name}`,
            passed: true,
            details: `${cliCmd.name}: ${result.trim()}`,
            required: `${cliCmd.name} should be available`
          });

          validation.cliInfo[cliCmd.name] = {
            available: true,
            version: result.trim(),
            command: cliCmd.command
          };

        } catch (error) {
          validation.checks.push({
            check: `cli_available_${cliCmd.name}`,
            passed: false,
            details: `${cliCmd.name}: ${error.message}`,
            required: `${cliCmd.name} should be available`
          });
        }
      }

      // Check if any CLI is available
      const cliAvailable = Object.values(validation.cliInfo).some(info => info.available);
      if (!cliAvailable) {
        validation.errors.push('No WebKit CLI implementation found');
        validation.success = false;
      }

      // Test basic CLI functionality if available
      for (const [name, info] of Object.entries(validation.cliInfo)) {
        if (info.available) {
          try {
            const { execSync } = await import('child_process');
            const helpResult = execSync(info.command.replace('--version', '--help'), {
              encoding: 'utf8',
              cwd: this.rootDir,
              timeout: 10000
            });

            validation.checks.push({
              check: `cli_help_${name}`,
              passed: true,
              details: `${name} help: Available`,
              required: `${name} should provide help`
            });

          } catch (error) {
            validation.checks.push({
              check: `cli_help_${name}`,
              passed: false,
              details: `${name} help: ${error.message}`,
              required: `${name} should provide help`
            });
          }
        }
      }

      this.log(`CLI validation: ${validation.success ? '✅ PASSED' : '❌ FAILED'}`);

    } catch (error) {
      validation.success = false;
      validation.errors.push(error.message);
    }

    return validation;
  }

  /**
   * Cleanup existing test projects and artifacts
   */
  async cleanup() {
    const cleanup = {
      success: true,
      operations: [],
      errors: []
    };

    try {
      // Remove test project directory if it exists
      if (fs.existsSync(this.testProjectPath)) {
        this.log(`Removing existing test project: ${this.testProjectPath}`);
        fs.rmSync(this.testProjectPath, { recursive: true, force: true });
        cleanup.operations.push({
          operation: 'remove_test_project',
          success: true,
          details: `Removed ${this.testProjectPath}`
        });
      }

      // Clean up any temporary files
      const tempFiles = [
        'test-output.log',
        'test-results.json',
        'test-report.html'
      ];

      for (const tempFile of tempFiles) {
        const tempPath = path.join(this.rootDir, tempFile);
        if (fs.existsSync(tempPath)) {
          fs.unlinkSync(tempPath);
          cleanup.operations.push({
            operation: 'remove_temp_file',
            success: true,
            details: `Removed ${tempFile}`
          });
        }
      }

      // Clean up node_modules in test directories if they exist
      const testNodeModules = path.join(this.rootDir, 'tests', 'node_modules');
      if (fs.existsSync(testNodeModules)) {
        fs.rmSync(testNodeModules, { recursive: true, force: true });
        cleanup.operations.push({
          operation: 'remove_test_node_modules',
          success: true,
          details: 'Removed tests/node_modules'
        });
      }

      this.log('✅ Cleanup completed successfully');

    } catch (error) {
      cleanup.success = false;
      cleanup.errors.push(error.message);
      this.log(`❌ Cleanup failed: ${error.message}`);
    }

    return cleanup;
  }

  /**
   * Setup test directories and structure
   */
  async setupTestDirectories() {
    const setup = {
      success: true,
      operations: [],
      errors: []
    };

    try {
      const directories = [
        'tests/validation',
        'tests/validation/models',
        'tests/validation/services',
        'tests/validation/workflows',
        'tests/validation/execution',
        'tests/validation/reports',
        'tests/validation/optimization',
        'tests/validation/certification'
      ];

      for (const dir of directories) {
        const dirPath = path.join(this.rootDir, dir);
        if (!fs.existsSync(dirPath)) {
          fs.mkdirSync(dirPath, { recursive: true });
          setup.operations.push({
            operation: 'create_directory',
            success: true,
            details: `Created ${dir}`
          });
        }
      }

      this.log('✅ Test directories setup completed');

    } catch (error) {
      setup.success = false;
      setup.errors.push(error.message);
    }

    return setup;
  }

  /**
   * Capture comprehensive environment information
   */
  captureEnvironmentInfo() {
    return {
      timestamp: new Date().toISOString(),
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        cwd: process.cwd()
      },
      project: {
        rootDir: this.rootDir,
        testProjectName: this.testProjectName,
        testProjectPath: this.testProjectPath
      },
      environment: {
        NODE_ENV: process.env.NODE_ENV,
        CI: process.env.CI,
        GITHUB_ACTIONS: process.env.GITHUB_ACTIONS
      },
      memory: process.memoryUsage(),
      cpu: process.cpuUsage()
    };
  }

  /**
   * Log message if verbose mode is enabled
   */
  log(message) {
    if (this.verbose) {
      console.log(`[${new Date().toISOString()}] ${message}`);
    }
  }

  /**
   * Get test environment status
   */
  getStatus() {
    return {
      ready: fs.existsSync(this.testProjectPath) === false,
      testProjectExists: fs.existsSync(this.testProjectPath),
      rootDir: this.rootDir,
      testProjectPath: this.testProjectPath,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Setup test environment with default configuration
 */
export async function setupTestEnvironment(options = {}) {
  const setup = new TestEnvironmentSetup(options);
  return await setup.setup();
}

/**
 * Quick environment check without full setup
 */
export async function quickEnvironmentCheck() {
  const setup = new TestEnvironmentSetup({ cleanupBeforeSetup: false });
  return await setup.validateEnvironment();
}

// Export for use as module
export default TestEnvironmentSetup;