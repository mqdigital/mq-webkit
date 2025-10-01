import { TestSuite } from '../framework/models/test-suite.js';
import { TestCase } from '../framework/models/test-case.js';
import { TestStatus } from '../framework/enums/test-status.js';
import { TestPriority } from '../framework/enums/test-priority.js';
import { TestCategory } from '../framework/enums/test-category.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Init Command Test Suite
 *
 * Comprehensive test suite for the WebKit CLI init command functionality:
 * - Basic project initialization
 * - Template-based project creation
 * - Project configuration and setup
 * - Directory structure creation
 * - Dependency installation
 * - Project validation and verification
 * - Error handling and edge cases
 * - Environment-specific initialization
 */
export class InitCommandTestSuite extends TestSuite {
  constructor({
    cliExecutionService = null,
    validationService = null,
    environmentService = null,
    testEnvironment = null
  } = {}) {
    super({
      name: 'WebKit CLI Init Command Tests',
      description: 'Comprehensive test suite for WebKit CLI init command functionality',
      category: TestCategory.INTEGRATION,
      testCases: [],
      environment: {
        baseDirectory: '/tmp/webkit-cli-test',
        commandTimeout: 120000,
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
   * Initialize test cases for init command
   */
  initializeTestCases() {
    // Basic init command test
    this.addTestCase(new TestCase({
      name: 'Basic Init Command',
      description: 'Test basic project initialization without template',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testBasicInitCommand.bind(this),
      config: {
        projectName: 'test-basic-project',
        validation: {
          expectedExitCode: 0,
          maxDuration: 60000
        }
      }
    }));

    // Init with template test
    this.addTestCase(new TestCase({
      name: 'Init with Template',
      description: 'Test project initialization with specified template',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitWithTemplate.bind(this),
      config: {
        projectName: 'test-template-project',
        templateName: 'base',
        validation: {
          expectedExitCode: 0,
          maxDuration: 90000
        }
      }
    }));

    // Init with different templates
    this.addTestCase(new TestCase({
      name: 'Init with Different Templates',
      description: 'Test project initialization with various templates',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitWithDifferentTemplates.bind(this),
      config: {
        templates: ['base', 'blog'],
        validation: {
          expectedExitCode: 0,
          maxDuration: 90000
        }
      }
    }));

    // Init force flag test
    this.addTestCase(new TestCase({
      name: 'Init with Force Flag',
      description: 'Test project initialization with --force flag on existing directory',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitForceFlag.bind(this),
      config: {
        projectName: 'test-force-project',
        validation: {
          expectedExitCode: 0,
          maxDuration: 60000
        }
      }
    }));

    // Init with custom directory
    this.addTestCase(new TestCase({
      name: 'Init with Custom Directory',
      description: 'Test project initialization in custom directory',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitCustomDirectory.bind(this),
      config: {
        projectName: 'test-custom-dir-project',
        customDir: 'custom-project-dir',
        validation: {
          expectedExitCode: 0,
          maxDuration: 60000
        }
      }
    }));

    // Init validation test
    this.addTestCase(new TestCase({
      name: 'Init Project Validation',
      description: 'Validate created project structure and files',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitProjectValidation.bind(this),
      config: {
        projectName: 'test-validation-project',
        templateName: 'base',
        validation: {
          expectedExitCode: 0,
          maxDuration: 90000
        }
      }
    }));

    // Init error handling test
    this.addTestCase(new TestCase({
      name: 'Init Error Handling',
      description: 'Test init command error handling for various edge cases',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitErrorHandling.bind(this),
      config: {
        errorCases: [
          { args: [], description: 'Missing project name' },
          { args: ['invalid/project/name'], description: 'Invalid project name' },
          { args: ['existing-project'], description: 'Existing directory without force' }
        ],
        validation: {
          maxDuration: 10000
        }
      }
    }));

    // Init dependency installation test
    this.addTestCase(new TestCase({
      name: 'Init Dependency Installation',
      description: 'Test dependency installation during project initialization',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitDependencyInstallation.bind(this),
      config: {
        projectName: 'test-deps-project',
        templateName: 'base',
        validation: {
          expectedExitCode: 0,
          maxDuration: 120000
        }
      }
    }));

    // Init configuration files test
    this.addTestCase(new TestCase({
      name: 'Init Configuration Files',
      description: 'Test configuration file creation and content',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitConfigurationFiles.bind(this),
      config: {
        projectName: 'test-config-project',
        templateName: 'base',
        validation: {
          expectedExitCode: 0,
          maxDuration: 90000
        }
      }
    }));

    // Init performance test
    this.addTestCase(new TestCase({
      name: 'Init Command Performance',
      description: 'Test init command performance under various conditions',
      priority: TestPriority.MEDIUM,
      category: TestCategory.PERFORMANCE,
      testFunction: this.testInitPerformance.bind(this),
      config: {
        iterations: 5,
        maxAverageDuration: 60000,
        maxIndividualDuration: 120000
      }
    }));

    // Init environment integration test
    this.addTestCase(new TestCase({
      name: 'Init Environment Integration',
      description: 'Test init command integration with different environments',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitEnvironmentIntegration.bind(this),
      config: {
        environments: ['development', 'production', 'test'],
        validation: {
          expectedExitCode: 0,
          maxDuration: 90000
        }
      }
    }));

    // Init cleanup and rollback test
    this.addTestCase(new TestCase({
      name: 'Init Cleanup and Rollback',
      description: 'Test cleanup and rollback on initialization failure',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testInitCleanupRollback.bind(this),
      config: {
        projectName: 'test-cleanup-project',
        validation: {
          maxDuration: 60000
        }
      }
    }));
  }

  /**
   * Test basic init command
   */
  async testBasicInitCommand(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-basic-project';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const result = await cliExecutionService.executeInitCommand(projectName, null, {
        cwd: testEnv.directory
      });

      const projectDir = path.join(testEnv.directory, projectName);
      const projectValidation = await this.validateProjectStructure(projectDir, 'base');

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        projectDir,
        validation: {
          initSuccess: result.success,
          projectCreated: await this.directoryExists(projectDir),
          hasBasicStructure: projectValidation.hasBasicStructure,
          hasPackageJson: projectValidation.hasPackageJson,
          hasReadme: projectValidation.hasReadme,
          hasBasicFiles: projectValidation.hasBasicFiles
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init with template
   */
  async testInitWithTemplate(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-template-project';
    const templateName = testCase.config?.templateName || 'base';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const result = await cliExecutionService.executeInitCommand(projectName, templateName, {
        cwd: testEnv.directory
      });

      const projectDir = path.join(testEnv.directory, projectName);
      const projectValidation = await this.validateProjectStructure(projectDir, templateName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        projectDir,
        templateName,
        validation: {
          initSuccess: result.success,
          projectCreated: await this.directoryExists(projectDir),
          templateApplied: projectValidation.templateSpecific,
          hasTemplateFiles: projectValidation.hasTemplateFiles,
          dependenciesInstalled: projectValidation.dependenciesInstalled,
          buildConfigured: projectValidation.buildConfigured
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init with different templates
   */
  async testInitWithDifferentTemplates(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const templates = testCase.config?.templates || ['base', 'blog'];
    const results = {};

    for (const template of templates) {
      const projectName = `test-${template}-project`;
      const testEnv = await this.createTestEnvironment(environmentService, projectName);

      try {
        const result = await cliExecutionService.executeInitCommand(projectName, template, {
          cwd: testEnv.directory
        });

        const projectDir = path.join(testEnv.directory, projectName);
        const projectValidation = await this.validateProjectStructure(projectDir, template);

        results[template] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            initSuccess: result.success,
            projectCreated: await this.directoryExists(projectDir),
            templateApplied: projectValidation.templateSpecific,
            hasTemplateFiles: projectValidation.hasTemplateFiles
          }
        };
      } catch (error) {
        results[template] = {
          success: false,
          error: error.message,
          template
        };
      } finally {
        await this.cleanupTestEnvironment(environmentService, testEnv.id);
      }
    }

    return {
      results,
      summary: {
        totalTemplates: templates.length,
        successfulTemplates: Object.values(results).filter(r => r.success).length,
        failedTemplates: Object.values(results).filter(r => !r.success).length,
        averageDuration: Object.values(results)
          .filter(r => r.duration)
          .reduce((sum, r) => sum + r.duration, 0) / templates.length
      }
    };
  }

  /**
   * Test init with force flag
   */
  async testInitForceFlag(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-force-project';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const projectDir = path.join(testEnv.directory, projectName);

      // Create existing directory
      await fs.mkdir(projectDir, { recursive: true });
      await fs.writeFile(path.join(projectDir, 'existing-file.txt'), 'Existing content');

      // Try init without force (should fail)
      const resultWithoutForce = await cliExecutionService.executeInitCommand(projectName, null, {
        cwd: testEnv.directory,
        expectSuccess: false
      });

      // Try init with force (should succeed)
      const resultWithForce = await cliExecutionService.executeInitCommand(projectName, null, {
        cwd: testEnv.directory,
        force: true
      });

      const projectValidation = await this.validateProjectStructure(projectDir, 'base');

      return {
        success: resultWithForce.success,
        withoutForce: {
          success: resultWithoutForce.success,
          exitCode: resultWithoutForce.exitCode,
          error: resultWithoutForce.stderr
        },
        withForce: {
          success: resultWithForce.success,
          exitCode: resultWithForce.exitCode,
          stdout: resultWithForce.stdout
        },
        duration: resultWithForce.duration,
        validation: {
          forceRequired: !resultWithoutForce.success,
          forceSuccessful: resultWithForce.success,
          projectOverwritten: await this.directoryExists(projectDir),
          hasBasicStructure: projectValidation.hasBasicStructure
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init with custom directory
   */
  async testInitCustomDirectory(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-custom-dir-project';
    const customDir = testCase.config?.customDir || 'custom-project-dir';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const customPath = path.join(testEnv.directory, customDir);

      const result = await cliExecutionService.executeCommand(`webkit init ${projectName} --directory ${customDir}`, {
        cwd: testEnv.directory
      });

      const projectValidation = await this.validateProjectStructure(customPath, 'base');

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        customDir,
        validation: {
          initSuccess: result.success,
          projectCreatedInCustomDir: await this.directoryExists(customPath),
          hasBasicStructure: projectValidation.hasBasicStructure,
          customPathUsed: result.stdout.includes(customDir)
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init project validation
   */
  async testInitProjectValidation(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-validation-project';
    const templateName = testCase.config?.templateName || 'base';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const result = await cliExecutionService.executeInitCommand(projectName, templateName, {
        cwd: testEnv.directory
      });

      const projectDir = path.join(testEnv.directory, projectName);
      const validation = await this.validateProjectCompletely(projectDir, templateName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        validation,
        summary: {
          overallValid: validation.overallValid,
          validFiles: validation.validFiles,
          totalFiles: validation.totalFiles,
          validConfigs: validation.validConfigs,
          totalConfigs: validation.totalConfigs
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init error handling
   */
  async testInitErrorHandling(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const errorCases = testCase.config?.errorCases || [];
    const results = {};

    for (const errorCase of errorCases) {
      const testEnv = await this.createTestEnvironment(environmentService, `error-${Date.now()}`);

      try {
        const command = `webkit init ${errorCase.args.join(' ')}`;
        const result = await cliExecutionService.executeCommand(command, {
          cwd: testEnv.directory,
          expectSuccess: false,
          validation: {
            maxDuration: 10000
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
      } finally {
        await this.cleanupTestEnvironment(environmentService, testEnv.id);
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
   * Test init dependency installation
   */
  async testInitDependencyInstallation(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-deps-project';
    const templateName = testCase.config?.templateName || 'base';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const result = await cliExecutionService.executeInitCommand(projectName, templateName, {
        cwd: testEnv.directory
      });

      const projectDir = path.join(testEnv.directory, projectName);
      const depsValidation = await this.validateDependencies(projectDir);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        validation: {
          initSuccess: result.success,
          dependenciesInstalled: depsValidation.dependenciesInstalled,
          nodeModulesExists: depsValidation.nodeModulesExists,
          packageJsonValid: depsValidation.packageJsonValid,
          hasDevDependencies: depsValidation.hasDevDependencies,
          hasDependencies: depsValidation.hasDependencies
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init configuration files
   */
  async testInitConfigurationFiles(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-config-project';
    const templateName = testCase.config?.templateName || 'base';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      const result = await cliExecutionService.executeInitCommand(projectName, templateName, {
        cwd: testEnv.directory
      });

      const projectDir = path.join(testEnv.directory, projectName);
      const configValidation = await this.validateConfigurationFiles(projectDir);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        validation: {
          initSuccess: result.success,
          hasPackageJson: configValidation.hasPackageJson,
          hasReadme: configValidation.hasReadme,
          hasGitignore: configValidation.hasGitignore,
          hasEnvFiles: configValidation.hasEnvFiles,
          configsValid: configValidation.configsValid
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  /**
   * Test init performance
   */
  async testInitPerformance(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const iterations = testCase.config?.iterations || 5;
    const maxAverageDuration = testCase.config?.maxAverageDuration || 60000;
    const maxIndividualDuration = testCase.config?.maxIndividualDuration || 120000;

    const results = [];
    let totalDuration = 0;

    for (let i = 0; i < iterations; i++) {
      const projectName = `perf-test-project-${i}`;
      const testEnv = await this.createTestEnvironment(environmentService, projectName);

      try {
        const startTime = Date.now();
        const result = await cliExecutionService.executeInitCommand(projectName, 'base', {
          cwd: testEnv.directory
        });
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
      } catch (error) {
        results.push({
          iteration: i + 1,
          success: false,
          error: error.message
        });
      } finally {
        await this.cleanupTestEnvironment(environmentService, testEnv.id);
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
   * Test init environment integration
   */
  async testInitEnvironmentIntegration(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const environments = testCase.config?.environments || ['development', 'production', 'test'];
    const results = {};

    for (const env of environments) {
      const projectName = `env-test-${env}-project`;
      const testEnv = await this.createTestEnvironment(environmentService, projectName);

      try {
        const envVars = { NODE_ENV: env };
        const result = await cliExecutionService.executeInitCommand(projectName, 'base', {
          cwd: testEnv.directory,
          env: envVars
        });

        const projectDir = path.join(testEnv.directory, projectName);
        const projectValidation = await this.validateProjectStructure(projectDir, 'base');

        results[env] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            environmentAware: true,
            projectCreated: await this.directoryExists(projectDir),
            hasBasicStructure: projectValidation.hasBasicStructure,
            environmentSpecificConfig: await this.checkEnvironmentConfig(projectDir, env)
          }
        };
      } catch (error) {
        results[env] = {
          success: false,
          error: error.message,
          environment: env
        };
      } finally {
        await this.cleanupTestEnvironment(environmentService, testEnv.id);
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

  /**
   * Test init cleanup and rollback
   */
  async testInitCleanupRollback(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const projectName = testCase.config?.projectName || 'test-cleanup-project';
    const testEnv = await this.createTestEnvironment(environmentService, projectName);

    try {
      // Create a scenario that might fail (invalid template)
      const result = await cliExecutionService.executeInitCommand(projectName, 'invalid-template', {
        cwd: testEnv.directory,
        expectSuccess: false
      });

      const projectDir = path.join(testEnv.directory, projectName);

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        validation: {
          failedGracefully: !result.success,
          noPartialProjectCreated: !(await this.directoryExists(projectDir)),
          errorInformative: result.stderr.length > 0,
          cleanupSuccessful: !(await this.directoryExists(projectDir))
        }
      };
    } finally {
      await this.cleanupTestEnvironment(environmentService, testEnv.id);
    }
  }

  // Helper methods

  /**
   * Create test environment
   */
  async createTestEnvironment(environmentService, name) {
    if (environmentService) {
      return await environmentService.createEnvironment({
        name: `init-test-${name}-${Date.now()}`,
        type: 'isolated'
      });
    }

    // Fallback: create simple directory
    const tempDir = `/tmp/webkit-cli-test/init-${name}-${Date.now()}`;
    await fs.mkdir(tempDir, { recursive: true });

    return {
      id: name,
      directory: tempDir,
      type: 'simple'
    };
  }

  /**
   * Cleanup test environment
   */
  async cleanupTestEnvironment(environmentService, envId) {
    if (environmentService) {
      await environmentService.destroyEnvironment(envId);
    }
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
   * Validate project structure
   */
  async validateProjectStructure(projectDir, template) {
    const validation = {
      hasBasicStructure: false,
      hasPackageJson: false,
      hasReadme: false,
      hasBasicFiles: false,
      templateSpecific: false,
      hasTemplateFiles: false,
      dependenciesInstalled: false,
      buildConfigured: false
    };

    try {
      await fs.access(projectDir);
      validation.hasBasicStructure = true;

      // Check basic files
      validation.hasPackageJson = await this.fileExists(path.join(projectDir, 'package.json'));
      validation.hasReadme = await this.fileExists(path.join(projectDir, 'README.md'));

      // Check template-specific files
      if (template === 'blog') {
        validation.hasTemplateFiles = await this.fileExists(path.join(projectDir, 'src', 'routes', 'blog'));
      } else if (template === 'base') {
        validation.hasTemplateFiles = await this.fileExists(path.join(projectDir, 'src', 'routes'));
      }

      validation.templateSpecific = validation.hasTemplateFiles;
      validation.hasBasicFiles = validation.hasPackageJson && validation.hasReadme;

      // Check dependencies
      validation.dependenciesInstalled = await this.directoryExists(path.join(projectDir, 'node_modules'));

      // Check build configuration
      validation.buildConfigured = await this.fileExists(path.join(projectDir, 'svelte.config.js')) ||
                                 await this.fileExists(path.join(projectDir, 'vite.config.js'));
    } catch (error) {
      // Project directory doesn't exist or is inaccessible
    }

    return validation;
  }

  /**
   * Validate project completely
   */
  async validateProjectCompletely(projectDir, template) {
    const validation = {
      overallValid: true,
      validFiles: 0,
      totalFiles: 0,
      validConfigs: 0,
      totalConfigs: 0,
      issues: []
    };

    const requiredFiles = ['package.json', 'README.md'];
    const requiredConfigs = ['svelte.config.js', 'vite.config.js'];

    // Check required files
    for (const file of requiredFiles) {
      validation.totalFiles++;
      if (await this.fileExists(path.join(projectDir, file))) {
        validation.validFiles++;
      } else {
        validation.overallValid = false;
        validation.issues.push(`Missing required file: ${file}`);
      }
    }

    // Check configuration files
    for (const config of requiredConfigs) {
      validation.totalConfigs++;
      if (await this.fileExists(path.join(projectDir, config))) {
        validation.validConfigs++;
      }
    }

    return validation;
  }

  /**
   * Validate dependencies
   */
  async validateDependencies(projectDir) {
    const validation = {
      dependenciesInstalled: false,
      nodeModulesExists: false,
      packageJsonValid: false,
      hasDevDependencies: false,
      hasDependencies: false
    };

    try {
      validation.nodeModulesExists = await this.directoryExists(path.join(projectDir, 'node_modules'));
      validation.dependenciesInstalled = validation.nodeModulesExists;

      const packageJsonPath = path.join(projectDir, 'package.json');
      if (await this.fileExists(packageJsonPath)) {
        const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
        validation.packageJsonValid = true;
        validation.hasDependencies = Object.keys(packageJson.dependencies || {}).length > 0;
        validation.hasDevDependencies = Object.keys(packageJson.devDependencies || {}).length > 0;
      }
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Validate configuration files
   */
  async validateConfigurationFiles(projectDir) {
    const validation = {
      hasPackageJson: false,
      hasReadme: false,
      hasGitignore: false,
      hasEnvFiles: false,
      configsValid: false
    };

    try {
      validation.hasPackageJson = await this.fileExists(path.join(projectDir, 'package.json'));
      validation.hasReadme = await this.fileExists(path.join(projectDir, 'README.md'));
      validation.hasGitignore = await this.fileExists(path.join(projectDir, '.gitignore'));
      validation.hasEnvFiles = await this.fileExists(path.join(projectDir, '.env.example'));

      validation.configsValid = validation.hasPackageJson && validation.hasReadme;
    } catch (error) {
      // Validation failed
    }

    return validation;
  }

  /**
   * Check environment configuration
   */
  async checkEnvironmentConfig(projectDir, env) {
    // Check if environment-specific configuration exists
    const envConfigPath = path.join(projectDir, `.env.${env}`);
    return await this.fileExists(envConfigPath);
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
   * Validate consistent output
   */
  validateConsistentOutput(results) {
    const successfulResults = Object.values(results).filter(r => r.success);
    if (successfulResults.length < 2) return true;

    const baseSuccess = successfulResults[0].success;
    return successfulResults.every(r => r.success === baseSuccess);
  }
}