/**
 * Module Management Command Sequence Workflow
 *
 * Implements comprehensive workflow for testing module management functionality
 * with detailed validation, error handling, and performance monitoring.
 */

import { v4 as uuidv4 } from 'uuid';
import { CLICommandExecutor } from '../services/command-executor.js';
import { ResultValidator } from '../services/result-validator.js';
import { TestEnvironmentSetup } from '../setup-test-env.js';

/**
 * Module Management Workflow
 *
 * Advanced workflow for testing module management with comprehensive validation,
 * error handling, and performance monitoring.
 */
export class ModuleManagementWorkflow {
  constructor(options = {}) {
    this.workflowId = options.workflowId || `workflow_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.testProjectName = options.testProjectName || `test-module-project-${Date.now()}`;
    this.testProjectPath = options.testProjectPath || `${process.cwd()}/${this.testProjectName}`;
    this.executor = options.executor || new CLICommandExecutor(options.executorOptions);
    this.validator = options.validator || new ResultValidator(options.validatorOptions);
    this.environmentSetup = options.environmentSetup || new TestEnvironmentSetup(options.environmentOptions);
    this.enableCleanup = options.enableCleanup !== false;
    this.enableValidation = options.enableValidation !== false;
    this.enablePerformanceTracking = options.enablePerformanceTracking !== false;
    this.maxRetries = options.maxRetries || 3;
    this.timeout = options.timeout || 60000;
    this.logLevel = options.logLevel || 'info';

    // Available modules
    this.availableModules = ['blog', 'case-studies', 'projects', 'testimonials'];

    // Workflow state
    this.executionState = {
      started: false,
      completed: false,
      currentPhase: 'initialization',
      progress: 0,
      errors: [],
      warnings: [],
      results: []
    };

    // Performance tracking
    this.performanceMetrics = {
      startTime: null,
      endTime: null,
      totalDuration: null,
      phaseDurations: {},
      cumulativeExecutionTime: 0
    };

    // Event handlers
    this.eventHandlers = {};
  }

  /**
   * Execute the complete module management workflow
   */
  async execute() {
    this.executionState.started = true;
    this.performanceMetrics.startTime = Date.now();

    try {
      this.log('info', 'Starting module management workflow');

      // Phase 1: Environment Setup
      await this.executePhase('environmentSetup', this.setupEnvironment);

      // Phase 2: Project Setup
      await this.executePhase('projectSetup', this.setupProject);

      // Phase 3: Module Addition Tests
      await this.executePhase('moduleAdditionTests', this.testModuleAddition);

      // Phase 4: Multiple Module Addition
      await this.executePhase('multipleModuleAddition', this.testMultipleModuleAddition);

      // Phase 5: Module Validation
      await this.executePhase('moduleValidation', this.validateModules);

      // Phase 6: Module Removal Tests
      await this.executePhase('moduleRemovalTests', this.testModuleRemoval);

      // Phase 7: Module Dependency Testing
      await this.executePhase('moduleDependencyTesting', this.testModuleDependencies);

      // Phase 8: Module Configuration Testing
      await this.executePhase('moduleConfigurationTesting', this.testModuleConfiguration);

      // Phase 9: Module Integration Testing
      await this.executePhase('moduleIntegrationTesting', this.testModuleIntegration);

      // Phase 10: Module Cleanup Testing
      await this.executePhase('moduleCleanupTesting', this.testModuleCleanup);

      // Phase 11: Complete Module Lifecycle
      await this.executePhase('completeModuleLifecycle', this.testCompleteModuleLifecycle);

      // Phase 12: Cleanup Process
      if (this.enableCleanup) {
        await this.executePhase('cleanupProcess', this.cleanupProject);
      }

      this.executionState.completed = true;
      this.executionState.progress = 100;
      this.performanceMetrics.endTime = Date.now();
      this.performanceMetrics.totalDuration = this.performanceMetrics.endTime - this.performanceMetrics.startTime;

      const workflowResult = this.generateWorkflowResult();
      this.triggerEvent('workflowCompleted', workflowResult);

      return workflowResult;

    } catch (error) {
      this.executionState.errors.push({
        phase: this.executionState.currentPhase,
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });

      this.log('error', `Workflow failed in phase ${this.executionState.currentPhase}: ${error.message}`);

      const errorResult = this.generateErrorResult(error);
      this.triggerEvent('workflowFailed', errorResult);

      return errorResult;
    }
  }

  /**
   * Execute a workflow phase
   */
  async executePhase(phaseName, phaseFunction) {
    const phaseStartTime = Date.now();
    this.executionState.currentPhase = phaseName;

    this.log('info', `Executing phase: ${phaseName}`);

    try {
      const result = await phaseFunction.call(this);
      const phaseDuration = Date.now() - phaseStartTime;

      this.performanceMetrics.phaseDurations[phaseName] = phaseDuration;
      this.performanceMetrics.cumulativeExecutionTime += phaseDuration;

      this.executionState.results.push({
        phase: phaseName,
        result,
        duration: phaseDuration,
        timestamp: new Date().toISOString(),
        success: result.success !== false
      });

      this.log('info', `Phase ${phaseName} completed successfully in ${phaseDuration}ms`);

      this.triggerEvent('phaseCompleted', {
        phaseName,
        result,
        duration: phaseDuration
      });

      return result;

    } catch (error) {
      const phaseDuration = Date.now() - phaseStartTime;
      this.performanceMetrics.phaseDurations[phaseName] = phaseDuration;

      this.executionState.errors.push({
        phase: phaseName,
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });

      this.log('error', `Phase ${phaseName} failed: ${error.message}`);

      this.triggerEvent('phaseFailed', {
        phaseName,
        error,
        duration: phaseDuration
      });

      throw error;
    }
  }

  /**
   * Setup environment
   */
  async setupEnvironment() {
    this.log('info', 'Setting up test environment');

    // Validate environment
    const envValidation = await this.environmentSetup.validateEnvironment();
    if (!envValidation.valid) {
      throw new Error(`Environment validation failed: ${envValidation.errors.join(', ')}`);
    }

    // Clean up existing test project
    try {
      await this.environmentSetup.cleanupTestProjects([this.testProjectName]);
    } catch (error) {
      this.log('warn', `Cleanup warning: ${error.message}`);
    }

    // Setup test directories
    await this.environmentSetup.setupTestDirectories();

    return {
      success: true,
      environmentValidation: envValidation,
      testProjectName: this.testProjectName,
      testProjectPath: this.testProjectPath
    };
  }

  /**
   * Setup project
   */
  async setupProject() {
    this.log('info', `Setting up project: ${this.testProjectName}`);

    // Initialize project
    const initResult = await this.executor.executeCommandWithRetry('webkit', ['init', this.testProjectName], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: process.cwd()
    });

    if (!initResult.success) {
      throw new Error(`Project initialization failed: ${initResult.stderr}`);
    }

    // Bootstrap project
    const bootstrapResult = await this.executor.executeCommandWithRetry('webkit', ['bootstrap'], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    if (!bootstrapResult.success) {
      throw new Error(`Bootstrap process failed: ${bootstrapResult.stderr}`);
    }

    return {
      success: true,
      initResult,
      bootstrapResult,
      projectPath: this.testProjectPath,
      projectName: this.testProjectName
    };
  }

  /**
   * Test module addition
   */
  async testModuleAddition() {
    this.log('info', 'Testing individual module addition');

    const results = {};

    for (const module of this.availableModules) {
      this.log('info', `Testing addition of module: ${module}`);

      const result = await this.executor.executeCommandWithRetry('webkit', ['add', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      results[module] = {
        success: result.success,
        commandResult: result,
        module
      };

      if (!result.success) {
        this.log('warn', `Failed to add module ${module}: ${result.stderr}`);
      }
    }

    const successfulModules = Object.entries(results).filter(([_, r]) => r.success);
    const failedModules = Object.entries(results).filter(([_, r]) => !r.success);

    return {
      success: failedModules.length === 0,
      results,
      successfulModules: successfulModules.map(([m, _]) => m),
      failedModules: failedModules.map(([m, _]) => m),
      modulesTested: this.availableModules.length
    };
  }

  /**
   * Test multiple module addition
   */
  async testMultipleModuleAddition() {
    this.log('info', 'Testing multiple module addition');

    // Create a fresh project for this test
    const freshProjectName = `${this.testProjectName}-multi`;
    const freshProjectPath = `${process.cwd()}/${freshProjectName}`;

    // Initialize fresh project
    const initResult = await this.executor.executeCommandWithRetry('webkit', ['init', freshProjectName], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: process.cwd()
    });

    if (!initResult.success) {
      throw new Error(`Fresh project initialization failed: ${initResult.stderr}`);
    }

    const bootstrapResult = await this.executor.executeCommandWithRetry('webkit', ['bootstrap'], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: freshProjectPath
    });

    if (!bootstrapResult.success) {
      throw new Error(`Fresh project bootstrap failed: ${bootstrapResult.stderr}`);
    }

    // Add multiple modules at once
    const modulesToAdd = this.availableModules.slice(0, 2); // Add first 2 modules
    const addResults = {};

    for (const module of modulesToAdd) {
      const result = await this.executor.executeCommandWithRetry('webkit', ['add', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: freshProjectPath
      });

      addResults[module] = {
        success: result.success,
        commandResult: result,
        module
      };
    }

    const successfulModules = Object.entries(addResults).filter(([_, r]) => r.success);
    const failedModules = Object.entries(addResults).filter(([_, r]) => !r.success);

    // Clean up fresh project
    try {
      await this.environmentSetup.cleanupTestProjects([freshProjectName]);
    } catch (error) {
      this.log('warn', `Fresh project cleanup warning: ${error.message}`);
    }

    return {
      success: failedModules.length === 0,
      addResults,
      successfulModules: successfulModules.map(([m, _]) => m),
      failedModules: failedModules.map(([m, _]) => m),
      freshProjectUsed: freshProjectName
    };
  }

  /**
   * Validate modules
   */
  async validateModules() {
    this.log('info', 'Validating installed modules');

    const validationResults = {};

    for (const module of this.availableModules) {
      this.log('info', `Validating module: ${module}`);

      const validation = await this.validateIndividualModule(module);
      validationResults[module] = validation;
    }

    const validModules = Object.entries(validationResults).filter(([_, v]) => v.valid);
    const invalidModules = Object.entries(validationResults).filter(([_, v]) => !v.valid);

    return {
      success: invalidModules.length === 0,
      validationResults,
      validModules: validModules.map(([m, _]) => m),
      invalidModules: invalidModules.map(([m, _]) => m),
      modulesValidated: this.availableModules.length
    };
  }

  /**
   * Validate individual module
   */
  async validateIndividualModule(module) {
    const expectedFiles = this.getExpectedModuleFiles(module);
    const validation = {
      valid: true,
      expectedFiles,
      existingFiles: [],
      missingFiles: [],
      additionalFiles: []
    };

    for (const file of expectedFiles) {
      const filePath = `${this.testProjectPath}/${file}`;
      const result = await this.executor.executeCommand('test', ['-f', filePath]);

      if (result.success) {
        validation.existingFiles.push(file);
      } else {
        validation.missingFiles.push(file);
        validation.valid = false;
      }
    }

    return validation;
  }

  /**
   * Get expected module files
   */
  getExpectedModuleFiles(module) {
    const moduleFiles = {
      blog: [
        'src/routes/blog/+page.svelte',
        'src/routes/blog/[slug]/+page.svelte',
        'src/lib/components/blog/blog-post-card.svelte',
        'src/lib/utils/blog-utils.ts',
        'src/data/blog.ts'
      ],
      'case-studies': [
        'src/routes/case-studies/+page.svelte',
        'src/routes/case-studies/[slug]/+page.svelte',
        'src/lib/components/case-studies/case-study-card.svelte',
        'src/lib/utils/case-study-utils.ts',
        'src/data/case-studies.ts'
      ],
      projects: [
        'src/routes/projects/+page.svelte',
        'src/routes/projects/[slug]/+page.svelte',
        'src/lib/components/projects/project-card.svelte',
        'src/lib/utils/project-utils.ts',
        'src/data/projects.ts'
      ],
      testimonials: [
        'src/routes/testimonials/+page.svelte',
        'src/lib/components/testimonials/testimonial-card.svelte',
        'src/lib/utils/testimonial-utils.ts',
        'src/data/testimonials.ts'
      ]
    };

    return moduleFiles[module] || [];
  }

  /**
   * Test module removal
   */
  async testModuleRemoval() {
    this.log('info', 'Testing module removal');

    const removalResults = {};

    // Remove modules one by one
    for (const module of this.availableModules) {
      this.log('info', `Testing removal of module: ${module}`);

      const result = await this.executor.executeCommandWithRetry('webkit', ['remove', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      removalResults[module] = {
        success: result.success,
        commandResult: result,
        module
      };

      if (!result.success) {
        this.log('warn', `Failed to remove module ${module}: ${result.stderr}`);
      }

      // Verify removal
      const validation = await this.validateIndividualModule(module);
      removalResults[module].removed = validation.missingFiles.length === validation.expectedFiles.length;
    }

    const successfulRemovals = Object.entries(removalResults).filter(([_, r]) => r.success && r.removed);
    const failedRemovals = Object.entries(removalResults).filter(([_, r]) => !r.success || !r.removed);

    return {
      success: failedRemovals.length === 0,
      removalResults,
      successfulRemovals: successfulRemovals.map(([m, _]) => m),
      failedRemovals: failedRemovals.map(([m, _]) => m),
      modulesRemoved: successfulRemovals.length
    };
  }

  /**
   * Test module dependencies
   */
  async testModuleDependencies() {
    this.log('info', 'Testing module dependencies');

    // Add modules that might have dependencies
    const modulesWithDependencies = ['blog']; // Blog module might depend on shared components

    const dependencyResults = {};

    for (const module of modulesWithDependencies) {
      this.log('info', `Testing dependencies for module: ${module}`);

      // Add the module
      const addResult = await this.executor.executeCommandWithRetry('webkit', ['add', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      // Check for shared dependencies
      const dependencies = await this.checkModuleDependencies(module);

      dependencyResults[module] = {
        success: addResult.success,
        addResult,
        dependencies,
        module
      };
    }

    const modulesWithValidDeps = Object.entries(dependencyResults).filter(([_, r]) => r.success);
    const modulesWithInvalidDeps = Object.entries(dependencyResults).filter(([_, r]) => !r.success);

    return {
      success: modulesWithInvalidDeps.length === 0,
      dependencyResults,
      modulesWithValidDeps: modulesWithValidDeps.map(([m, _]) => m),
      modulesWithInvalidDeps: modulesWithInvalidDeps.map(([m, _]) => m),
      modulesTested: modulesWithDependencies.length
    };
  }

  /**
   * Check module dependencies
   */
  async checkModuleDependencies(module) {
    const dependencies = [];

    // Check for shared components
    const sharedComponentsPath = 'src/lib/components/shared';
    const sharedComponentsExists = await this.executor.executeCommand('test', ['-d', sharedComponentsPath], {
      workingDirectory: this.testProjectPath
    });

    if (sharedComponentsExists.success) {
      dependencies.push({
        type: 'shared_components',
        path: sharedComponentsPath,
        exists: true
      });
    }

    // Check for utility functions
    const utilsPath = 'src/lib/utils';
    const utilsExists = await this.executor.executeCommand('test', ['-d', utilsPath], {
      workingDirectory: this.testProjectPath
    });

    if (utilsExists.success) {
      dependencies.push({
        type: 'utilities',
        path: utilsPath,
        exists: true
      });
    }

    return dependencies;
  }

  /**
   * Test module configuration
   */
  async testModuleConfiguration() {
    this.log('info', 'Testing module configuration');

    // Add a module
    const testModule = 'blog';
    const addResult = await this.executor.executeCommandWithRetry('webkit', ['add', testModule], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    if (!addResult.success) {
      throw new Error(`Failed to add module for configuration test: ${addResult.stderr}`);
    }

    // Check configuration files
    const configFiles = ['src/data/blog.ts', 'src/lib/utils/blog-utils.ts'];
    const configValidation = {};

    for (const configFile of configFiles) {
      const configPath = `${this.testProjectPath}/${configFile}`;
      const result = await this.executor.executeCommand('test', ['-f', configPath]);

      if (result.success) {
        // Read config file content
        const contentResult = await this.executor.executeCommand('cat', [configPath]);
        const hasValidContent = contentResult.success && contentResult.stdout.length > 0;

        configValidation[configFile] = {
          exists: true,
          hasContent: hasValidContent,
          contentLength: contentResult.success ? contentResult.stdout.length : 0
        };
      } else {
        configValidation[configFile] = {
          exists: false,
          hasContent: false,
          contentLength: 0
        };
      }
    }

    const validConfigs = Object.entries(configValidation).filter(([_, v]) => v.exists && v.hasContent);
    const invalidConfigs = Object.entries(configValidation).filter(([_, v]) => !v.exists || !v.hasContent);

    return {
      success: invalidConfigs.length === 0,
      configValidation,
      validConfigs: validConfigs.map(([f, _]) => f),
      invalidConfigs: invalidConfigs.map(([f, _]) => f),
      moduleTested: testModule
    };
  }

  /**
   * Test module integration
   */
  async testModuleIntegration() {
    this.log('info', 'Testing module integration');

    // Add multiple modules
    const modulesToIntegrate = ['blog', 'projects'];
    const integrationResults = {};

    for (const module of modulesToIntegrate) {
      const result = await this.executor.executeCommandWithRetry('webkit', ['add', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      integrationResults[module] = {
        success: result.success,
        commandResult: result,
        module
      };
    }

    // Test build process with multiple modules
    const buildResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
      timeout: this.timeout * 2,
      maxRetries: 2,
      workingDirectory: this.testProjectPath
    });

    // Check navigation integration
    const navigationPath = 'src/data/navigation.ts';
    const navigationExists = await this.executor.executeCommand('test', ['-f', navigationPath], {
      workingDirectory: this.testProjectPath
    });

    const hasNavigationIntegration = false; // Would need to parse navigation file

    return {
      success: buildResult.success,
      integrationResults,
      buildResult,
      navigationIntegration: {
        navigationFileExists: navigationExists.success,
        hasNavigationIntegration
      },
      modulesIntegrated: Object.values(integrationResults).filter(r => r.success).length
    };
  }

  /**
   * Test module cleanup
   */
  async testModuleCleanup() {
    this.log('info', 'Testing module cleanup');

    // Add a module
    const testModule = 'testimonials';
    const addResult = await this.executor.executeCommandWithRetry('webkit', ['add', testModule], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    // Remove the module
    const removeResult = await this.executor.executeCommandWithRetry('webkit', ['remove', testModule], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    // Check if files were properly cleaned up
    const expectedFiles = this.getExpectedModuleFiles(testModule);
    const cleanupValidation = {};

    for (const file of expectedFiles) {
      const filePath = `${this.testProjectPath}/${file}`;
      const result = await this.executor.executeCommand('test', ['-f', filePath]);

      cleanupValidation[file] = {
        shouldNotExist: true,
        actuallyExists: result.success,
        properlyCleaned: !result.success
      };
    }

    const properlyCleanedFiles = Object.entries(cleanupValidation).filter(([_, v]) => v.properlyCleaned);
    const remainingFiles = Object.entries(cleanupValidation).filter(([_, v]) => v.actuallyExists);

    return {
      success: removeResult.success && remainingFiles.length === 0,
      addResult,
      removeResult,
      cleanupValidation,
      properlyCleanedFiles: properlyCleanedFiles.length,
      remainingFiles: remainingFiles.map(([f, _]) => f),
      moduleTested: testModule
    };
  }

  /**
   * Test complete module lifecycle
   */
  async testCompleteModuleLifecycle() {
    this.log('info', 'Testing complete module lifecycle');

    // Create fresh project for lifecycle test
    const lifecycleProjectName = `${this.testProjectName}-lifecycle`;
    const lifecycleProjectPath = `${process.cwd()}/${lifecycleProjectName}`;

    try {
      // Initialize fresh project
      const initResult = await this.executor.executeCommandWithRetry('webkit', ['init', lifecycleProjectName], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: process.cwd()
      });

      const bootstrapResult = await this.executor.executeCommandWithRetry('webkit', ['bootstrap'], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: lifecycleProjectPath
      });

      // Test full lifecycle: add → use → remove
      const testModule = 'case-studies';
      const lifecycleResults = {
        initialization: { initResult, bootstrapResult },
        addition: {},
        validation: {},
        buildTest: {},
        removal: {},
        finalValidation: {}
      };

      // Add module
      const addResult = await this.executor.executeCommandWithRetry('webkit', ['add', testModule], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: lifecycleProjectPath
      });
      lifecycleResults.addition = addResult;

      // Validate module
      const validation = await this.validateIndividualModuleInPath(testModule, lifecycleProjectPath);
      lifecycleResults.validation = validation;

      // Test build with module
      const buildResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
        timeout: this.timeout * 2,
        maxRetries: 2,
        workingDirectory: lifecycleProjectPath
      });
      lifecycleResults.buildTest = buildResult;

      // Remove module
      const removeResult = await this.executor.executeCommandWithRetry('webkit', ['remove', testModule], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: lifecycleProjectPath
      });
      lifecycleResults.removal = removeResult;

      // Final validation
      const finalValidation = await this.validateIndividualModuleInPath(testModule, lifecycleProjectPath);
      lifecycleResults.finalValidation = finalValidation;

      const lifecycleSuccess =
        initResult.success &&
        bootstrapResult.success &&
        addResult.success &&
        validation.valid &&
        buildResult.success &&
        removeResult.success &&
        finalValidation.missingFiles.length > 0;

      return {
        success: lifecycleSuccess,
        lifecycleResults,
        projectUsed: lifecycleProjectName,
        moduleTested: testModule
      };

    } finally {
      // Clean up lifecycle project
      try {
        await this.environmentSetup.cleanupTestProjects([lifecycleProjectName]);
      } catch (error) {
        this.log('warn', `Lifecycle project cleanup warning: ${error.message}`);
      }
    }
  }

  /**
   * Validate individual module in specific path
   */
  async validateIndividualModuleInPath(module, projectPath) {
    const expectedFiles = this.getExpectedModuleFiles(module);
    const validation = {
      valid: true,
      expectedFiles,
      existingFiles: [],
      missingFiles: [],
      additionalFiles: []
    };

    for (const file of expectedFiles) {
      const filePath = `${projectPath}/${file}`;
      const result = await this.executor.executeCommand('test', ['-f', filePath]);

      if (result.success) {
        validation.existingFiles.push(file);
      } else {
        validation.missingFiles.push(file);
        validation.valid = false;
      }
    }

    return validation;
  }

  /**
   * Cleanup project
   */
  async cleanupProject() {
    this.log('info', 'Cleaning up test project');

    try {
      await this.environmentSetup.cleanupTestProjects([this.testProjectName]);
      return {
        success: true,
        cleanedProject: this.testProjectName
      };
    } catch (error) {
      this.log('warn', `Cleanup warning: ${error.message}`);
      return {
        success: false,
        error: error.message,
        cleanedProject: this.testProjectName
      };
    }
  }

  /**
   * Generate workflow result
   */
  generateWorkflowResult() {
    const successfulPhases = this.executionState.results.filter(r => r.success).length;
    const totalPhases = this.executionState.results.length;
    const successRate = totalPhases > 0 ? (successfulPhases / totalPhases) * 100 : 0;

    return {
      workflowId: this.workflowId,
      success: this.executionState.errors.length === 0,
      completed: this.executionState.completed,
      projectName: this.testProjectName,
      projectPath: this.testProjectPath,
      startTime: this.performanceMetrics.startTime,
      endTime: this.performanceMetrics.endTime,
      totalDuration: this.performanceMetrics.totalDuration,
      phaseResults: this.executionState.results,
      errors: this.executionState.errors,
      warnings: this.executionState.warnings,
      performanceMetrics: {
        totalDuration: this.performanceMetrics.totalDuration,
        cumulativeExecutionTime: this.performanceMetrics.cumulativeExecutionTime,
        phaseDurations: this.performanceMetrics.phaseDurations,
        efficiency: this.performanceMetrics.totalDuration > 0
          ? (this.performanceMetrics.cumulativeExecutionTime / this.performanceMetrics.totalDuration) * 100
          : 0
      },
      summary: {
        totalPhases,
        successfulPhases,
        failedPhases: totalPhases - successfulPhases,
        successRate: successRate.toFixed(2),
        overallStatus: this.executionState.errors.length === 0 ? 'success' : 'failure'
      },
      metadata: {
        enableCleanup: this.enableCleanup,
        enableValidation: this.enableValidation,
        maxRetries: this.maxRetries,
        timeout: this.timeout,
        availableModules: this.availableModules
      }
    };
  }

  /**
   * Generate error result
   */
  generateErrorResult(error) {
    return {
      workflowId: this.workflowId,
      success: false,
      completed: false,
      projectName: this.testProjectName,
      projectPath: this.testProjectPath,
      startTime: this.performanceMetrics.startTime,
      endTime: Date.now(),
      totalDuration: Date.now() - this.performanceMetrics.startTime,
      phaseResults: this.executionState.results,
      errors: this.executionState.errors,
      warnings: this.executionState.warnings,
      performanceMetrics: {
        totalDuration: Date.now() - this.performanceMetrics.startTime,
        cumulativeExecutionTime: this.performanceMetrics.cumulativeExecutionTime,
        phaseDurations: this.performanceMetrics.phaseDurations,
        efficiency: this.performanceMetrics.cumulativeExecutionTime > 0
          ? (this.performanceMetrics.cumulativeExecutionTime / (Date.now() - this.performanceMetrics.startTime)) * 100
          : 0
      },
      summary: {
        totalPhases: this.executionState.results.length,
        successfulPhases: this.executionState.results.filter(r => r.success).length,
        failedPhases: this.executionState.results.filter(r => !r.success).length,
        successRate: this.executionState.results.length > 0
          ? ((this.executionState.results.filter(r => r.success).length / this.executionState.results.length) * 100).toFixed(2)
          : 0,
        overallStatus: 'failure'
      },
      error: error.message,
      metadata: {
        enableCleanup: this.enableCleanup,
        enableValidation: this.enableValidation,
        maxRetries: this.maxRetries,
        timeout: this.timeout,
        failedPhase: this.executionState.currentPhase,
        availableModules: this.availableModules
      }
    };
  }

  /**
   * Get workflow statistics
   */
  getStatistics() {
    return {
      workflowId: this.workflowId,
      status: this.executionState.completed ? 'completed' : this.executionState.started ? 'running' : 'not_started',
      progress: this.executionState.progress,
      currentPhase: this.executionState.currentPhase,
      totalPhases: this.executionState.results.length,
      successfulPhases: this.executionState.results.filter(r => r.success).length,
      errors: this.executionState.errors.length,
      warnings: this.executionState.warnings.length,
      performance: {
        totalDuration: this.performanceMetrics.totalDuration,
        cumulativeExecutionTime: this.performanceMetrics.cumulativeExecutionTime,
        efficiency: this.performanceMetrics.totalDuration > 0
          ? (this.performanceMetrics.cumulativeExecutionTime / this.performanceMetrics.totalDuration) * 100
          : 0
      }
    };
  }

  /**
   * Log message
   */
  log(level, message, data = {}) {
    if (this.logLevel === 'debug' || level === 'error') {
      const timestamp = new Date().toISOString();
      const logEntry = {
        timestamp,
        level,
        message,
        workflowId: this.workflowId,
        phase: this.executionState.currentPhase,
        data
      };

      console.log(`[${timestamp}] [${level.toUpperCase()}] [${this.workflowId}] ${message}`, data);
      this.triggerEvent('log', logEntry);
    }
  }

  /**
   * Trigger event handlers
   */
  triggerEvent(eventName, data) {
    const handlers = this.eventHandlers[eventName];
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Event handler error for ${eventName}:`, error);
        }
      });
    }
  }

  /**
   * Register event handler
   */
  on(eventName, handler) {
    if (!this.eventHandlers[eventName]) {
      this.eventHandlers[eventName] = [];
    }
    this.eventHandlers[eventName].push(handler);
  }

  /**
   * Remove event handler
   */
  off(eventName, handler) {
    if (this.eventHandlers[eventName]) {
      const index = this.eventHandlers[eventName].indexOf(handler);
      if (index > -1) {
        this.eventHandlers[eventName].splice(index, 1);
      }
    }
  }
}

/**
 * ModuleManagementWorkflow Factory
 */
export function createModuleManagementWorkflow(options = {}) {
  return new ModuleManagementWorkflow(options);
}

// Export for use as module
export default ModuleManagementWorkflow;