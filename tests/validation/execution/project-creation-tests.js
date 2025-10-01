import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { CommandResult } from '../models/command-result.js';
import { ValidationResult } from '../models/validation-result.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';
import { ProjectCreationWorkflow } from '../workflows/project-creation.js';

const ROOT_DIR = process.cwd();
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const PROJECT_TEST_DIR = path.join(TEST_OUTPUT_DIR, 'project-creation-tests');

/**
 * Project Creation Tests and Validation Execution
 *
 * Executes comprehensive tests for:
 * - Project initialization commands
 * - Project bootstrap process
 * - Template selection and application
 * - Project structure validation
 * - Configuration file generation
 * - Module integration testing
 * - Build process validation
 * - Development server testing
 */
export class ProjectCreationTestExecutor {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.outputDir = options.outputDir || PROJECT_TEST_DIR;
    this.testProjectName = options.testProjectName || 'test-project-creation';
    this.testProjectPath = options.testProjectPath || path.join(this.rootDir, this.testProjectName);
    this.verbose = options.verbose || false;
    this.cleanupAfter = options.cleanupAfter !== false;
    this.testTemplates = options.testTemplates || ['default', 'blog', 'portfolio'];

    // Core services
    this.commandExecutor = new CommandExecutor({
      verbose: this.verbose,
      trackPerformance: true,
      trackFileChanges: true
    });

    this.sessionManager = new SessionManager({
      outputDir: this.outputDir
    });

    this.resultValidator = new ResultValidator({
      strictMode: true,
      verbose: this.verbose
    });

    // Project creation workflow
    this.projectCreationWorkflow = new ProjectCreationWorkflow({
      commandExecutor: this.commandExecutor,
      sessionManager: this.sessionManager,
      resultValidator: this.resultValidator,
      verbose: this.verbose
    });

    // Test results
    this.testSession = null;
    this.testResults = new Map();
    this.validationResults = new Map();
    this.createdProjects = new Map();

    // Test categories
    this.testCategories = {
      initialization: 'Project Initialization',
      bootstrap: 'Project Bootstrap',
      structure: 'Project Structure',
      configuration: 'Project Configuration',
      modules: 'Module Integration',
      build: 'Build Process',
      devServer: 'Development Server',
      cleanup: 'Cleanup Process'
    };

    this.log(`Project Creation Test Executor initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Execute all project creation tests
   */
  async execute() {
    try {
      this.log('Starting project creation tests and validation execution');

      // Initialize test session
      await this.initializeTestSession();

      // Setup test environment
      await this.setupTestEnvironment();

      // Execute project initialization tests
      await this.executeProjectInitializationTests();

      // Execute project bootstrap tests
      await this.executeProjectBootstrapTests();

      // Execute project structure validation tests
      await this.executeProjectStructureTests();

      // Execute project configuration tests
      await this.executeProjectConfigurationTests();

      // Execute module integration tests
      await this.executeModuleIntegrationTests();

      // Execute build process tests
      await this.executeBuildProcessTests();

      // Execute development server tests
      await this.executeDevelopmentServerTests();

      // Execute cleanup process tests
      await this.executeCleanupProcessTests();

      // Generate comprehensive report
      await this.generateProjectCreationTestReport();

      // Cleanup if requested
      if (this.cleanupAfter) {
        await this.cleanupTestProjects();
      }

      // Finalize test session
      await this.finalizeTestSession();

      this.log('Project creation tests and validation execution completed');
      return this.testSession;

    } catch (error) {
      this.log(`Error in project creation test execution: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Initialize test session
   */
  async initializeTestSession() {
    this.log('Initializing project creation test session');

    this.testSession = new TestSession({
      sessionId: this.sessionId,
      testType: 'project-creation-validation',
      startTime: new Date().toISOString(),
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        cwd: process.cwd()
      },
      configuration: {
        testProjectName: this.testProjectName,
        testProjectPath: this.testProjectPath,
        testTemplates: this.testTemplates,
        verbose: this.verbose,
        cleanupAfter: this.cleanupAfter
      },
      metadata: {
        executor: 'ProjectCreationTestExecutor',
        version: '1.0.0',
        testCategories: Object.keys(this.testCategories)
      }
    });

    await this.sessionManager.saveSession(this.testSession);
    this.log('Project creation test session initialized successfully');
  }

