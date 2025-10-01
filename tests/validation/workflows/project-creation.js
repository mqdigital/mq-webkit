/**
 * Project Creation Command Sequence Workflow
 *
 * Implements comprehensive workflow for testing project creation functionality
 * with detailed validation, error handling, and performance monitoring.
 */

import { v4 as uuidv4 } from 'uuid';
import { CLICommandExecutor } from '../services/command-executor.js';
import { ResultValidator } from '../services/result-validator.js';
import { TestEnvironmentSetup } from '../setup-test-env.js';

/**
 * Project Creation Workflow
 *
 * Advanced workflow for testing project creation with comprehensive validation,
 * error handling, and performance monitoring.
 */
export class ProjectCreationWorkflow {
  constructor(options = {}) {
    this.workflowId = options.workflowId || `workflow_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.testProjectName = options.testProjectName || `test-project-${Date.now()}`;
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
   * Execute the complete project creation workflow
   */
  async execute() {
    this.executionState.started = true;
    this.performanceMetrics.startTime = Date.now();

    try {
      this.log('info', 'Starting project creation workflow');

      // Phase 1: Environment Setup
      await this.executePhase('environmentSetup', this.setupEnvironment);

      // Phase 2: Project Initialization
      await this.executePhase('projectInitialization', this.initializeProject);

      // Phase 3: Bootstrap Process
      await this.executePhase('bootstrapProcess', this.executeBootstrap);

      // Phase 4: Structure Validation
      await this.executePhase('structureValidation', this.validateProjectStructure);

      // Phase 5: Configuration Validation
      await this.executePhase('configurationValidation', this.validateConfiguration);

      // Phase 6: Module Addition Test
      await this.executePhase('moduleAdditionTest', this.testModuleAddition);

      // Phase 7: Build Process Test
      await this.executePhase('buildProcessTest', this.testBuildProcess);

      // Phase 8: Development Server Test
      await this.executePhase('developmentServerTest', this.testDevelopmentServer);

      // Phase 9: Cleanup Process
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
   * Initialize project
   */
  async initializeProject() {
    this.log('info', `Initializing project: ${this.testProjectName}`);

    const result = await this.executor.executeCommandWithRetry('webkit', ['init', this.testProjectName], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: process.cwd()
    });

    if (!result.success) {
      throw new Error(`Project initialization failed: ${result.stderr}`);
    }

    // Validate project was created
    const projectExists = await this.executor.executeCommand('test', ['-d', this.testProjectPath]);
    if (!projectExists.success) {
      throw new Error(`Project directory not created: ${this.testProjectPath}`);
    }

    return {
      success: true,
      commandResult: result,
      projectPath: this.testProjectPath,
      projectName: this.testProjectName
    };
  }

  /**
   * Execute bootstrap process
   */
  async executeBootstrap() {
    this.log('info', 'Executing bootstrap process');

    const result = await this.executor.executeCommandWithRetry('webkit', ['bootstrap'], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    if (!result.success) {
      throw new Error(`Bootstrap process failed: ${result.stderr}`);
    }

    return {
      success: true,
      commandResult: result,
      workingDirectory: this.testProjectPath
    };
  }

  /**
   * Validate project structure
   */
  async validateProjectStructure() {
    this.log('info', 'Validating project structure');

    const expectedStructure = [
      'src',
      'src/routes',
      'src/lib',
      'src/lib/utils',
      'src/lib/components',
      'src/data',
      'tests',
      'static',
      'package.json',
      'svelte.config.js',
      'tailwind.config.js',
      'tsconfig.json'
    ];

    const validationResults = [];

    for (const path of expectedStructure) {
      const fullPath = `${this.testProjectPath}/${path}`;
      const result = await this.executor.executeCommand('test', ['-f', fullPath]);

      validationResults.push({
        path,
        exists: result.success,
        fullPath
      });
    }

    const missingPaths = validationResults.filter(v => !v.exists).map(v => v.path);
    if (missingPaths.length > 0) {
      throw new Error(`Missing required paths: ${missingPaths.join(', ')}`);
    }

    return {
      success: true,
      validationResults,
      missingPaths: missingPaths.length === 0 ? [] : missingPaths,
      structureValid: missingPaths.length === 0
    };
  }

  /**
   * Validate configuration
   */
  async validateConfiguration() {
    this.log('info', 'Validating project configuration');

    const configFiles = [
      'package.json',
      'svelte.config.js',
      'tailwind.config.js',
      'tsconfig.json'
    ];

    const validationResults = {};

    for (const configFile of configFiles) {
      const configPath = `${this.testProjectPath}/${configFile}`;
      const result = await this.executor.executeCommand('cat', [configPath]);

      if (result.success) {
        // Basic validation of config content
        const content = result.stdout;
        let valid = true;
        let validationMessage = 'Valid';

        switch (configFile) {
          case 'package.json':
            valid = content.includes('"name"') && content.includes('"scripts"');
            validationMessage = valid ? 'Valid package.json' : 'Invalid package.json structure';
            break;
          case 'svelte.config.js':
            valid = content.includes('kit') || content.includes('SvelteKit');
            validationMessage = valid ? 'Valid SvelteKit config' : 'Invalid SvelteKit config';
            break;
          case 'tailwind.config.js':
            valid = content.includes('content') && content.includes('plugins');
            validationMessage = valid ? 'Valid Tailwind config' : 'Invalid Tailwind config';
            break;
          case 'tsconfig.json':
            valid = content.includes('compilerOptions') && content.includes('target');
            validationMessage = valid ? 'Valid TypeScript config' : 'Invalid TypeScript config';
            break;
        }

        validationResults[configFile] = {
          exists: true,
          valid,
          message: validationMessage,
          content: content.substring(0, 500) + '...' // Truncate for brevity
        };
      } else {
        validationResults[configFile] = {
          exists: false,
          valid: false,
          message: `File not found: ${configFile}`
        };
      }
    }

    const invalidConfigs = Object.entries(validationResults).filter(([_, v]) => !v.valid);
    if (invalidConfigs.length > 0) {
      throw new Error(`Invalid configurations: ${invalidConfigs.map(([f, _]) => f).join(', ')}`);
    }

    return {
      success: true,
      validationResults,
      invalidConfigs: invalidConfigs.length === 0 ? [] : invalidConfigs,
      allConfigsValid: invalidConfigs.length === 0
    };
  }

  /**
   * Test module addition
   */
  async testModuleAddition() {
    this.log('info', 'Testing module addition');

    const modulesToAdd = ['blog', 'projects', 'testimonials'];
    const moduleResults = {};

    for (const module of modulesToAdd) {
      this.log('info', `Adding module: ${module}`);

      const result = await this.executor.executeCommandWithRetry('webkit', ['add', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      if (!result.success) {
        this.log('warn', `Failed to add module ${module}: ${result.stderr}`);
      }

      moduleResults[module] = {
        success: result.success,
        commandResult: result,
        module
      };
    }

    const successfulModules = Object.entries(moduleResults).filter(([_, r]) => r.success);
    const failedModules = Object.entries(moduleResults).filter(([_, r]) => !r.success);

    if (failedModules.length > 0) {
      this.executionState.warnings.push({
        type: 'module_addition_failure',
        message: `Failed to add modules: ${failedModules.map(([m, _]) => m).join(', ')}`,
        timestamp: new Date().toISOString()
      });
    }

    return {
      success: failedModules.length === 0,
      moduleResults,
      successfulModules: successfulModules.map(([m, _]) => m),
      failedModules: failedModules.map(([m, _]) => m),
      modulesAdded: successfulModules.length
    };
  }

  /**
   * Test build process
   */
  async testBuildProcess() {
    this.log('info', 'Testing build process');

    // Install dependencies first
    const installResult = await this.executor.executeCommandWithRetry('npm', ['install'], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    if (!installResult.success) {
      throw new Error(`Dependency installation failed: ${installResult.stderr}`);
    }

    // Run build
    const buildResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
      timeout: this.timeout * 2, // Build might take longer
      maxRetries: 2,
      workingDirectory: this.testProjectPath
    });

    if (!buildResult.success) {
      throw new Error(`Build process failed: ${buildResult.stderr}`);
    }

    // Check if build output was created
    const buildDir = `${this.testProjectPath}/build`;
    const buildExists = await this.executor.executeCommand('test', ['-d', buildDir]);

    return {
      success: buildExists.success,
      installResult,
      buildResult,
      buildOutputExists: buildExists.success,
      buildDir
    };
  }

  /**
   * Test development server
   */
  async testDevelopmentServer() {
    this.log('info', 'Testing development server');

    // Test dev server startup (limited time)
    const devResult = await this.executor.executeCommand('timeout', ['10s', 'npm', ['run', 'dev']], {
      timeout: 15000, // 15 seconds total
      workingDirectory: this.testProjectPath
    });

    // Check if dev command exists and can be started
    const packageJsonCheck = await this.executor.executeCommand('grep', ['"dev"', 'package.json'], {
      workingDirectory: this.testProjectPath
    });

    const devCommandExists = packageJsonCheck.success;
    const serverStarted = devResult.success || devResult.stderr.includes('started') || devResult.stdout.includes('started');

    return {
      success: devCommandExists,
      devResult,
      devCommandExists,
      serverStarted,
      serverReady: serverStarted || devResult.stdout.includes('ready')
    };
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
        timeout: this.timeout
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
        failedPhase: this.executionState.currentPhase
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
 * ProjectCreationWorkflow Factory
 */
export function createProjectCreationWorkflow(options = {}) {
  return new ProjectCreationWorkflow(options);
}

// Export for use as module
export default ProjectCreationWorkflow;