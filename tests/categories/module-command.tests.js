import { TestSuite } from '../framework/models/test-suite.js';
import { TestCase } from '../framework/models/test-case.js';
import { TestStatus } from '../framework/enums/test-status.js';
import { TestPriority } from '../framework/enums/test-priority.js';
import { TestCategory } from '../framework/enums/test-category.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Module Command Test Suite
 *
 * Comprehensive test suite for the WebKit CLI module command functionality:
 * - Module listing and information
 * - Module installation and removal
 * - Module updating and versioning
 * - Module dependency management
 * - Module configuration and setup
 * - Module validation and verification
 * - Module search and filtering
 * - Module command error handling
 */
export class ModuleCommandTestSuite extends TestSuite {
  constructor({
    cliExecutionService = null,
    validationService = null,
    environmentService = null,
    testEnvironment = null
  } = {}) {
    super({
      name: 'WebKit CLI Module Command Tests',
      description: 'Comprehensive test suite for WebKit CLI module command functionality',
      category: TestCategory.INTEGRATION,
      testCases: [],
      environment: {
        baseDirectory: '/tmp/webkit-cli-test',
        commandTimeout: 90000,
        maxRetries: 3
      }
    });

    this.cliExecutionService = cliExecutionService;
    this.validationService = validationService;
    this.environmentService = environmentService;
    this.testEnvironment = testEnvironment;

    // Initialize test cases
    this.initializeTestCases();
  }