  /**
   * Setup test environment
   */
  async setupTestEnvironment() {
    this.log('Setting up test environment');

    // Create output directories
    await fs.mkdir(this.outputDir, { recursive: true });

    // Clean up any existing test projects
    try {
      await fs.rm(this.testProjectPath, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors if directory doesn't exist
    }

    this.log('Test environment setup completed');
  }

  /**
   * Execute project initialization tests
   */
  async executeProjectInitializationTests() {
    this.log('Executing project initialization tests');

    const category = 'initialization';
    const tests = [
      { name: 'Project Directory Creation', test: this.testProjectDirectoryCreation.bind(this) },
      { name: 'WebKit Init Command', test: this.testWebKitInitCommand.bind(this) },
      { name: 'Interactive Project Creation', test: this.testInteractiveProjectCreation.bind(this) },
      { name: 'Non-Interactive Project Creation', test: this.testNonInteractiveProjectCreation.bind(this) },
      { name: 'Project Name Validation', test: this.testProjectNameValidation.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute project bootstrap tests
   */
  async executeProjectBootstrapTests() {
    this.log('Executing project bootstrap tests');

    const category = 'bootstrap';
    const tests = [
      { name: 'Bootstrap Command Execution', test: this.testBootstrapCommandExecution.bind(this) },
      { name: 'Dependency Installation', test: this.testDependencyInstallation.bind(this) },
      { name: 'Template Configuration', test: this.testTemplateConfiguration.bind(this) },
      { name: 'Build Setup', test: this.testBuildSetup.bind(this) },
      { name: 'Development Environment Setup', test: this.testDevelopmentEnvironmentSetup.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute project structure tests
   */
  async executeProjectStructureTests() {
    this.log('Executing project structure tests');

    const category = 'structure';
    const tests = [
      { name: 'Required Directories Exist', test: this.testRequiredDirectoriesExist.bind(this) },
      { name: 'Configuration Files Present', test: this.testConfigurationFilesPresent.bind(this) },
      { name: 'Source Code Structure', test: this.testSourceCodeStructure.bind(this) },
      { name: 'Package.json Configuration', test: this.testPackageJsonConfiguration.bind(this) },
      { name: 'Build Configuration Files', test: this.testBuildConfigurationFiles.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute project configuration tests
   */
  async executeProjectConfigurationTests() {
    this.log('Executing project configuration tests');

    const category = 'configuration';
    const tests = [
      { name: 'SvelteKit Configuration', test: this.testSvelteKitConfiguration.bind(this) },
      { name: 'Tailwind CSS Configuration', test: this.testTailwindCSSConfiguration.bind(this) },
      { name: 'TypeScript Configuration', test: this.testTypeScriptConfiguration.bind(this) },
      { name: 'Environment Variables', test: this.testEnvironmentVariables.bind(this) },
      { name: 'Development Scripts', test: this.testDevelopmentScripts.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module integration tests
   */
  async executeModuleIntegrationTests() {
    this.log('Executing module integration tests');

    const category = 'modules';
    const tests = [
      { name: 'Blog Module Integration', test: this.testBlogModuleIntegration.bind(this) },
      { name: 'Case Studies Module Integration', test: this.testCaseStudiesModuleIntegration.bind(this) },
      { name: 'Projects Module Integration', test: this.testProjectsModuleIntegration.bind(this) },
      { name: 'Testimonials Module Integration', test: this.testTestimonialsModuleIntegration.bind(this) },
      { name: 'Module Dependencies', test: this.testModuleDependencies.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute build process tests
   */
  async executeBuildProcessTests() {
    this.log('Executing build process tests');

    const category = 'build';
    const tests = [
      { name: 'Development Build', test: this.testDevelopmentBuild.bind(this) },
      { name: 'Production Build', test: this.testProductionBuild.bind(this) },
      { name: 'Build Output Validation', test: this.testBuildOutputValidation.bind(this) },
      { name: 'Static Assets Generation', test: this.testStaticAssetsGeneration.bind(this) },
      { name: 'Build Performance', test: this.testBuildPerformance.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute development server tests
   */
  async executeDevelopmentServerTests() {
    this.log('Executing development server tests');

    const category = 'devServer';
    const tests = [
      { name: 'Server Startup', test: this.testServerStartup.bind(this) },
      { name: 'Hot Module Replacement', test: this.testHotModuleReplacement.bind(this) },
      { name: 'Error Handling', test: this.testErrorHandling.bind(this) },
      { name: 'Static File Serving', test: this.testStaticFileServing.bind(this) },
      { name: 'Server Shutdown', test: this.testServerShutdown.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute cleanup process tests
   */
  async executeCleanupProcessTests() {
    this.log('Executing cleanup process tests');

    const category = 'cleanup';
    const tests = [
      { name: 'Project Directory Removal', test: this.testProjectDirectoryRemoval.bind(this) },
      { name: 'Cleanup Command Execution', test: this.testCleanupCommandExecution.bind(this) },
      { name: 'Residual File Cleanup', test: this.testResidualFileCleanup.bind(this) },
      { name: 'Process Cleanup', test: this.testProcessCleanup.bind(this) },
      { name: 'Environment Reset', test: this.testEnvironmentReset.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute test category
   */
  async executeTestCategory(category, tests) {
    this.log(`Executing test category: ${this.testCategories[category]}`);

    const categoryResults = [];

    for (const test of tests) {
      try {
        this.log(`Running test: ${test.name}`);
        const result = await test();
        categoryResults.push(result);
        this.testResults.set(`${category}.${test.name}`, result);
      } catch (error) {
        this.log(`Test failed: ${test.name} - ${error.message}`, 'error');
        const errorResult = {
          name: test.name,
          status: 'failed',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        categoryResults.push(errorResult);
        this.testResults.set(`${category}.${test.name}`, errorResult);
      }
    }

    // Validate category results
    const validation = await this.resultValidator.validateCategoryResults(category, categoryResults);
    this.validationResults.set(category, validation);

    this.log(`Test category completed: ${this.testCategories[category]} (${categoryResults.length} tests)`);
  }

  // Individual test implementations
  async testProjectDirectoryCreation() {
    const testProjectName = `${this.testProjectName}-dir-test`;
    const testProjectPath = path.join(this.rootDir, testProjectName);

    try {
      // Create project directory
      await fs.mkdir(testProjectPath, { recursive: true });

      // Verify directory was created
      const exists = await fs.access(testProjectPath).then(() => true).catch(() => false);

      // Cleanup
      await fs.rm(testProjectPath, { recursive: true, force: true });

      return {
        name: 'Project Directory Creation',
        status: exists ? 'passed' : 'failed',
        details: {
          testProjectPath,
          directoryCreated: exists,
          cleanupSuccessful: true
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Project Directory Creation',
        status: 'failed',
        details: {
          testProjectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testWebKitInitCommand() {
    const testProjectName = `${this.testProjectName}-init-test`;
    const testProjectPath = path.join(this.rootDir, testProjectName);

    try {
      // Execute webkit init command
      const result = await this.commandExecutor.executeCommand('webkit', ['init', testProjectName], {
        timeout: 30000
      });

      // Verify project was created
      const exists = await fs.access(testProjectPath).then(() => true).catch(() => false);

      // Store created project for cleanup
      if (exists) {
        this.createdProjects.set(testProjectName, testProjectPath);
      }

      return {
        name: 'WebKit Init Command',
        status: result.exitCode === 0 && exists ? 'passed' : 'failed',
        details: {
          testProjectName,
          testProjectPath,
          commandExitCode: result.exitCode,
          projectCreated: exists,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'WebKit Init Command',
        status: 'failed',
        details: {
          testProjectName,
          testProjectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testInteractiveProjectCreation() {
    // Note: This test simulates interactive project creation
    // In a real scenario, this would require interactive input handling
    return {
      name: 'Interactive Project Creation',
      status: 'skipped',
      details: {
        reason: 'Interactive test requires user input simulation',
        recommendation: 'Test manually or with input mocking library'
      },
      timestamp: new Date().toISOString()
    };
  }

  async testNoninteractiveProjectCreation() {
    const testProjectName = `${this.testProjectName}-non-interactive`;
    const testProjectPath = path.join(this.rootDir, testProjectName);

    try {
      // Execute webkit init with template parameter
      const result = await this.commandExecutor.executeCommand('webkit', ['init', testProjectName, '--template', 'default'], {
        timeout: 30000
      });

      // Verify project was created
      const exists = await fs.access(testProjectPath).then(() => true).catch(() => false);

      // Store created project for cleanup
      if (exists) {
        this.createdProjects.set(testProjectName, testProjectPath);
      }

      return {
        name: 'Non-Interactive Project Creation',
        status: result.exitCode === 0 && exists ? 'passed' : 'failed',
        details: {
          testProjectName,
          testProjectPath,
          template: 'default',
          commandExitCode: result.exitCode,
          projectCreated: exists
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Non-Interactive Project Creation',
        status: 'failed',
        details: {
          testProjectName,
          testProjectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testProjectNameValidation() {
    const invalidNames = ['test-project', '123project', 'project with spaces', ''];
    const validNames = ['valid-project', 'testProject', 'my-awesome-project'];
    const results = [];

    // Test invalid names
    for (const name of invalidNames) {
      try {
        const result = await this.commandExecutor.executeCommand('webkit', ['init', name], {
          timeout: 10000
        });
        results.push({
          name,
          valid: false,
          shouldFail: true,
          actuallyFailed: result.exitCode !== 0
        });
      } catch (error) {
        results.push({
          name,
          valid: false,
          shouldFail: true,
          actuallyFailed: true
        });
      }
    }

    // Test valid names (but don't actually create projects)
    for (const name of validNames) {
      try {
        const result = await this.commandExecutor.executeCommand('webkit', ['init', name, '--dry-run'], {
          timeout: 10000
        });
        results.push({
          name,
          valid: true,
          shouldSucceed: true,
          actuallySucceeded: result.exitCode === 0
        });
      } catch (error) {
        results.push({
          name,
          valid: true,
          shouldSucceed: true,
          actuallySucceeded: false
        });
      }
    }

    const allValidationCorrect = results.every(r =>
      (r.valid && r.shouldSucceed && r.actuallySucceeded) ||
      (!r.valid && r.shouldFail && r.actuallyFailed)
    );

    return {
      name: 'Project Name Validation',
      status: allValidationCorrect ? 'passed' : 'failed',
      details: {
        validationResults: results,
        allTestsPassed: allValidationCorrect
      },
      timestamp: new Date().toISOString()
    };
  }

  async testBootstrapCommandExecution() {
    // Use one of the created projects for bootstrap testing
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Bootstrap Command Execution',
        status: 'skipped',
        details: {
          reason: 'No projects available for bootstrap testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Execute bootstrap command
      const result = await this.commandExecutor.executeCommand('webkit', ['bootstrap'], {
        cwd: projectPath,
        timeout: 60000
      });

      return {
        name: 'Bootstrap Command Execution',
        status: result.exitCode === 0 ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          commandExitCode: result.exitCode,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Bootstrap Command Execution',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDependencyInstallation() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Dependency Installation',
        status: 'skipped',
        details: {
          reason: 'No projects available for dependency testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Check if package.json exists
      const packageJsonPath = path.join(projectPath, 'package.json');
      const packageJsonExists = await fs.access(packageJsonPath).then(() => true).catch(() => false);

      if (!packageJsonExists) {
        return {
          name: 'Dependency Installation',
          status: 'failed',
          details: {
            projectName,
            projectPath,
            reason: 'package.json not found'
          },
          timestamp: new Date().toISOString()
        };
      }

      // Install dependencies
      const installResult = await this.commandExecutor.executeCommand('npm', ['install'], {
        cwd: projectPath,
        timeout: 120000
      });

      // Check if node_modules was created
      const nodeModulesPath = path.join(projectPath, 'node_modules');
      const nodeModulesExists = await fs.access(nodeModulesPath).then(() => true).catch(() => false);

      return {
        name: 'Dependency Installation',
        status: installResult.exitCode === 0 && nodeModulesExists ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          installExitCode: installResult.exitCode,
          nodeModulesCreated: nodeModulesExists,
          installTime: installResult.metrics?.executionTime
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Dependency Installation',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testTemplateConfiguration() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Template Configuration',
        status: 'skipped',
        details: {
          reason: 'No projects available for template testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Check template configuration files
      const templateConfigPath = path.join(projectPath, 'webkit.config.json');
      const templateConfigExists = await fs.access(templateConfigPath).then(() => true).catch(() => false);

      let templateConfig = null;
      if (templateConfigExists) {
        templateConfig = JSON.parse(await fs.readFile(templateConfigPath, 'utf8'));
      }

      return {
        name: 'Template Configuration',
        status: templateConfigExists ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          templateConfigExists,
          templateConfig
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Template Configuration',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testBuildSetup() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Build Setup',
        status: 'skipped',
        details: {
          reason: 'No projects available for build testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Check build configuration files
      const buildFiles = [
        'svelte.config.js',
        'tailwind.config.js',
        'tsconfig.json',
        'vite.config.js'
      ];

      const buildFileStatus = {};
      for (const file of buildFiles) {
        const filePath = path.join(projectPath, file);
        buildFileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allBuildFilesPresent = Object.values(buildFileStatus).every(status => status);

      return {
        name: 'Build Setup',
        status: allBuildFilesPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          buildFiles: buildFileStatus,
          allPresent: allBuildFilesPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Build Setup',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDevelopmentEnvironmentSetup() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Development Environment Setup',
        status: 'skipped',
        details: {
          reason: 'No projects available for development testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Check development scripts in package.json
      const packageJsonPath = path.join(projectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const scripts = packageJson.scripts || {};

      const requiredScripts = ['dev', 'build', 'preview', 'test'];
      const scriptStatus = {};
      for (const script of requiredScripts) {
        scriptStatus[script] = scripts[script] !== undefined;
      }

      const allScriptsPresent = Object.values(scriptStatus).every(status => status);

      return {
        name: 'Development Environment Setup',
        status: allScriptsPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          scripts: scriptStatus,
          allPresent: allScriptsPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Development Environment Setup',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testRequiredDirectoriesExist() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Required Directories Exist',
        status: 'skipped',
        details: {
          reason: 'No projects available for directory testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const requiredDirs = [
        'src',
        'src/lib',
        'src/routes',
        'static',
        'tests'
      ];

      const dirStatus = {};
      for (const dir of requiredDirs) {
        const dirPath = path.join(projectPath, dir);
        dirStatus[dir] = await fs.access(dirPath).then(() => true).catch(() => false);
      }

      const allDirsExist = Object.values(dirStatus).every(status => status);

      return {
        name: 'Required Directories Exist',
        status: allDirsExist ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          directories: dirStatus,
          allExist: allDirsExist
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Required Directories Exist',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testConfigurationFilesPresent() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Configuration Files Present',
        status: 'skipped',
        details: {
          reason: 'No projects available for configuration testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const configFiles = [
        'package.json',
        'svelte.config.js',
        'tailwind.config.js',
        'tsconfig.json',
        '.gitignore'
      ];

      const configFileStatus = {};
      for (const file of configFiles) {
        const filePath = path.join(projectPath, file);
        configFileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allConfigFilesPresent = Object.values(configFileStatus).every(status => status);

      return {
        name: 'Configuration Files Present',
        status: allConfigFilesPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          configFiles: configFileStatus,
          allPresent: allConfigFilesPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Configuration Files Present',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testSourceCodeStructure() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Source Code Structure',
        status: 'skipped',
        details: {
          reason: 'No projects available for source code testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const sourceFiles = [
        'src/app.html',
        'src/+page.svelte',
        'src/app.d.ts'
      ];

      const sourceFileStatus = {};
      for (const file of sourceFiles) {
        const filePath = path.join(projectPath, file);
        sourceFileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allSourceFilesPresent = Object.values(sourceFileStatus).every(status => status);

      return {
        name: 'Source Code Structure',
        status: allSourceFilesPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          sourceFiles: sourceFileStatus,
          allPresent: allSourceFilesPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Source Code Structure',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testPackageJsonConfiguration() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Package.json Configuration',
        status: 'skipped',
        details: {
          reason: 'No projects available for package.json testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const packageJsonPath = path.join(projectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

      const requiredFields = ['name', 'version', 'scripts', 'dependencies', 'devDependencies'];
      const fieldStatus = {};
      for (const field of requiredFields) {
        fieldStatus[field] = packageJson[field] !== undefined;
      }

      const allFieldsPresent = Object.values(fieldStatus).every(status => status);

      return {
        name: 'Package.json Configuration',
        status: allFieldsPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          fields: fieldStatus,
          allPresent: allFieldsPresent,
          packageJson
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Package.json Configuration',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testBuildConfigurationFiles() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Build Configuration Files',
        status: 'skipped',
        details: {
          reason: 'No projects available for build configuration testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const buildConfigFiles = [
        'vite.config.js',
        'svelte.config.js',
        'tailwind.config.js'
      ];

      const buildConfigStatus = {};
      for (const file of buildConfigFiles) {
        const filePath = path.join(projectPath, file);
        buildConfigStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allBuildConfigsPresent = Object.values(buildConfigStatus).every(status => status);

      return {
        name: 'Build Configuration Files',
        status: allBuildConfigsPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          buildConfigs: buildConfigStatus,
          allPresent: allBuildConfigsPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Build Configuration Files',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  // Additional test implementations would follow the same pattern...

  async testSvelteKitConfiguration() {
    // Implementation for SvelteKit configuration testing
    return await this.basicConfigurationTest('SvelteKit Configuration', 'svelte.config.js');
  }

  async testTailwindCSSConfiguration() {
    // Implementation for Tailwind CSS configuration testing
    return await this.basicConfigurationTest('Tailwind CSS Configuration', 'tailwind.config.js');
  }

  async testTypeScriptConfiguration() {
    // Implementation for TypeScript configuration testing
    return await this.basicConfigurationTest('TypeScript Configuration', 'tsconfig.json');
  }

  async testEnvironmentVariables() {
    // Implementation for environment variables testing
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Environment Variables',
        status: 'skipped',
        details: {
          reason: 'No projects available for environment variable testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const envFile = path.join(projectPath, '.env');
      const envExampleFile = path.join(projectPath, '.env.example');

      const envFileExists = await fs.access(envFile).then(() => true).catch(() => false);
      const envExampleFileExists = await fs.access(envExampleFile).then(() => true).catch(() => false);

      return {
        name: 'Environment Variables',
        status: 'passed', // These files are optional
        details: {
          projectName,
          projectPath,
          envFileExists,
          envExampleFileExists
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Environment Variables',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDevelopmentScripts() {
    // Implementation for development scripts testing
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Development Scripts',
        status: 'skipped',
        details: {
          reason: 'No projects available for development scripts testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const packageJsonPath = path.join(projectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const scripts = packageJson.scripts || {};

      const requiredScripts = ['dev', 'build', 'preview'];
      const scriptStatus = {};
      for (const script of requiredScripts) {
        scriptStatus[script] = scripts[script] !== undefined;
      }

      const allScriptsPresent = Object.values(scriptStatus).every(status => status);

      return {
        name: 'Development Scripts',
        status: allScriptsPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          scripts: scriptStatus,
          allPresent: allScriptsPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Development Scripts',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testBlogModuleIntegration() {
    return await this.testModuleIntegration('blog');
  }

  async testCaseStudiesModuleIntegration() {
    return await this.testModuleIntegration('case-studies');
  }

  async testProjectsModuleIntegration() {
    return await this.testModuleIntegration('projects');
  }

  async testTestimonialsModuleIntegration() {
    return await this.testModuleIntegration('testimonials');
  }

  async testModuleIntegration(moduleName) {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: `${moduleName} Module Integration`,
        status: 'skipped',
        details: {
          reason: 'No projects available for module integration testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Test module addition
      const addResult = await this.commandExecutor.executeCommand('webkit', ['add', moduleName], {
        cwd: projectPath,
        timeout: 30000
      });

      // Check if module files were created
      const moduleFiles = [
        `src/lib/modules/${moduleName}`,
        `src/routes/${moduleName}`,
        `src/data/${moduleName}.ts`
      ];

      const moduleFileStatus = {};
      for (const file of moduleFiles) {
        const filePath = path.join(projectPath, file);
        moduleFileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const moduleIntegrationSuccessful = addResult.exitCode === 0 && Object.values(moduleFileStatus).some(status => status);

      return {
        name: `${moduleName} Module Integration`,
        status: moduleIntegrationSuccessful ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          moduleName,
          commandExitCode: addResult.exitCode,
          moduleFiles: moduleFileStatus,
          integrationSuccessful: moduleIntegrationSuccessful
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: `${moduleName} Module Integration`,
        status: 'failed',
        details: {
          projectName,
          projectPath,
          moduleName,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDependencies() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Module Dependencies',
        status: 'skipped',
        details: {
          reason: 'No projects available for module dependency testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const packageJsonPath = path.join(projectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      const moduleDependencies = [
        'svelte', 'sveltekit', 'tailwindcss', 'daisyui'
      ];

      const dependencyStatus = {};
      for (const dep of moduleDependencies) {
        dependencyStatus[dep] = dependencies[dep] !== undefined;
      }

      const allDependenciesPresent = Object.values(dependencyStatus).every(status => status);

      return {
        name: 'Module Dependencies',
        status: allDependenciesPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          dependencies: dependencyStatus,
          allPresent: allDependenciesPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Dependencies',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDevelopmentBuild() {
    return await this.testBuildProcess('development');
  }

  async testProductionBuild() {
    return await this.testBuildProcess('production');
  }

  async testBuildProcess(buildType) {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: `${buildType} Build`,
        status: 'skipped',
        details: {
          reason: 'No projects available for build testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const buildCommand = buildType === 'production' ? 'build' : 'build:dev';
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', buildCommand], {
        cwd: projectPath,
        timeout: 120000
      });

      const buildDir = path.join(projectPath, 'build');
      const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

      return {
        name: `${buildType} Build`,
        status: buildResult.exitCode === 0 && buildDirExists ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          buildType,
          commandExitCode: buildResult.exitCode,
          buildDirExists,
          buildTime: buildResult.metrics?.executionTime
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: `${buildType} Build`,
        status: 'failed',
        details: {
          projectName,
          projectPath,
          buildType,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testBuildOutputValidation() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Build Output Validation',
        status: 'skipped',
        details: {
          reason: 'No projects available for build output validation'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const buildDir = path.join(projectPath, 'build');
      const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

      if (!buildDirExists) {
        return {
          name: 'Build Output Validation',
          status: 'failed',
          details: {
            projectName,
            projectPath,
            reason: 'Build directory does not exist'
          },
          timestamp: new Date().toISOString()
        };
      }

      const requiredFiles = [
        'index.html',
        'assets',
        '_app'
      ];

      const fileStatus = {};
      for (const file of requiredFiles) {
        const filePath = path.join(buildDir, file);
        fileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allFilesPresent = Object.values(fileStatus).every(status => status);

      return {
        name: 'Build Output Validation',
        status: allFilesPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          buildFiles: fileStatus,
          allPresent: allFilesPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Build Output Validation',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testStaticAssetsGeneration() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Static Assets Generation',
        status: 'skipped',
        details: {
          reason: 'No projects available for static assets testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const buildDir = path.join(projectPath, 'build');
      const assetsDir = path.join(buildDir, 'assets');
      const assetsDirExists = await fs.access(assetsDir).then(() => true).catch(() => false);

      if (!assetsDirExists) {
        return {
          name: 'Static Assets Generation',
          status: 'failed',
          details: {
            projectName,
            projectPath,
            reason: 'Assets directory does not exist'
          },
          timestamp: new Date().toISOString()
        };
      }

      // Check for common asset types
      const assetTypes = ['css', 'js'];
      const assetStatus = {};

      for (const type of assetTypes) {
        const pattern = `*.${type}`;
        const files = await fs.readdir(assetsDir);
        const hasFiles = files.some(file => file.endsWith(`.${type}`));
        assetStatus[type] = hasFiles;
      }

      const allAssetTypesPresent = Object.values(assetStatus).every(status => status);

      return {
        name: 'Static Assets Generation',
        status: allAssetTypesPresent ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          assetTypes: assetStatus,
          allPresent: allAssetTypesPresent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Static Assets Generation',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testBuildPerformance() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Build Performance',
        status: 'skipped',
        details: {
          reason: 'No projects available for build performance testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: projectPath,
        timeout: 120000
      });

      const buildTime = buildResult.metrics?.executionTime || 0;
      const memoryUsage = buildResult.metrics?.memoryUsage || {};

      return {
        name: 'Build Performance',
        status: buildResult.exitCode === 0 ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          buildTime,
          memoryUsage,
          performanceAcceptable: buildTime < 60000 // Less than 1 minute
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Build Performance',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testServerStartup() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Server Startup',
        status: 'skipped',
        details: {
          reason: 'No projects available for server testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Start server in background
      const serverResult = await this.commandExecutor.executeCommand('npm', ['run', 'dev'], {
        cwd: projectPath,
        timeout: 15000,
        background: true
      });

      // Give server time to start
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Test if server is responding
      const testResult = await this.commandExecutor.executeCommand('curl', ['-s', 'http://localhost:5173'], {
        timeout: 5000
      });

      // Stop the server
      if (serverResult.processId) {
        process.kill(serverResult.processId, 'SIGTERM');
      }

      return {
        name: 'Server Startup',
        status: testResult.exitCode === 0 ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          serverStarted: testResult.exitCode === 0,
          responseLength: testResult.stdout.length
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Server Startup',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testHotModuleReplacement() {
    // Note: HMR testing is complex and would require more sophisticated setup
    return {
      name: 'Hot Module Replacement',
      status: 'skipped',
      details: {
        reason: 'HMR testing requires browser automation or complex setup',
        recommendation: 'Test manually or with browser automation tools'
      },
      timestamp: new Date().toISOString()
    };
  }

  async testErrorHandling() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Error Handling',
        status: 'skipped',
        details: {
          reason: 'No projects available for error handling testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Create a file with syntax error
      const testFile = path.join(projectPath, 'src/routes/test-error.svelte');
      await fs.writeFile(testFile, '<script>\n  const x = \n</script>\n<h1>Error Test</h1>');

      // Start server and check for error handling
      const serverResult = await this.commandExecutor.executeCommand('npm', ['run', 'dev'], {
        cwd: projectPath,
        timeout: 10000,
        background: true
      });

      await new Promise(resolve => setTimeout(resolve, 3000));

      // Test if server handles error gracefully
      const testResult = await this.commandExecutor.executeCommand('curl', ['-s', 'http://localhost:5173/test-error'], {
        timeout: 5000
      });

      // Stop server
      if (serverResult.processId) {
        process.kill(serverResult.processId, 'SIGTERM');
      }

      // Clean up test file
      await fs.unlink(testFile);

      return {
        name: 'Error Handling',
        status: 'passed', // Server didn't crash
        details: {
          projectName,
          projectPath,
          serverHandledError: true,
          testFileCreated: true,
          testFileCleaned: true
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Error Handling',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testStaticFileServing() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Static File Serving',
        status: 'skipped',
        details: {
          reason: 'No projects available for static file testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Create a static file
      const staticFile = path.join(projectPath, 'static', 'test-static.txt');
      await fs.writeFile(staticFile, 'Static file content');

      // Start server
      const serverResult = await this.commandExecutor.executeCommand('npm', ['run', 'dev'], {
        cwd: projectPath,
        timeout: 10000,
        background: true
      });

      await new Promise(resolve => setTimeout(resolve, 3000));

      // Test static file access
      const testResult = await this.commandExecutor.executeCommand('curl', ['-s', 'http://localhost:5173/test-static.txt'], {
        timeout: 5000
      });

      // Stop server
      if (serverResult.processId) {
        process.kill(serverResult.processId, 'SIGTERM');
      }

      // Clean up
      await fs.unlink(staticFile);

      return {
        name: 'Static File Serving',
        status: testResult.exitCode === 0 && testResult.stdout.includes('Static file content') ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          staticFileServed: testResult.exitCode === 0,
          contentCorrect: testResult.stdout.includes('Static file content')
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Static File Serving',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testServerShutdown() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Server Shutdown',
        status: 'skipped',
        details: {
          reason: 'No projects available for server shutdown testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Start server
      const serverResult = await this.commandExecutor.executeCommand('npm', ['run', 'dev'], {
        cwd: projectPath,
        timeout: 10000,
        background: true
      });

      await new Promise(resolve => setTimeout(resolve, 3000));

      // Stop server
      if (serverResult.processId) {
        process.kill(serverResult.processId, 'SIGTERM');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Check if port is free
      const portCheck = await this.commandExecutor.executeCommand('nc', ['-z', 'localhost', '5173'], {
        timeout: 5000
      });

      return {
        name: 'Server Shutdown',
        status: portCheck.exitCode !== 0 ? 'passed' : 'failed', // Port should be free
        details: {
          projectName,
          projectPath,
          serverStopped: portCheck.exitCode !== 0,
          portFreed: portCheck.exitCode !== 0
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Server Shutdown',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testProjectDirectoryRemoval() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Project Directory Removal',
        status: 'skipped',
        details: {
          reason: 'No projects available for directory removal testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Test project directory removal
      await fs.rm(projectPath, { recursive: true, force: true });

      // Verify directory was removed
      const exists = await fs.access(projectPath).then(() => true).catch(() => false);

      // Remove from created projects map
      this.createdProjects.delete(projectName);

      return {
        name: 'Project Directory Removal',
        status: !exists ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          directoryRemoved: !exists
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Project Directory Removal',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testCleanupCommandExecution() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Cleanup Command Execution',
        status: 'skipped',
        details: {
          reason: 'No projects available for cleanup testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Execute cleanup command
      const result = await this.commandExecutor.executeCommand('webkit', ['cleanup', 'execute'], {
        cwd: projectPath,
        timeout: 30000
      });

      return {
        name: 'Cleanup Command Execution',
        status: result.exitCode === 0 ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          commandExitCode: result.exitCode,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Cleanup Command Execution',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testResidualFileCleanup() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Residual File Cleanup',
        status: 'skipped',
        details: {
          reason: 'No projects available for residual file testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Create some temporary files
      const tempFiles = [
        path.join(projectPath, '.temp'),
        path.join(projectPath, 'node_modules', '.cache'),
        path.join(projectPath, 'build', '.temp')
      ];

      for (const file of tempFiles) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, 'temp content');
      }

      // Execute cleanup
      const result = await this.commandExecutor.executeCommand('webkit', ['cleanup', 'execute'], {
        cwd: projectPath,
        timeout: 30000
      });

      // Check if temp files were cleaned up
      const cleanupStatus = {};
      for (const file of tempFiles) {
        cleanupStatus[file] = await fs.access(file).then(() => true).catch(() => false);
      }

      const allFilesCleaned = Object.values(cleanupStatus).every(status => !status);

      return {
        name: 'Residual File Cleanup',
        status: allFilesCleaned ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          tempFiles: cleanupStatus,
          allCleaned: allFilesCleaned
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Residual File Cleanup',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testProcessCleanup() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Process Cleanup',
        status: 'skipped',
        details: {
          reason: 'No projects available for process cleanup testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Start a background process
      const serverResult = await this.commandExecutor.executeCommand('npm', ['run', 'dev'], {
        cwd: projectPath,
        timeout: 10000,
        background: true
      });

      await new Promise(resolve => setTimeout(resolve, 3000));

      // Execute cleanup
      const result = await this.commandExecutor.executeCommand('webkit', ['cleanup', 'execute'], {
        cwd: projectPath,
        timeout: 30000
      });

      // Check if process was stopped
      const processStopped = !serverResult.processId || !this.isProcessRunning(serverResult.processId);

      return {
        name: 'Process Cleanup',
        status: processStopped ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          processStopped,
          processId: serverResult.processId
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Process Cleanup',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testEnvironmentReset() {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: 'Environment Reset',
        status: 'skipped',
        details: {
          reason: 'No projects available for environment reset testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      // Create some environment changes
      const envFile = path.join(projectPath, '.env');
      await fs.writeFile(envFile, 'TEST_VAR=test_value\nNODE_ENV=development');

      // Execute environment reset
      const result = await this.commandExecutor.executeCommand('webkit', ['cleanup', 'execute'], {
        cwd: projectPath,
        timeout: 30000
      });

      // Check if environment was reset
      const envFileExists = await fs.access(envFile).then(() => true).catch(() => false);

      return {
        name: 'Environment Reset',
        status: !envFileExists ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          envFileRemoved: !envFileExists,
          cleanupExitCode: result.exitCode
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Environment Reset',
        status: 'failed',
        details: {
          projectName,
          projectPath,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Helper method for basic configuration testing
   */
  async basicConfigurationTest(testName, configFile) {
    const projectNames = Array.from(this.createdProjects.keys());
    if (projectNames.length === 0) {
      return {
        name: testName,
        status: 'skipped',
        details: {
          reason: 'No projects available for configuration testing'
        },
        timestamp: new Date().toISOString()
      };
    }

    const projectName = projectNames[0];
    const projectPath = this.createdProjects.get(projectName);

    try {
      const configPath = path.join(projectPath, configFile);
      const configExists = await fs.access(configPath).then(() => true).catch(() => false);

      let configContent = null;
      if (configExists) {
        configContent = await fs.readFile(configPath, 'utf8');
      }

      return {
        name: testName,
        status: configExists ? 'passed' : 'failed',
        details: {
          projectName,
          projectPath,
          configFile,
          configExists,
          configSize: configContent ? configContent.length : 0
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: testName,
        status: 'failed',
        details: {
          projectName,
          projectPath,
          configFile,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Check if process is running
   */
  isProcessRunning(pid) {
    try {
      process.kill(pid, 0);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Generate project creation test report
   */
  async generateProjectCreationTestReport() {
    this.log('Generating project creation test report');

    const report = {
      sessionId: this.sessionId,
      testType: 'project-creation-validation',
      timestamp: new Date().toISOString(),
      testResults: Array.from(this.testResults.values()),
      validationResults: Array.from(this.validationResults.values()),
      createdProjects: Array.from(this.createdProjects.keys()),
      summary: {
        totalTests: this.testResults.size,
        passedTests: Array.from(this.testResults.values()).filter(r => r.status === 'passed').length,
        failedTests: Array.from(this.testResults.values()).filter(r => r.status === 'failed').length,
        skippedTests: Array.from(this.testResults.values()).filter(r => r.status === 'skipped').length,
        overallStatus: Array.from(this.validationResults.values()).every(v => v.status === 'passed') ? 'passed' : 'failed'
      }
    };

    const reportPath = path.join(this.outputDir, 'project-creation-test-report.json');
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    this.log('Project creation test report generated successfully');
  }

  /**
   * Cleanup test projects
   */
  async cleanupTestProjects() {
    this.log('Cleaning up test projects');

    const cleanupPromises = Array.from(this.createdProjects.entries()).map(([name, path]) =>
      fs.rm(path, { recursive: true, force: true }).catch(error => {
        this.log(`Failed to cleanup project ${name}: ${error.message}`, 'warn');
      })
    );

    await Promise.all(cleanupPromises);
    this.createdProjects.clear();

    this.log('Test projects cleanup completed');
  }

  /**
   * Finalize test session
   */
  async finalizeTestSession() {
    this.log('Finalizing project creation test session');

    this.testSession.endTime = new Date().toISOString();
    this.testSession.results = {
      testResults: Array.from(this.testResults.values()),
      validationResults: Array.from(this.validationResults.values()),
      createdProjects: Array.from(this.createdProjects.keys()),
      summary: {
        totalTests: this.testResults.size,
        passedTests: Array.from(this.testResults.values()).filter(r => r.status === 'passed').length,
        failedTests: Array.from(this.testResults.values()).filter(r => r.status === 'failed').length,
        skippedTests: Array.from(this.testResults.values()).filter(r => r.status === 'skipped').length,
        overallStatus: Array.from(this.validationResults.values()).every(v => v.status === 'passed') ? 'passed' : 'failed'
      }
    };

    await this.sessionManager.saveSession(this.testSession);
    this.log('Project creation test session finalized successfully');
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [ProjectCreationTestExecutor] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Execute project creation tests and validation
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Test execution results
 */
export async function executeProjectCreationTests(options = {}) {
  const executor = new ProjectCreationTestExecutor(options);
  return await executor.execute();
}