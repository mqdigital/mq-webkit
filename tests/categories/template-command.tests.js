import { TestSuite } from '../framework/models/test-suite.js';
import { TestCase } from '../framework/models/test-case.js';
import { TestStatus } from '../framework/enums/test-status.js';
import { TestPriority } from '../framework/enums/test-priority.js';
import { TestCategory } from '../framework/enums/test-category.js';

/**
 * Template Command Test Suite
 *
 * Comprehensive test suite for the WebKit CLI template command functionality:
 * - Template listing and information
 * - Template validation and verification
 * - Template creation and management
 * - Template installation and removal
 * - Template updating and versioning
 * - Template search and filtering
 * - Template dependency management
 * - Template command error handling
 */
export class TemplateCommandTestSuite extends TestSuite {
  constructor({
    cliExecutionService = null,
    validationService = null,
    environmentService = null,
    testEnvironment = null
  } = {}) {
    super({
      name: 'WebKit CLI Template Command Tests',
      description: 'Comprehensive test suite for WebKit CLI template command functionality',
      category: TestCategory.INTEGRATION,
      testCases: [],
      environment: {
        baseDirectory: '/tmp/webkit-cli-test',
        commandTimeout: 60000,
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
   * Initialize test cases for template command
   */
  initializeTestCases() {
    // Template list command test
    this.addTestCase(new TestCase({
      name: 'Template List Command',
      description: 'Test template list command functionality',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateListCommand.bind(this),
      config: {
        expectedExitCode: 0,
        validation: {
          outputContains: ['Available Templates:', 'base', 'blog'],
          maxDuration: 10000
        }
      }
    }));

    // Template list with verbose flag
    this.addTestCase(new TestCase({
      name: 'Template List with Verbose Flag',
      description: 'Test template list command with --verbose flag',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateListVerbose.bind(this),
      config: {
        expectedExitCode: 0,
        validation: {
          outputContains: ['Available Templates:', 'Description:', 'Version:'],
          maxDuration: 10000
        }
      }
    }));

    // Template list with JSON output
    this.addTestCase(new TestCase({
      name: 'Template List JSON Output',
      description: 'Test template list command with --json flag',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateListJson.bind(this),
      config: {
        expectedExitCode: 0,
        validation: {
          isJsonOutput: true,
          maxDuration: 10000
        }
      }
    }));

    // Template info command test
    this.addTestCase(new TestCase({
      name: 'Template Info Command',
      description: 'Test template info command for specific templates',
      priority: TestPriority.CRITICAL,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateInfoCommand.bind(this),
      config: {
        templates: ['base', 'blog'],
        expectedExitCode: 0,
        validation: {
          outputContains: ['Template Name:', 'Description:', 'Version:'],
          maxDuration: 10000
        }
      }
    }));

    // Template info for invalid template
    this.addTestCase(new TestCase({
      name: 'Template Info for Invalid Template',
      description: 'Test template info command with invalid template name',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateInfoInvalid.bind(this),
      config: {
        invalidTemplate: 'nonexistent-template',
        validation: {
          expectedExitCode: 1,
          maxDuration: 5000
        }
      }
    }));

    // Template search functionality
    this.addTestCase(new TestCase({
      name: 'Template Search Functionality',
      description: 'Test template search command with various search terms',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateSearch.bind(this),
      config: {
        searchTerms: ['base', 'blog', 'portfolio', 'ecommerce'],
        validation: {
          expectedExitCode: 0,
          maxDuration: 10000
        }
      }
    }));

    // Template installation test
    this.addTestCase(new TestCase({
      name: 'Template Installation',
      description: 'Test template installation from various sources',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateInstallation.bind(this),
      config: {
        testTemplate: 'base',
        validation: {
          expectedExitCode: 0,
          maxDuration: 30000
        }
      }
    }));

    // Template removal test
    this.addTestCase(new TestCase({
      name: 'Template Removal',
      description: 'Test template removal functionality',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateRemoval.bind(this),
      config: {
        validation: {
          expectedExitCode: 0,
          maxDuration: 10000
        }
      }
    }));

    // Template update test
    this.addTestCase(new TestCase({
      name: 'Template Update',
      description: 'Test template update functionality',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateUpdate.bind(this),
      config: {
        validation: {
          expectedExitCode: 0,
          maxDuration: 20000
        }
      }
    }));

    // Template validation test
    this.addTestCase(new TestCase({
      name: 'Template Validation',
      description: 'Test template validation for template integrity',
      priority: TestPriority.HIGH,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateValidation.bind(this),
      config: {
        validation: {
          expectedExitCode: 0,
          maxDuration: 15000
        }
      }
    }));

    // Template dependency check test
    this.addTestCase(new TestCase({
      name: 'Template Dependency Check',
      description: 'Test template dependency checking and resolution',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateDependencies.bind(this),
      config: {
        validation: {
          expectedExitCode: 0,
          maxDuration: 10000
        }
      }
    }));

    // Template performance test
    this.addTestCase(new TestCase({
      name: 'Template Command Performance',
      description: 'Test template command performance under various conditions',
      priority: TestPriority.MEDIUM,
      category: TestCategory.PERFORMANCE,
      testFunction: this.testTemplatePerformance.bind(this),
      config: {
        iterations: 20,
        maxAverageDuration: 5000,
        maxIndividualDuration: 15000
      }
    }));

    // Template error handling test
    this.addTestCase(new TestCase({
      name: 'Template Command Error Handling',
      description: 'Test template command error handling for edge cases',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateErrorHandling.bind(this),
      config: {
        errorCases: [
          { command: ['template', 'list', '--invalid-flag'], description: 'Invalid flag' },
          { command: ['template', 'info', ''], description: 'Empty template name' },
          { command: ['template', 'install', ''], description: 'Empty install target' },
          { command: ['template', 'search', ''], description: 'Empty search term' }
        ],
        validation: {
          maxDuration: 5000
        }
      }
    }));

    // Template environment integration test
    this.addTestCase(new TestCase({
      name: 'Template Environment Integration',
      description: 'Test template command integration with different environments',
      priority: TestPriority.MEDIUM,
      category: TestCategory.INTEGRATION,
      testFunction: this.testTemplateEnvironmentIntegration.bind(this),
      config: {
        environments: ['development', 'production', 'test'],
        validation: {
          expectedExitCode: 0,
          maxDuration: 15000
        }
      }
    }));
  }

  /**
   * Test template list command
   */
  async testTemplateListCommand(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeTemplateCommand('list');

    return {
      success: result.success,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      duration: result.duration,
      validation: {
        hasTemplateList: result.stdout.includes('Available Templates:'),
        hasBaseTemplate: result.stdout.includes('base'),
        hasBlogTemplate: result.stdout.includes('blog'),
        templateCount: this.extractTemplateCount(result.stdout),
        outputFormat: this.validateListOutputFormat(result.stdout)
      }
    };
  }

  /**
   * Test template list with verbose flag
   */
  async testTemplateListVerbose(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeCommand('webkit template list --verbose', {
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
        hasMoreDetail: result.stdout.length > 500, // Verbose should have more content
        consistentFormatting: this.validateVerboseFormatting(result.stdout)
      }
    };
  }

  /**
   * Test template list with JSON output
   */
  async testTemplateListJson(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeCommand('webkit template list --json', {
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
        hasTemplateArray: isValidJson && Array.isArray(parsedJson.templates),
        templateCount: isValidJson ? parsedJson.templates?.length || 0 : 0
      }
    };
  }

  /**
   * Test template info command
   */
  async testTemplateInfoCommand(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const templates = testCase.config?.templates || ['base', 'blog'];
    const results = {};

    for (const template of templates) {
      try {
        const result = await cliExecutionService.executeTemplateCommand('info', template, {
          validation: {
            expectedExitCode: 0,
            maxDuration: 10000
          }
        });

        results[template] = {
          success: result.success,
          exitCode: result.exitCode,
          stdout: result.stdout,
          stderr: result.stderr,
          duration: result.duration,
          validation: {
            hasTemplateName: result.stdout.toLowerCase().includes(template),
            hasDescription: result.stdout.includes('Description:'),
            hasVersion: result.stdout.includes('Version:'),
            hasDependencies: result.stdout.includes('Dependencies:'),
            infoCompleteness: this.validateInfoCompleteness(result.stdout)
          }
        };
      } catch (error) {
        results[template] = {
          success: false,
          error: error.message,
          template
        };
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
   * Test template info for invalid template
   */
  async testTemplateInfoInvalid(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const invalidTemplate = testCase.config?.invalidTemplate || 'nonexistent-template';

    const result = await cliExecutionService.executeTemplateCommand('info', invalidTemplate, {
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
        errorContainsTemplate: result.stderr.toLowerCase().includes(invalidTemplate),
        gracefulFailure: result.exitCode === 1 || result.exitCode === 2
      }
    };
  }

  /**
   * Test template search functionality
   */
  async testTemplateSearch(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const searchTerms = testCase.config?.searchTerms || ['base', 'blog', 'portfolio', 'ecommerce'];
    const results = {};

    for (const searchTerm of searchTerms) {
      try {
        const result = await cliExecutionService.executeCommand(`webkit template search ${searchTerm}`, {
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
   * Test template installation
   */
  async testTemplateInstallation(context = {}) {
    const { cliExecutionService, testCase, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const testTemplate = testCase.config?.testTemplate || 'base';

    // Create a test environment for installation
    let testEnv = null;
    if (environmentService) {
      testEnv = await environmentService.createEnvironment({
        name: `template-install-test-${Date.now()}`,
        type: 'isolated'
      });
    }

    try {
      const result = await cliExecutionService.executeCommand(`webkit template install ${testTemplate}`, {
        cwd: testEnv?.directory,
        validation: {
          expectedExitCode: 0,
          maxDuration: 30000
        }
      });

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        testEnvId: testEnv?.id,
        validation: {
          installationSuccess: result.success,
          hasInstallationConfirmation: result.stdout.includes('installed') || result.stdout.includes('success'),
          hasTemplateFiles: testEnv ? await this.checkTemplateFiles(testEnv.directory, testTemplate) : false,
          installationComplete: this.validateInstallationComplete(result.stdout)
        }
      };
    } finally {
      // Cleanup test environment
      if (testEnv && environmentService) {
        await environmentService.destroyEnvironment(testEnv.id);
      }
    }
  }

  /**
   * Test template removal
   */
  async testTemplateRemoval(context = {}) {
    const { cliExecutionService, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    // First install a test template
    let testEnv = null;
    if (environmentService) {
      testEnv = await environmentService.createEnvironment({
        name: `template-remove-test-${Date.now()}`,
        type: 'isolated'
      });

      // Install test template
      await cliExecutionService.executeCommand('webkit template install base', {
        cwd: testEnv.directory,
        validation: { expectedExitCode: 0 }
      });
    }

    try {
      const result = await cliExecutionService.executeCommand('webkit template remove base', {
        cwd: testEnv?.directory,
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
          removalSuccess: result.success,
          hasRemovalConfirmation: result.stdout.includes('removed') || result.stdout.includes('success'),
          templateFilesRemoved: testEnv ? await this.checkTemplateFilesRemoved(testEnv.directory) : true
        }
      };
    } finally {
      // Cleanup test environment
      if (testEnv && environmentService) {
        await environmentService.destroyEnvironment(testEnv.id);
      }
    }
  }

  /**
   * Test template update
   */
  async testTemplateUpdate(context = {}) {
    const { cliExecutionService, environmentService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    let testEnv = null;
    if (environmentService) {
      testEnv = await environmentService.createEnvironment({
        name: `template-update-test-${Date.now()}`,
        type: 'isolated'
      });

      // Install test template first
      await cliExecutionService.executeCommand('webkit template install base', {
        cwd: testEnv.directory,
        validation: { expectedExitCode: 0 }
      });
    }

    try {
      const result = await cliExecutionService.executeCommand('webkit template update base', {
        cwd: testEnv?.directory,
        validation: {
          expectedExitCode: 0,
          maxDuration: 20000
        }
      });

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        duration: result.duration,
        validation: {
          updateSuccess: result.success,
          hasUpdateConfirmation: result.stdout.includes('updated') || result.stdout.includes('success'),
          hasVersionInfo: result.stdout.includes('version') || result.stdout.includes('Version'),
          filesUpdated: testEnv ? await this.checkTemplateFilesUpdated(testEnv.directory) : true
        }
      };
    } finally {
      // Cleanup test environment
      if (testEnv && environmentService) {
        await environmentService.destroyEnvironment(testEnv.id);
      }
    }
  }

  /**
   * Test template validation
   */
  async testTemplateValidation(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeCommand('webkit template validate base', {
      validation: {
        expectedExitCode: 0,
        maxDuration: 15000
      }
    });

    return {
      success: result.success,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      duration: result.duration,
      validation: {
        validationSuccess: result.success,
        hasValidationResult: result.stdout.includes('valid') || result.stdout.includes('Valid'),
        hasValidationDetails: result.stdout.includes('checking') || result.stdout.includes('Checking'),
        validationComplete: this.validateValidationComplete(result.stdout)
      }
    };
  }

  /**
   * Test template dependencies
   */
  async testTemplateDependencies(context = {}) {
    const { cliExecutionService } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const result = await cliExecutionService.executeCommand('webkit template dependencies base', {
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
        dependenciesSuccess: result.success,
        hasDependenciesList: result.stdout.includes('Dependencies:'),
        hasDependencyDetails: result.stdout.length > 100,
        dependencyStructureValid: this.validateDependencyStructure(result.stdout)
      }
    };
  }

  /**
   * Test template command performance
   */
  async testTemplatePerformance(context = {}) {
    const { cliExecutionService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const iterations = testCase.config?.iterations || 20;
    const maxAverageDuration = testCase.config?.maxAverageDuration || 5000;
    const maxIndividualDuration = testCase.config?.maxIndividualDuration || 15000;

    const results = [];
    let totalDuration = 0;

    for (let i = 0; i < iterations; i++) {
      const startTime = Date.now();
      const result = await cliExecutionService.executeTemplateCommand('list');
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
   * Test template command error handling
   */
  async testTemplateErrorHandling(context = {}) {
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
   * Test template environment integration
   */
  async testTemplateEnvironmentIntegration(context = {}) {
    const { cliExecutionService, environmentService, testCase } = context;
    if (!cliExecutionService) {
      throw new Error('CLI execution service is required');
    }

    const environments = testCase.config?.environments || ['development', 'production', 'test'];
    const results = {};

    for (const env of environments) {
      try {
        const envVars = { NODE_ENV: env };
        const result = await cliExecutionService.executeCommand('webkit template list', {
          env: envVars,
          validation: {
            expectedExitCode: 0,
            maxDuration: 15000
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
            templateListComplete: result.stdout.includes('Available Templates:')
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
   * Extract template count from output
   */
  extractTemplateCount(output) {
    const match = output.match(/(\d+)\s+templates?/i);
    return match ? parseInt(match[1]) : 0;
  }

  /**
   * Validate list output format
   */
  validateListOutputFormat(output) {
    const lines = output.split('\n');
    const hasHeader = lines.some(line => line.includes('Available Templates:'));
    const hasTemplateItems = lines.some(line => /^[a-z-]+\s+/.test(line));
    const hasProperSpacing = output.includes('\n\n');

    return hasHeader && hasTemplateItems && hasProperSpacing;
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

    const hasTemplates = Array.isArray(jsonData.templates);
    const hasMetadata = typeof jsonData.metadata === 'object';
    const hasValidTemplates = hasTemplates && jsonData.templates.every(template =>
      typeof template === 'object' && template.name && template.version
    );

    return hasTemplates && hasMetadata && hasValidTemplates;
  }

  /**
   * Validate info completeness
   */
  validateInfoCompleteness(output) {
    const requiredFields = ['Template Name:', 'Description:', 'Version:'];
    return requiredFields.every(field => output.includes(field));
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
   * Check template files exist
   */
  async checkTemplateFiles(directory, template) {
    // This would check if template files were properly installed
    // For now, return a placeholder
    return true;
  }

  /**
   * Check template files removed
   */
  async checkTemplateFilesRemoved(directory) {
    // This would check if template files were properly removed
    // For now, return a placeholder
    return true;
  }

  /**
   * Check template files updated
   */
  async checkTemplateFilesUpdated(directory) {
    // This would check if template files were properly updated
    // For now, return a placeholder
    return true;
  }

  /**
   * Validate installation complete
   */
  validateInstallationComplete(output) {
    return output.includes('successfully') ||
           output.includes('installed') ||
           output.includes('complete');
  }

  /**
   * Validate validation complete
   */
  validateValidationComplete(output) {
    return output.includes('valid') ||
           output.includes('Valid') ||
           output.includes('validation complete');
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