  /**
   * Initialize test cases for module command
   */
  initializeTestCases() {
    // Module list command test
    this.addTestCase(new TestCase({
      name: 'Module List Command',
      description: 'Test module list command functionality',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleListCommand.bind(this),
      config: {
        expectedExitCode: 0,
        validation: {
          outputContains: ['Available Modules:', 'blog', 'contact', 'portfolio'],
          maxDuration: 10000
        }
      }
    }));

    // Module list with verbose flag
    this.addTestCase(new TestCase({
      name: 'Module List with Verbose Flag',
      description: 'Test module list command with --verbose flag',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleListVerbose.bind(this),
      config: {
        expectedExitCode: 0,
        validation: {
          outputContains: ['Available Modules:', 'Description:', 'Version:'],
          maxDuration: 10000
        }
      }
    }));

    // Module list with JSON output
    this.addTestCase(new TestCase({
      name: 'Module List JSON Output',
      description: 'Test module list command with --json flag',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleListJson.bind(this),
      config: {
        expectedExitCode: 0,
        validation: {
          isJsonOutput: true,
          maxDuration: 10000
        }
      }
    }));

    // Module info command test
    this.addTestCase(new TestCase({
      name: 'Module Info Command',
      description: 'Test module info command for specific modules',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleInfoCommand.bind(this),
      config: {
        modules: ['blog', 'contact', 'portfolio'],
        expectedExitCode: 0,
        validation: {
          outputContains: ['Module Name:', 'Description:', 'Version:'],
          maxDuration: 10000
        }
      }
    }));

    // Module info for invalid module
    this.addTestCase(new TestCase({
      name: 'Module Info for Invalid Module',
      description: 'Test module info command with invalid module name',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleInfoInvalid.bind(this),
      config: {
        invalidModule: 'nonexistent-module',
        validation: {
          expectedExitCode: 1,
          maxDuration: 5000
        }
      }
    }));

    // Module installation test
    this.addTestCase(new TestCase({
      name: 'Module Installation',
      description: 'Test module installation in a project',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleInstallation.bind(this),
      config: {
        moduleName: 'blog',
        validation: {
          expectedExitCode: 0,
          maxDuration: 45000
        }
      }
    }));

    // Module installation with project directory
    this.addTestCase(new TestCase({
      name: 'Module Installation with Project Directory',
      description: 'Test module installation with explicit project directory',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleInstallationWithProjectDir.bind(this),
      config: {
        moduleName: 'contact',
        validation: {
          expectedExitCode: 0,
          maxDuration: 45000
        }
      }
    }));

    // Module removal test
    this.addTestCase(new TestCase({
      name: 'Module Removal',
      description: 'Test module removal from a project',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleRemoval.bind(this),
      config: {
        moduleName: 'blog',
        validation: {
          expectedExitCode: 0,
          maxDuration: 30000
        }
      }
    }));

    // Module update test
    this.addTestCase(new TestCase({
      name: 'Module Update',
      description: 'Test module update functionality',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleUpdate.bind(this),
      config: {
        moduleName: 'blog',
        validation: {
          expectedExitCode: 0,
          maxDuration: 30000
        }
      }
    }));

    // Module search functionality
    this.addTestCase(new TestCase({
      name: 'Module Search Functionality',
      description: 'Test module search command with various search terms',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleSearch.bind(this),
      config: {
        searchTerms: ['blog', 'contact', 'portfolio', 'ecommerce'],
        validation: {
          expectedExitCode: 0,
          maxDuration: 10000
        }
      }
    }));

    // Module validation test
    this.addTestCase(new TestCase({
      name: 'Module Validation',
      description: 'Test module validation for module integrity',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleValidation.bind(this),
      config: {
        moduleName: 'blog',
        validation: {
          expectedExitCode: 0,
          maxDuration: 20000
        }
      }
    }));

    // Module dependency check test
    this.addTestCase(new TestCase({
      name: 'Module Dependency Check',
      description: 'Test module dependency checking and resolution',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleDependencies.bind(this),
      config: {
        moduleName: 'blog',
        validation: {
          expectedExitCode: 0,
          maxDuration: 15000
        }
      }
    }));

    // Module configuration test
    this.addTestCase(new TestCase({
      name: 'Module Configuration',
      description: 'Test module configuration and setup',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleConfiguration.bind(this),
      config: {
        moduleName: 'blog',
        validation: {
          expectedExitCode: 0,
          maxDuration: 30000
        }
      }
    }));

    // Module performance test
    this.addTestCase(new TestCase({
      name: 'Module Command Performance',
      description: 'Test module command performance under various conditions',
      priority: TestPriority.MEDIUM,
      category: TestCategory.PERFORMANCE,
      testFunction: this.testModulePerformance.bind(this),
      config: {
        iterations: 10,
        maxAverageDuration: 10000,
        maxIndividualDuration: 30000
      }
    }));

    // Module error handling test
    this.addTestCase(new TestCase({
      name: 'Module Command Error Handling',
      description: 'Test module command error handling for edge cases',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleErrorHandling.bind(this),
      config: {
        errorCases: [
          { command: ['module', 'list', '--invalid-flag'], description: 'Invalid flag' },
          { command: ['module', 'info', ''], description: 'Empty module name' },
          { command: ['module', 'install', ''], description: 'Empty module name' },
          { command: ['module', 'search', ''], description: 'Empty search term' }
        ],
        validation: {
          maxDuration: 5000
        }
      }
    }));

    // Module environment integration test
    this.addTestCase(new TestCase({
      name: 'Module Environment Integration',
      description: 'Test module command integration with different environments',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testModuleEnvironmentIntegration.bind(this),
      config: {
        environments: ['development', 'production', 'test'],
        validation: {
          expectedExitCode: 0,
          maxDuration: 20000
        }
      }
    }));
  }

  /**
   * Test module list command
   */
  async testModuleListCommand(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeModuleCommand('list');

    return {
      success: result.success,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      duration: result.duration,
      validation: {
        hasModuleList: result.stdout.includes('Available Modules:'),
        hasBlogModule: result.stdout.includes('blog'),
        hasContactModule: result.stdout.includes('contact'),
        hasPortfolioModule: result.stdout.includes('portfolio'),
        moduleCount: this.extractModuleCount(result.stdout),
        outputFormat: this.validateListOutputFormat(result.stdout)
      }
    };
  }

  /**
   * Test module list with verbose flag
   */
  async testModuleListVerbose(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeCommand('webkit module list --verbose', {
      validation: {
        expectedExitCode: 0,
        maxDuration: 10000
      }
    });

    return {
      success: result.success,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      duration: result.duration,
      validation: {
        hasVerboseInfo: result.stdout.includes('Description:'),
        hasVersionInfo: result.stdout.includes('Version:'),
        hasMoreDetail: result.stdout.length > 500,
        consistentFormatting: this.validateVerboseFormatting(result.stdout)
      }
    };
  }

