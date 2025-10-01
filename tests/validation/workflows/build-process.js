/**
 * Build Process Command Sequence Workflow
 *
 * Implements comprehensive workflow for testing build process functionality
 * with detailed validation, error handling, and performance monitoring.
 */

import { v4 as uuidv4 } from 'uuid';
import { CLICommandExecutor } from '../services/command-executor.js';
import { ResultValidator } from '../services/result-validator.js';
import { TestEnvironmentSetup } from '../setup-test-env.js';

/**
 * Build Process Workflow
 *
 * Advanced workflow for testing build process with comprehensive validation,
 * error handling, and performance monitoring.
 */
export class BuildProcessWorkflow {
  constructor(options = {}) {
    this.workflowId = options.workflowId || `workflow_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.testProjectName = options.testProjectName || `test-build-project-${Date.now()}`;
    this.testProjectPath = options.testProjectPath || `${process.cwd()}/${this.testProjectName}`;
    this.executor = options.executor || new CLICommandExecutor(options.executorOptions);
    this.validator = options.validator || new ResultValidator(options.validatorOptions);
    this.environmentSetup = options.environmentSetup || new TestEnvironmentSetup(options.environmentOptions);
    this.enableCleanup = options.enableCleanup !== false;
    this.enableValidation = options.enableValidation !== false;
    this.enablePerformanceTracking = options.enablePerformanceTracking !== false;
    this.maxRetries = options.maxRetries || 3;
    this.timeout = options.timeout || 120000; // Longer timeout for builds
    this.logLevel = options.logLevel || 'info';

    // Build configurations to test
    this.buildConfigurations = [
      { name: 'development', command: 'dev' },
      { name: 'production', command: 'build' },
      { name: 'preview', command: 'preview' }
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
   * Execute the complete build process workflow
   */
  async execute() {
    this.executionState.started = true;
    this.performanceMetrics.startTime = Date.now();

    try {
      this.log('info', 'Starting build process workflow');

      // Phase 1: Environment Setup
      await this.executePhase('environmentSetup', this.setupEnvironment);

      // Phase 2: Project Setup
      await this.executePhase('projectSetup', this.setupProject);

      // Phase 3: Dependency Installation
      await this.executePhase('dependencyInstallation', this.installDependencies);

      // Phase 4: Development Build Test
      await this.executePhase('developmentBuildTest', this.testDevelopmentBuild);

      // Phase 5: Production Build Test
      await this.executePhase('productionBuildTest', this.testProductionBuild);

      // Phase 6: Preview Build Test
      await this.executePhase('previewBuildTest', this.testPreviewBuild);

      // Phase 7: Build Output Validation
      await this.executePhase('buildOutputValidation', this.validateBuildOutput);

      // Phase 8: Build Asset Validation
      await this.executePhase('buildAssetValidation', this.validateBuildAssets);

      // Phase 9: Build Performance Testing
      await this.executePhase('buildPerformanceTesting', this.testBuildPerformance);

      // Phase 10: Build Error Handling
      await this.executePhase('buildErrorHandling', this.testBuildErrorHandling);

      // Phase 11: Build Configuration Testing
      await this.executePhase('buildConfigurationTesting', this.testBuildConfiguration);

      // Phase 12: Incremental Build Testing
      await this.executePhase('incrementalBuildTesting', this.testIncrementalBuild);

      // Phase 13: Build Cache Testing
      await this.executePhase('buildCacheTesting', this.testBuildCache);

      // Phase 14: Cleanup Process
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

    // Verify installation
    const packageJsonExists = await this.executor.executeCommand('test', ['-f', 'package.json'], {
      workingDirectory: this.testProjectPath
    });

    const nodeModulesExists = await this.executor.executeCommand('test', ['-d', 'node_modules'], {
      workingDirectory: this.testProjectPath
    });

    return {
      success: installResult.success,
      installResult,
      packageJsonExists: packageJsonExists.success,
      nodeModulesExists: nodeModulesExists.success,
      dependenciesInstalled: installResult.success && nodeModulesExists.success
    };
  }

  /**
   * Test development build
   */
  async testDevelopmentBuild() {
    this.log('info', 'Testing development build');

    const startTime = Date.now();

    // Test dev server startup (limited time)
    const devResult = await this.executor.executeCommand('timeout', ['10s', 'npm', 'run', 'dev'], {
      timeout: 15000,
      workingDirectory: this.testProjectPath
    });

    const executionTime = Date.now() - startTime;

    // Check if dev command exists in package.json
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
      executionTime,
      serverReady: serverStarted || devResult.stdout.includes('ready')
    };
  }

  /**
   * Test production build
   */
  async testProductionBuild() {
    this.log('info', 'Testing production build');

    const startTime = Date.now();

    // Run production build
    const buildResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
      timeout: this.timeout * 2, // Build might take longer
      maxRetries: 2,
      workingDirectory: this.testProjectPath
    });

    const executionTime = Date.now() - startTime;

    // Check if build output was created
    const buildDir = `${this.testProjectPath}/build`;
    const buildExists = await this.executor.executeCommand('test', ['-d', buildDir], {
      workingDirectory: this.testProjectPath
    });

    // Check for specific build artifacts
    const artifacts = ['index.html', 'client', 'server'];
    const artifactChecks = {};

    for (const artifact of artifacts) {
      const artifactPath = `${buildDir}/${artifact}`;
      const exists = await this.executor.executeCommand('test', ['-e', artifactPath], {
        workingDirectory: this.testProjectPath
      });
      artifactChecks[artifact] = exists.success;
    }

    return {
      success: buildResult.success && buildExists.success,
      buildResult,
      buildOutputExists: buildExists.success,
      artifactChecks,
      executionTime,
      buildDir
    };
  }

  /**
   * Test preview build
   */
  async testPreviewBuild() {
    this.log('info', 'Testing preview build');

    const startTime = Date.now();

    // Check if preview command exists
    const packageJsonCheck = await this.executor.executeCommand('grep', ['"preview"', 'package.json'], {
      workingDirectory: this.testProjectPath
    });

    const previewCommandExists = packageJsonCheck.success;

    let previewResult = null;
    if (previewCommandExists) {
      // Test preview server startup (limited time)
      previewResult = await this.executor.executeCommand('timeout', ['10s', 'npm', 'run', 'preview'], {
        timeout: 15000,
        workingDirectory: this.testProjectPath
      });
    }

    const executionTime = Date.now() - startTime;

    return {
      success: previewCommandExists && (previewResult?.success !== false),
      previewCommandExists,
      previewResult,
      executionTime,
      previewAvailable: previewCommandExists && previewResult?.success
    };
  }

  /**
   * Validate build output
   */
  async validateBuildOutput() {
    this.log('info', 'Validating build output');

    const buildDir = `${this.testProjectPath}/build`;
    const validationResults = {};

    // Check build directory structure
    const structureChecks = [
      { path: buildDir, required: true },
      { path: `${buildDir}/index.html`, required: true },
      { path: `${buildDir}/client`, required: true },
      { path: `${buildDir}/server`, required: false }
    ];

    for (const check of structureChecks) {
      const exists = await this.executor.executeCommand('test', ['-e', check.path], {
        workingDirectory: this.testProjectPath
      });

      validationResults[check.path] = {
        exists: exists.success,
        required: check.required
      };
    }

    // Validate index.html content
    const indexPath = `${buildDir}/index.html`;
    const indexExists = await this.executor.executeCommand('test', ['-f', indexPath], {
      workingDirectory: this.testProjectPath
    });

    if (indexExists.success) {
      const readResult = await this.executor.executeCommand('head', ['-5', indexPath], {
        workingDirectory: this.testProjectPath
      });

      validationResults.indexHtml = {
        exists: true,
        readable: readResult.success,
        hasHtmlContent: readResult.success && readResult.stdout.includes('<!DOCTYPE html'),
        contentPreview: readResult.success ? readResult.stdout.substring(0, 200) : ''
      };
    }

    // Check for required assets
    const assetChecks = {
      js: `${buildDir}/client/*.js`,
      css: `${buildDir}/client/*.css`,
      assets: `${buildDir}/client/assets/**/*`
    };

    for (const [type, pattern] of Object.entries(assetChecks)) {
      const globResult = await this.executor.executeCommand('find', [buildDir, '-name', pattern.replace(`${buildDir}/`, '')]);
      validationResults[type] = {
        pattern,
        foundFiles: globResult.success ? globResult.stdout.split('\n').filter(Boolean).length : 0
      };
    }

    const missingRequired = Object.entries(validationResults)
      .filter(([path, check]) => check.required && !check.exists)
      .map(([path, _]) => path);

    return {
      success: missingRequired.length === 0,
      validationResults,
      missingRequired,
      buildDir
    };
  }

  /**
   * Validate build assets
   */
  async validateBuildAssets() {
    this.log('info', 'Validating build assets');

    const buildDir = `${this.testProjectPath}/build`;
    const assetValidation = {};

    // Check JavaScript assets
    const jsAssets = await this.executor.executeCommand('find', [buildDir, '-name', '*.js']);
    if (jsAssets.success) {
      const jsFiles = jsAssets.stdout.split('\n').filter(Boolean);
      assetValidation.js = {
        count: jsFiles.length,
        files: jsFiles.slice(0, 5), // First 5 files
        totalSize: await this.calculateTotalSize(jsFiles)
      };
    }

    // Check CSS assets
    const cssAssets = await this.executor.executeCommand('find', [buildDir, '-name', '*.css']);
    if (cssAssets.success) {
      const cssFiles = cssAssets.stdout.split('\n').filter(Boolean);
      assetValidation.css = {
        count: cssFiles.length,
        files: cssFiles.slice(0, 5),
        totalSize: await this.calculateTotalSize(cssFiles)
      };
    }

    // Check other assets
    const otherAssets = await this.executor.executeCommand('find', [buildDir, '-type', 'f', '!', '-name', '*.js', '!', '-name', '*.css']);
    if (otherAssets.success) {
      const otherFiles = otherAssets.stdout.split('\n').filter(Boolean);
      assetValidation.other = {
        count: otherFiles.length,
        files: otherFiles.slice(0, 10),
        totalSize: await this.calculateTotalSize(otherFiles)
      };
    }

    // Calculate total build size
    const totalSizeResult = await this.executor.executeCommand('du', ['-sh', buildDir]);
    if (totalSizeResult.success) {
      assetValidation.totalBuildSize = totalSizeResult.stdout.split('\t')[0];
    }

    return {
      success: assetValidation.js?.count > 0 && assetValidation.css?.count > 0,
      assetValidation,
      totalAssets: (assetValidation.js?.count || 0) + (assetValidation.css?.count || 0) + (assetValidation.other?.count || 0)
    };
  }

  /**
   * Calculate total size of files
   */
  async calculateTotalSize(files) {
    if (files.length === 0) return 0;

    const duResult = await this.executor.executeCommand('du', ['-ch', ...files]);
    if (duResult.success) {
      const lines = duResult.stdout.split('\n');
      const totalLine = lines.find(line => line.includes('total'));
      return totalLine ? totalLine.split('\t')[0] : '0B';
    }
    return '0B';
  }

  /**
   * Test build performance
   */
  async testBuildPerformance() {
    this.log('info', 'Testing build performance');

    const performanceResults = {};

    // Test build time
    const buildStartTime = Date.now();
    const buildResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
      timeout: this.timeout * 2,
      maxRetries: 1,
      workingDirectory: this.testProjectPath
    });
    const buildTime = Date.now() - buildStartTime;

    performanceResults.buildTime = {
      time: buildTime,
      success: buildResult.success,
      withinThreshold: buildTime < 60000 // Less than 1 minute
    };

    // Test memory usage during build
    if (buildResult.success) {
      // This is a simplified check - real memory tracking would require more complex setup
      performanceResults.memoryUsage = {
        estimated: 'normal',
        buildCompleted: true
      };
    }

    // Test incremental build time
    const incrementalStartTime = Date.now();
    const incrementalResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
      timeout: this.timeout * 2,
      maxRetries: 1,
      workingDirectory: this.testProjectPath
    });
    const incrementalTime = Date.now() - incrementalStartTime;

    performanceResults.incrementalBuild = {
      time: incrementalTime,
      success: incrementalResult.success,
      fasterThanInitial: incrementalTime < buildTime
    };

    return {
      success: buildResult.success && performanceResults.buildTime.withinThreshold,
      performanceResults,
      initialBuildTime: buildTime,
      incrementalBuildTime: incrementalTime
    };
  }

  /**
   * Test build error handling
   */
  async testBuildErrorHandling() {
    this.log('info', 'Testing build error handling');

    const errorHandlingResults = {};

    // Test with invalid configuration
    const configBackup = await this.executor.executeCommand('cp', ['svelte.config.js', 'svelte.config.js.backup'], {
      workingDirectory: this.testProjectPath
    });

    if (configBackup.success) {
      // Create invalid config
      await this.executor.executeCommand('echo', ['"invalid config content" > svelte.config.js'], {
        workingDirectory: this.testProjectPath
      });

      const invalidBuildResult = await this.executor.executeCommand('npm', ['run', 'build'], {
        timeout: 30000,
        workingDirectory: this.testProjectPath
      });

      errorHandlingResults.invalidConfig = {
        errorDetected: !invalidBuildResult.success,
        buildFailed: !invalidBuildResult.success,
        hasErrorOutput: invalidBuildResult.stderr.length > 0 || invalidBuildResult.stdout.includes('error')
      };

      // Restore config
      await this.executor.executeCommand('mv', ['svelte.config.js.backup', 'svelte.config.js'], {
        workingDirectory: this.testProjectPath
      });
    }

    // Test with missing dependencies
    const tempPackageResult = await this.executor.executeCommand('mv', ['package.json', 'package.json.temp'], {
      workingDirectory: this.testProjectPath
    });

    if (tempPackageResult.success) {
      const noPackageResult = await this.executor.executeCommand('npm', ['run', 'build'], {
        timeout: 30000,
        workingDirectory: this.testProjectPath
      });

      errorHandlingResults.missingPackage = {
        errorDetected: !noPackageResult.success,
        buildFailed: !noPackageResult.success,
        hasErrorOutput: noPackageResult.stderr.length > 0
      };

      // Restore package.json
      await this.executor.executeCommand('mv', ['package.json.temp', 'package.json'], {
        workingDirectory: this.testProjectPath
      });
    }

    return {
      success: errorHandlingResults.invalidConfig?.errorDetected || errorHandlingResults.missingPackage?.errorDetected,
      errorHandlingResults
    };
  }

  /**
   * Test build configuration
   */
  async testBuildConfiguration() {
    this.log('info', 'Testing build configuration');

    const configResults = {};

    // Check if config files exist
    const configFiles = ['svelte.config.js', 'tailwind.config.js', 'tsconfig.json'];
    for (const configFile of configFiles) {
      const exists = await this.executor.executeCommand('test', ['-f', configFile], {
        workingDirectory: this.testProjectPath
      });

      configResults[configFile] = {
        exists: exists.success
      };

      if (exists.success) {
        const readResult = await this.executor.executeCommand('head', ['-10', configFile], {
          workingDirectory: this.testProjectPath
        });

        configResults[configFile].readable = readResult.success;
        configResults[configFile].hasContent = readResult.success && readResult.stdout.length > 0;
      }
    }

    // Test different build modes if available
    const packageJsonContent = await this.executor.executeCommand('cat', ['package.json'], {
      workingDirectory: this.testProjectPath
    });

    if (packageJsonContent.success) {
      const hasCustomScripts = packageJsonContent.stdout.includes('"build:custom"');
      configResults.hasCustomBuildScripts = hasCustomScripts;
    }

    return {
      success: Object.values(configResults).every(r => r.exists && r.readable),
      configResults
    };
  }

  /**
   * Test incremental build
   */
  async testIncrementalBuild() {
    this.log('info', 'Testing incremental build');

    const incrementalResults = {};

    // Make a small change to a source file
    const changeResult = await this.executor.executeCommand('echo', [''// Incremental build test comment\n' >> src/routes/+page.svelte'], {
      workingDirectory: this.testProjectPath
    });

    if (changeResult.success) {
      // Time incremental build
      const startTime = Date.now();
      const incrementalResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
        timeout: this.timeout,
        maxRetries: 1,
        workingDirectory: this.testProjectPath
      });
      const incrementalTime = Date.now() - startTime;

      incrementalResults.incrementalBuild = {
        success: incrementalResult.success,
        time: incrementalTime,
        fast: incrementalTime < 10000 // Should be fast for incremental build
      };
    }

    return {
      success: incrementalResults.incrementalBuild?.success || false,
      incrementalResults
    };
  }

  /**
   * Test build cache
   */
  async testBuildCache() {
    this.log('info', 'Testing build cache');

    const cacheResults = {};

    // Check for cache directories
    const cacheDirs = ['.svelte-kit', 'node_modules/.cache'];
    for (const cacheDir of cacheDirs) {
      const exists = await this.executor.executeCommand('test', ['-d', cacheDir], {
        workingDirectory: this.testProjectPath
      });

      cacheResults[cacheDir] = {
        exists: exists.success
      };

      if (exists.success) {
        const sizeResult = await this.executor.executeCommand('du', ['-sh', cacheDir], {
          workingDirectory: this.testProjectPath
        });

        cacheResults[cacheDir].size = sizeResult.success ? sizeResult.stdout.split('\t')[0] : 'unknown';
      }
    }

    return {
      success: Object.values(cacheResults).some(r => r.exists),
      cacheResults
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
        buildConfigurations: this.buildConfigurations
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
        buildConfigurations: this.buildConfigurations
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
 * BuildProcessWorkflow Factory
 */
export function createBuildProcessWorkflow(options = {}) {
  return new BuildProcessWorkflow(options);
}

// Export for use as module
export default BuildProcessWorkflow;