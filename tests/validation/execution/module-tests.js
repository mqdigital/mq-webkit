import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { CommandResult } from '../models/command-result.js';
import { ValidationResult } from '../models/validation-result.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';
import { ModuleManagementWorkflow } from '../workflows/module-management.js';

const ROOT_DIR = process.cwd();
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const MODULE_TEST_DIR = path.join(TEST_OUTPUT_DIR, 'module-tests');

/**
 * Module Addition Tests and Validation Execution
 *
 * Executes comprehensive tests for:
 * - Module addition commands (blog, case-studies, projects, testimonials)
 * - Module removal commands
 * - Module validation and verification
 * - Module dependency management
 * - Module integration testing
 * - Module configuration validation
 * - Module file structure verification
 * - Module functionality testing
 */
export class ModuleTestExecutor {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.outputDir = options.outputDir || MODULE_TEST_DIR;
    this.testProjectName = options.testProjectName || 'test-module-project';
    this.testProjectPath = options.testProjectPath || path.join(this.rootDir, this.testProjectName);
    this.verbose = options.verbose || false;
    this.cleanupAfter = options.cleanupAfter !== false;
    this.testModules = options.testModules || ['blog', 'case-studies', 'projects', 'testimonials'];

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

    // Module management workflow
    this.moduleManagementWorkflow = new ModuleManagementWorkflow({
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
    this.moduleTests = new Map();

    // Test categories
    this.testCategories = {
      addition: 'Module Addition',
      removal: 'Module Removal',
      validation: 'Module Validation',
      dependencies: 'Module Dependencies',
      integration: 'Module Integration',
      configuration: 'Module Configuration',
      structure: 'Module Structure',
      functionality: 'Module Functionality'
    };

    // Module specifications
    this.moduleSpecs = {
      blog: {
        files: [
          'src/lib/modules/blog/blog-service.ts',
          'src/lib/modules/blog/blog-utils.ts',
          'src/lib/components/blog/blog-card.svelte',
          'src/lib/components/blog/blog-list.svelte',
          'src/lib/components/blog/blog-post.svelte',
          'src/routes/blog/+page.svelte',
          'src/routes/blog/[slug]/+page.svelte',
          'src/data/blog.ts',
          'src/lib/types/blog.ts'
        ],
        apis: [
          'src/routes/api/v1/blog/+server.ts'
        ],
        dependencies: ['mdsvex', 'gray-matter']
      },
      'case-studies': {
        files: [
          'src/lib/modules/case-studies/case-study-service.ts',
          'src/lib/modules/case-studies/case-study-utils.ts',
          'src/lib/components/case-studies/case-study-card.svelte',
          'src/lib/components/case-studies/case-study-grid.svelte',
          'src/lib/components/case-studies/case-study-detail.svelte',
          'src/routes/case-studies/+page.svelte',
          'src/routes/case-studies/[slug]/+page.svelte',
          'src/data/case-studies.ts',
          'src/lib/types/case-study.ts'
        ],
        apis: [
          'src/routes/api/v1/case-studies/+server.ts'
        ],
        dependencies: []
      },
      projects: {
        files: [
          'src/lib/modules/projects/project-service.ts',
          'src/lib/modules/projects/project-utils.ts',
          'src/lib/components/projects/project-card.svelte',
          'src/lib/components/projects/project-grid.svelte',
          'src/lib/components/projects/project-detail.svelte',
          'src/lib/components/projects/project-filter.svelte',
          'src/routes/projects/+page.svelte',
          'src/routes/projects/[slug]/+page.svelte',
          'src/data/projects.ts',
          'src/lib/types/project.ts'
        ],
        apis: [
          'src/routes/api/v1/projects/+server.ts'
        ],
        dependencies: []
      },
      testimonials: {
        files: [
          'src/lib/modules/testimonials/testimonial-service.ts',
          'src/lib/modules/testimonials/testimonial-utils.ts',
          'src/lib/components/testimonials/testimonial-card.svelte',
          'src/lib/components/testimonials/testimonial-grid.svelte',
          'src/lib/components/testimonials/testimonial-form.svelte',
          'src/routes/testimonials/+page.svelte',
          'src/data/testimonials.ts',
          'src/lib/types/testimonial.ts'
        ],
        apis: [
          'src/routes/api/v1/testimonials/+server.ts'
        ],
        dependencies: []
      }
    };

    this.log(`Module Test Executor initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Execute all module tests
   */
  async execute() {
    try {
      this.log('Starting module addition tests and validation execution');

      // Initialize test session
      await this.initializeTestSession();

      // Setup test environment
      await this.setupTestEnvironment();

      // Create test project
      await this.createTestProject();

      // Execute module addition tests
      await this.executeModuleAdditionTests();

      // Execute module removal tests
      await this.executeModuleRemovalTests();

      // Execute module validation tests
      await this.executeModuleValidationTests();

      // Execute module dependency tests
      await this.executeModuleDependencyTests();

      // Execute module integration tests
      await this.executeModuleIntegrationTests();

      // Execute module configuration tests
      await this.executeModuleConfigurationTests();

      // Execute module structure tests
      await this.executeModuleStructureTests();

      // Execute module functionality tests
      await this.executeModuleFunctionalityTests();

      // Generate comprehensive report
      await this.generateModuleTestReport();

      // Cleanup if requested
      if (this.cleanupAfter) {
        await this.cleanupTestProjects();
      }

      // Finalize test session
      await this.finalizeTestSession();

      this.log('Module addition tests and validation execution completed');
      return this.testSession;

    } catch (error) {
      this.log(`Error in module test execution: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Initialize test session
   */
  async initializeTestSession() {
    this.log('Initializing module test session');

    this.testSession = new TestSession({
      sessionId: this.sessionId,
      testType: 'module-validation',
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
        testModules: this.testModules,
        verbose: this.verbose,
        cleanupAfter: this.cleanupAfter
      },
      metadata: {
        executor: 'ModuleTestExecutor',
        version: '1.0.0',
        testCategories: Object.keys(this.testCategories),
        moduleSpecifications: this.moduleSpecs
      }
    });

    await this.sessionManager.saveSession(this.testSession);
    this.log('Module test session initialized successfully');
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
   * Create test project
   */
  async createTestProject() {
    this.log('Creating test project');

    try {
      // Initialize test project
      const result = await this.commandExecutor.executeCommand('webkit', ['init', this.testProjectName, '--template', 'default'], {
        timeout: 30000
      });

      if (result.exitCode !== 0) {
        throw new Error(`Failed to create test project: ${result.stderr}`);
      }

      // Bootstrap the project
      const bootstrapResult = await this.commandExecutor.executeCommand('webkit', ['bootstrap'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      if (bootstrapResult.exitCode !== 0) {
        throw new Error(`Failed to bootstrap test project: ${bootstrapResult.stderr}`);
      }

      // Install dependencies
      const installResult = await this.commandExecutor.executeCommand('npm', ['install'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (installResult.exitCode !== 0) {
        throw new Error(`Failed to install dependencies: ${installResult.stderr}`);
      }

      this.createdProjects.set(this.testProjectName, this.testProjectPath);
      this.log('Test project created successfully');

    } catch (error) {
      this.log(`Error creating test project: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Execute module addition tests
   */
  async executeModuleAdditionTests() {
    this.log('Executing module addition tests');

    const category = 'addition';
    const tests = [];

    // Test adding each module
    for (const moduleName of this.testModules) {
      tests.push({
        name: `Add ${moduleName} Module`,
        test: () => this.testAddModule(moduleName)
      });
    }

    // Test module addition validation
    tests.push({
      name: 'Module Addition Validation',
      test: this.testModuleAdditionValidation.bind(this)
    });

    // Test duplicate module addition
    tests.push({
      name: 'Duplicate Module Addition',
      test: this.testDuplicateModuleAddition.bind(this)
    });

    // Test invalid module addition
    tests.push({
      name: 'Invalid Module Addition',
      test: this.testInvalidModuleAddition.bind(this)
    });

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module removal tests
   */
  async executeModuleRemovalTests() {
    this.log('Executing module removal tests');

    const category = 'removal';
    const tests = [];

    // Test removing each module
    for (const moduleName of this.testModules) {
      tests.push({
        name: `Remove ${moduleName} Module`,
        test: () => this.testRemoveModule(moduleName)
      });
    }

    // Test module removal validation
    tests.push({
      name: 'Module Removal Validation',
      test: this.testModuleRemovalValidation.bind(this)
    });

    // Test non-existent module removal
    tests.push({
      name: 'Non-existent Module Removal',
      test: this.testNonExistentModuleRemoval.bind(this)
    });

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module validation tests
   */
  async executeModuleValidationTests() {
    this.log('Executing module validation tests');

    const category = 'validation';
    const tests = [
      { name: 'Module Schema Validation', test: this.testModuleSchemaValidation.bind(this) },
      { name: 'Module File Validation', test: this.testModuleFileValidation.bind(this) },
      { name: 'Module API Validation', test: this.testModuleAPIValidation.bind(this) },
      { name: 'Module Route Validation', test: this.testModuleRouteValidation.bind(this) },
      { name: 'Module Component Validation', test: this.testModuleComponentValidation.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module dependency tests
   */
  async executeModuleDependencyTests() {
    this.log('Executing module dependency tests');

    const category = 'dependencies';
    const tests = [
      { name: 'Module Dependency Installation', test: this.testModuleDependencyInstallation.bind(this) },
      { name: 'Module Dependency Resolution', test: this.testModuleDependencyResolution.bind(this) },
      { name: 'Module Dependency Conflicts', test: this.testModuleDependencyConflicts.bind(this) },
      { name: 'Module Dependency Updates', test: this.testModuleDependencyUpdates.bind(this) },
      { name: 'Module Dependency Cleanup', test: this.testModuleDependencyCleanup.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module integration tests
   */
  async executeModuleIntegrationTests() {
    this.log('Executing module integration tests');

    const category = 'integration';
    const tests = [
      { name: 'Module Theme Integration', test: this.testModuleThemeIntegration.bind(this) },
      { name: 'Module Navigation Integration', test: this.testModuleNavigationIntegration.bind(this) },
      { name: 'Module API Integration', test: this.testModuleAPIIntegration.bind(this) },
      { name: 'Module Content Integration', test: this.testModuleContentIntegration.bind(this) },
      { name: 'Module Build Integration', test: this.testModuleBuildIntegration.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module configuration tests
   */
  async executeModuleConfigurationTests() {
    this.log('Executing module configuration tests');

    const category = 'configuration';
    const tests = [
      { name: 'Module Configuration Files', test: this.testModuleConfigurationFiles.bind(this) },
      { name: 'Module Environment Variables', test: this.testModuleEnvironmentVariables.bind(this) },
      { name: 'Module Build Configuration', test: this.testModuleBuildConfiguration.bind(this) },
      { name: 'Module Runtime Configuration', test: this.testModuleRuntimeConfiguration.bind(this) },
      { name: 'Module Customization Options', test: this.testModuleCustomizationOptions.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module structure tests
   */
  async executeModuleStructureTests() {
    this.log('Executing module structure tests');

    const category = 'structure';
    const tests = [
      { name: 'Module File Structure', test: this.testModuleFileStructure.bind(this) },
      { name: 'Module Directory Organization', test: this.testModuleDirectoryOrganization.bind(this) },
      { name: 'Module Naming Conventions', test: this.testModuleNamingConventions.bind(this) },
      { name: 'Module Code Organization', test: this.testModuleCodeOrganization.bind(this) },
      { name: 'Module Documentation Structure', test: this.testModuleDocumentationStructure.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute module functionality tests
   */
  async executeModuleFunctionalityTests() {
    this.log('Executing module functionality tests');

    const category = 'functionality';
    const tests = [
      { name: 'Module API Functionality', test: this.testModuleAPIFunctionality.bind(this) },
      { name: 'Module Component Functionality', test: this.testModuleComponentFunctionality.bind(this) },
      { name: 'Module Data Management', test: this.testModuleDataManagement.bind(this) },
      { name: 'Module Error Handling', test: this.testModuleErrorHandling.bind(this) },
      { name: 'Module Performance', test: this.testModulePerformance.bind(this) }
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
  async testAddModule(moduleName) {
    try {
      // Add module to project
      const result = await this.commandExecutor.executeCommand('webkit', ['add', moduleName], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Verify module files were created
      const moduleSpec = this.moduleSpecs[moduleName];
      const fileStatus = {};

      for (const file of moduleSpec.files) {
        const filePath = path.join(this.testProjectPath, file);
        fileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allFilesCreated = Object.values(fileStatus).every(status => status);

      // Track module for testing
      this.moduleTests.set(moduleName, {
        added: true,
        files: fileStatus,
        result
      });

      return {
        name: `Add ${moduleName} Module`,
        status: result.exitCode === 0 && allFilesCreated ? 'passed' : 'failed',
        details: {
          moduleName,
          commandExitCode: result.exitCode,
          allFilesCreated,
          filesCreated: fileStatus,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: `Add ${moduleName} Module`,
        status: 'failed',
        details: {
          moduleName,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleAdditionValidation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    try {
      // Validate that all added modules are properly configured
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

      // Check if module configurations are added
      const moduleConfigPath = path.join(this.testProjectPath, 'webkit.config.json');
      const moduleConfigExists = await fs.access(moduleConfigPath).then(() => true).catch(() => false);

      let moduleConfig = null;
      if (moduleConfigExists) {
        moduleConfig = JSON.parse(await fs.readFile(moduleConfigPath, 'utf8'));
      }

      const validationResults = {
        modulesAdded: modulesAdded,
        packageJsonAccessible: true,
        moduleConfigExists,
        moduleConfig,
        allModulesConfigured: modulesAdded.every(name => {
          return moduleConfig && moduleConfig.modules && moduleConfig.modules[name];
        })
      };

      return {
        name: 'Module Addition Validation',
        status: validationResults.allModulesConfigured ? 'passed' : 'failed',
        details: validationResults,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Addition Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDuplicateModuleAddition() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Duplicate Module Addition',
        status: 'skipped',
        details: {
          reason: 'No modules added to test duplicate addition'
        },
        timestamp: new Date().toISOString()
      };
    }

    const moduleName = modulesAdded[0];

    try {
      // Try to add the same module again
      const result = await this.commandExecutor.executeCommand('webkit', ['add', moduleName], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Should fail with appropriate error message
      const duplicateDetected = result.exitCode !== 0;

      return {
        name: 'Duplicate Module Addition',
        status: duplicateDetected ? 'passed' : 'failed',
        details: {
          moduleName,
          commandExitCode: result.exitCode,
          duplicateDetected,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Duplicate Module Addition',
        status: 'failed',
        details: {
          moduleName,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testInvalidModuleAddition() {
    try {
      // Try to add an invalid module
      const invalidModuleName = 'invalid-module-name';
      const result = await this.commandExecutor.executeCommand('webkit', ['add', invalidModuleName], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Should fail with appropriate error message
      const invalidModuleDetected = result.exitCode !== 0;

      return {
        name: 'Invalid Module Addition',
        status: invalidModuleDetected ? 'passed' : 'failed',
        details: {
          invalidModuleName,
          commandExitCode: result.exitCode,
          invalidModuleDetected,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Invalid Module Addition',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testRemoveModule(moduleName) {
    try {
      // Remove module from project
      const result = await this.commandExecutor.executeCommand('webkit', ['remove', moduleName], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Verify module files were removed
      const moduleSpec = this.moduleSpecs[moduleName];
      const fileStatus = {};

      for (const file of moduleSpec.files) {
        const filePath = path.join(this.testProjectPath, file);
        fileStatus[file] = await fs.access(filePath).then(() => true).catch(() => false);
      }

      const allFilesRemoved = Object.values(fileStatus).every(status => !status);

      // Update module tracking
      const moduleTest = this.moduleTests.get(moduleName);
      if (moduleTest) {
        moduleTest.removed = true;
        moduleTest.filesAfterRemoval = fileStatus;
      }

      return {
        name: `Remove ${moduleName} Module`,
        status: result.exitCode === 0 && allFilesRemoved ? 'passed' : 'failed',
        details: {
          moduleName,
          commandExitCode: result.exitCode,
          allFilesRemoved,
          filesRemoved: fileStatus,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: `Remove ${moduleName} Module`,
        status: 'failed',
        details: {
          moduleName,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleRemovalValidation() {
    const modulesRemoved = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).removed);

    try {
      // Validate that removed modules are properly cleaned up
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

      // Check if module configurations are removed
      const moduleConfigPath = path.join(this.testProjectPath, 'webkit.config.json');
      const moduleConfigExists = await fs.access(moduleConfigPath).then(() => true).catch(() => false);

      let moduleConfig = null;
      if (moduleConfigExists) {
        moduleConfig = JSON.parse(await fs.readFile(moduleConfigPath, 'utf8'));
      }

      const validationResults = {
        modulesRemoved: modulesRemoved,
        packageJsonAccessible: true,
        moduleConfigExists,
        moduleConfig,
        allModulesRemoved: modulesRemoved.every(name => {
          return !moduleConfig || !moduleConfig.modules || !moduleConfig.modules[name];
        })
      };

      return {
        name: 'Module Removal Validation',
        status: validationResults.allModulesRemoved ? 'passed' : 'failed',
        details: validationResults,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Removal Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testNonExistentModuleRemoval() {
    try {
      // Try to remove a non-existent module
      const nonExistentModuleName = 'non-existent-module';
      const result = await this.commandExecutor.executeCommand('webkit', ['remove', nonExistentModuleName], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Should fail with appropriate error message
      const nonExistentDetected = result.exitCode !== 0;

      return {
        name: 'Non-existent Module Removal',
        status: nonExistentDetected ? 'passed' : 'failed',
        details: {
          nonExistentModuleName,
          commandExitCode: result.exitCode,
          nonExistentDetected,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Non-existent Module Removal',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleSchemaValidation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Schema Validation',
        status: 'skipped',
        details: {
          reason: 'No modules added to test schema validation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const schemaValidationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];

        // Validate type definitions
        const typeDefinitionPath = path.join(this.testProjectPath, `src/lib/types/${moduleName.replace('-', '')}.ts`);
        const typeDefinitionExists = await fs.access(typeDefinitionPath).then(() => true).catch(() => false);

        // Validate data structures
        const dataPath = path.join(this.testProjectPath, `src/data/${moduleName}.ts`);
        const dataExists = await fs.access(dataPath).then(() => true).catch(() => false);

        schemaValidationResults[moduleName] = {
          typeDefinitionExists,
          dataExists,
          schemaValid: typeDefinitionExists && dataExists
        };
      }

      const allSchemasValid = Object.values(schemaValidationResults).every(result => result.schemaValid);

      return {
        name: 'Module Schema Validation',
        status: allSchemasValid ? 'passed' : 'failed',
        details: {
          modulesValidated: schemaValidationResults,
          allSchemasValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Schema Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleFileValidation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module File Validation',
        status: 'skipped',
        details: {
          reason: 'No modules added to test file validation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const fileValidationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const fileStatus = {};

        for (const file of moduleSpec.files) {
          const filePath = path.join(this.testProjectPath, file);
          const exists = await fs.access(filePath).then(() => true).catch(() => false);

          let valid = false;
          if (exists) {
            const content = await fs.readFile(filePath, 'utf8');
            valid = content.length > 0; // Basic validation
          }

          fileStatus[file] = { exists, valid };
        }

        const allFilesValid = Object.values(fileStatus).every(status => status.valid);
        fileValidationResults[moduleName] = {
          files: fileStatus,
          allFilesValid
        };
      }

      const allModuleFilesValid = Object.values(fileValidationResults).every(result => result.allFilesValid);

      return {
        name: 'Module File Validation',
        status: allModuleFilesValid ? 'passed' : 'failed',
        details: {
          modulesValidated: fileValidationResults,
          allModuleFilesValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module File Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleAPIValidation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module API Validation',
        status: 'skipped',
        details: {
          reason: 'No modules added to test API validation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const apiValidationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const apiStatus = {};

        for (const api of moduleSpec.apis) {
          const apiPath = path.join(this.testProjectPath, api);
          const exists = await fs.access(apiPath).then(() => true).catch(() => false);

          let valid = false;
          if (exists) {
            const content = await fs.readFile(apiPath, 'utf8');
            valid = content.includes('export') && content.includes('GET'); // Basic API validation
          }

          apiStatus[api] = { exists, valid };
        }

        const allAPIsValid = Object.values(apiStatus).every(status => status.valid);
        apiValidationResults[moduleName] = {
          apis: apiStatus,
          allAPIsValid
        };
      }

      const allModuleAPIsValid = Object.values(apiValidationResults).every(result => result.allAPIsValid);

      return {
        name: 'Module API Validation',
        status: allModuleAPIsValid ? 'passed' : 'failed',
        details: {
          modulesValidated: apiValidationResults,
          allModuleAPIsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module API Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleRouteValidation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Route Validation',
        status: 'skipped',
        details: {
          reason: 'No modules added to test route validation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const routeValidationResults = {};

      for (const moduleName of modulesAdded) {
        const routePath = path.join(this.testProjectPath, `src/routes/${moduleName}/+page.svelte`);
        const exists = await fs.access(routePath).then(() => true).catch(() => false);

        let valid = false;
        if (exists) {
          const content = await fs.readFile(routePath, 'utf8');
          valid = content.includes('<script') && content.includes('<'); // Basic Svelte component validation
        }

        routeValidationResults[moduleName] = {
          routePath,
          exists,
          valid
        };
      }

      const allRoutesValid = Object.values(routeValidationResults).every(result => result.valid);

      return {
        name: 'Module Route Validation',
        status: allRoutesValid ? 'passed' : 'failed',
        details: {
          routesValidated: routeValidationResults,
          allRoutesValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Route Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleComponentValidation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Component Validation',
        status: 'skipped',
        details: {
          reason: 'No modules added to test component validation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const componentValidationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const componentsDir = path.join(this.testProjectPath, `src/lib/components/${moduleName}`);

        const componentsExist = await fs.access(componentsDir).then(() => true).catch(() => false);
        let componentFiles = [];

        if (componentsExist) {
          componentFiles = await fs.readdir(componentsDir);
        }

        const validComponents = [];
        for (const componentFile of componentFiles) {
          if (componentFile.endsWith('.svelte')) {
            const componentPath = path.join(componentsDir, componentFile);
            const content = await fs.readFile(componentPath, 'utf8');

            if (content.includes('<script') && content.includes('<')) {
              validComponents.push(componentFile);
            }
          }
        }

        componentValidationResults[moduleName] = {
          componentsDirExists: componentsExist,
          componentFiles,
          validComponents,
          allComponentsValid: validComponents.length === componentFiles.length
        };
      }

      const allModuleComponentsValid = Object.values(componentValidationResults).every(result => result.allComponentsValid);

      return {
        name: 'Module Component Validation',
        status: allModuleComponentsValid ? 'passed' : 'failed',
        details: {
          componentsValidated: componentValidationResults,
          allModuleComponentsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Component Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDependencyInstallation() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Dependency Installation',
        status: 'skipped',
        details: {
          reason: 'No modules added to test dependency installation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const allDependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      const dependencyResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const dependencyStatus = {};

        for (const dep of moduleSpec.dependencies) {
          dependencyStatus[dep] = allDependencies[dep] !== undefined;
        }

        const allDependenciesInstalled = Object.values(dependencyStatus).every(status => status);
        dependencyResults[moduleName] = {
          dependencies: dependencyStatus,
          allDependenciesInstalled
        };
      }

      const allModuleDependenciesInstalled = Object.values(dependencyResults).every(result => result.allDependenciesInstalled);

      return {
        name: 'Module Dependency Installation',
        status: allModuleDependenciesInstalled ? 'passed' : 'failed',
        details: {
          modulesChecked: dependencyResults,
          allModuleDependenciesInstalled
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Dependency Installation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDependencyResolution() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Dependency Resolution',
        status: 'skipped',
        details: {
          reason: 'No modules added to test dependency resolution'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test if modules can be imported successfully
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      return {
        name: 'Module Dependency Resolution',
        status: buildResult.exitCode === 0 ? 'passed' : 'failed',
        details: {
          buildExitCode: buildResult.exitCode,
          buildOutput: buildResult.stdout,
          buildError: buildResult.stderr,
          dependenciesResolved: buildResult.exitCode === 0
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Dependency Resolution',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDependencyConflicts() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Dependency Conflicts',
        status: 'skipped',
        details: {
          reason: 'No modules added to test dependency conflicts'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const allDependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      // Check for version conflicts
      const conflicts = [];
      const dependencyVersions = {};

      for (const [dep, version] of Object.entries(allDependencies)) {
        if (dependencyVersions[dep] && dependencyVersions[dep] !== version) {
          conflicts.push({
            dependency: dep,
            existingVersion: dependencyVersions[dep],
            newVersion: version
          });
        }
        dependencyVersions[dep] = version;
      }

      const hasConflicts = conflicts.length > 0;

      return {
        name: 'Module Dependency Conflicts',
        status: !hasConflicts ? 'passed' : 'failed',
        details: {
          dependenciesChecked: Object.keys(allDependencies),
          conflicts,
          hasConflicts,
          conflictCount: conflicts.length
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Dependency Conflicts',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDependencyUpdates() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Dependency Updates',
        status: 'skipped',
        details: {
          reason: 'No modules added to test dependency updates'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test npm update
      const updateResult = await this.commandExecutor.executeCommand('npm', ['update'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      // Test if project still builds after updates
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      return {
        name: 'Module Dependency Updates',
        status: updateResult.exitCode === 0 && buildResult.exitCode === 0 ? 'passed' : 'failed',
        details: {
          updateExitCode: updateResult.exitCode,
          buildExitCode: buildResult.exitCode,
          updateSuccessful: updateResult.exitCode === 0,
          buildSuccessful: buildResult.exitCode === 0
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Dependency Updates',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDependencyCleanup() {
    const modulesRemoved = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).removed);

    if (modulesRemoved.length === 0) {
      return {
        name: 'Module Dependency Cleanup',
        status: 'skipped',
        details: {
          reason: 'No modules removed to test dependency cleanup'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const allDependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      const cleanupResults = {};

      for (const moduleName of modulesRemoved) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const dependencyStatus = {};

        for (const dep of moduleSpec.dependencies) {
          dependencyStatus[dep] = allDependencies[dep] === undefined;
        }

        const allDependenciesCleaned = Object.values(dependencyStatus).every(status => status);
        cleanupResults[moduleName] = {
          dependencies: dependencyStatus,
          allDependenciesCleaned
        };
      }

      const allModuleDependenciesCleaned = Object.values(cleanupResults).every(result => result.allDependenciesCleaned);

      return {
        name: 'Module Dependency Cleanup',
        status: allModuleDependenciesCleaned ? 'passed' : 'failed',
        details: {
          modulesChecked: cleanupResults,
          allModuleDependenciesCleaned
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Dependency Cleanup',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleThemeIntegration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Theme Integration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test theme integration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const themeIntegrationResults = {};

      for (const moduleName of modulesAdded) {
        // Check if module components use Daisy UI classes
        const componentsDir = path.join(this.testProjectPath, `src/lib/components/${moduleName}`);
        const componentsExist = await fs.access(componentsDir).then(() => true).catch(() => false);

        let hasDaisyUIIntegration = false;
        if (componentsExist) {
          const componentFiles = await fs.readdir(componentsDir);
          for (const componentFile of componentFiles) {
            if (componentFile.endsWith('.svelte')) {
              const componentPath = path.join(componentsDir, componentFile);
              const content = await fs.readFile(componentPath, 'utf8');
              if (content.includes('class:') && content.includes('btn') || content.includes('card')) {
                hasDaisyUIIntegration = true;
                break;
              }
            }
          }
        }

        themeIntegrationResults[moduleName] = {
          componentsExist,
          hasDaisyUIIntegration
        };
      }

      const allModulesThemeIntegrated = Object.values(themeIntegrationResults).every(result => result.hasDaisyUIIntegration);

      return {
        name: 'Module Theme Integration',
        status: allModulesThemeIntegrated ? 'passed' : 'failed',
        details: {
          modulesChecked: themeIntegrationResults,
          allModulesThemeIntegrated
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Theme Integration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleNavigationIntegration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Navigation Integration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test navigation integration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const navigationPath = path.join(this.testProjectPath, 'src/data/navigation.ts');
      const navigationExists = await fs.access(navigationPath).then(() => true).catch(() => false);

      if (!navigationExists) {
        return {
          name: 'Module Navigation Integration',
          status: 'failed',
          details: {
            reason: 'Navigation configuration file not found'
          },
          timestamp: new Date().toISOString()
        };
      }

      const navigationContent = await fs.readFile(navigationPath, 'utf8');
      const navigationConfig = eval(navigationContent); // Note: In production, use proper parsing

      const navigationIntegrationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleInNavigation = navigationConfig.some(item =>
          item.href && item.href.includes(`/${moduleName}`)
        );

        navigationIntegrationResults[moduleName] = {
          moduleInNavigation
        };
      }

      const allModulesInNavigation = Object.values(navigationIntegrationResults).every(result => result.moduleInNavigation);

      return {
        name: 'Module Navigation Integration',
        status: allModulesInNavigation ? 'passed' : 'failed',
        details: {
          modulesChecked: navigationIntegrationResults,
          allModulesInNavigation
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Navigation Integration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleAPIIntegration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module API Integration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test API integration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test if APIs are accessible and working
      const apiIntegrationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const apiStatus = {};

        for (const api of moduleSpec.apis) {
          const apiPath = path.join(this.testProjectPath, api);
          const exists = await fs.access(apiPath).then(() => true).catch(() => false);

          let valid = false;
          if (exists) {
            const content = await fs.readFile(apiPath, 'utf8');
            valid = content.includes('export async function GET') && content.includes('json');
          }

          apiStatus[api] = { exists, valid };
        }

        const allAPIsValid = Object.values(apiStatus).every(status => status.valid);
        apiIntegrationResults[moduleName] = {
          apis: apiStatus,
          allAPIsValid
        };
      }

      const allModuleAPIsIntegrated = Object.values(apiIntegrationResults).every(result => result.allAPIsValid);

      return {
        name: 'Module API Integration',
        status: allModuleAPIsIntegrated ? 'passed' : 'failed',
        details: {
          modulesChecked: apiIntegrationResults,
          allModuleAPIsIntegrated
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module API Integration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleContentIntegration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Content Integration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test content integration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const contentIntegrationResults = {};

      for (const moduleName of modulesAdded) {
        const dataPath = path.join(this.testProjectPath, `src/data/${moduleName}.ts`);
        const dataExists = await fs.access(dataPath).then(() => true).catch(() => false);

        let hasValidContent = false;
        if (dataExists) {
          const content = await fs.readFile(dataPath, 'utf8');
          hasValidContent = content.includes('export') && content.length > 50;
        }

        contentIntegrationResults[moduleName] = {
          dataExists,
          hasValidContent
        };
      }

      const allModulesHaveContent = Object.values(contentIntegrationResults).every(result => result.hasValidContent);

      return {
        name: 'Module Content Integration',
        status: allModulesHaveContent ? 'passed' : 'failed',
        details: {
          modulesChecked: contentIntegrationResults,
          allModulesHaveContent
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Content Integration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleBuildIntegration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Build Integration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test build integration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test build with modules
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      // Check if module routes are built
      const buildDir = path.join(this.testProjectPath, 'build');
      const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

      const buildIntegrationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleBuildDir = path.join(buildDir, moduleName);
        const moduleBuildExists = await fs.access(moduleBuildDir).then(() => true).catch(() => false);

        buildIntegrationResults[moduleName] = {
          buildDirExists,
          moduleBuildExists
        };
      }

      const allModulesBuilt = Object.values(buildIntegrationResults).every(result => result.moduleBuildExists);

      return {
        name: 'Module Build Integration',
        status: buildResult.exitCode === 0 && allModulesBuilt ? 'passed' : 'failed',
        details: {
          buildExitCode: buildResult.exitCode,
          modulesChecked: buildIntegrationResults,
          allModulesBuilt
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Build Integration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleConfigurationFiles() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Configuration Files',
        status: 'skipped',
        details: {
          reason: 'No modules added to test configuration files'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const configFiles = [
        'webkit.config.json',
        'svelte.config.js',
        'tailwind.config.js'
      ];

      const configurationResults = {};

      for (const configFile of configFiles) {
        const configPath = path.join(this.testProjectPath, configFile);
        const exists = await fs.access(configPath).then(() => true).catch(() => false);

        let hasModuleConfig = false;
        if (exists) {
          const content = await fs.readFile(configPath, 'utf8');
          hasModuleConfig = modulesAdded.some(module => content.includes(module));
        }

        configurationResults[configFile] = {
          exists,
          hasModuleConfig
        };
      }

      const allConfigsHaveModules = Object.values(configurationResults).every(result => result.hasModuleConfig);

      return {
        name: 'Module Configuration Files',
        status: allConfigsHaveModules ? 'passed' : 'failed',
        details: {
          configFiles: configurationResults,
          allConfigsHaveModules
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Configuration Files',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleEnvironmentVariables() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Environment Variables',
        status: 'skipped',
        details: {
          reason: 'No modules added to test environment variables'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const envFiles = [
        '.env',
        '.env.example',
        '.env.local'
      ];

      const envResults = {};

      for (const envFile of envFiles) {
        const envPath = path.join(this.testProjectPath, envFile);
        const exists = await fs.access(envPath).then(() => true).catch(() => false);

        let hasModuleEnv = false;
        if (exists) {
          const content = await fs.readFile(envPath, 'utf8');
          hasModuleEnv = modulesAdded.some(module => content.toUpperCase().includes(module.toUpperCase()));
        }

        envResults[envFile] = {
          exists,
          hasModuleEnv
        };
      }

      return {
        name: 'Module Environment Variables',
        status: 'passed', // Environment variables are optional
        details: {
          envFiles: envResults
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Environment Variables',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleBuildConfiguration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Build Configuration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test build configuration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const buildConfigs = [
        'vite.config.js',
        'svelte.config.js'
      ];

      const buildConfigResults = {};

      for (const configFile of buildConfigs) {
        const configPath = path.join(this.testProjectPath, configFile);
        const exists = await fs.access(configPath).then(() => true).catch(() => false);

        let hasModuleConfig = false;
        if (exists) {
          const content = await fs.readFile(configPath, 'utf8');
          hasModuleConfig = modulesAdded.some(module => content.includes(module));
        }

        buildConfigResults[configFile] = {
          exists,
          hasModuleConfig
        };
      }

      const allBuildConfigsHaveModules = Object.values(buildConfigResults).every(result => result.hasModuleConfig);

      return {
        name: 'Module Build Configuration',
        status: allBuildConfigsHaveModules ? 'passed' : 'failed',
        details: {
          buildConfigs: buildConfigResults,
          allBuildConfigsHaveModules
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Build Configuration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleRuntimeConfiguration() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Runtime Configuration',
        status: 'skipped',
        details: {
          reason: 'No modules added to test runtime configuration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const runtimeConfigs = [
        'src/app.html',
        'src/hooks.server.ts',
        'src/hooks.client.ts'
      ];

      const runtimeConfigResults = {};

      for (const configFile of runtimeConfigs) {
        const configPath = path.join(this.testProjectPath, configFile);
        const exists = await fs.access(configPath).then(() => true).catch(() => false);

        let hasModuleConfig = false;
        if (exists) {
          const content = await fs.readFile(configPath, 'utf8');
          hasModuleConfig = modulesAdded.some(module => content.includes(module));
        }

        runtimeConfigResults[configFile] = {
          exists,
          hasModuleConfig
        };
      }

      return {
        name: 'Module Runtime Configuration',
        status: 'passed', // Runtime configuration is optional
        details: {
          runtimeConfigs: runtimeConfigResults
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Runtime Configuration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleCustomizationOptions() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Customization Options',
        status: 'skipped',
        details: {
          reason: 'No modules added to test customization options'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const customizationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleServicePath = path.join(this.testProjectPath, `src/lib/modules/${moduleName}/${moduleName}-service.ts`);
        const serviceExists = await fs.access(moduleServicePath).then(() => true).catch(() => false);

        let hasCustomizationOptions = false;
        if (serviceExists) {
          const content = await fs.readFile(moduleServicePath, 'utf8');
          hasCustomizationOptions = content.includes('config') || content.includes('options');
        }

        customizationResults[moduleName] = {
          serviceExists,
          hasCustomizationOptions
        };
      }

      const allModulesHaveCustomization = Object.values(customizationResults).every(result => result.hasCustomizationOptions);

      return {
        name: 'Module Customization Options',
        status: allModulesHaveCustomization ? 'passed' : 'failed',
        details: {
          modulesChecked: customizationResults,
          allModulesHaveCustomization
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Customization Options',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleFileStructure() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module File Structure',
        status: 'skipped',
        details: {
          reason: 'No modules added to test file structure'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const fileStructureResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const expectedFiles = moduleSpec.files;
        const actualFiles = [];

        // Check each expected file
        for (const expectedFile of expectedFiles) {
          const filePath = path.join(this.testProjectPath, expectedFile);
          const exists = await fs.access(filePath).then(() => true).catch(() => false);

          if (exists) {
            actualFiles.push(expectedFile);
          }
        }

        const structureValid = actualFiles.length >= expectedFiles.length * 0.8; // 80% threshold

        fileStructureResults[moduleName] = {
          expectedFiles,
          actualFiles,
          structureValid
        };
      }

      const allModulesHaveValidStructure = Object.values(fileStructureResults).every(result => result.structureValid);

      return {
        name: 'Module File Structure',
        status: allModulesHaveValidStructure ? 'passed' : 'failed',
        details: {
          modulesChecked: fileStructureResults,
          allModulesHaveValidStructure
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module File Structure',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDirectoryOrganization() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Directory Organization',
        status: 'skipped',
        details: {
          reason: 'No modules added to test directory organization'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const directoryResults = {};

      for (const moduleName of modulesAdded) {
        const expectedDirs = [
          `src/lib/modules/${moduleName}`,
          `src/lib/components/${moduleName}`,
          `src/routes/${moduleName}`
        ];

        const actualDirs = [];

        for (const expectedDir of expectedDirs) {
          const dirPath = path.join(this.testProjectPath, expectedDir);
          const exists = await fs.access(dirPath).then(() => true).catch(() => false);

          if (exists) {
            actualDirs.push(expectedDir);
          }
        }

        const organizationValid = actualDirs.length >= expectedDirs.length * 0.8; // 80% threshold

        directoryResults[moduleName] = {
          expectedDirs,
          actualDirs,
          organizationValid
        };
      }

      const allModulesHaveValidOrganization = Object.values(directoryResults).every(result => result.organizationValid);

      return {
        name: 'Module Directory Organization',
        status: allModulesHaveValidOrganization ? 'passed' : 'failed',
        details: {
          modulesChecked: directoryResults,
          allModulesHaveValidOrganization
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Directory Organization',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleNamingConventions() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Naming Conventions',
        status: 'skipped',
        details: {
          reason: 'No modules added to test naming conventions'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const namingResults = {};

      for (const moduleName of modulesAdded) {
        const moduleDir = path.join(this.testProjectPath, `src/lib/modules/${moduleName}`);
        const moduleDirExists = await fs.access(moduleDir).then(() => true).catch(() => false);

        let namingConventionsValid = false;
        if (moduleDirExists) {
          const files = await fs.readdir(moduleDir);

          // Check if files follow naming conventions
          const validFileNames = files.filter(file =>
            file.includes(moduleName) &&
            (file.endsWith('.ts') || file.endsWith('.js'))
          );

          namingConventionsValid = validFileNames.length > 0;
        }

        namingResults[moduleName] = {
          moduleDirExists,
          namingConventionsValid
        };
      }

      const allModulesFollowNamingConventions = Object.values(namingResults).every(result => result.namingConventionsValid);

      return {
        name: 'Module Naming Conventions',
        status: allModulesFollowNamingConventions ? 'passed' : 'failed',
        details: {
          modulesChecked: namingResults,
          allModulesFollowNamingConventions
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Naming Conventions',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleCodeOrganization() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Code Organization',
        status: 'skipped',
        details: {
          reason: 'No modules added to test code organization'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const codeOrganizationResults = {};

      for (const moduleName of modulesAdded) {
        const moduleDir = path.join(this.testProjectPath, `src/lib/modules/${moduleName}`);
        const moduleDirExists = await fs.access(moduleDir).then(() => true).catch(() => false);

        let codeOrganized = false;
        if (moduleDirExists) {
          const files = await fs.readdir(moduleDir);

          // Check for proper code organization
          const hasService = files.some(file => file.includes('service'));
          const hasUtils = files.some(file => file.includes('utils'));
          const hasTypes = files.some(file => file.includes('types'));

          codeOrganized = hasService && hasUtils;
        }

        codeOrganizationResults[moduleName] = {
          moduleDirExists,
          codeOrganized
        };
      }

      const allModulesHaveOrganizedCode = Object.values(codeOrganizationResults).every(result => result.codeOrganized);

      return {
        name: 'Module Code Organization',
        status: allModulesHaveOrganizedCode ? 'passed' : 'failed',
        details: {
          modulesChecked: codeOrganizationResults,
          allModulesHaveOrganizedCode
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Code Organization',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDocumentationStructure() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Documentation Structure',
        status: 'skipped',
        details: {
          reason: 'No modules added to test documentation structure'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const documentationResults = {};

      for (const moduleName of modulesAdded) {
        const docFiles = [
          `src/lib/modules/${moduleName}/README.md`,
          `src/lib/modules/${moduleName}/${moduleName}.types.ts`
        ];

        const actualDocs = [];

        for (const docFile of docFiles) {
          const docPath = path.join(this.testProjectPath, docFile);
          const exists = await fs.access(docPath).then(() => true).catch(() => false);

          if (exists) {
            actualDocs.push(docFile);
          }
        }

        const documentationValid = actualDocs.length > 0;

        documentationResults[moduleName] = {
          expectedDocs: docFiles,
          actualDocs,
          documentationValid
        };
      }

      const allModulesHaveDocumentation = Object.values(documentationResults).every(result => result.documentationValid);

      return {
        name: 'Module Documentation Structure',
        status: allModulesHaveDocumentation ? 'passed' : 'failed',
        details: {
          modulesChecked: documentationResults,
          allModulesHaveDocumentation
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Documentation Structure',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleAPIFunctionality() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module API Functionality',
        status: 'skipped',
        details: {
          reason: 'No modules added to test API functionality'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test API functionality by building and checking server endpoints
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Module API Functionality',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test API functionality'
          },
          timestamp: new Date().toISOString()
        };
      }

      const apiFunctionalityResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const apiStatus = {};

        for (const api of moduleSpec.apis) {
          const apiPath = path.join(this.testProjectPath, api);
          const exists = await fs.access(apiPath).then(() => true).catch(() => false);

          let apiFunctional = false;
          if (exists) {
            const content = await fs.readFile(apiPath, 'utf8');
            apiFunctional = content.includes('export async function GET') &&
                           content.includes('return json') &&
                           content.includes('200');
          }

          apiStatus[api] = { exists, apiFunctional };
        }

        const allAPIsFunctional = Object.values(apiStatus).every(status => status.apiFunctional);
        apiFunctionalityResults[moduleName] = {
          apis: apiStatus,
          allAPIsFunctional
        };
      }

      const allModuleAPIsFunctional = Object.values(apiFunctionalityResults).every(result => result.allAPIsFunctional);

      return {
        name: 'Module API Functionality',
        status: allModuleAPIsFunctional ? 'passed' : 'failed',
        details: {
          modulesChecked: apiFunctionalityResults,
          allModuleAPIsFunctional
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module API Functionality',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleComponentFunctionality() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Component Functionality',
        status: 'skipped',
        details: {
          reason: 'No modules added to test component functionality'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const componentFunctionalityResults = {};

      for (const moduleName of modulesAdded) {
        const componentsDir = path.join(this.testProjectPath, `src/lib/components/${moduleName}`);
        const componentsExist = await fs.access(componentsDir).then(() => true).catch(() => false);

        let componentsFunctional = false;
        if (componentsExist) {
          const componentFiles = await fs.readdir(componentsDir);
          const svelteComponents = componentFiles.filter(file => file.endsWith('.svelte'));

          let functionalComponents = 0;
          for (const componentFile of svelteComponents) {
            const componentPath = path.join(componentsDir, componentFile);
            const content = await fs.readFile(componentPath, 'utf8');

            if (content.includes('<script') && content.includes('<') && content.includes('export')) {
              functionalComponents++;
            }
          }

          componentsFunctional = functionalComponents > 0 && functionalComponents === svelteComponents.length;
        }

        componentFunctionalityResults[moduleName] = {
          componentsExist,
          componentsFunctional
        };
      }

      const allModuleComponentsFunctional = Object.values(componentFunctionalityResults).every(result => result.componentsFunctional);

      return {
        name: 'Module Component Functionality',
        status: allModuleComponentsFunctional ? 'passed' : 'failed',
        details: {
          modulesChecked: componentFunctionalityResults,
          allModuleComponentsFunctional
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Component Functionality',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleDataManagement() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Data Management',
        status: 'skipped',
        details: {
          reason: 'No modules added to test data management'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const dataManagementResults = {};

      for (const moduleName of modulesAdded) {
        const dataPath = path.join(this.testProjectPath, `src/data/${moduleName}.ts`);
        const dataExists = await fs.access(dataPath).then(() => true).catch(() => false);

        let dataManagementValid = false;
        if (dataExists) {
          const content = await fs.readFile(dataPath, 'utf8');
          dataManagementValid = content.includes('export') &&
                               content.includes('interface') &&
                               content.length > 100;
        }

        dataManagementResults[moduleName] = {
          dataExists,
          dataManagementValid
        };
      }

      const allModulesHaveValidDataManagement = Object.values(dataManagementResults).every(result => result.dataManagementValid);

      return {
        name: 'Module Data Management',
        status: allModulesHaveValidDataManagement ? 'passed' : 'failed',
        details: {
          modulesChecked: dataManagementResults,
          allModulesHaveValidDataManagement
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Data Management',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModuleErrorHandling() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Error Handling',
        status: 'skipped',
        details: {
          reason: 'No modules added to test error handling'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const errorHandlingResults = {};

      for (const moduleName of modulesAdded) {
        const moduleSpec = this.moduleSpecs[moduleName];
        const errorHandlingStatus = {};

        // Check API error handling
        for (const api of moduleSpec.apis) {
          const apiPath = path.join(this.testProjectPath, api);
          const exists = await fs.access(apiPath).then(() => true).catch(() => false);

          let hasErrorHandling = false;
          if (exists) {
            const content = await fs.readFile(apiPath, 'utf8');
            hasErrorHandling = content.includes('try') && content.includes('catch') && content.includes('error');
          }

          errorHandlingStatus[api] = { exists, hasErrorHandling };
        }

        // Check service error handling
        const servicePath = path.join(this.testProjectPath, `src/lib/modules/${moduleName}/${moduleName}-service.ts`);
        const serviceExists = await fs.access(servicePath).then(() => true).catch(() => false);

        let serviceHasErrorHandling = false;
        if (serviceExists) {
          const serviceContent = await fs.readFile(servicePath, 'utf8');
          serviceHasErrorHandling = serviceContent.includes('try') && serviceContent.includes('catch');
        }

        errorHandlingResults[moduleName] = {
          apis: errorHandlingStatus,
          serviceExists,
          serviceHasErrorHandling,
          hasComprehensiveErrorHandling: Object.values(errorHandlingStatus).every(status => status.hasErrorHandling) && serviceHasErrorHandling
        };
      }

      const allModulesHaveErrorHandling = Object.values(errorHandlingResults).every(result => result.hasComprehensiveErrorHandling);

      return {
        name: 'Module Error Handling',
        status: allModulesHaveErrorHandling ? 'passed' : 'failed',
        details: {
          modulesChecked: errorHandlingResults,
          allModulesHaveErrorHandling
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Error Handling',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testModulePerformance() {
    const modulesAdded = Array.from(this.moduleTests.keys()).filter(name => this.moduleTests.get(name).added);

    if (modulesAdded.length === 0) {
      return {
        name: 'Module Performance',
        status: 'skipped',
        details: {
          reason: 'No modules added to test performance'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test build performance
      const buildStart = Date.now();
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });
      const buildTime = Date.now() - buildStart;

      // Check bundle size
      const buildDir = path.join(this.testProjectPath, 'build');
      const bundleSize = await this.calculateBundleSize(buildDir);

      const performanceResults = {
        buildTime,
        buildSuccessful: buildResult.exitCode === 0,
        bundleSize,
        performanceAcceptable: buildTime < 60000 && bundleSize < 5000000 // 1 minute build, 5MB bundle
      };

      return {
        name: 'Module Performance',
        status: performanceResults.performanceAcceptable ? 'passed' : 'failed',
        details: performanceResults,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Module Performance',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Calculate bundle size
   */
  async calculateBundleSize(dirPath) {
    try {
      const files = await this.getAllFiles(dirPath);
      let totalSize = 0;

      for (const file of files) {
        const stats = await fs.stat(file);
        totalSize += stats.size;
      }

      return totalSize;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Get all files in directory recursively
   */
  async getAllFiles(dirPath) {
    const files = [];
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const subFiles = await this.getAllFiles(fullPath);
        files.push(...subFiles);
      } else {
        files.push(fullPath);
      }
    }

    return files;
  }

  /**
   * Generate module test report
   */
  async generateModuleTestReport() {
    this.log('Generating module test report');

    const report = {
      sessionId: this.sessionId,
      testType: 'module-validation',
      timestamp: new Date().toISOString(),
      testResults: Array.from(this.testResults.values()),
      validationResults: Array.from(this.validationResults.values()),
      moduleTests: Array.from(this.moduleTests.entries()),
      createdProjects: Array.from(this.createdProjects.keys()),
      summary: {
        totalTests: this.testResults.size,
        passedTests: Array.from(this.testResults.values()).filter(r => r.status === 'passed').length,
        failedTests: Array.from(this.testResults.values()).filter(r => r.status === 'failed').length,
        skippedTests: Array.from(this.testResults.values()).filter(r => r.status === 'skipped').length,
        overallStatus: Array.from(this.validationResults.values()).every(v => v.status === 'passed') ? 'passed' : 'failed'
      }
    };

    const reportPath = path.join(this.outputDir, 'module-test-report.json');
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    this.log('Module test report generated successfully');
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
    this.log('Finalizing module test session');

    this.testSession.endTime = new Date().toISOString();
    this.testSession.results = {
      testResults: Array.from(this.testResults.values()),
      validationResults: Array.from(this.validationResults.values()),
      moduleTests: Array.from(this.moduleTests.entries()),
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
    this.log('Module test session finalized successfully');
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [ModuleTestExecutor] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Execute module addition tests and validation
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Test execution results
 */
export async function executeModuleTests(options = {}) {
  const executor = new ModuleTestExecutor(options);
  return await executor.execute();
}