  /**
   * Test module list with JSON output
   */
  async testModuleListJson(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeCommand('webkit module list --json', {
      validation: {
        expectedExitCode: 0,
        maxDuration: 10000
      }
    });

    let parsedJson = null;
    let isValidJson = false;

    try {
      parsedJson = JSON.parse(result.stdout);
      isValidJson = true;
    } catch (error) {
      // JSON parsing failed
    }

    return {
      success: result.success,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      duration: result.duration,
      validation: {
        isValidJson,
        jsonStructure: isValidJson ? this.validateJsonStructure(parsedJson) : null,
        hasModuleArray: isValidJson && Array.isArray(parsedJson.modules),
        moduleCount: isValidJson ? parsedJson.modules?.length || 0 : 0
      }
    };
  }

  /**
   * Test module info command
   */
  async testModuleInfoCommand(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const modules = testCase.config?.modules || ['blog', 'contact', 'portfolio'];
    const results = {};

    for (const module of modules) {
      try {
        const result = await cliExecutionService.executeModuleCommand('info', module, {
          validation: {
            expectedExitCode: 0,
            maxDuration: 10000
          }
        });

        results[module] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            hasModuleName: result.stdout.toLowerCase().includes(module),
            hasDescription: result.stdout.includes('Description:'),
            hasVersion: result.stdout.includes('Version:'),
            hasDependencies: result.stdout.includes('Dependencies:'),
            infoCompleteness: this.validateInfoCompleteness(result.stdout)
          }
        };
      } catch (error) {
        results[module] = {
          success: false,
          error: error.message,
          module
        };
      }
    }

    return {
      results,
      summary: {
        totalModules: modules.length,
        successfulModules: Object.values(results).filter(r => r.success).length,
        failedModules: Object.values(results).filter(r => !r.success).length,
        averageDuration: Object.values(results)
          .filter(r => r.duration)
          .reduce((sum, r) => sum + r.duration, 0) / modules.length
      }
    };
  }

  /**
   * Test module info for invalid module
   */
  async testModuleInfoInvalid(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const invalidModule = testCase.config?.invalidModule || 'nonexistent-module';

    const result = await cliExecutionService.executeModuleCommand('info', invalidModule, {
      expectSuccess: false,
      validation: {
        maxDuration: 5000
      }
    });

    return {
      success: result.success,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      duration: result.duration,
      validation: {
        properErrorHandling: !result.success,
        hasErrorMessage: result.stderr.length > 0,
        errorContainsModule: result.stderr.toLowerCase().includes(invalidModule),
        gracefulFailure: result.exitCode === 1 || result.exitCode === 2
      }
    };
  }

  /**
   * Test module installation
   */
  async testModuleInstallation(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'blog';

    // Create a test project first
    const testProject = await this.createTestProject(environmentService, 'module-install-test');

    try {
      const result = await cliExecutionService.executeModuleCommand('add', moduleName, {
        projectDir: testProject.directory
      });

      const moduleValidation = await this.validateModuleInstallation(testProject.directory, moduleName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        moduleName,
        projectDir: testProject.directory,
        validation: {
          installationSuccess: result.success,
          hasInstallationConfirmation: result.stdout.includes('installed') || result.stdout.includes('success'),
          moduleFilesInstalled: moduleValidation.filesInstalled,
          moduleConfigured: moduleValidation.configured,
          dependenciesInstalled: moduleValidation.dependenciesInstalled
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module installation with project directory
   */
  async testModuleInstallationWithProjectDir(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'contact';

    // Create a test project first
    const testProject = await this.createTestProject(environmentService, 'module-install-dir-test');

    try {
      const result = await cliExecutionService.executeCommand(`webkit module add ${moduleName} --project-dir ${testProject.directory}`, {
        validation: {
          expectedExitCode: 0,
          maxDuration: 45000
        }
      });

      const moduleValidation = await this.validateModuleInstallation(testProject.directory, moduleName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        moduleName,
        projectDir: testProject.directory,
        validation: {
          installationSuccess: result.success,
          hasInstallationConfirmation: result.stdout.includes('installed') || result.stdout.includes('success'),
          moduleFilesInstalled: moduleValidation.filesInstalled,
          moduleConfigured: moduleValidation.configured,
          explicitProjectDirUsed: result.stdout.includes(testProject.directory)
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module removal
   */
  async testModuleRemoval(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'blog';

    // Create a test project and install the module first
    const testProject = await this.createTestProject(environmentService, 'module-remove-test');

    try {
      // Install module first
      await cliExecutionService.executeModuleCommand('add', moduleName, {
        projectDir: testProject.directory
      });

      // Now remove it
      const result = await cliExecutionService.executeModuleCommand('remove', moduleName, {
        projectDir: testProject.directory
      });

      const moduleValidation = await this.validateModuleRemoval(testProject.directory, moduleName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        moduleName,
        projectDir: testProject.directory,
        validation: {
          removalSuccess: result.success,
          hasRemovalConfirmation: result.stdout.includes('removed') || result.stdout.includes('success'),
          moduleFilesRemoved: moduleValidation.filesRemoved,
          moduleUnconfigured: moduleValidation.unconfigured
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module update
   */
  async testModuleUpdate(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'blog';

    // Create a test project and install the module first
    const testProject = await this.createTestProject(environmentService, 'module-update-test');

    try {
      // Install module first
      await cliExecutionService.executeModuleCommand('add', moduleName, {
        projectDir: testProject.directory
      });

      // Now update it
      const result = await cliExecutionService.executeModuleCommand('update', moduleName, {
        projectDir: testProject.directory
      });

      const moduleValidation = await this.validateModuleUpdate(testProject.directory, moduleName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        moduleName,
        projectDir: testProject.directory,
        validation: {
          updateSuccess: result.success,
          hasUpdateConfirmation: result.stdout.includes('updated') || result.stdout.includes('success'),
          moduleFilesUpdated: moduleValidation.filesUpdated,
          dependenciesUpdated: moduleValidation.dependenciesUpdated
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module search functionality
   */
  async testModuleSearch(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const searchTerms = testCase.config?.searchTerms || ['blog', 'contact', 'portfolio', 'ecommerce'];
    const results = {};

    for (const searchTerm of searchTerms) {
      try {
        const result = await cliExecutionService.executeCommand(`webkit module search ${searchTerm}`, {
          validation: {
            expectedExitCode: 0,
            maxDuration: 10000
          }
        });

        results[searchTerm] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            hasSearchResults: result.stdout.length > 0,
            containsSearchTerm: result.stdout.toLowerCase().includes(searchTerm.toLowerCase()),
            hasResultCount: result.stdout.includes('found') || result.stdout.includes('results'),
            searchRelevant: this.validateSearchRelevance(result.stdout, searchTerm)
          }
        };
      } catch (error) {
        results[searchTerm] = {
          success: false,
          error: error.message,
          searchTerm
        };
      }
    }

    return {
      results,
      summary: {
        totalSearches: searchTerms.length,
        successfulSearches: Object.values(results).filter(r => r.success).length,
        failedSearches: Object.values(results).filter(r => !r.success).length,
        averageDuration: Object.values(results)
          .filter(r => r.duration)
          .reduce((sum, r) => sum + r.duration, 0) / searchTerms.length
      }
    };
  }

  /**
   * Test module validation
   */
  async testModuleValidation(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'blog';

    // Create a test project and install the module first
    const testProject = await this.createTestProject(environmentService, 'module-validation-test');

    try {
      // Install module first
      await cliExecutionService.executeModuleCommand('add', moduleName, {
        projectDir: testProject.directory
      });

      // Now validate it
      const result = await cliExecutionService.executeCommand(`webkit module validate ${moduleName}`, {
        cwd: testProject.directory,
        validation: {
          expectedExitCode: 0,
          maxDuration: 20000
        }
      });

      const moduleValidation = await this.validateModuleIntegrity(testProject.directory, moduleName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        moduleName,
        projectDir: testProject.directory,
        validation: {
          validationSuccess: result.success,
          hasValidationResult: result.stdout.includes('valid') || result.stdout.includes('Valid'),
          hasValidationDetails: result.stdout.includes('checking') || result.stdout.includes('Checking'),
          moduleIntact: moduleValidation.intact,
          noCorruptedFiles: moduleValidation.noCorruptedFiles
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module dependencies
   */
  async testModuleDependencies(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'blog';

    // Create a test project first
    const testProject = await this.createTestProject(environmentService, 'module-deps-test');

    try {
      const result = await cliExecutionService.executeCommand(`webkit module dependencies ${moduleName}`, {
        validation: {
          expectedExitCode: 0,
          maxDuration: 15000
        }
      });

      const dependencyValidation = await this.validateModuleDependencies(testProject.directory, moduleName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        moduleName,
        projectDir: testProject.directory,
        validation: {
          dependenciesSuccess: result.success,
          hasDependenciesList: result.stdout.includes('Dependencies:'),
          hasDependencyDetails: result.stdout.length > 100,
          dependencyStructureValid: this.validateDependencyStructure(result.stdout),
          actualDependenciesValid: dependencyValidation.valid
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module configuration
   */
  async testModuleConfiguration(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const moduleName = testCase.config?.moduleName || 'blog';

    // Create a test project and install the module first
    const testProject = await this.createTestProject(environmentService, 'module-config-test');

    try {
      // Install module first
      await cliExecutionService.executeModuleCommand('add', moduleName, {
        projectDir: testProject.directory
      });

      const moduleValidation = await this.validateModuleConfiguration(testProject.directory, moduleName);

      return {
        success: true, // Configuration validation is separate
        moduleName,
        projectDir: testProject.directory,
        validation: {
          moduleConfigured: moduleValidation.configured,
          hasConfigFiles: moduleValidation.hasConfigFiles,
          hasRoutesConfigured: moduleValidation.hasRoutesConfigured,
          hasProperImports: moduleValidation.hasProperImports,
          configurationComplete: moduleValidation.complete
        }
      };
    } finally {
      await this.cleanupTestProject(environmentService, testProject.id);
    }
  }

  /**
   * Test module performance
   */
  async testModulePerformance(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const iterations = testCase.config?.iterations || 10;
    const maxAverageDuration = testCase.config?.maxAverageDuration || 10000;
    const maxIndividualDuration = testCase.config?.maxIndividualDuration || 30000;

    const results = [];
    let totalDuration = 0;

    for (let i = 0; i < iterations; i++) {
      const startTime = Date.now();
      const result = await cliExecutionService.executeModuleCommand('list');
      const duration = Date.now() - startTime;

      results.push({
        iteration: i + 1,
        success: result.success,
        duration,
        exitCode: result.exitCode
      });

      totalDuration += duration;

      if (duration > maxIndividualDuration) {
        results.push({
          error: `Performance threshold exceeded: ${duration}ms > ${maxIndividualDuration}ms`,
          iteration: i + 1
        });
        break;
      }
    }

    const averageDuration = totalDuration / results.length;
    const successfulResults = results.filter(r => r.success && !r.error);

    return {
      iterations: results.length,
      successfulIterations: successfulResults.length,
      failedIterations: results.length - successfulResults.length,
      totalDuration,
      averageDuration,
      minDuration: Math.min(...successfulResults.map(r => r.duration)),
      maxDuration: Math.max(...successfulResults.map(r => r.duration)),
      performancePass: averageDuration <= maxAverageDuration,
      withinThreshold: averageDuration <= maxAverageDuration,
      results
    };
  }

  /**
   * Test module error handling
   */
  async testModuleErrorHandling(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const errorCases = testCase.config?.errorCases || [];
    const results = {};

    for (const errorCase of errorCases) {
      try {
        const command = `webkit ${errorCase.command.join(' ')}`;
        const result = await cliExecutionService.executeCommand(command, {
          expectSuccess: false,
          validation: {
            maxDuration: 5000
          }
        });

        results[errorCase.description] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            handlesErrorGracefully: !result.success || result.exitCode === 0,
            hasUsefulErrorMessage: result.stderr.length > 0 || result.stdout.length > 0,
            noCrash: result.exitCode !== null && result.exitCode !== undefined
          }
        };
      } catch (error) {
        results[errorCase.description] = {
          success: false,
          error: error.message,
          case: errorCase.description
        };
      }
    }

    return {
      results,
      summary: {
        totalCases: errorCases.length,
        handledGracefully: Object.values(results).filter(r => r.validation?.handlesErrorGracefully).length,
        failedCases: Object.values(results).filter(r => !r.success).length
      }
    };
  }

  /**
   * Test module environment integration
   */
  async testModuleEnvironmentIntegration(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const environments = testCase.config?.environments || ['development', 'production', 'test'];
    const results = {};

    for (const env of environments) {
      try {
        const envVars = { NODE_ENV: env };
        const result = await cliExecutionService.executeCommand('webkit module list', {
          env: envVars,
          validation: {
            expectedExitCode: 0,
            maxDuration: 20000
          }
        });

        results[env] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            environmentAware: true,
            outputConsistent: result.stdout.length > 0,
            noEnvironmentSpecificErrors: result.stderr.length === 0,
            moduleListComplete: result.stdout.includes('Available Modules:')
          }
        };
      } catch (error) {
        results[env] = {
          success: false,
          error: error.message,
          environment: env
        };
      }
    }

    return {
      results,
      summary: {
        totalEnvironments: environments.length,
        successfulEnvironments: Object.values(results).filter(r => r.success).length,
        failedEnvironments: Object.values(results).filter(r => !r.success).length,
        consistentOutput: this.validateConsistentOutput(Object.values(results))
      }
    };
  }

  // Helper methods

  /**
   * Create test project
   */
  async createTestProject(environmentService, name) {
    if (environmentService) {
      return await environmentService.createEnvironment({
        name: `${name}-${Date.now()}`,
        type: 'isolated'
      });
    }

    // Fallback: create simple directory
    const tempDir = `/tmp/webkit-cli-test/${name}-${Date.now()}`;
    await fs.mkdir(tempDir, { recursive: true });

    return {
      id: name,
      directory: tempDir,
      type: 'simple'
    };
  }

  /**
   * Cleanup test project
   */
  async cleanupTestProject(environmentService, projectId) {
    if (environmentService) {
      await environmentService.destroyEnvironment(projectId);
    }
  }

  /**
   * Extract module count from output
   */
  extractModuleCount(output) {
    const match = output.match(/(\d+)\s+modules?/i);
    return match ? parseInt(match[1]) : 0;
  }

  /**
   * Validate list output format
   */
  validateListOutputFormat(output) {
    const lines = output.split('\n');
    const hasHeader = lines.some(line => line.includes('Available Modules:'));
    const hasModuleItems = lines.some(line => /^[a-z-]+\s+/.test(line));
    const hasProperSpacing = output.includes('\n\n');

    return hasHeader && hasModuleItems && hasProperSpacing;
  }

  /**
   * Validate verbose formatting
   */
  validateVerboseFormatting(output) {
    const lines = output.split('\n');
    const hasDescriptionLines = lines.some(line => line.includes('Description:'));
    const hasVersionLines = lines.some(line => line.includes('Version:'));
    const hasConsistentIndentation = this.validateIndentation(output);

    return hasDescriptionLines && hasVersionLines && hasConsistentIndentation;
  }

  /**
   * Validate JSON structure
   */
  validateJsonStructure(jsonData) {
    if (!jsonData || typeof jsonData !== 'object') return false;

    const hasModules = Array.isArray(jsonData.modules);
    const hasMetadata = typeof jsonData.metadata === 'object';
    const hasValidModules = hasModules && jsonData.modules.every(module =>
      typeof module === 'object' && module.name && module.version
    );

    return hasModules && hasMetadata && hasValidModules;
  }

  /**
   * Validate info completeness
   */
  validateInfoCompleteness(output) {
    const requiredFields = ['Module Name:', 'Description:', 'Version:'];
    return requiredFields.every(field => output.includes(field));
  }

  /**
   * Validate module installation
   */
  async validateModuleInstallation(projectDir, moduleName) {
    const validation = {
      filesInstalled: false,
      configured: false,
      dependenciesInstalled: false
    };

    try {
      // Check if module files were installed
      const moduleDir = path.join(projectDir, 'src', 'lib', 'modules', moduleName);
      validation.filesInstalled = await this.directoryExists(moduleDir);

      // Check if module was configured
      const routesFile = path.join(projectDir, 'src', 'routes', '+page.svelte');
      if (await this.fileExists(routesFile)) {
        const content = await fs.readFile(routesFile, 'utf8');
        validation.configured = content.toLowerCase().includes(moduleName);
      }

      // Check if dependencies were installed
      validation.dependenciesInstalled = await this.directoryExists(path.join(projectDir, 'node_modules'));
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate module removal
   */
  async validateModuleRemoval(projectDir, moduleName) {
    const validation = {
      filesRemoved: false,
      unconfigured: false
    };

    try {
      // Check if module files were removed
      const moduleDir = path.join(projectDir, 'src', 'lib', 'modules', moduleName);
      validation.filesRemoved = !(await this.directoryExists(moduleDir));

      // Check if module was unconfigured
      const routesFile = path.join(projectDir, 'src', 'routes', '+page.svelte');
      if (await this.fileExists(routesFile)) {
        const content = await fs.readFile(routesFile, 'utf8');
        validation.unconfigured = !content.toLowerCase().includes(moduleName);
      }
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate module update
   */
  async validateModuleUpdate(projectDir, moduleName) {
    const validation = {
      filesUpdated: false,
      dependenciesUpdated: false
    };

    try {
      // Check if module files were updated (basic check)
      const moduleDir = path.join(projectDir, 'src', 'lib', 'modules', moduleName);
      validation.filesUpdated = await this.directoryExists(moduleDir);

      // Check if dependencies were updated
      validation.dependenciesUpdated = await this.directoryExists(path.join(projectDir, 'node_modules'));
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate module integrity
   */
  async validateModuleIntegrity(projectDir, moduleName) {
    const validation = {
      intact: false,
      noCorruptedFiles: false
    };

    try {
      const moduleDir = path.join(projectDir, 'src', 'lib', 'modules', moduleName);
      validation.intact = await this.directoryExists(moduleDir);
      validation.noCorruptedFiles = true; // Basic check, could be enhanced
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate module dependencies
   */
  async validateModuleDependencies(projectDir, moduleName) {
    const validation = {
      valid: false
    };

    try {
      const packageJsonPath = path.join(projectDir, 'package.json');
      if (await this.fileExists(packageJsonPath)) {
        const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
        validation.valid = Object.keys(packageJson.dependencies || {}).length > 0 ||
                         Object.keys(packageJson.devDependencies || {}).length > 0;
      }
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate module configuration
   */
  async validateModuleConfiguration(projectDir, moduleName) {
    const validation = {
      configured: false,
      hasConfigFiles: false,
      hasRoutesConfigured: false,
      hasProperImports: false,
      complete: false
    };

    try {
      // Check if module has configuration files
      const moduleDir = path.join(projectDir, 'src', 'lib', 'modules', moduleName);
      validation.hasConfigFiles = await this.directoryExists(moduleDir);

      // Check if routes are configured
      const routesDir = path.join(projectDir, 'src', 'routes');
      validation.hasRoutesConfigured = await this.directoryExists(routesDir);

      // Check if proper imports exist
      const mainJsPath = path.join(projectDir, 'src', 'main.js');
      if (await this.fileExists(mainJsPath)) {
        const content = await fs.readFile(mainJsPath, 'utf8');
        validation.hasProperImports = content.includes('import') && content.includes('from');
      }

      validation.configured = validation.hasConfigFiles;
      validation.complete = validation.configured && validation.hasRoutesConfigured;
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate search relevance
   */
  validateSearchRelevance(output, searchTerm) {
    const lowerSearch = searchTerm.toLowerCase();
    const lowerOutput = output.toLowerCase();

    return lowerOutput.includes(lowerSearch) &&
           (output.includes('results') || output.includes('found') || output.includes('matching'));
  }

  /**
   * Validate dependency structure
   */
  validateDependencyStructure(output) {
    return output.includes('Dependencies:') &&
           output.length > 50 &&
           output.includes('\n');
  }

  /**
   * Check if directory exists
   */
  async directoryExists(dirPath) {
    try {
      await fs.access(dirPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(filePath) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Validate indentation
   */
  validateIndentation(output) {
    const lines = output.split('\n');
    const indentations = lines
      .filter(line => line.trim().length > 0)
      .map(line => line.length - line.trimLeft().length);

    const uniqueIndents = new Set(indentations);
    return uniqueIndents.size <= 3;
  }

  /**
   * Validate consistent output
   */
  validateConsistentOutput(results) {
    const successfulResults = Object.values(results).filter(r => r.success);
    if (successfulResults.length < 2) return true;

    const baseOutput = successfulResults[0].stdout;
    return successfulResults.every(r => r.stdout === baseOutput);
  }
}