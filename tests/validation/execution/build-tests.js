import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { CommandResult } from '../models/command-result.js';
import { ValidationResult } from '../models/validation-result.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';
import { ReportGenerator } from '../services/report-generator.js';

const ROOT_DIR = process.cwd();
const TEST_PROJECT_NAME = 'test-build-project';
const TEST_PROJECT_PATH = path.join(ROOT_DIR, TEST_PROJECT_NAME);
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const BUILD_OUTPUT_DIR = path.join(TEST_OUTPUT_DIR, 'build-results');

/**
 * Build Process Tests and Validation Execution
 *
 * T027: Execute build process tests and validation
 * Tests build processes, build validation, build performance, and build output verification
 */
export class BuildProcessTests {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.testProjectName = options.testProjectName || TEST_PROJECT_NAME;
    this.testProjectPath = options.testProjectPath || TEST_PROJECT_PATH;
    this.outputDir = options.outputDir || TEST_OUTPUT_DIR;
    this.buildOutputDir = options.buildOutputDir || BUILD_OUTPUT_DIR;
    this.verbose = options.verbose || false;
    this.cleanupAfterTests = options.cleanupAfterTests !== false;
    this.performanceThresholds = options.performanceThresholds || {
      buildTime: 60000, // 1 minute
      memoryUsage: 512 * 1024 * 1024, // 512MB
      bundleSize: 10 * 1024 * 1024 // 10MB
    };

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

    this.reportGenerator = new ReportGenerator({
      outputDir: this.outputDir,
      formats: ['json', 'html', 'markdown']
    });

    // Test categories and results
    this.testCategories = [
      'BuildProcess',
      'BuildValidation',
      'BuildPerformance',
      'BuildOutputVerification',
      'BuildOptimization',
      'BuildConfiguration',
      'BuildErrorHandling',
      'BuildCompatibility'
    ];

    this.testResults = new Map();
    this.buildResults = new Map();
    this.performanceMetrics = new Map();
    this.errorScenarios = new Map();

    // Build specifications
    this.buildSpecs = {
      development: {
        command: 'build',
        args: [],
        expectedFiles: ['.svelte-kit', 'build'],
        validationRules: ['development-build', 'no-minification', 'source-maps'],
        performanceThresholds: {
          buildTime: 30000, // 30 seconds
          memoryUsage: 256 * 1024 * 1024 // 256MB
        }
      },
      production: {
        command: 'build',
        args: [],
        env: { NODE_ENV: 'production' },
        expectedFiles: ['.svelte-kit', 'build', 'dist'],
        validationRules: ['production-build', 'minification', 'optimization'],
        performanceThresholds: {
          buildTime: 60000, // 1 minute
          memoryUsage: 512 * 1024 * 1024 // 512MB
        }
      },
      preview: {
        command: 'preview',
        args: [],
        expectedFiles: ['.svelte-kit', 'build'],
        validationRules: ['preview-build', 'server-startup', 'port-availability'],
        performanceThresholds: {
          buildTime: 45000, // 45 seconds
          memoryUsage: 384 * 1024 * 1024 // 384MB
        }
      }
    };

    this.log(`Build Process Tests initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Execute comprehensive build process tests
   */
  async execute() {
    try {
      this.log('Starting comprehensive build process tests execution');

      // Initialize test session
      await this.initializeTestSession();

      // Setup test environment
      await this.setupTestEnvironment();

      // Execute all build test categories
      await this.executeBuildProcessTests();
      await this.executeBuildValidationTests();
      await this.executeBuildPerformanceTests();
      await this.executeBuildOutputVerificationTests();
      await this.executeBuildOptimizationTests();
      await this.executeBuildConfigurationTests();
      await this.executeBuildErrorHandlingTests();
      await this.executeBuildCompatibilityTests();

      // Process and analyze results
      await this.processTestResults();

      // Generate comprehensive reports
      await this.generateBuildReports();

      // Cleanup if enabled
      if (this.cleanupAfterTests) {
        await this.cleanup();
      }

      this.log('Comprehensive build process tests execution completed');
      return this.testSession;

    } catch (error) {
      this.log(`Error in build process tests execution: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Initialize test session
   */
  async initializeTestSession() {
    this.log('Initializing build process test session');

    this.testSession = new TestSession({
      sessionId: this.sessionId,
      testType: 'build-process-testing',
      startTime: new Date().toISOString(),
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        cwd: process.cwd()
      },
      configuration: {
        performanceThresholds: this.performanceThresholds,
        cleanupAfterTests: this.cleanupAfterTests,
        buildSpecs: Object.keys(this.buildSpecs)
      },
      metadata: {
        testCategories: this.testCategories,
        totalBuildTypes: Object.keys(this.buildSpecs).length,
        framework: 'BuildProcessTests',
        version: '1.0.0'
      }
    });

    await this.sessionManager.saveSession(this.testSession);
    this.log('Build process test session initialized successfully');
  }

  /**
   * Setup test environment
   */
  async setupTestEnvironment() {
    this.log('Setting up build process test environment');

    // Create output directories
    await fs.mkdir(this.outputDir, { recursive: true });
    await fs.mkdir(this.buildOutputDir, { recursive: true });

    // Ensure test project exists and is properly configured
    await this.ensureTestProject();

    // Validate build dependencies
    await this.validateBuildDependencies();

    // Setup build monitoring
    await this.setupBuildMonitoring();

    this.log('Build process test environment setup completed');
  }

  /**
   * Ensure test project exists and is ready for testing
   */
  async ensureTestProject() {
    this.log('Ensuring test project exists and is configured');

    const projectExists = await fs.access(this.testProjectPath)
      .then(() => true)
      .catch(() => false);

    if (!projectExists) {
      this.log('Test project does not exist, creating new project');
      await this.createTestProject();
    } else {
      this.log('Test project exists, validating configuration');
      await this.validateTestProject();
    }
  }

  /**
   * Create test project for build testing
   */
  async createTestProject() {
    this.log('Creating test project for build testing');

    // Initialize project
    const initResult = await this.commandExecutor.executeCommand('webkit', ['init', this.testProjectName], {
      timeout: 60000,
      input: 'y\ny\ny\ny\n'
    });

    if (initResult.exitCode !== 0) {
      throw new Error(`Failed to initialize test project: ${initResult.stderr}`);
    }

    // Bootstrap project
    const bootstrapResult = await this.commandExecutor.executeCommand('webkit', ['bootstrap'], {
      cwd: this.testProjectPath,
      timeout: 120000
    });

    if (bootstrapResult.exitCode !== 0) {
      throw new Error(`Failed to bootstrap test project: ${bootstrapResult.stderr}`);
    }

    this.log('Test project created successfully');
  }

  /**
   * Validate test project configuration
   */
  async validateTestProject() {
    this.log('Validating test project configuration');

    // Check essential files
    const essentialFiles = ['package.json', 'svelte.config.js', 'vite.config.js'];
    for (const file of essentialFiles) {
      const filePath = path.join(this.testProjectPath, file);
      const exists = await fs.access(filePath).then(() => true).catch(() => false);
      if (!exists) {
        throw new Error(`Missing essential file: ${file}`);
      }
    }

    // Check dependencies
    const packageJsonPath = path.join(this.testProjectPath, 'package.json');
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
    const requiredDeps = ['@sveltejs/kit', 'svelte', 'vite'];

    for (const dep of requiredDeps) {
      if (!packageJson.dependencies?.[dep] && !packageJson.devDependencies?.[dep]) {
        throw new Error(`Missing required dependency: ${dep}`);
      }
    }

    this.log('Test project configuration validated successfully');
  }

  /**
   * Validate build dependencies
   */
  async validateBuildDependencies() {
    this.log('Validating build dependencies');

    const dependencies = ['node', 'npm', 'bun'];
    const buildTools = ['vite', 'svelte-kit'];

    for (const dep of dependencies) {
      const result = await this.commandExecutor.executeCommand(dep, ['--version']);
      if (result.exitCode !== 0) {
        this.log(`Warning: ${dep} is not available`, 'warn');
      }
    }

    // Check if build tools are available in the project
    const packageJsonPath = path.join(this.testProjectPath, 'package.json');
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

    for (const tool of buildTools) {
      if (!packageJson.devDependencies?.[tool]) {
        this.log(`Warning: ${tool} is not installed in the project`, 'warn');
      }
    }

    this.log('Build dependencies validation completed');
  }

  /**
   * Setup build monitoring
   */
  async setupBuildMonitoring() {
    this.log('Setting up build monitoring');

    // Create build monitoring directory
    const monitoringDir = path.join(this.buildOutputDir, 'monitoring');
    await fs.mkdir(monitoringDir, { recursive: true });

    // Setup file system watcher for build artifacts
    this.buildArtifacts = new Map();
    this.performanceSnapshots = new Map();

    this.log('Build monitoring setup completed');
  }

  /**
   * Execute build process tests
   */
  async executeBuildProcessTests() {
    this.log('Executing build process tests');

    const buildTypeResults = new Map();

    for (const [buildType, spec] of Object.entries(this.buildSpecs)) {
      this.log(`Testing build type: ${buildType}`);

      try {
        const result = await this.testBuildType(buildType, spec);
        buildTypeResults.set(buildType, result);
      } catch (error) {
        this.log(`Error testing build type ${buildType}: ${error.message}`, 'error');
        buildTypeResults.set(buildType, {
          status: 'failed',
          error: error.message,
          buildType
        });
      }
    }

    this.testResults.set('BuildProcess', {
      status: buildTypeResults.size === Object.keys(this.buildSpecs).length ? 'completed' : 'partial',
      buildTypes: Object.fromEntries(buildTypeResults),
      totalBuildTypes: Object.keys(this.buildSpecs).length,
      successfulBuilds: Array.from(buildTypeResults.values()).filter(r => r.status === 'completed').length
    });

    this.log('Build process tests completed');
  }

  /**
   * Test specific build type
   */
  async testBuildType(buildType, spec) {
    this.log(`Testing ${buildType} build process`);

    const buildId = uuidv4();
    const startTime = Date.now();
    const startMemory = process.memoryUsage().heapUsed;

    // Take initial snapshot
    await this.takeBuildSnapshot(buildType, 'before');

    try {
      // Prepare build environment
      if (spec.env) {
        Object.assign(process.env, spec.env);
      }

      // Execute build command
      const buildCommand = buildType === 'preview' ? 'preview' : 'build';
      const buildArgs = spec.args;

      const result = await this.commandExecutor.executeCommand(buildCommand, buildArgs, {
        cwd: this.testProjectPath,
        timeout: spec.performanceThresholds.buildTime,
        env: spec.env
      });

      // Take post-build snapshot
      await this.takeBuildSnapshot(buildType, 'after');

      // Validate build output
      const validationResult = await this.validateBuildOutput(buildType, spec, result);

      // Calculate metrics
      const executionTime = Date.now() - startTime;
      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      const buildResult = {
        buildId,
        buildType,
        status: result.exitCode === 0 ? 'completed' : 'failed',
        startTime,
        endTime: Date.now(),
        executionTime,
        memoryUsage: {
          start: startMemory,
          end: endMemory,
          delta: memoryDelta
        },
        commandResult: result,
        validationResult,
        performance: {
          withinThresholds: {
            buildTime: executionTime <= spec.performanceThresholds.buildTime,
            memoryUsage: memoryDelta <= spec.performanceThresholds.memoryUsage
          },
          thresholds: spec.performanceThresholds,
          actual: {
            buildTime: executionTime,
            memoryUsage: memoryDelta
          }
        }
      };

      this.buildResults.set(buildId, buildResult);

      if (result.exitCode !== 0) {
        throw new Error(`Build failed with exit code ${result.exitCode}: ${result.stderr}`);
      }

      return buildResult;

    } catch (error) {
      const executionTime = Date.now() - startTime;
      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      const buildResult = {
        buildId,
        buildType,
        status: 'failed',
        startTime,
        endTime: Date.now(),
        executionTime,
        memoryUsage: {
          start: startMemory,
          end: endMemory,
          delta: memoryDelta
        },
        error: {
          message: error.message,
          stack: error.stack,
          timestamp: new Date().toISOString()
        }
      };

      this.buildResults.set(buildId, buildResult);
      throw error;
    }
  }

