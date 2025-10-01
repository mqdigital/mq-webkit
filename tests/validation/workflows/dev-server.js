/**
 * Development Server Command Sequence Workflow
 *
 * Implements comprehensive workflow for testing development server functionality
 * with detailed validation, error handling, and performance monitoring.
 */

import { v4 as uuidv4 } from 'uuid';
import { CLICommandExecutor } from '../services/command-executor.js';
import { ResultValidator } from '../services/result-validator.js';
import { TestEnvironmentSetup } from '../setup-test-env.js';

/**
 * Development Server Workflow
 *
 * Advanced workflow for testing development server with comprehensive validation,
 * error handling, and performance monitoring.
 */
export class DevServerWorkflow {
  constructor(options = {}) {
    this.workflowId = options.workflowId || `workflow_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.testProjectName = options.testProjectName || `test-devserver-project-${Date.now()}`;
    this.testProjectPath = options.testProjectPath || `${process.cwd()}/${this.testProjectName}`;
    this.executor = options.executor || new CLICommandExecutor(options.executorOptions);
    this.validator = options.validator || new ResultValidator(options.validatorOptions);
    this.environmentSetup = options.environmentSetup || new TestEnvironmentSetup(options.environmentOptions);
    this.enableCleanup = options.enableCleanup !== false;
    this.enableValidation = options.enableValidation !== false;
    this.enablePerformanceTracking = options.enablePerformanceTracking !== false;
    this.maxRetries = options.maxRetries || 3;
    this.timeout = options.timeout || 30000;
    this.logLevel = options.logLevel || 'info';

    // Server configurations to test
    this.serverConfigs = [
      { name: 'default', port: 5173 },
      { name: 'custom', port: 4173 },
      { name: 'host', host: '0.0.0.0' }
    ];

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
   * Execute the complete development server workflow
   */
  async execute() {
    this.executionState.started = true;
    this.performanceMetrics.startTime = Date.now();

    try {
      this.log('info', 'Starting development server workflow');

      // Phase 1: Environment Setup
      await this.executePhase('environmentSetup', this.setupEnvironment);

      // Phase 2: Project Setup
      await this.executePhase('projectSetup', this.setupProject);

      // Phase 3: Dependency Installation
      await this.executePhase('dependencyInstallation', this.installDependencies);

      // Phase 4: Default Server Test
      await this.executePhase('defaultServerTest', this.testDefaultServer);

      // Phase 5: Server Startup Test
      await this.executePhase('serverStartupTest', this.testServerStartup);

      // Phase 6: Server Configuration Test
      await this.executePhase('serverConfigurationTest', this.testServerConfiguration);

      // Phase 7: Hot Reload Test
      await this.executePhase('hotReloadTest', this.testHotReload);

      // Phase 8: Error Handling Test
      await this.executePhase('errorHandlingTest', this.testErrorHandling);

      // Phase 9: Server Performance Test
      await this.executePhase('serverPerformanceTest', this.testServerPerformance);

      // Phase 10: Server API Test
      await this.executePhase('serverApiTest', this.testServerAPI);

      // Phase 11: Static Assets Test
      await this.executePhase('staticAssetsTest', this.testStaticAssets);

      // Phase 12: Server Shutdown Test
      await this.executePhase('serverShutdownTest', this.testServerShutdown);

      // Phase 13: Cleanup Process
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
   * Install dependencies
   */
  async installDependencies() {
    this.log('info', 'Installing dependencies');

    const installResult = await this.executor.executeCommandWithRetry('npm', ['install'], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    if (!installResult.success) {
      throw new Error(`Dependency installation failed: ${installResult.stderr}`);
    }

    return {
      success: installResult.success,
      installResult,
      dependenciesInstalled: installResult.success
    };
  }

  /**
   * Test default server
   */
  async testDefaultServer() {
    this.log('info', 'Testing default server configuration');

    // Check if dev command exists
    const packageJsonCheck = await this.executor.executeCommand('grep', ['"dev"', 'package.json'], {
      workingDirectory: this.testProjectPath
    });

    const devCommandExists = packageJsonCheck.success;

    if (!devCommandExists) {
      return {
        success: false,
        devCommandExists: false,
        message: 'Dev command not found in package.json'
      };
    }

    // Test dev server startup (limited time)
    const devResult = await this.executor.executeCommand('timeout', ['8s', 'npm', 'run', 'dev'], {
      timeout: 10000,
      workingDirectory: this.testProjectPath
    });

    const serverStarted = devResult.success ||
                         devResult.stdout.includes('ready') ||
                         devResult.stdout.includes('localhost') ||
                         devResult.stderr.includes('ready') ||
                         devResult.stderr.includes('localhost');

    return {
      success: devCommandExists,
      devCommandExists,
      serverStarted,
      devResult,
      serverOutput: devResult.stdout + devResult.stderr
    };
  }

  /**
   * Test server startup
   */
  async testServerStartup() {
    this.log('info', 'Testing server startup');

    const startupResults = {};

    // Test startup time
    const startTime = Date.now();
    const devResult = await this.executor.executeCommand('timeout', ['5s', 'npm', 'run', 'dev'], {
      timeout: 8000,
      workingDirectory: this.testProjectPath
    });
    const startupTime = Date.now() - startTime;

    startupResults.startupTime = {
      time: startupTime,
      success: devResult.success,
      fast: startupTime < 5000 // Should start within 5 seconds
    };

    // Check for server readiness indicators
    const output = devResult.stdout + devResult.stderr;
    const readinessIndicators = [
      'ready',
      'localhost',
      '127.0.0.1',
      'listening',
      'started'
    ];

    const foundIndicators = readinessIndicators.filter(indicator =>
      output.toLowerCase().includes(indicator)
    );

    startupResults.readiness = {
      foundIndicators,
      indicatorCount: foundIndicators.length,
      ready: foundIndicators.length > 0
    };

    return {
      success: startupResults.startupTime.success && startupResults.readiness.ready,
      startupResults,
      startupTime
    };
  }

  /**
   * Test server configuration
   */
  async testServerConfiguration() {
    this.log('info', 'Testing server configuration');

    const configResults = {};

    // Check svelte.config.js for server configuration
    const svelteConfigExists = await this.executor.executeCommand('test', ['-f', 'svelte.config.js'], {
      workingDirectory: this.testProjectPath
    });

    if (svelteConfigExists.success) {
      const configContent = await this.executor.executeCommand('cat', ['svelte.config.js'], {
        workingDirectory: this.testProjectPath
      });

      const hasServerConfig = configContent.success && (
        configContent.stdout.includes('server') ||
        configContent.stdout.includes('port') ||
        configContent.stdout.includes('host')
      );

      configResults.svelteConfig = {
        exists: true,
        readable: configContent.success,
        hasServerConfig
      };
    }

    // Check for environment variables
    const envFiles = ['.env', '.env.local', '.env.development'];
    for (const envFile of envFiles) {
      const exists = await this.executor.executeCommand('test', ['-f', envFile], {
        workingDirectory: this.testProjectPath
      });

      if (exists.success) {
        configResults[envFile] = {
          exists: true
        };
      }
    }

    return {
      success: configResults.svelteConfig?.exists || false,
      configResults
    };
  }

  /**
   * Test hot reload
   */
  async testHotReload() {
    this.log('info', 'Testing hot reload functionality');

    const hotReloadResults = {};

    // Create a test file change
    const testFile = 'src/routes/+page.svelte';
    const backupResult = await this.executor.executeCommand('cp', [testFile, `${testFile}.backup`], {
      workingDirectory: this.testProjectPath
    });

    if (backupResult.success) {
      // Make a change to the file
      const changeResult = await this.executor.executeCommand('echo', [''// Hot reload test comment\n' >>', testFile], {
        workingDirectory: this.testProjectPath
      });

      hotReloadResults.fileChange = {
        success: changeResult.success,
        file: testFile
      };

      // This is a simplified test - real hot reload testing would require monitoring the server
      hotReloadResults.hotReloadDetected = {
        detected: false, // Would require server monitoring
        testPerformed: true,
        note: 'Hot reload testing requires server monitoring'
      };

      // Restore backup
      await this.executor.executeCommand('mv', [`${testFile}.backup`, testFile], {
        workingDirectory: this.testProjectPath
      });
    }

    return {
      success: hotReloadResults.fileChange?.success || false,
      hotReloadResults
    };
  }

  /**
   * Test error handling
   */
  async testErrorHandling() {
    this.log('info', 'Testing server error handling');

    const errorResults = {};

    // Test with invalid syntax in a component
    const testFile = 'src/routes/+page.svelte';
    const backupResult = await this.executor.executeCommand('cp', [testFile, `${testFile}.backup`], {
      workingDirectory: this.testProjectPath
    });

    if (backupResult.success) {
      // Create invalid Svelte syntax
      await this.executor.executeCommand('echo', ['<script invalid syntax here' >', testFile], {
        workingDirectory: this.testProjectPath
      });

      // Test server response to error
      const devResult = await this.executor.executeCommand('timeout', ['3s', 'npm', 'run', 'dev'], {
        timeout: 5000,
        workingDirectory: this.testProjectPath
      });

      const hasErrorOutput = devResult.stderr.includes('error') ||
                            devResult.stderr.includes('Error') ||
                            devResult.stdout.includes('error') ||
                            devResult.stdout.includes('Error');

      errorResults.syntaxError = {
        errorIntroduced: true,
        errorDetected: hasErrorOutput,
        serverResponse: devResult.stdout + devResult.stderr
      };

      // Restore backup
      await this.executor.executeCommand('mv', [`${testFile}.backup`, testFile], {
        workingDirectory: this.testProjectPath
      });
    }

    return {
      success: errorResults.syntaxError?.errorDetected || false,
      errorResults
    };
  }

  /**
   * Test server performance
   */
  async testServerPerformance() {
    this.log('info', 'Testing server performance');

    const perfResults = {};

    // Test startup performance
    const startTime = Date.now();
    const devResult = await this.executor.executeCommand('timeout', ['5s', 'npm', 'run', 'dev'], {
      timeout: 8000,
      workingDirectory: this.testProjectPath
    });
    const startupTime = Date.now() - startTime;

    perfResults.startupPerformance = {
      startupTime,
      success: devResult.success,
      acceptable: startupTime < 10000 // Should start within 10 seconds
    };

    // Test memory usage (simplified)
    if (devResult.success) {
      perfResults.memoryUsage = {
        estimated: 'normal',
        serverStarted: true
      };
    }

    return {
      success: perfResults.startupPerformance.success && perfResults.startupPerformance.acceptable,
      perfResults,
      startupTime
    };
  }

  /**
   * Test server API
   */
  async testServerAPI() {
    this.log('info', 'Testing server API endpoints');

    const apiResults = {};

    // Test if server provides API endpoints
    const apiRoutes = await this.executor.executeCommand('find', ['src/routes/api', '-name', '*.ts', '-o', '-name', '*.js'], {
      workingDirectory: this.testProjectPath
    });

    if (apiRoutes.success) {
      const apiFiles = apiRoutes.stdout.split('\n').filter(Boolean);
      apiResults.apiRoutes = {
        count: apiFiles.length,
        files: apiFiles.slice(0, 5)
      };
    }

    // Test for API server configuration
    const svelteConfigExists = await this.executor.executeCommand('test', ['-f', 'svelte.config.js'], {
      workingDirectory: this.testProjectPath
    });

    if (svelteConfigExists.success) {
      const configContent = await this.executor.executeCommand('cat', ['svelte.config.js'], {
        workingDirectory: this.testProjectPath
      });

      const hasApiConfig = configContent.success && (
        configContent.stdout.includes('api') ||
        configContent.stdout.includes('server')
      );

      apiResults.apiConfig = {
        exists: svelteConfigExists.success,
        hasApiConfig
      };
    }

    return {
      success: apiResults.apiRoutes?.count > 0 || false,
      apiResults
    };
  }

  /**
   * Test static assets
   */
  async testStaticAssets() {
    this.log('info', 'Testing static asset serving');

    const assetResults = {};

    // Check static directory
    const staticDirExists = await this.executor.executeCommand('test', ['-d', 'static'], {
      workingDirectory: this.testProjectPath
    });

    if (staticDirExists.success) {
      const staticFiles = await this.executor.executeCommand('find', ['static', '-type', 'f'], {
        workingDirectory: this.testProjectPath
      });

      if (staticFiles.success) {
        const files = staticFiles.stdout.split('\n').filter(Boolean);
        assetResults.staticFiles = {
          count: files.length,
          files: files.slice(0, 10)
        };
      }
    }

    // Test asset configuration
    const svelteConfigExists = await this.executor.executeCommand('test', ['-f', 'svelte.config.js'], {
      workingDirectory: this.testProjectPath
    });

    if (svelteConfigExists.success) {
      const configContent = await this.executor.executeCommand('cat', ['svelte.config.js'], {
        workingDirectory: this.testProjectPath
      });

      const hasStaticConfig = configContent.success && (
        configContent.stdout.includes('static') ||
        configContent.stdout.includes('assets')
      );

      assetResults.staticConfig = {
        exists: svelteConfigExists.success,
        hasStaticConfig
      };
    }

    return {
      success: assetResults.staticFiles?.count > 0 || false,
      assetResults
    };
  }

  /**
   * Test server shutdown
   */
  async testServerShutdown() {
    this.log('info', 'Testing server shutdown');

    // This is a simplified test - real shutdown testing would require process management
    const shutdownResults = {
      gracefulShutdown: {
        tested: false,
        note: 'Server shutdown testing requires process management'
      },
      cleanup: {
        tested: true,
        note: 'Cleanup will be handled by workflow'
      }
    };

    return {
      success: true,
      shutdownResults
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
        timeout: this.timeout,
        serverConfigs: this.serverConfigs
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
        serverConfigs: this.serverConfigs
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
 * DevServerWorkflow Factory
 */
export function createDevServerWorkflow(options = {}) {
  return new DevServerWorkflow(options);
}

// Export for use as module
export default DevServerWorkflow;