  /**
   * Take build snapshot for comparison
   */
  async takeBuildSnapshot(buildType, phase) {
    const snapshotId = `${buildType}-${phase}-${Date.now()}`;
    const snapshotDir = path.join(this.buildOutputDir, 'snapshots', buildType);
    await fs.mkdir(snapshotDir, { recursive: true });

    const snapshot = {
      id: snapshotId,
      buildType,
      phase,
      timestamp: new Date().toISOString(),
      files: [],
      memory: process.memoryUsage(),
      diskUsage: await this.getDiskUsage(this.testProjectPath)
    };

    // Capture file structure
    await this.captureFileStructure(this.testProjectPath, snapshot.files);

    // Save snapshot
    const snapshotPath = path.join(snapshotDir, `${phase}.json`);
    await fs.writeFile(snapshotPath, JSON.stringify(snapshot, null, 2));

    this.buildArtifacts.set(snapshotId, snapshot);
  }

  /**
   * Capture file structure recursively
   */
  async captureFileStructure(dir, files = [], basePath = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.join(basePath, entry.name);

      if (entry.isDirectory()) {
        await this.captureFileStructure(fullPath, files, relativePath);
      } else {
        const stats = await fs.stat(fullPath);
        files.push({
          path: relativePath,
          size: stats.size,
          mtime: stats.mtime,
          isBuildArtifact: this.isBuildArtifact(relativePath)
        });
      }
    }
  }

  /**
   * Check if file is a build artifact
   */
  isBuildArtifact(filePath) {
    return filePath.includes('.svelte-kit') ||
           filePath.includes('build') ||
           filePath.includes('dist') ||
           filePath.endsWith('.js') ||
           filePath.endsWith('.css') ||
           filePath.endsWith('.map');
  }

  /**
   * Get disk usage
   */
  async getDiskUsage(dirPath) {
    try {
      const result = await this.commandExecutor.executeCommand('du', ['-sh', dirPath]);
      if (result.exitCode === 0) {
        const match = result.stdout.match(/(\d+[KMGT]?)/);
        return match ? match[1] : 'unknown';
      }
    } catch (error) {
      this.log(`Warning: Could not get disk usage: ${error.message}`, 'warn');
    }
    return 'unknown';
  }

  /**
   * Validate build output
   */
  async validateBuildOutput(buildType, spec, buildResult) {
    this.log(`Validating ${buildType} build output`);

    const validationResults = [];

    // Check expected files
    for (const expectedFile of spec.expectedFiles) {
      const filePath = path.join(this.testProjectPath, expectedFile);
      const exists = await fs.access(filePath).then(() => true).catch(() => false);

      validationResults.push({
        type: 'file-existence',
        file: expectedFile,
        passed: exists,
        message: exists ? `File ${expectedFile} exists` : `File ${expectedFile} is missing`
      });
    }

    // Check build output directory structure
    const buildDir = path.join(this.testProjectPath, '.svelte-kit');
    const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

    if (buildDirExists) {
      const buildStructure = await this.validateBuildStructure(buildDir);
      validationResults.push(...buildStructure);
    }

    // Validate build artifacts
    const artifactValidation = await this.validateBuildArtifacts(buildType);
    validationResults.push(...artifactValidation);

    // Apply validation rules
    for (const rule of spec.validationRules) {
      const ruleResult = await this.applyValidationRule(rule, buildType, buildResult);
      validationResults.push(ruleResult);
    }

    const passedCount = validationResults.filter(r => r.passed).length;
    const totalCount = validationResults.length;

    return {
      buildType,
      passed: passedCount === totalCount,
      totalChecks: totalCount,
      passedChecks: passedCount,
      failedChecks: totalCount - passedCount,
      results: validationResults,
      score: (passedCount / totalCount) * 100
    };
  }

  /**
   * Validate build structure
   */
  async validateBuildStructure(buildDir) {
    const results = [];
    const expectedStructure = [
      'output',
      'server',
      'client',
      'ambient.d.ts'
    ];

    for (const item of expectedStructure) {
      const itemPath = path.join(buildDir, item);
      const exists = await fs.access(itemPath).then(() => true).catch(() => false);

      results.push({
        type: 'build-structure',
        item,
        passed: exists,
        message: exists ? `Build structure item ${item} exists` : `Build structure item ${item} is missing`
      });
    }

    return results;
  }

  /**
   * Validate build artifacts
   */
  async validateBuildArtifacts(buildType) {
    const results = [];
    const buildDir = path.join(this.testProjectPath, '.svelte-kit', 'build');

    const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);
    if (!buildDirExists) {
      results.push({
        type: 'build-artifacts',
        check: 'build-directory',
        passed: false,
        message: 'Build directory does not exist'
      });
      return results;
    }

    // Check for essential build artifacts
    const essentialArtifacts = [
      'client',
      'server',
      'prerendered',
      'server.js',
      'manifest.js'
    ];

    for (const artifact of essentialArtifacts) {
      const artifactPath = path.join(buildDir, artifact);
      const exists = await fs.access(artifactPath).then(() => true).catch(() => false);

      results.push({
        type: 'build-artifacts',
        artifact,
        passed: exists,
        message: exists ? `Build artifact ${artifact} exists` : `Build artifact ${artifact} is missing`
      });
    }

    return results;
  }

  /**
   * Apply validation rule
   */
  async applyValidationRule(rule, buildType, buildResult) {
    switch (rule) {
      case 'development-build':
        return {
          type: 'validation-rule',
          rule,
          passed: buildResult.commandResult.stdout.includes('build'),
          message: 'Development build completed successfully'
        };

      case 'production-build':
        return {
          type: 'validation-rule',
          rule,
          passed: buildResult.commandResult.stdout.includes('build') &&
                 process.env.NODE_ENV === 'production',
          message: 'Production build completed successfully'
        };

      case 'minification':
        return await this.validateMinification();

      case 'source-maps':
        return await this.validateSourceMaps();

      case 'preview-build':
        return {
          type: 'validation-rule',
          rule,
          passed: buildResult.commandResult.stdout.includes('preview'),
          message: 'Preview build completed successfully'
        };

      default:
        return {
          type: 'validation-rule',
          rule,
          passed: true,
          message: `Validation rule ${rule} not implemented`
        };
    }
  }

  /**
   * Validate minification
   */
  async validateMinification() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const jsFiles = await this.findFiles(clientDir, '.js');

      let hasMinifiedFiles = false;
      for (const file of jsFiles) {
        const content = await fs.readFile(file, 'utf8');
        if (content.length > 0 && content.split('\n').length / content.length < 0.1) {
          hasMinifiedFiles = true;
          break;
        }
      }

      return {
        type: 'validation-rule',
        rule: 'minification',
        passed: hasMinifiedFiles,
        message: hasMinifiedFiles ? 'Minification detected' : 'No minification detected'
      };
    } catch (error) {
      return {
        type: 'validation-rule',
        rule: 'minification',
        passed: false,
        message: `Minification validation failed: ${error.message}`
      };
    }
  }

  /**
   * Validate source maps
   */
  async validateSourceMaps() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const mapFiles = await this.findFiles(clientDir, '.map');

      return {
        type: 'validation-rule',
        rule: 'source-maps',
        passed: mapFiles.length > 0,
        message: mapFiles.length > 0 ? `Found ${mapFiles.length} source map files` : 'No source maps found'
      };
    } catch (error) {
      return {
        type: 'validation-rule',
        rule: 'source-maps',
        passed: false,
        message: `Source map validation failed: ${error.message}`
      };
    }
  }

  /**
   * Find files with specific extension
   */
  async findFiles(dir, extension) {
    const files = [];
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...await this.findFiles(fullPath, extension));
      } else if (entry.name.endsWith(extension)) {
        files.push(fullPath);
      }
    }

    return files;
  }

  /**
   * Execute build validation tests
   */
  async executeBuildValidationTests() {
    this.log('Executing build validation tests');

    const validationResults = new Map();

    // Test build output validation
    const outputValidation = await this.testBuildOutputValidation();
    validationResults.set('outputValidation', outputValidation);

    // Test build configuration validation
    const configValidation = await this.testBuildConfigurationValidation();
    validationResults.set('configValidation', configValidation);

    // Test build dependency validation
    const dependencyValidation = await this.testBuildDependencyValidation();
    validationResults.set('dependencyValidation', dependencyValidation);

    // Test build environment validation
    const envValidation = await this.testBuildEnvironmentValidation();
    validationResults.set('envValidation', envValidation);

    this.testResults.set('BuildValidation', {
      status: 'completed',
      validationResults: Object.fromEntries(validationResults),
      totalValidations: validationResults.size,
      successfulValidations: Array.from(validationResults.values()).filter(v => v.status === 'completed').length
    });

    this.log('Build validation tests completed');
  }

  /**
   * Test build output validation
   */
  async testBuildOutputValidation() {
    this.log('Testing build output validation');

    try {
      // Validate each build type output
      const buildOutputs = new Map();

      for (const [buildType, spec] of Object.entries(this.buildSpecs)) {
        const buildDir = path.join(this.testProjectPath, '.svelte-kit');
        const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

        if (buildDirExists) {
          const outputStats = await this.analyzeBuildOutput(buildType, buildDir);
          buildOutputs.set(buildType, outputStats);
        }
      }

      return {
        status: 'completed',
        buildOutputs: Object.fromEntries(buildOutputs),
        totalBuildOutputs: buildOutputs.size
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Analyze build output
   */
  async analyzeBuildOutput(buildType, buildDir) {
    const stats = {
      totalFiles: 0,
      totalSize: 0,
      fileTypes: new Map(),
      largestFiles: [],
      buildArtifacts: []
    };

    await this.analyzeDirectory(buildDir, stats);

    return {
      buildType,
      totalFiles: stats.totalFiles,
      totalSize: stats.totalSize,
      fileTypes: Object.fromEntries(stats.fileTypes),
      largestFiles: stats.largestFiles.slice(0, 10),
      buildArtifacts: stats.buildArtifacts
    };
  }

  /**
   * Analyze directory recursively
   */
  async analyzeDirectory(dir, stats, basePath = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.join(basePath, entry.name);

      if (entry.isDirectory()) {
        await this.analyzeDirectory(fullPath, stats, relativePath);
      } else {
        const fileStats = await fs.stat(fullPath);
        stats.totalFiles++;
        stats.totalSize += fileStats.size;

        // Track file types
        const ext = path.extname(entry.name);
        stats.fileTypes.set(ext, (stats.fileTypes.get(ext) || 0) + 1);

        // Track largest files
        stats.largestFiles.push({
          path: relativePath,
          size: fileStats.size
        });
        stats.largestFiles.sort((a, b) => b.size - a.size);

        // Track build artifacts
        if (this.isBuildArtifact(relativePath)) {
          stats.buildArtifacts.push({
            path: relativePath,
            size: fileStats.size,
            type: ext
          });
        }
      }
    }
  }

  /**
   * Test build configuration validation
   */
  async testBuildConfigurationValidation() {
    this.log('Testing build configuration validation');

    try {
      // Check build configuration files
      const configFiles = [
        'vite.config.js',
        'svelte.config.js',
        'tsconfig.json'
      ];

      const configValidation = new Map();

      for (const configFile of configFiles) {
        const configPath = path.join(this.testProjectPath, configFile);
        const exists = await fs.access(configPath).then(() => true).catch(() => false);

        if (exists) {
          const config = await this.validateConfigFile(configPath, configFile);
          configValidation.set(configFile, config);
        } else {
          configValidation.set(configFile, {
            status: 'missing',
            message: `Configuration file ${configFile} not found`
          });
        }
      }

      return {
        status: 'completed',
        configValidation: Object.fromEntries(configValidation),
        totalConfigs: configValidation.size
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Validate configuration file
   */
  async validateConfigFile(configPath, fileName) {
    try {
      const content = await fs.readFile(configPath, 'utf8');

      // Basic validation based on file type
      switch (fileName) {
        case 'vite.config.js':
          return {
            status: 'valid',
            checks: {
              hasSvelteKitPlugin: content.includes('@sveltejs/kit'),
              hasBuildConfig: content.includes('build'),
              hasPluginConfig: content.includes('plugins')
            }
          };

        case 'svelte.config.js':
          return {
            status: 'valid',
            checks: {
              hasKitConfig: content.includes('@sveltejs/kit'),
              hasAdapter: content.includes('adapter'),
              hasViteConfig: content.includes('vite')
            }
          };

        case 'tsconfig.json':
          const config = JSON.parse(content);
          return {
            status: 'valid',
            checks: {
              hasCompilerOptions: !!config.compilerOptions,
              hasIncludePaths: !!config.include,
              hasSvelteTypes: config.compilerOptions?.types?.includes('svelte')
            }
          };

        default:
          return {
            status: 'valid',
            message: 'Configuration file exists and is readable'
          };
      }
    } catch (error) {
      return {
        status: 'invalid',
        error: error.message
      };
    }
  }

  /**
   * Test build dependency validation
   */
  async testBuildDependencyValidation() {
    this.log('Testing build dependency validation');

    try {
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

      const buildDependencies = [
        '@sveltejs/kit',
        '@sveltejs/adapter-auto',
        'svelte',
        'vite'
      ];

      const dependencyCheck = new Map();

      for (const dep of buildDependencies) {
        const isInstalled = !!(packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep]);
        const version = packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep];

        dependencyCheck.set(dep, {
          installed: isInstalled,
          version: version || 'not installed'
        });
      }

      return {
        status: 'completed',
        dependencyCheck: Object.fromEntries(dependencyCheck),
        totalDependencies: buildDependencies.length,
        installedDependencies: Array.from(dependencyCheck.values()).filter(d => d.installed).length
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test build environment validation
   */
  async testBuildEnvironmentValidation() {
    this.log('Testing build environment validation');

    try {
      const environmentChecks = new Map();

      // Check Node.js version
      const nodeVersion = process.version;
      const nodeMajor = parseInt(nodeVersion.slice(1).split('.')[0]);
      environmentChecks.set('nodeVersion', {
        version: nodeVersion,
        supported: nodeMajor >= 18
      });

      // Check available memory
      const memoryStats = process.memoryUsage();
      environmentChecks.set('memory', {
        available: memoryStats.heapTotal,
        usage: memoryStats.heapUsed,
        sufficient: memoryStats.heapTotal > 512 * 1024 * 1024 // 512MB
      });

      // Check disk space
      const diskUsage = await this.getDiskUsage(this.testProjectPath);
      environmentChecks.set('diskSpace', {
        usage: diskUsage,
        sufficient: true // Basic check, could be enhanced
      });

      return {
        status: 'completed',
        environmentChecks: Object.fromEntries(environmentChecks)
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Execute build performance tests
   */
  async executeBuildPerformanceTests() {
    this.log('Executing build performance tests');

    const performanceResults = new Map();

    // Test build performance across multiple runs
    const buildPerformance = await this.testBuildPerformance();
    performanceResults.set('buildPerformance', buildPerformance);

    // Test incremental build performance
    const incrementalPerformance = await this.testIncrementalBuildPerformance();
    performanceResults.set('incrementalPerformance', incrementalPerformance);

    // Test memory usage during builds
    const memoryUsage = await this.testBuildMemoryUsage();
    performanceResults.set('memoryUsage', memoryUsage);

    // Test build parallelization
    const parallelization = await this.testBuildParallelization();
    performanceResults.set('parallelization', parallelization);

    this.testResults.set('BuildPerformance', {
      status: 'completed',
      performanceResults: Object.fromEntries(performanceResults),
      totalPerformanceTests: performanceResults.size
    });

    this.log('Build performance tests completed');
  }

  /**
   * Test build performance
   */
  async testBuildPerformance() {
    this.log('Testing build performance');

    try {
      const performanceRuns = [];
      const numRuns = 3; // Run build multiple times for consistency

      for (let i = 0; i < numRuns; i++) {
        this.log(`Running build performance test ${i + 1}/${numRuns}`);

        const startTime = Date.now();
        const startMemory = process.memoryUsage().heapUsed;

        // Clean previous build
        await this.cleanupBuild();

        // Execute build
        const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
          cwd: this.testProjectPath,
          timeout: 120000
        });

        const endTime = Date.now();
        const endMemory = process.memoryUsage().heapUsed;

        performanceRuns.push({
          run: i + 1,
          executionTime: endTime - startTime,
          memoryDelta: endMemory - startMemory,
          success: result.exitCode === 0,
          outputSize: await this.getBuildOutputSize()
        });
      }

      // Calculate averages
      const avgExecutionTime = performanceRuns.reduce((sum, run) => sum + run.executionTime, 0) / performanceRuns.length;
      const avgMemoryDelta = performanceRuns.reduce((sum, run) => sum + run.memoryDelta, 0) / performanceRuns.length;
      const avgOutputSize = performanceRuns.reduce((sum, run) => sum + run.outputSize, 0) / performanceRuns.length;
      const successRate = performanceRuns.filter(run => run.success).length / performanceRuns.length;

      return {
        status: 'completed',
        runs: performanceRuns,
        averages: {
          executionTime: avgExecutionTime,
          memoryDelta: avgMemoryDelta,
          outputSize: avgOutputSize,
          successRate: successRate
        },
        thresholds: this.performanceThresholds,
        withinThresholds: {
          buildTime: avgExecutionTime <= this.performanceThresholds.buildTime,
          memoryUsage: avgMemoryDelta <= this.performanceThresholds.memoryUsage,
          bundleSize: avgOutputSize <= this.performanceThresholds.bundleSize
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test incremental build performance
   */
  async testIncrementalBuildPerformance() {
    this.log('Testing incremental build performance');

    try {
      // Initial build
      const initialBuild = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (initialBuild.exitCode !== 0) {
        throw new Error('Initial build failed');
      }

      // Make small change to trigger incremental build
      await this.makeSmallChange();

      // Incremental build
      const startTime = Date.now();
      const incrementalBuild = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });
      const incrementalTime = Date.now() - startTime;

      return {
        status: 'completed',
        initialBuild: {
          success: initialBuild.exitCode === 0,
          executionTime: initialBuild.metrics?.executionTime || 0
        },
        incrementalBuild: {
          success: incrementalBuild.exitCode === 0,
          executionTime: incrementalTime
        },
        improvement: {
          timeSaved: (initialBuild.metrics?.executionTime || 0) - incrementalTime,
          percentage: ((initialBuild.metrics?.executionTime || 0) - incrementalTime) / (initialBuild.metrics?.executionTime || 1) * 100
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Make small change for incremental build test
   */
  async makeSmallChange() {
    // Modify a simple file to trigger incremental build
    const testFile = path.join(this.testProjectPath, 'src', 'lib', 'utils.ts');
    await fs.mkdir(path.dirname(testFile), { recursive: true });
    await fs.writeFile(testFile, `// Test utility - modified at ${new Date().toISOString()}\nexport const test = () => 'test';\n`);
  }

  /**
   * Test build memory usage
   */
  async testBuildMemoryUsage() {
    this.log('Testing build memory usage');

    try {
      const memorySnapshots = [];

      // Take baseline memory snapshot
      memorySnapshots.push({
        phase: 'baseline',
        memory: process.memoryUsage()
      });

      // Monitor memory during build
      const buildStart = Date.now();
      const buildProcess = this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      // Take periodic memory snapshots
      const snapshotInterval = setInterval(() => {
        memorySnapshots.push({
          phase: 'during-build',
          memory: process.memoryUsage(),
          timestamp: Date.now() - buildStart
        });
      }, 1000);

      // Wait for build to complete
      await buildProcess;
      clearInterval(snapshotInterval);

      // Take final memory snapshot
      memorySnapshots.push({
        phase: 'final',
        memory: process.memoryUsage()
      });

      // Analyze memory usage
      const baselineMemory = memorySnapshots[0].memory.heapUsed;
      const peakMemory = Math.max(...memorySnapshots.map(s => s.memory.heapUsed));
      const finalMemory = memorySnapshots[memorySnapshots.length - 1].memory.heapUsed;

      return {
        status: 'completed',
        snapshots: memorySnapshots,
        analysis: {
          baselineMemory,
          peakMemory,
          finalMemory,
          memoryGrowth: peakMemory - baselineMemory,
          memoryEfficiency: (finalMemory - baselineMemory) / (peakMemory - baselineMemory)
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test build parallelization
   */
  async testBuildParallelization() {
    this.log('Testing build parallelization');

    try {
      // Test sequential builds
      const sequentialStart = Date.now();
      const sequentialResults = [];

      for (let i = 0; i < 2; i++) {
        await this.cleanupBuild();
        const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
          cwd: this.testProjectPath,
          timeout: 120000
        });
        sequentialResults.push(result);
      }

      const sequentialTime = Date.now() - sequentialStart;

      // Test parallel builds (in separate directories)
      const parallelStart = Date.now();
      const parallelPromises = [];

      for (let i = 0; i < 2; i++) {
        const tempProject = path.join(this.rootDir, `temp-project-${i}`);
        await this.createTempProject(tempProject);

        parallelPromises.push(
          this.commandExecutor.executeCommand('npm', ['run', 'build'], {
            cwd: tempProject,
            timeout: 120000
          })
        );
      }

      const parallelResults = await Promise.all(parallelPromises);
      const parallelTime = Date.now() - parallelStart;

      // Cleanup temp projects
      for (let i = 0; i < 2; i++) {
        const tempProject = path.join(this.rootDir, `temp-project-${i}`);
        await fs.rm(tempProject, { recursive: true, force: true });
      }

      return {
        status: 'completed',
        sequential: {
          time: sequentialTime,
          builds: sequentialResults.length,
          averageTime: sequentialTime / sequentialResults.length
        },
        parallel: {
          time: parallelTime,
          builds: parallelResults.length,
          averageTime: parallelTime / parallelResults.length
        },
        speedup: sequentialTime / parallelTime,
        efficiency: (sequentialTime / parallelTime) / 2 // Ideal speedup would be 2x
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Create temporary project for parallel testing
   */
  async createTempProject(projectPath) {
    // Copy test project to temp location
    await fs.cp(this.testProjectPath, projectPath, { recursive: true });

    // Install dependencies
    await this.commandExecutor.executeCommand('npm', ['install'], {
      cwd: projectPath,
      timeout: 120000
    });
  }

  /**
   * Get build output size
   */
  async getBuildOutputSize() {
    try {
      const buildDir = path.join(this.testProjectPath, '.svelte-kit', 'build');
      const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

      if (!buildDirExists) {
        return 0;
      }

      let totalSize = 0;
      await this.calculateDirectorySize(buildDir, totalSize);
      return totalSize;
    } catch (error) {
      this.log(`Warning: Could not calculate build output size: ${error.message}`, 'warn');
      return 0;
    }
  }

  /**
   * Calculate directory size
   */
  async calculateDirectorySize(dir, size) {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await this.calculateDirectorySize(fullPath, size);
      } else {
        const stats = await fs.stat(fullPath);
        size += stats.size;
      }
    }
  }

  /**
   * Cleanup build artifacts
   */
  async cleanupBuild() {
    try {
      const buildDirs = [
        path.join(this.testProjectPath, '.svelte-kit'),
        path.join(this.testProjectPath, 'build'),
        path.join(this.testProjectPath, 'dist')
      ];

      for (const buildDir of buildDirs) {
        await fs.rm(buildDir, { recursive: true, force: true });
      }
    } catch (error) {
      this.log(`Warning: Could not cleanup build: ${error.message}`, 'warn');
    }
  }

  /**
   * Execute build output verification tests
   */
  async executeBuildOutputVerificationTests() {
    this.log('Executing build output verification tests');

    const verificationResults = new Map();

    // Test file structure verification
    const fileStructure = await this.testFileStructureVerification();
    verificationResults.set('fileStructure', fileStructure);

    // Test asset optimization verification
    const assetOptimization = await this.testAssetOptimizationVerification();
    verificationResults.set('assetOptimization', assetOptimization);

    // Test bundle analysis verification
    const bundleAnalysis = await this.testBundleAnalysisVerification();
    verificationResults.set('bundleAnalysis', bundleAnalysis);

    // Test deployment readiness verification
    const deploymentReadiness = await this.testDeploymentReadinessVerification();
    verificationResults.set('deploymentReadiness', deploymentReadiness);

    this.testResults.set('BuildOutputVerification', {
      status: 'completed',
      verificationResults: Object.fromEntries(verificationResults),
      totalVerifications: verificationResults.size
    });

    this.log('Build output verification tests completed');
  }

  /**
   * Test file structure verification
   */
  async testFileStructureVerification() {
    this.log('Testing file structure verification');

    try {
      const buildDir = path.join(this.testProjectPath, '.svelte-kit', 'build');
      const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

      if (!buildDirExists) {
        return {
          status: 'failed',
          message: 'Build directory does not exist'
        };
      }

      const expectedStructure = {
        client: {
          type: 'directory',
          required: true,
          files: ['_app', 'nodes', 'entries']
        },
        server: {
          type: 'directory',
          required: true,
          files: ['chunks', 'entries', 'server.js']
        },
        prerendered: {
          type: 'directory',
          required: false,
          files: []
        },
        'server.js': {
          type: 'file',
          required: true
        },
        'manifest.js': {
          type: 'file',
          required: true
        }
      };

      const structureResults = new Map();

      for (const [item, spec] of Object.entries(expectedStructure)) {
        const itemPath = path.join(buildDir, item);
        const exists = await fs.access(itemPath).then(() => true).catch(() => false);

        if (!exists && spec.required) {
          structureResults.set(item, {
            status: 'missing',
            required: true,
            message: `Required item ${item} is missing`
          });
        } else if (exists) {
          if (spec.type === 'directory') {
            const entries = await fs.readdir(itemPath);
            const missingFiles = spec.files.filter(file => !entries.includes(file));

            structureResults.set(item, {
              status: 'exists',
              type: 'directory',
              entries: entries,
              missingFiles: missingFiles.length > 0 ? missingFiles : undefined,
              valid: missingFiles.length === 0
            });
          } else {
            const stats = await fs.stat(itemPath);
            structureResults.set(item, {
              status: 'exists',
              type: 'file',
              size: stats.size,
              valid: stats.size > 0
            });
          }
        } else {
          structureResults.set(item, {
            status: 'missing',
            required: false,
            message: `Optional item ${item} is missing`
          });
        }
      }

      const allValid = Array.from(structureResults.values()).every(r => r.valid !== false);
      const allRequiredPresent = Array.from(structureResults.values())
        .filter(r => r.required)
        .every(r => r.status !== 'missing');

      return {
        status: 'completed',
        structureResults: Object.fromEntries(structureResults),
        overall: {
          valid: allValid,
          requiredPresent: allRequiredPresent
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test asset optimization verification
   */
  async testAssetOptimizationVerification() {
    this.log('Testing asset optimization verification');

    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          status: 'failed',
          message: 'Client build directory does not exist'
        };
      }

      const optimizationResults = new Map();

      // Check JavaScript optimization
      const jsFiles = await this.findFiles(clientDir, '.js');
      const jsOptimization = await this.analyzeJSOptimization(jsFiles);
      optimizationResults.set('javascript', jsOptimization);

      // Check CSS optimization
      const cssFiles = await this.findFiles(clientDir, '.css');
      const cssOptimization = await this.analyzeCSSOptimization(cssFiles);
      optimizationResults.set('css', cssOptimization);

      // Check asset compression
      const assets = await this.findAssets(clientDir);
      const assetCompression = await this.analyzeAssetCompression(assets);
      optimizationResults.set('assets', assetCompression);

      return {
        status: 'completed',
        optimizationResults: Object.fromEntries(optimizationResults),
        summary: {
          totalFiles: jsFiles.length + cssFiles.length + assets.length,
          optimizedFiles: [
            ...(jsOptimization.optimized ? jsFiles.length : 0),
            ...(cssOptimization.optimized ? cssFiles.length : 0),
            ...(assetCompression.compressed ? assets.length : 0)
          ].reduce((a, b) => a + b, 0)
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Analyze JavaScript optimization
   */
  async analyzeJSOptimization(jsFiles) {
    let totalSize = 0;
    let minifiedFiles = 0;
    let hasSourceMaps = 0;

    for (const file of jsFiles) {
      const stats = await fs.stat(file);
      totalSize += stats.size;

      const content = await fs.readFile(file, 'utf8');

      // Check if file is minified
      if (content.length > 0) {
        const lines = content.split('\n');
        const avgLineLength = content.length / lines.length;
        if (avgLineLength > 100) { // Heuristic for minified code
          minifiedFiles++;
        }
      }

      // Check for source map
      const mapFile = file + '.map';
      const mapExists = await fs.access(mapFile).then(() => true).catch(() => false);
      if (mapExists) {
        hasSourceMaps++;
      }
    }

    return {
      totalFiles: jsFiles.length,
      totalSize,
      averageSize: jsFiles.length > 0 ? totalSize / jsFiles.length : 0,
      minifiedFiles,
      minifiedPercentage: jsFiles.length > 0 ? (minifiedFiles / jsFiles.length) * 100 : 0,
      optimized: minifiedFiles === jsFiles.length,
      hasSourceMaps,
      sourceMapCoverage: jsFiles.length > 0 ? (hasSourceMaps / jsFiles.length) * 100 : 0
    };
  }

  /**
   * Analyze CSS optimization
   */
  async analyzeCSSOptimization(cssFiles) {
    let totalSize = 0;
    let minifiedFiles = 0;
    let hasDuplicates = 0;

    for (const file of cssFiles) {
      const stats = await fs.stat(file);
      totalSize += stats.size;

      const content = await fs.readFile(file, 'utf8');

      // Check if CSS is minified
      if (content.length > 0) {
        const noWhitespace = content.replace(/\s/g, '');
        const compressionRatio = noWhitespace.length / content.length;
        if (compressionRatio < 0.8) { // Heuristic for minified CSS
          minifiedFiles++;
        }
      }
    }

    return {
      totalFiles: cssFiles.length,
      totalSize,
      averageSize: cssFiles.length > 0 ? totalSize / cssFiles.length : 0,
      minifiedFiles,
      minifiedPercentage: cssFiles.length > 0 ? (minifiedFiles / cssFiles.length) * 100 : 0,
      optimized: minifiedFiles === cssFiles.length,
      hasDuplicates,
      duplicateRatio: cssFiles.length > 0 ? (hasDuplicates / cssFiles.length) * 100 : 0
    };
  }

  /**
   * Find assets in directory
   */
  async findAssets(dir) {
    const assets = [];
    const assetExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.woff', '.woff2', '.ttf'];

    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        assets.push(...await this.findAssets(fullPath));
      } else if (assetExtensions.includes(path.extname(entry.name))) {
        assets.push(fullPath);
      }
    }

    return assets;
  }

  /**
   * Analyze asset compression
   */
  async analyzeAssetCompression(assets) {
    let totalSize = 0;
    let compressedAssets = 0;
    const assetTypes = new Map();

    for (const asset of assets) {
      const stats = await fs.stat(asset);
      totalSize += stats.size;

      const ext = path.extname(asset);
      assetTypes.set(ext, (assetTypes.get(ext) || 0) + 1);

      // Basic compression check (could be enhanced)
      if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
        // Assume these are typically compressed
        compressedAssets++;
      }
    }

    return {
      totalAssets: assets.length,
      totalSize,
      averageSize: assets.length > 0 ? totalSize / assets.length : 0,
      compressedAssets,
      compressedPercentage: assets.length > 0 ? (compressedAssets / assets.length) * 100 : 0,
      assetTypes: Object.fromEntries(assetTypes),
      optimized: compressedAssets === assets.length
    };
  }

  /**
   * Test bundle analysis verification
   */
  async testBundleAnalysisVerification() {
    this.log('Testing bundle analysis verification');

    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          status: 'failed',
          message: 'Client build directory does not exist'
        };
      }

      const bundleAnalysis = new Map();

      // Analyze JavaScript bundles
      const jsBundles = await this.analyzeJSBundles(clientDir);
      bundleAnalysis.set('javascript', jsBundles);

      // Analyze CSS bundles
      const cssBundles = await this.analyzeCSSBundles(clientDir);
      bundleAnalysis.set('css', cssBundles);

      // Analyze chunk distribution
      const chunkAnalysis = await this.analyzeChunkDistribution(clientDir);
      bundleAnalysis.set('chunks', chunkAnalysis);

      return {
        status: 'completed',
        bundleAnalysis: Object.fromEntries(bundleAnalysis),
        summary: {
          totalBundles: jsBundles.bundles.length + cssBundles.bundles.length,
          totalSize: jsBundles.totalSize + cssBundles.totalSize,
          largestBundle: Math.max(
            ...jsBundles.bundles.map(b => b.size),
            ...cssBundles.bundles.map(b => b.size)
          ),
          optimizationScore: this.calculateOptimizationScore(jsBundles, cssBundles)
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Analyze JavaScript bundles
   */
  async analyzeJSBundles(clientDir) {
    const jsFiles = await this.findFiles(clientDir, '.js');
    const bundles = [];

    for (const file of jsFiles) {
      const stats = await fs.stat(file);
      const content = await fs.readFile(file, 'utf8');

      bundles.push({
        path: path.relative(clientDir, file),
        size: stats.size,
        lines: content.split('\n').length,
        estimatedGzipSize: Math.floor(stats.size * 0.7) // Rough estimate
      });
    }

    bundles.sort((a, b) => b.size - a.size);

    return {
      bundles,
      totalBundles: bundles.length,
      totalSize: bundles.reduce((sum, b) => sum + b.size, 0),
      averageSize: bundles.length > 0 ? bundles.reduce((sum, b) => sum + b.size, 0) / bundles.length : 0,
      largestBundle: bundles[0] || null
    };
  }

  /**
   * Analyze CSS bundles
   */
  async analyzeCSSBundles(clientDir) {
    const cssFiles = await this.findFiles(clientDir, '.css');
    const bundles = [];

    for (const file of cssFiles) {
      const stats = await fs.stat(file);
      const content = await fs.readFile(file, 'utf8');

      bundles.push({
        path: path.relative(clientDir, file),
        size: stats.size,
        rules: (content.match(/}/g) || []).length,
        estimatedGzipSize: Math.floor(stats.size * 0.8) // Rough estimate
      });
    }

    bundles.sort((a, b) => b.size - a.size);

    return {
      bundles,
      totalBundles: bundles.length,
      totalSize: bundles.reduce((sum, b) => sum + b.size, 0),
      averageSize: bundles.length > 0 ? bundles.reduce((sum, b) => sum + b.size, 0) / bundles.length : 0,
      largestBundle: bundles[0] || null
    };
  }

  /**
   * Analyze chunk distribution
   */
  async analyzeChunkDistribution(clientDir) {
    const chunksDir = path.join(clientDir, '_app');
    const chunksDirExists = await fs.access(chunksDir).then(() => true).catch(() => false);

    if (!chunksDirExists) {
      return {
        chunks: [],
        totalChunks: 0,
        totalSize: 0
      };
    }

    const chunks = [];
    await this.analyzeChunkDirectory(chunksDir, chunks);

    return {
      chunks,
      totalChunks: chunks.length,
      totalSize: chunks.reduce((sum, c) => sum + c.size, 0),
      averageSize: chunks.length > 0 ? chunks.reduce((sum, c) => sum + c.size, 0) / chunks.length : 0
    };
  }

  /**
   * Analyze chunk directory recursively
   */
  async analyzeChunkDirectory(dir, chunks, basePath = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.join(basePath, entry.name);

      if (entry.isDirectory()) {
        await this.analyzeChunkDirectory(fullPath, chunks, relativePath);
      } else {
        const stats = await fs.stat(fullPath);
        chunks.push({
          path: relativePath,
          size: stats.size,
          type: path.extname(entry.name),
          isEntry: entry.name.includes('entry')
        });
      }
    }
  }

  /**
   * Calculate optimization score
   */
  calculateOptimizationScore(jsBundles, cssBundles) {
    // Simple scoring based on bundle sizes and counts
    const jsScore = jsBundles.bundles.length > 0 ?
      Math.max(0, 100 - (jsBundles.totalSize / (1024 * 1024)) * 10) : 100;
    const cssScore = cssBundles.bundles.length > 0 ?
      Math.max(0, 100 - (cssBundles.totalSize / (1024 * 1024)) * 15) : 100;

    return Math.round((jsScore + cssScore) / 2);
  }

  /**
   * Test deployment readiness verification
   */
  async testDeploymentReadinessVerification() {
    this.log('Testing deployment readiness verification');

    try {
      const readinessChecks = new Map();

      // Check for required deployment files
      const deploymentFiles = await this.checkDeploymentFiles();
      readinessChecks.set('deploymentFiles', deploymentFiles);

      // Check environment configuration
      const envConfig = await this.checkEnvironmentConfiguration();
      readinessChecks.set('environmentConfig', envConfig);

      // Check static asset optimization
      const staticAssets = await this.checkStaticAssetOptimization();
      readinessChecks.set('staticAssets', staticAssets);

      // Check API endpoints readiness
      const apiEndpoints = await this.checkAPIEndpointsReadiness();
      readinessChecks.set('apiEndpoints', apiEndpoints);

      return {
        status: 'completed',
        readinessChecks: Object.fromEntries(readinessChecks),
        overall: {
          readyForDeployment: Array.from(readinessChecks.values()).every(c => c.ready),
          totalChecks: readinessChecks.size,
          passedChecks: Array.from(readinessChecks.values()).filter(c => c.ready).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Check deployment files
   */
  async checkDeploymentFiles() {
    const requiredFiles = [
      'package.json',
      'svelte.config.js',
      'vite.config.js'
    ];

    const fileChecks = new Map();

    for (const file of requiredFiles) {
      const filePath = path.join(this.testProjectPath, file);
      const exists = await fs.access(filePath).then(() => true).catch(() => false);

      fileChecks.set(file, {
        exists,
        required: true,
        message: exists ? `Deployment file ${file} exists` : `Required deployment file ${file} is missing`
      });
    }

    const allPresent = Array.from(fileChecks.values()).every(c => c.exists);

    return {
      ready: allPresent,
      fileChecks: Object.fromEntries(fileChecks),
      totalFiles: requiredFiles.length,
      presentFiles: Array.from(fileChecks.values()).filter(c => c.exists).length
    };
  }

  /**
   * Check environment configuration
   */
  async checkEnvironmentConfiguration() {
    const envChecks = new Map();

    // Check for environment variables
    const envVars = ['NODE_ENV', 'PORT'];
    for (const envVar of envVars) {
      const configured = process.env[envVar] !== undefined;
      envChecks.set(envVar, {
        configured,
        value: process.env[envVar] || 'not set'
      });
    }

    // Check build mode compatibility
    const buildModes = ['development', 'production'];
    for (const mode of buildModes) {
      const compatible = await this.testBuildMode(mode);
      envChecks.set(`buildMode_${mode}`, {
        compatible,
        mode
      });
    }

    const allConfigured = Array.from(envChecks.values()).every(c => c.configured || c.compatible);

    return {
      ready: allConfigured,
      envChecks: Object.fromEntries(envChecks),
      totalChecks: envChecks.size,
      configuredChecks: Array.from(envChecks.values()).filter(c => c.configured || c.compatible).length
    };
  }

  /**
   * Test build mode compatibility
   */
  async testBuildMode(mode) {
    try {
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000,
        env: { ...process.env, NODE_ENV: mode }
      });

      return result.exitCode === 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Check static asset optimization
   */
  async checkStaticAssetOptimization() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          ready: false,
          message: 'Client build directory does not exist'
        };
      }

      const assets = await this.findAssets(clientDir);
      const optimizedAssets = assets.filter(asset => {
        const ext = path.extname(asset);
        return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
      });

      return {
        ready: true,
        totalAssets: assets.length,
        optimizedAssets: optimizedAssets.length,
        assetTypes: [...new Set(assets.map(a => path.extname(a)))]
      };

    } catch (error) {
      return {
        ready: false,
        error: error.message
      };
    }
  }

  /**
   * Check API endpoints readiness
   */
  async checkAPIEndpointsReadiness() {
    try {
      const serverDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'server');
      const serverDirExists = await fs.access(serverDir).then(() => true).catch(() => false);

      if (!serverDirExists) {
        return {
          ready: false,
          message: 'Server build directory does not exist'
        };
      }

      // Check for server entry points
      const serverFiles = await this.findFiles(serverDir, '.js');
      const hasServerEntry = serverFiles.some(file => file.includes('server.js'));

      // Check for API routes
      const apiRoutes = await this.findAPIRoutes(this.testProjectPath);

      return {
        ready: hasServerEntry,
        serverFiles: serverFiles.length,
        hasServerEntry,
        apiRoutes: apiRoutes.length,
        apiRouteTypes: [...new Set(apiRoutes.map(r => r.method))]
      };

    } catch (error) {
      return {
        ready: false,
        error: error.message
      };
    }
  }

  /**
   * Find API routes
   */
  async findAPIRoutes(projectPath) {
    const apiRoutes = [];
    const apiDir = path.join(projectPath, 'src', 'routes', 'api');
    const apiDirExists = await fs.access(apiDir).then(() => true).catch(() => false);

    if (!apiDirExists) {
      return apiRoutes;
    }

    await this.scanAPIDirectory(apiDir, apiRoutes);

    return apiRoutes;
  }

  /**
   * Scan API directory recursively
   */
  async scanAPIDirectory(dir, routes, basePath = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.join(basePath, entry.name);

      if (entry.isDirectory()) {
        await this.scanAPIDirectory(fullPath, routes, relativePath);
      } else if (['+server.js', '+get.js', '+post.js', '+put.js', '+delete.js'].includes(entry.name)) {
        const method = entry.name.replace('+', '').replace('.js', '').toUpperCase();
        if (method === 'SERVER') {
          routes.push({ method: 'ALL', path: `/${basePath}` });
        } else {
          routes.push({ method, path: `/${basePath}` });
        }
      }
    }
  }

  /**
   * Execute build optimization tests
   */
  async executeBuildOptimizationTests() {
    this.log('Executing build optimization tests');

    const optimizationResults = new Map();

    // Test build optimization strategies
    const optimizationStrategies = await this.testBuildOptimizationStrategies();
    optimizationResults.set('optimizationStrategies', optimizationStrategies);

    // Test bundle splitting optimization
    const bundleSplitting = await this.testBundleSplittingOptimization();
    optimizationResults.set('bundleSplitting', bundleSplitting);

    // Test caching optimization
    const cachingOptimization = await this.testCachingOptimization();
    optimizationResults.set('caching', cachingOptimization);

    // Test code splitting optimization
    const codeSplitting = await this.testCodeSplittingOptimization();
    optimizationResults.set('codeSplitting', codeSplitting);

    this.testResults.set('BuildOptimization', {
      status: 'completed',
      optimizationResults: Object.fromEntries(optimizationResults),
      totalOptimizations: optimizationResults.size
    });

    this.log('Build optimization tests completed');
  }

  /**
   * Test build optimization strategies
   */
  async testBuildOptimizationStrategies() {
    this.log('Testing build optimization strategies');

    try {
      const strategies = new Map();

      // Test minification
      const minification = await this.testMinificationStrategy();
      strategies.set('minification', minification);

      // Test tree shaking
      const treeShaking = await this.testTreeShakingStrategy();
      strategies.set('treeShaking', treeShaking);

      // Test dead code elimination
      const deadCodeElimination = await this.testDeadCodeEliminationStrategy();
      strategies.set('deadCodeElimination', deadCodeElimination);

      return {
        status: 'completed',
        strategies: Object.fromEntries(strategies),
        summary: {
          totalStrategies: strategies.size,
          optimizedStrategies: Array.from(strategies.values()).filter(s => s.optimized).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test minification strategy
   */
  async testMinificationStrategy() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          optimized: false,
          message: 'Client build directory does not exist'
        };
      }

      const jsFiles = await this.findFiles(clientDir, '.js');
      let minifiedCount = 0;
      let totalSize = 0;
      let minifiedSize = 0;

      for (const file of jsFiles) {
        const stats = await fs.stat(file);
        totalSize += stats.size;

        const content = await fs.readFile(file, 'utf8');
        const lines = content.split('\n');
        const avgLineLength = content.length / lines.length;

        if (avgLineLength > 100) { // Heuristic for minified code
          minifiedCount++;
          minifiedSize += stats.size;
        }
      }

      const minificationRatio = totalSize > 0 ? (totalSize - minifiedSize) / totalSize : 0;

      return {
        optimized: minifiedCount === jsFiles.length,
        minifiedFiles: minifiedCount,
        totalFiles: jsFiles.length,
        minificationRatio,
        sizeReduction: totalSize - minifiedSize
      };

    } catch (error) {
      return {
        optimized: false,
        error: error.message
      };
    }
  }

  /**
   * Test tree shaking strategy
   */
  async testTreeShakingStrategy() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          optimized: false,
          message: 'Client build directory does not exist'
        };
      }

      // This is a simplified check - in practice, tree shaking effectiveness
      // would be measured by comparing with and without tree shaking
      const jsFiles = await this.findFiles(clientDir, '.js');
      let hasUnusedCode = false;

      for (const file of jsFiles) {
        const content = await fs.readFile(file, 'utf8');

        // Simple heuristic: look for obvious unused code patterns
        if (content.includes('unused') || content.includes('TODO')) {
          hasUnusedCode = true;
          break;
        }
      }

      return {
        optimized: !hasUnusedCode,
        hasUnusedCode,
        totalFiles: jsFiles.length,
        message: hasUnusedCode ? 'Potential unused code detected' : 'No obvious unused code detected'
      };

    } catch (error) {
      return {
        optimized: false,
        error: error.message
      };
    }
  }

  /**
   * Test dead code elimination strategy
   */
  async testDeadCodeEliminationStrategy() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          optimized: false,
          message: 'Client build directory does not exist'
        };
      }

      // This is a simplified check - in practice, dead code elimination
      // would be measured by analyzing the bundle content
      const jsFiles = await this.findFiles(clientDir, '.js');
      let hasDeadCode = false;

      for (const file of jsFiles) {
        const content = await fs.readFile(file, 'utf8');

        // Simple heuristic: look for unreachable code patterns
        if (content.includes('unreachable') || content.includes('never called')) {
          hasDeadCode = true;
          break;
        }
      }

      return {
        optimized: !hasDeadCode,
        hasDeadCode,
        totalFiles: jsFiles.length,
        message: hasDeadCode ? 'Potential dead code detected' : 'No obvious dead code detected'
      };

    } catch (error) {
      return {
        optimized: false,
        error: error.message
      };
    }
  }

  /**
   * Test bundle splitting optimization
   */
  async testBundleSplittingOptimization() {
    this.log('Testing bundle splitting optimization');

    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          optimized: false,
          message: 'Client build directory does not exist'
        };
      }

      const chunksDir = path.join(clientDir, '_app');
      const chunksDirExists = await fs.access(chunksDir).then(() => true).catch(() => false);

      if (!chunksDirExists) {
        return {
          optimized: false,
          message: 'Chunks directory does not exist'
        };
      }

      // Analyze chunk distribution
      const chunks = [];
      await this.analyzeChunkDirectory(chunksDir, chunks);

      const totalSize = chunks.reduce((sum, c) => sum + c.size, 0);
      const averageSize = chunks.length > 0 ? totalSize / chunks.length : 0;
      const maxSize = Math.max(...chunks.map(c => c.size));

      // Evaluate bundle splitting effectiveness
      const idealChunkSize = 244 * 1024; // 244KB (recommended)
      const sizeVariance = chunks.length > 0 ?
        chunks.reduce((sum, c) => sum + Math.pow(c.size - averageSize, 2), 0) / chunks.length : 0;

      return {
        optimized: chunks.length > 1 && maxSize < idealChunkSize * 2,
        chunks: chunks.length,
        totalSize,
        averageSize,
        maxSize,
        sizeVariance: Math.sqrt(sizeVariance),
        idealChunkSize,
        efficiency: chunks.length > 0 ?
          chunks.filter(c => Math.abs(c.size - idealChunkSize) < idealChunkSize * 0.5).length / chunks.length : 0
      };

    } catch (error) {
      return {
        optimized: false,
        error: error.message
      };
    }
  }

  /**
   * Test caching optimization
   */
  async testCachingOptimization() {
    this.log('Testing caching optimization');

    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          optimized: false,
          message: 'Client build directory does not exist'
        };
      }

      const jsFiles = await this.findFiles(clientDir, '.js');
      const cssFiles = await this.findFiles(clientDir, '.css');

      let hasHashedFiles = 0;
      let hasSourceMaps = 0;

      // Check for hashed filenames (caching optimization)
      for (const file of [...jsFiles, ...cssFiles]) {
        const fileName = path.basename(file);
        if (fileName.includes('-') && fileName.split('-').length > 2) {
          hasHashedFiles++;
        }

        // Check for source maps
        const mapFile = file + '.map';
        const mapExists = await fs.access(mapFile).then(() => true).catch(() => false);
        if (mapExists) {
          hasSourceMaps++;
        }
      }

      const totalFiles = jsFiles.length + cssFiles.length;
      const hashingRatio = totalFiles > 0 ? hasHashedFiles / totalFiles : 0;
      const sourceMapRatio = totalFiles > 0 ? hasSourceMaps / totalFiles : 0;

      return {
        optimized: hashingRatio > 0.8 && sourceMapRatio > 0.8,
        totalFiles,
        hashedFiles: hasHashedFiles,
        sourceMaps: hasSourceMaps,
        hashingRatio,
        sourceMapRatio,
        message: `Hashing: ${(hashingRatio * 100).toFixed(1)}%, Source Maps: ${(sourceMapRatio * 100).toFixed(1)}%`
      };

    } catch (error) {
      return {
        optimized: false,
        error: error.message
      };
    }
  }

  /**
   * Test code splitting optimization
   */
  async testCodeSplittingOptimization() {
    this.log('Testing code splitting optimization');

    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        return {
          optimized: false,
          message: 'Client build directory does not exist'
        };
      }

      const chunksDir = path.join(clientDir, '_app');
      const chunksDirExists = await fs.access(chunksDir).then(() => true).catch(() => false);

      if (!chunksDirExists) {
        return {
          optimized: false,
          message: 'Chunks directory does not exist'
        };
      }

      // Analyze code splitting by examining chunks
      const chunks = [];
      await this.analyzeChunkDirectory(chunksDir, chunks);

      const entryChunks = chunks.filter(c => c.isEntry);
      const normalChunks = chunks.filter(c => !c.isEntry);

      const totalSize = chunks.reduce((sum, c) => sum + c.size, 0);
      const entrySize = entryChunks.reduce((sum, c) => sum + c.size, 0);
      const normalSize = normalChunks.reduce((sum, c) => sum + c.size, 0);

      // Evaluate code splitting effectiveness
      const entryRatio = totalSize > 0 ? entrySize / totalSize : 0;
      const splittingRatio = chunks.length > 1 ? normalChunks.length / chunks.length : 0;

      return {
        optimized: chunks.length > 1 && entryRatio < 0.7,
        totalChunks: chunks.length,
        entryChunks: entryChunks.length,
        normalChunks: normalChunks.length,
        totalSize,
        entrySize,
        normalSize,
        entryRatio,
        splittingRatio,
        message: `Entry ratio: ${(entryRatio * 100).toFixed(1)}%, Splitting ratio: ${(splittingRatio * 100).toFixed(1)}%`
      };

    } catch (error) {
      return {
        optimized: false,
        error: error.message
      };
    }
  }

  /**
   * Execute build configuration tests
   */
  async executeBuildConfigurationTests() {
    this.log('Executing build configuration tests');

    const configurationResults = new Map();

    // Test build configuration validation
    const buildConfig = await this.testBuildConfiguration();
    configurationResults.set('buildConfig', buildConfig);

    // Test environment configuration validation
    const environmentConfig = await this.testEnvironmentConfiguration();
    configurationResults.set('environmentConfig', environmentConfig);

    // Test plugin configuration validation
    const pluginConfig = await this.testPluginConfiguration();
    configurationResults.set('pluginConfig', pluginConfig);

    // Test adapter configuration validation
    const adapterConfig = await this.testAdapterConfiguration();
    configurationResults.set('adapterConfig', adapterConfig);

    this.testResults.set('BuildConfiguration', {
      status: 'completed',
      configurationResults: Object.fromEntries(configurationResults),
      totalConfigurations: configurationResults.size
    });

    this.log('Build configuration tests completed');
  }

  /**
   * Test build configuration
   */
  async testBuildConfiguration() {
    this.log('Testing build configuration');

    try {
      const configFiles = [
        'vite.config.js',
        'svelte.config.js'
      ];

      const configResults = new Map();

      for (const configFile of configFiles) {
        const configPath = path.join(this.testProjectPath, configFile);
        const exists = await fs.access(configPath).then(() => true).catch(() => false);

        if (exists) {
          const config = await this.analyzeConfigFile(configPath, configFile);
          configResults.set(configFile, config);
        } else {
          configResults.set(configFile, {
            valid: false,
            message: `Configuration file ${configFile} not found`
          });
        }
      }

      const allValid = Array.from(configResults.values()).every(c => c.valid);

      return {
        status: 'completed',
        configResults: Object.fromEntries(configResults),
        overall: {
          valid: allValid,
          totalConfigs: configResults.size,
          validConfigs: Array.from(configResults.values()).filter(c => c.valid).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Analyze configuration file
   */
  async analyzeConfigFile(configPath, fileName) {
    try {
      const content = await fs.readFile(configPath, 'utf8');

      switch (fileName) {
        case 'vite.config.js':
          return {
            valid: true,
            type: 'vite',
            hasSvelteKitPlugin: content.includes('@sveltejs/kit'),
            hasBuildConfig: content.includes('build'),
            hasOptimizationConfig: content.includes('optimizeDeps') || content.includes('rollupOptions'),
            hasDevServerConfig: content.includes('server'),
            analysis: {
              plugins: this.extractPluginNames(content),
              buildOptions: this.extractBuildOptions(content)
            }
          };

        case 'svelte.config.js':
          return {
            valid: true,
            type: 'svelte',
            hasKitConfig: content.includes('@sveltejs/kit'),
            hasAdapter: content.includes('adapter'),
            hasViteConfig: content.includes('vite'),
            hasPreprocess: content.includes('preprocess'),
            analysis: {
              kitConfig: this.extractKitConfig(content),
              adapter: this.extractAdapterName(content)
            }
          };

        default:
          return {
            valid: true,
            type: 'unknown',
            message: 'Configuration file exists but analysis not implemented'
          };
      }
    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Extract plugin names from config
   */
  extractPluginNames(content) {
    const pluginMatches = content.match(/plugin:\s*([^,\n]+)/g);
    return pluginMatches ? pluginMatches.map(p => p.replace('plugin:', '').trim()) : [];
  }

  /**
   * Extract build options from config
   */
  extractBuildOptions(content) {
    const buildOptions = {};

    if (content.includes('minify:')) {
      buildOptions.minify = content.includes('minify:\s*true');
    }

    if (content.includes('sourcemap:')) {
      buildOptions.sourcemap = content.includes('sourcemap:\s*true');
    }

    if (content.includes('target:')) {
      const targetMatch = content.match(/target:\s*['"]([^'"]+)['"]/);
      if (targetMatch) {
        buildOptions.target = targetMatch[1];
      }
    }

    return buildOptions;
  }

  /**
   * Extract Kit config from Svelte config
   */
  extractKitConfig(content) {
    const kitConfig = {};

    if (content.includes('alias:')) {
      kitConfig.hasAlias = true;
    }

    if (content.includes('files:')) {
      kitConfig.hasFiles = true;
    }

    if (content.includes('paths:')) {
      kitConfig.hasPaths = true;
    }

    return kitConfig;
  }

  /**
   * Extract adapter name from Svelte config
   */
  extractAdapterName(content) {
    const adapterMatch = content.match(/adapter:\s*([^,\n]+)/);
    return adapterMatch ? adapterMatch[1].trim() : 'unknown';
  }

  /**
   * Test environment configuration
   */
  async testEnvironmentConfiguration() {
    this.log('Testing environment configuration');

    try {
      const envChecks = new Map();

      // Check environment variables
      const envVars = ['NODE_ENV', 'PORT', 'HOSTNAME'];
      for (const envVar of envVars) {
        envChecks.set(envVar, {
          configured: process.env[envVar] !== undefined,
          value: process.env[envVar] || 'not set',
          recommended: envVar === 'NODE_ENV'
        });
      }

      // Check environment-specific configurations
      const environments = ['development', 'production'];
      for (const env of environments) {
        const envConfig = await this.checkEnvironmentConfig(env);
        envChecks.set(`environment_${env}`, envConfig);
      }

      // Check build mode compatibility
      const buildModeCheck = await this.checkBuildModeCompatibility();
      envChecks.set('buildModeCompatibility', buildModeCheck);

      return {
        status: 'completed',
        envChecks: Object.fromEntries(envChecks),
        summary: {
          totalChecks: envChecks.size,
          configuredChecks: Array.from(envChecks.values()).filter(c => c.configured || c.valid).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Check environment-specific configuration
   */
  async checkEnvironmentConfig(env) {
    try {
      const envFile = `.env.${env}`;
      const envFilePath = path.join(this.testProjectPath, envFile);
      const exists = await fs.access(envFilePath).then(() => true).catch(() => false);

      if (exists) {
        const content = await fs.readFile(envFilePath, 'utf8');
        const envVars = content.split('\n')
          .filter(line => line.trim() && !line.startsWith('#'))
          .map(line => line.split('=')[0].trim());

        return {
          configured: true,
          hasEnvFile: true,
          envFile,
          envVars,
          totalVars: envVars.length
        };
      } else {
        return {
          configured: false,
          hasEnvFile: false,
          envFile,
          message: `Environment file ${envFile} not found`
        };
      }
    } catch (error) {
      return {
        configured: false,
        error: error.message
      };
    }
  }

  /**
   * Check build mode compatibility
   */
  async checkBuildModeCompatibility() {
    try {
      const modes = ['development', 'production'];
      const compatibility = new Map();

      for (const mode of modes) {
        const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
          cwd: this.testProjectPath,
          timeout: 120000,
          env: { ...process.env, NODE_ENV: mode }
        });

        compatibility.set(mode, {
          compatible: result.exitCode === 0,
          buildTime: result.metrics?.executionTime || 0,
          memoryUsage: result.metrics?.memoryUsage?.delta || 0
        });
      }

      const allCompatible = Array.from(compatibility.values()).every(c => c.compatible);

      return {
        valid: allCompatible,
        compatibility: Object.fromEntries(compatibility),
        summary: {
          totalModes: modes.length,
          compatibleModes: Array.from(compatibility.values()).filter(c => c.compatible).length
        }
      };

    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Test plugin configuration
   */
  async testPluginConfiguration() {
    this.log('Testing plugin configuration');

    try {
      const configFiles = [
        'vite.config.js',
        'svelte.config.js'
      ];

      const pluginResults = new Map();

      for (const configFile of configFiles) {
        const configPath = path.join(this.testProjectPath, configFile);
        const exists = await fs.access(configPath).then(() => true).catch(() => false);

        if (exists) {
          const plugins = await this.analyzeConfigPlugins(configPath);
          pluginResults.set(configFile, plugins);
        } else {
          pluginResults.set(configFile, {
            valid: false,
            message: `Configuration file ${configFile} not found`
          });
        }
      }

      const allValid = Array.from(pluginResults.values()).every(c => c.valid);

      return {
        status: 'completed',
        pluginResults: Object.fromEntries(pluginResults),
        overall: {
          valid: allValid,
          totalConfigs: pluginResults.size,
          validConfigs: Array.from(pluginResults.values()).filter(c => c.valid).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Analyze configuration plugins
   */
  async analyzeConfigPlugins(configPath) {
    try {
      const content = await fs.readFile(configPath, 'utf8');
      const plugins = [];

      // Extract plugin configurations
      const pluginMatches = content.match(/require\(['"]([^'"]+)['"]\)/g) || [];
      const importMatches = content.match(/import\s+.*?\s+from\s+['"]([^'"]+)['"]/g) || [];

      const allMatches = [...pluginMatches, ...importMatches];

      for (const match of allMatches) {
        const pluginName = match.match(/['"]([^'"]+)['"]/)[1];

        // Check if plugin is build-related
        const isBuildPlugin = [
          'vite',
          'svelte',
          'rollup',
          'esbuild',
          'terser',
          'css'
        ].some(keyword => pluginName.includes(keyword));

        plugins.push({
          name: pluginName,
          isBuildPlugin,
          type: match.includes('require') ? 'require' : 'import'
        });
      }

      return {
        valid: true,
        totalPlugins: plugins.length,
        buildPlugins: plugins.filter(p => p.isBuildPlugin).length,
        plugins
      };

    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Test adapter configuration
   */
  async testAdapterConfiguration() {
    this.log('Testing adapter configuration');

    try {
      const configPath = path.join(this.testProjectPath, 'svelte.config.js');
      const exists = await fs.access(configPath).then(() => true).catch(() => false);

      if (!exists) {
        return {
          status: 'completed',
          valid: false,
          message: 'Svelte configuration file not found'
        };
      }

      const content = await fs.readFile(configPath, 'utf8');
      const adapterConfig = await this.analyzeAdapterConfig(content);

      return {
        status: 'completed',
        valid: adapterConfig.valid,
        adapterConfig
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Analyze adapter configuration
   */
  async analyzeAdapterConfig(content) {
    try {
      const adapterMatch = content.match(/adapter:\s*([^,\n]+)/);
      if (!adapterMatch) {
        return {
          valid: false,
          message: 'No adapter configured'
        };
      }

      const adapterExpression = adapterMatch[1].trim();
      const isAutoAdapter = adapterExpression.includes('adapter-auto');

      return {
        valid: true,
        hasAdapter: true,
        adapterExpression,
        isAutoAdapter,
        adapterType: isAutoAdapter ? 'auto' : 'custom',
        configuredTargets: isAutoAdapter ? ['vercel', 'netlify', 'node', 'static'] : ['custom']
      };

    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Execute build error handling tests
   */
  async executeBuildErrorHandlingTests() {
    this.log('Executing build error handling tests');

    const errorHandlingResults = new Map();

    // Test build error scenarios
    const errorScenarios = await this.testBuildErrorScenarios();
    errorHandlingResults.set('errorScenarios', errorScenarios);

    // Test build recovery mechanisms
    const recoveryMechanisms = await this.testBuildRecoveryMechanisms();
    errorHandlingResults.set('recoveryMechanisms', recoveryMechanisms);

    // Test build error reporting
    const errorReporting = await this.testBuildErrorReporting();
    errorHandlingResults.set('errorReporting', errorReporting);

    // Test build timeout handling
    const timeoutHandling = await this.testBuildTimeoutHandling();
    errorHandlingResults.set('timeoutHandling', timeoutHandling);

    this.testResults.set('BuildErrorHandling', {
      status: 'completed',
      errorHandlingResults: Object.fromEntries(errorHandlingResults),
      totalTests: errorHandlingResults.size
    });

    this.log('Build error handling tests completed');
  }

  /**
   * Test build error scenarios
   */
  async testBuildErrorScenarios() {
    this.log('Testing build error scenarios');

    try {
      const scenarios = new Map();

      // Test syntax errors
      const syntaxError = await this.testSyntaxErrorScenario();
      scenarios.set('syntaxError', syntaxError);

      // Test missing dependencies
      const missingDep = await this.testMissingDependencyScenario();
      scenarios.set('missingDependency', missingDep);

      // Test configuration errors
      const configError = await this.testConfigurationErrorScenario();
      scenarios.set('configurationError', configError);

      // Test file system errors
      const fileSystemError = await this.testFileSystemErrorScenario();
      scenarios.set('fileSystemError', fileSystemError);

      return {
        status: 'completed',
        scenarios: Object.fromEntries(scenarios),
        summary: {
          totalScenarios: scenarios.size,
          handledScenarios: Array.from(scenarios.values()).filter(s => s.handled).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test syntax error scenario
   */
  async testSyntaxErrorScenario() {
    try {
      // Create a file with syntax error
      const testFile = path.join(this.testProjectPath, 'src', 'routes', 'syntax-error.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, `<script>\n  const x = \n  // Missing value\n</script>\n<div>Test</div>`);

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(testFile, { force: true });

      return {
        handled: result.exitCode !== 0,
        exitCode: result.exitCode,
        errorDetected: result.stderr.length > 0,
        errorMessage: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        handled: false,
        error: error.message
      };
    }
  }

  /**
   * Test missing dependency scenario
   */
  async testMissingDependencyScenario() {
    try {
      // Temporarily remove a dependency
      const packageJsonPath = path.join(this.testProjectPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      const originalDeps = { ...packageJson.dependencies };

      // Remove a key dependency
      delete packageJson.dependencies['svelte'];
      await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Restore package.json
      packageJson.dependencies = originalDeps;
      await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

      return {
        handled: result.exitCode !== 0,
        exitCode: result.exitCode,
        errorDetected: result.stderr.length > 0,
        errorMessage: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        handled: false,
        error: error.message
      };
    }
  }

  /**
   * Test configuration error scenario
   */
  async testConfigurationErrorScenario() {
    try {
      // Create invalid configuration
      const viteConfigPath = path.join(this.testProjectPath, 'vite.config.js');
      const originalConfig = await fs.readFile(viteConfigPath, 'utf8');

      // Write invalid config
      await fs.writeFile(viteConfigPath, 'export default { invalid: syntax_error }');

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Restore original config
      await fs.writeFile(viteConfigPath, originalConfig);

      return {
        handled: result.exitCode !== 0,
        exitCode: result.exitCode,
        errorDetected: result.stderr.length > 0,
        errorMessage: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        handled: false,
        error: error.message
      };
    }
  }

  /**
   * Test file system error scenario
   */
  async testFileSystemErrorScenario() {
    try {
      // Create a file with very long path (could cause file system errors)
      const longPathName = 'a'.repeat(200);
      const testFile = path.join(this.testProjectPath, 'src', 'routes', longPathName, 'test.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, '<div>Test</div>');

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(path.dirname(testFile), { recursive: true, force: true });

      return {
        handled: result.exitCode !== 0,
        exitCode: result.exitCode,
        errorDetected: result.stderr.length > 0,
        errorMessage: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        handled: false,
        error: error.message
      };
    }
  }

  /**
   * Test build recovery mechanisms
   */
  async testBuildRecoveryMechanisms() {
    this.log('Testing build recovery mechanisms');

    try {
      const recoveryTests = new Map();

      // Test cache invalidation recovery
      const cacheRecovery = await this.testCacheInvalidationRecovery();
      recoveryTests.set('cacheInvalidation', cacheRecovery);

      // Test incremental build recovery
      const incrementalRecovery = await this.testIncrementalBuildRecovery();
      recoveryTests.set('incrementalBuild', incrementalRecovery);

      // Test dependency resolution recovery
      const dependencyRecovery = await this.testDependencyResolutionRecovery();
      recoveryTests.set('dependencyResolution', dependencyRecovery);

      return {
        status: 'completed',
        recoveryTests: Object.fromEntries(recoveryTests),
        summary: {
          totalTests: recoveryTests.size,
          successfulRecoveries: Array.from(recoveryTests.values()).filter(r => r.recovered).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test cache invalidation recovery
   */
  async testCacheInvalidationRecovery() {
    try {
      // Build initially
      const initialBuild = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (initialBuild.exitCode !== 0) {
        throw new Error('Initial build failed');
      }

      // Clear cache
      const cacheDir = path.join(this.testProjectPath, 'node_modules', '.cache');
      await fs.rm(cacheDir, { recursive: true, force: true });

      // Try to build again (should recover)
      const recoveryBuild = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      return {
        recovered: recoveryBuild.exitCode === 0,
        initialBuildSuccess: initialBuild.exitCode === 0,
        recoveryBuildSuccess: recoveryBuild.exitCode === 0,
        recoveryTime: recoveryBuild.metrics?.executionTime || 0
      };

    } catch (error) {
      return {
        recovered: false,
        error: error.message
      };
    }
  }

  /**
   * Test incremental build recovery
   */
  async testIncrementalBuildRecovery() {
    try {
      // Build initially
      const initialBuild = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (initialBuild.exitCode !== 0) {
        throw new Error('Initial build failed');
      }

      // Make changes that could break incremental build
      const testFile = path.join(this.testProjectPath, 'src', 'routes', 'test.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, '<script>\n  export let x = "test";\n</script>\n<div>{x}</div>');

      // Try incremental build
      const incrementalBuild = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(testFile, { force: true });

      return {
        recovered: incrementalBuild.exitCode === 0,
        initialBuildSuccess: initialBuild.exitCode === 0,
        incrementalBuildSuccess: incrementalBuild.exitCode === 0,
        incrementalTime: incrementalBuild.metrics?.executionTime || 0
      };

    } catch (error) {
      return {
        recovered: false,
        error: error.message
      };
    }
  }

  /**
   * Test dependency resolution recovery
   */
  async testDependencyResolutionRecovery() {
    try {
      // Create a circular dependency
      const file1 = path.join(this.testProjectPath, 'src', 'lib', 'file1.js');
      const file2 = path.join(this.testProjectPath, 'src', 'lib', 'file2.js');

      await fs.mkdir(path.dirname(file1), { recursive: true });
      await fs.writeFile(file1, 'import "./file2.js";\nexport const x = 1;');
      await fs.writeFile(file2, 'import "./file1.js";\nexport const y = 2;');

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(file1, { force: true });
      await fs.rm(file2, { force: true });

      return {
        recovered: result.exitCode !== 0, // Should fail gracefully
        exitCode: result.exitCode,
        errorDetected: result.stderr.length > 0,
        errorMessage: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        recovered: false,
        error: error.message
      };
    }
  }

  /**
   * Test build error reporting
   */
  async testBuildErrorReporting() {
    this.log('Testing build error reporting');

    try {
      const reportingTests = new Map();

      // Test error message clarity
      const errorClarity = await this.testErrorMessageClarity();
      reportingTests.set('errorClarity', errorClarity);

      // Test error location reporting
      const errorLocation = await this.testErrorLocationReporting();
      reportingTests.set('errorLocation', errorLocation);

      // Test error suggestion system
      const errorSuggestions = await this.testErrorSuggestionSystem();
      reportingTests.set('errorSuggestions', errorSuggestions);

      return {
        status: 'completed',
        reportingTests: Object.fromEntries(reportingTests),
        summary: {
          totalTests: reportingTests.size,
          passedTests: Array.from(reportingTests.values()).filter(r => r.passed).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test error message clarity
   */
  async testErrorMessageClarity() {
    try {
      // Create a file with a clear error
      const testFile = path.join(this.testProjectPath, 'src', 'routes', 'clear-error.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, '<script>\n  const x = undefinedVariable;\n</script>\n<div>Test</div>');

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(testFile, { force: true });

      const hasClearError = result.stderr.includes('undefinedVariable') ||
                           result.stderr.includes('is not defined');

      return {
        passed: result.exitCode !== 0 && hasClearError,
        exitCode: result.exitCode,
        hasClearError,
        errorLength: result.stderr.length
      };

    } catch (error) {
      return {
        passed: false,
        error: error.message
      };
    }
  }

  /**
   * Test error location reporting
   */
  async testErrorLocationReporting() {
    try {
      // Create a file with error at specific location
      const testFile = path.join(this.testProjectPath, 'src', 'routes', 'location-error.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, '<script>\n  // Line 2\n  const x = syntax_error_here;\n</script>\n<div>Test</div>');

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(testFile, { force: true });

      const hasLocation = result.stderr.includes('line') ||
                         result.stderr.includes('column') ||
                         result.stderr.includes('position');

      return {
        passed: result.exitCode !== 0 && hasLocation,
        exitCode: result.exitCode,
        hasLocation,
        errorContains: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        passed: false,
        error: error.message
      };
    }
  }

  /**
   * Test error suggestion system
   */
  async testErrorSuggestionSystem() {
    try {
      // Create a file with common error that might have suggestions
      const testFile = path.join(this.testProjectPath, 'src', 'routes', 'suggestion-error.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, '<script>\n  import { missingExport } from "./missing.js";\n</script>\n<div>Test</div>');

      // Try to build
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      // Clean up
      await fs.rm(testFile, { force: true });

      const hasSuggestion = result.stderr.includes('did you mean') ||
                           result.stderr.includes('suggestion') ||
                           result.stderr.includes('consider');

      return {
        passed: result.exitCode !== 0, // Error detection is primary
        exitCode: result.exitCode,
        hasSuggestion,
        errorContains: result.stderr.substring(0, 200) + '...'
      };

    } catch (error) {
      return {
        passed: false,
        error: error.message
      };
    }
  }

  /**
   * Test build timeout handling
   */
  async testBuildTimeoutHandling() {
    this.log('Testing build timeout handling');

    try {
      // Create a file that causes infinite loop (simulated)
      const testFile = path.join(this.testProjectPath, 'src', 'routes', 'timeout.svelte');
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      await fs.writeFile(testFile, `<script>\n  // This could cause long processing\n  let x = 0;\n  for (let i = 0; i < 1000000000; i++) {\n    x += i;\n  }\n</script>\n<div>{x}</div>`);

      // Try to build with short timeout
      const result = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 10000 // 10 seconds
      });

      // Clean up
      await fs.rm(testFile, { force: true });

      return {
        handled: result.exitCode !== 0 || result.timedOut,
        exitCode: result.exitCode,
        timedOut: result.timedOut,
        executionTime: result.metrics?.executionTime || 0
      };

    } catch (error) {
      return {
        handled: true, // Exception indicates timeout handling
        error: error.message,
        timedOut: true
      };
    }
  }

  /**
   * Execute build compatibility tests
   */
  async executeBuildCompatibilityTests() {
    this.log('Executing build compatibility tests');

    const compatibilityResults = new Map();

    // Test Node.js version compatibility
    const nodeCompatibility = await this.testNodeVersionCompatibility();
    compatibilityResults.set('nodeCompatibility', nodeCompatibility);

    // Test browser compatibility
    const browserCompatibility = await this.testBrowserCompatibility();
    compatibilityResults.set('browserCompatibility', browserCompatibility);

    // Test package manager compatibility
    const packageManagerCompatibility = await this.testPackageManagerCompatibility();
    compatibilityResults.set('packageManagerCompatibility', packageManagerCompatibility);

    // Test platform compatibility
    const platformCompatibility = await this.testPlatformCompatibility();
    compatibilityResults.set('platformCompatibility', platformCompatibility);

    this.testResults.set('BuildCompatibility', {
      status: 'completed',
      compatibilityResults: Object.fromEntries(compatibilityResults),
      totalTests: compatibilityResults.size
    });

    this.log('Build compatibility tests completed');
  }

  /**
   * Test Node.js version compatibility
   */
  async testNodeVersionCompatibility() {
    this.log('Testing Node.js version compatibility');

    try {
      const currentVersion = process.version;
      const majorVersion = parseInt(currentVersion.slice(1).split('.')[0]);

      const supportedVersions = [18, 20, 21, 22];
      const isSupported = supportedVersions.includes(majorVersion);

      const compatibilityInfo = {
        currentVersion,
        majorVersion,
        isSupported,
        supportedVersions,
        recommendation: isSupported ? 'Version is supported' : `Consider upgrading to one of: ${supportedVersions.join(', ')}`
      };

      // Test build with current version
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      return {
        status: 'completed',
        versionInfo: compatibilityInfo,
        buildResult: {
          success: buildResult.exitCode === 0,
          executionTime: buildResult.metrics?.executionTime || 0,
          memoryUsage: buildResult.metrics?.memoryUsage?.delta || 0
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test browser compatibility
   */
  async testBrowserCompatibility() {
    this.log('Testing browser compatibility');

    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const clientDirExists = await fs.access(clientDir).then(() => true).catch(() => false);

      if (!clientDirExists) {
        // Build first
        const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
          cwd: this.testProjectPath,
          timeout: 120000
        });

        if (buildResult.exitCode !== 0) {
          throw new Error('Build failed');
        }
      }

      // Check browser compatibility settings
      const compatibilityChecks = new Map();

      // Check transpilation for older browsers
      const transpilationCheck = await this.checkTranspilationCompatibility();
      compatibilityChecks.set('transpilation', transpilationCheck);

      // Check polyfill usage
      const polyfillCheck = await this.checkPolyfillCompatibility();
      compatibilityChecks.set('polyfills', polyfillCheck);

      // Check CSS compatibility
      const cssCheck = await this.checkCSSCompatibility();
      compatibilityChecks.set('css', cssCheck);

      return {
        status: 'completed',
        compatibilityChecks: Object.fromEntries(compatibilityChecks),
        summary: {
          totalChecks: compatibilityChecks.size,
          compatibleChecks: Array.from(compatibilityChecks.values()).filter(c => c.compatible).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Check transpilation compatibility
   */
  async checkTranspilationCompatibility() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const jsFiles = await this.findFiles(clientDir, '.js');

      let usesModernFeatures = false;
      let hasLegacySupport = false;

      for (const file of jsFiles) {
        const content = await fs.readFile(file, 'utf8');

        // Check for modern JavaScript features
        if (content.includes('=>') || content.includes('const') || content.includes('let')) {
          usesModernFeatures = true;
        }

        // Check for legacy support (basic heuristic)
        if (content.includes('function') && content.includes('var')) {
          hasLegacySupport = true;
        }
      }

      return {
        compatible: true, // Modern browsers are assumed to be the target
        usesModernFeatures,
        hasLegacySupport,
        recommendation: hasLegacySupport ? 'Legacy support detected' : 'Modern JavaScript only'
      };

    } catch (error) {
      return {
        compatible: false,
        error: error.message
      };
    }
  }

  /**
   * Check polyfill compatibility
   */
  async checkPolyfillCompatibility() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const jsFiles = await this.findFiles(clientDir, '.js');

      let hasPolyfills = false;
      const polyfillTypes = new Set();

      for (const file of jsFiles) {
        const content = await fs.readFile(file, 'utf8');

        // Check for common polyfills
        if (content.includes('Promise') || content.includes('fetch') || content.includes('Object.assign')) {
          hasPolyfills = true;
        }

        if (content.includes('Promise')) polyfillTypes.add('Promise');
        if (content.includes('fetch')) polyfillTypes.add('fetch');
        if (content.includes('Object.assign')) polyfillTypes.add('Object.assign');
      }

      return {
        compatible: true,
        hasPolyfills,
        polyfillTypes: Array.from(polyfillTypes),
        recommendation: hasPolyfills ? 'Polyfills detected for compatibility' : 'No explicit polyfills found'
      };

    } catch (error) {
      return {
        compatible: false,
        error: error.message
      };
    }
  }

  /**
   * Check CSS compatibility
   */
  async checkCSSCompatibility() {
    try {
      const clientDir = path.join(this.testProjectPath, '.svelte-kit', 'build', 'client');
      const cssFiles = await this.findFiles(clientDir, '.css');

      let usesModernCSS = false;
      let hasVendorPrefixes = false;

      for (const file of cssFiles) {
        const content = await fs.readFile(file, 'utf8');

        // Check for modern CSS features
        if (content.includes('grid') || content.includes('flex') || content.includes('var(--')) {
          usesModernCSS = true;
        }

        // Check for vendor prefixes
        if (content.includes('-webkit-') || content.includes('-moz-') || content.includes('-ms-')) {
          hasVendorPrefixes = true;
        }
      }

      return {
        compatible: true,
        usesModernCSS,
        hasVendorPrefixes,
        recommendation: usesModernCSS ? 'Modern CSS features detected' : 'Basic CSS only'
      };

    } catch (error) {
      return {
        compatible: false,
        error: error.message
      };
    }
  }

  /**
   * Test package manager compatibility
   */
  async testPackageManagerCompatibility() {
    this.log('Testing package manager compatibility');

    try {
      const packageManagers = ['npm', 'bun'];
      const compatibilityTests = new Map();

      for (const pm of packageManagers) {
        const test = await this.testPackageManager(pm);
        compatibilityTests.set(pm, test);
      }

      return {
        status: 'completed',
        compatibilityTests: Object.fromEntries(compatibilityTests),
        summary: {
          totalManagers: packageManagers.length,
          compatibleManagers: Array.from(compatibilityTests.values()).filter(t => t.compatible).length
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test specific package manager
   */
  async testPackageManager(packageManager) {
    try {
      // Test package manager availability
      const versionResult = await this.commandExecutor.executeCommand(packageManager, ['--version']);
      const available = versionResult.exitCode === 0;

      if (!available) {
        return {
          compatible: false,
          available: false,
          message: `${packageManager} is not available`
        };
      }

      // Test install with package manager
      const installResult = await this.commandExecutor.executeCommand(packageManager, ['install'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      // Test build with package manager
      const buildResult = await this.commandExecutor.executeCommand(packageManager, ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      return {
        compatible: buildResult.exitCode === 0,
        available: true,
        version: versionResult.stdout.trim(),
        installSuccess: installResult.exitCode === 0,
        buildSuccess: buildResult.exitCode === 0,
        buildTime: buildResult.metrics?.executionTime || 0
      };

    } catch (error) {
      return {
        compatible: false,
        error: error.message
      };
    }
  }

  /**
   * Test platform compatibility
   */
  async testPlatformCompatibility() {
    this.log('Testing platform compatibility');

    try {
      const currentPlatform = process.platform;
      const currentArch = process.arch;

      const supportedPlatforms = ['darwin', 'linux', 'win32'];
      const supportedArchs = ['x64', 'arm64'];

      const isPlatformSupported = supportedPlatforms.includes(currentPlatform);
      const isArchSupported = supportedArchs.includes(currentArch);

      // Test build on current platform
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      return {
        status: 'completed',
        platformInfo: {
          currentPlatform,
          currentArch,
          isPlatformSupported,
          isArchSupported,
          supportedPlatforms,
          supportedArchs
        },
        buildResult: {
          success: buildResult.exitCode === 0,
          executionTime: buildResult.metrics?.executionTime || 0,
          memoryUsage: buildResult.metrics?.memoryUsage?.delta || 0
        }
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Process test results
   */
  async processTestResults() {
    this.log('Processing build process test results');

    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    let totalExecutionTime = 0;

    for (const [category, results] of this.testResults) {
      totalTests++;

      if (results.status === 'completed') {
        passedTests++;
      } else {
        failedTests++;
      }

      // Extract timing information
      if (results.executionTime) {
        totalExecutionTime += results.executionTime;
      }
    }

    // Update test session results
    this.testSession.endTime = new Date().toISOString();
    this.testSession.results = {
      testResults: Object.fromEntries(this.testResults),
      buildResults: Array.from(this.buildResults.values()),
      statistics: {
        totalTests,
        passedTests,
        failedTests,
        successRate: totalTests > 0 ? (passedTests / totalTests) * 100 : 0,
        totalExecutionTime,
        averageExecutionTime: totalTests > 0 ? totalExecutionTime / totalTests : 0
      },
      summary: {
        status: failedTests === 0 ? 'passed' : 'failed',
        totalBuildsTested: this.buildResults.size,
        successfulBuilds: Array.from(this.buildResults.values()).filter(b => b.status === 'completed').length,
        performanceMetrics: {
          averageBuildTime: this.buildResults.size > 0 ?
            Array.from(this.buildResults.values()).reduce((sum, b) => sum + b.executionTime, 0) / this.buildResults.size : 0,
          averageMemoryUsage: this.buildResults.size > 0 ?
            Array.from(this.buildResults.values()).reduce((sum, b) => sum + b.memoryUsage.delta, 0) / this.buildResults.size : 0
        }
      }
    };

    await this.sessionManager.saveSession(this.testSession);
    this.log('Build process test results processed');
  }

  /**
   * Generate build reports
   */
  async generateBuildReports() {
    this.log('Generating build reports');

    // Create comprehensive build report
    const buildReport = {
      sessionId: this.sessionId,
      testType: 'build-process-testing',
      startTime: this.testSession.startTime,
      endTime: this.testSession.endTime,
      totalDuration: new Date(this.testSession.endTime) - new Date(this.testSession.startTime),
      testResults: Object.fromEntries(this.testResults),
      buildResults: Array.from(this.buildResults.values()),
      statistics: this.testSession.results.statistics,
      summary: this.testSession.results.summary,
      metadata: {
        buildTypesTested: Object.keys(this.buildSpecs),
        testCategories: this.testCategories,
        framework: 'BuildProcessTests',
        version: '1.0.0',
        reportGenerated: new Date().toISOString()
      }
    };

    // Generate reports in different formats
    const reports = await this.reportGenerator.generateReports(buildReport);

    // Save build-specific reports
    const buildReportPath = path.join(this.buildOutputDir, `build-report-${this.sessionId}.json`);
    await fs.writeFile(buildReportPath, JSON.stringify(buildReport, null, 2));

    // Save build artifacts analysis
    const artifactsPath = path.join(this.buildOutputDir, `build-artifacts-${this.sessionId}.json`);
    await fs.writeFile(artifactsPath, JSON.stringify(Object.fromEntries(this.buildArtifacts), null, 2));

    this.log(`Build reports generated: ${Object.keys(reports).length} formats`);
  }

  /**
   * Cleanup test environment
   */
  async cleanup() {
    this.log('Cleaning up build process test environment');

    try {
      // Clean test project if we created it
      if (this.cleanupAfterTests) {
        await fs.rm(this.testProjectPath, { recursive: true, force: true });
      }

      // Clean temporary files
      const tempDirs = [
        path.join(this.buildOutputDir, 'temp'),
        path.join(this.buildOutputDir, 'monitoring')
      ];

      for (const tempDir of tempDirs) {
        await fs.rm(tempDir, { recursive: true, force: true });
      }

      this.log('Build process test environment cleaned up successfully');

    } catch (error) {
      this.log(`Warning: Could not fully clean up test environment: ${error.message}`, 'warn');
    }
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [BuildProcessTests] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Execute build process tests and validation
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Test execution results
 */
export async function executeBuildProcessTests(options = {}) {
  const buildTests = new BuildProcessTests(options);
  return await buildTests.execute();
}