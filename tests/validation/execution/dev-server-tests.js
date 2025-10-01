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
const TEST_PROJECT_NAME = 'test-dev-server-project';
const TEST_PROJECT_PATH = path.join(ROOT_DIR, TEST_PROJECT_NAME);
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const DEV_SERVER_OUTPUT_DIR = path.join(TEST_OUTPUT_DIR, 'dev-server-results');

/**
 * Development Server Tests and Validation Execution
 *
 * T028: Execute development server tests and validation
 * Tests development server startup, hot reload, error handling, performance, and API functionality
 */
export class DevServerTests {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.testProjectName = options.testProjectName || TEST_PROJECT_NAME;
    this.testProjectPath = options.testProjectPath || TEST_PROJECT_PATH;
    this.outputDir = options.outputDir || TEST_OUTPUT_DIR;
    this.devServerOutputDir = options.devServerOutputDir || DEV_SERVER_OUTPUT_DIR;
    this.verbose = options.verbose || false;
    this.cleanupAfterTests = options.cleanupAfterTests !== false;
    this.performanceThresholds = options.performanceThresholds || {
      startupTime: 10000, // 10 seconds
      memoryUsage: 256 * 1024 * 1024, // 256MB
      responseTime: 1000, // 1 second
      hotReloadTime: 2000 // 2 seconds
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
      'ServerStartup',
      'HotReload',
      'ErrorHandling',
      'Performance',
      'APIFunctionality',
      'StaticAssets',
      'Configuration',
      'NetworkConnectivity'
    ];

    this.testResults = new Map();
    this.serverResults = new Map();
    this.performanceMetrics = new Map();
    this.errorScenarios = new Map();

    // Server specifications
    this.serverSpecs = {
      default: {
        command: 'dev',
        args: [],
        expectedPort: 5173,
        expectedHost: 'localhost',
        startupTime: 5000,
        validationRules: ['server-startup', 'port-availability', 'hot-reload']
      },
      customPort: {
        command: 'dev',
        args: ['--port', '3000'],
        expectedPort: 3000,
        expectedHost: 'localhost',
        startupTime: 5000,
        validationRules: ['server-startup', 'custom-port', 'port-availability']
      },
      customHost: {
        command: 'dev',
        args: ['--host', '0.0.0.0'],
        expectedPort: 5173,
        expectedHost: '0.0.0.0',
        startupTime: 5000,
        validationRules: ['server-startup', 'custom-host', 'network-access']
      }
    };

    // Test URLs for API testing
    this.testUrls = [
      '/',
      '/api/v1/health',
      '/api/v1/config',
      '/nonexistent-page' // For 404 testing
    ];

    // Hot reload test scenarios
    this.hotReloadScenarios = [
      {
        name: 'svelte-component-change',
        type: 'svelte',
        file: 'src/routes/+page.svelte',
        change: '<h1>Updated Content</h1>'
      },
      {
        name: 'typescript-change',
        type: 'typescript',
        file: 'src/lib/utils.ts',
        change: 'export const updatedFunction = () => "updated";'
      },
      {
        name: 'css-change',
        type: 'css',
        file: 'src/app.css',
        change: 'body { background-color: #ff0000; }'
      }
    ];

    // Error scenarios
    this.errorScenarios = [
      {
        name: 'syntax-error',
        type: 'syntax',
        file: 'src/routes/error.svelte',
        content: '<script>\n  const x = \n  // Missing value\n</script>',
        expectedBehavior: 'error-overlay'
      },
      {
        name: 'runtime-error',
        type: 'runtime',
        file: 'src/routes/runtime-error.svelte',
        content: '<script>\n  export function load() {\n    throw new Error("Runtime error");\n  }\n</script>',
        expectedBehavior: 'error-page'
      },
      {
        name: 'import-error',
        type: 'import',
        file: 'src/routes/import-error.svelte',
        content: '<script>\n  import { missingExport } from "./missing.js";\n</script>',
        expectedBehavior: 'build-error'
      }
    ];

    this.log(`Development Server Tests initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Execute comprehensive development server tests
   */
  async execute() {
    try {
      this.log('Starting comprehensive development server tests execution');

      // Initialize test session
      await this.initializeTestSession();

      // Setup test environment
      await this.setupTestEnvironment();

      // Execute all dev server test categories
      await this.executeServerStartupTests();
      await this.executeHotReloadTests();
      await this.executeErrorHandlingTests();
      await this.executePerformanceTests();
      await this.executeAPIFunctionalityTests();
      await this.executeStaticAssetsTests();
      await this.executeConfigurationTests();
      await this.executeNetworkConnectivityTests();

      // Process and analyze results
      await this.processTestResults();

      // Generate comprehensive reports
      await this.generateDevServerReports();

      // Cleanup if enabled
      if (this.cleanupAfterTests) {
        await this.cleanup();
      }

      this.log('Comprehensive development server tests execution completed');
      return this.testSession;

    } catch (error) {
      this.log(`Error in development server tests execution: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Initialize test session
   */
  async initializeTestSession() {
    this.log('Initializing development server test session');

    this.testSession = new TestSession({
      sessionId: this.sessionId,
      testType: 'development-server-testing',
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
        serverSpecs: Object.keys(this.serverSpecs)
      },
      metadata: {
        testCategories: this.testCategories,
        totalServerConfigs: Object.keys(this.serverSpecs).length,
        framework: 'DevServerTests',
        version: '1.0.0'
      }
    });

    await this.sessionManager.saveSession(this.testSession);
    this.log('Development server test session initialized successfully');
  }

  /**
   * Setup test environment
   */
  async setupTestEnvironment() {
    this.log('Setting up development server test environment');

    // Create output directories
    await fs.mkdir(this.outputDir, { recursive: true });
    await fs.mkdir(this.devServerOutputDir, { recursive: true });

    // Ensure test project exists and is properly configured
    await this.ensureTestProject();

    // Validate dev server dependencies
    await this.validateDevServerDependencies();

    // Setup network monitoring
    await this.setupNetworkMonitoring();

    this.log('Development server test environment setup completed');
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
   * Create test project for dev server testing
   */
  async createTestProject() {
    this.log('Creating test project for development server testing');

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

    // Create some test routes and components
    await this.createTestContent();

    this.log('Test project created successfully');
  }

  /**
   * Create test content for dev server testing
   */
  async createTestContent() {
    this.log('Creating test content for development server testing');

    // Create test routes
    const testRoutes = [
      {
        path: 'src/routes/api/v1/health/+server.js',
        content: `export async function GET() {
  return new Response(JSON.stringify({ status: 'healthy', timestamp: new Date().toISOString() }), {
    headers: { 'Content-Type': 'application/json' }
  });
}`
      },
      {
        path: 'src/routes/api/v1/config/+server.js',
        content: `export async function GET() {
  return new Response(JSON.stringify({
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    features: ['hot-reload', 'api-routes']
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}`
      },
      {
        path: 'src/routes/test/+page.svelte',
        content: `<script>
  let count = 0;

  function increment() {
    count += 1;
  }
</script>

<main>
  <h1>Development Server Test Page</h1>
  <p>Count: {count}</p>
  <button on:click={increment}>Increment</button>
</main>

<style>
  main {
    padding: 2rem;
    text-align: center;
  }

  button {
    padding: 0.5rem 1rem;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  button:hover {
    background-color: #0056b3;
  }
</style>`
      }
    ];

    for (const route of testRoutes) {
      const fullPath = path.join(this.testProjectPath, route.path);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, route.content);
    }

    this.log('Test content created successfully');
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

    // Check dev server dependencies
    const packageJsonPath = path.join(this.testProjectPath, 'package.json');
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

    const devDeps = packageJson.devDependencies || {};
    const requiredDeps = ['@sveltejs/kit', 'svelte', 'vite'];

    for (const dep of requiredDeps) {
      if (!devDeps[dep]) {
        throw new Error(`Missing required dev dependency: ${dep}`);
      }
    }

    // Check dev scripts
    const scripts = packageJson.scripts || {};
    if (!scripts.dev) {
      throw new Error('Missing dev script in package.json');
    }

    this.log('Test project configuration validated successfully');
  }

  /**
   * Validate dev server dependencies
   */
  async validateDevServerDependencies() {
    this.log('Validating development server dependencies');

    const dependencies = ['node', 'npm', 'bun'];
    const devTools = ['vite', '@sveltejs/kit'];

    for (const dep of dependencies) {
      const result = await this.commandExecutor.executeCommand(dep, ['--version']);
      if (result.exitCode !== 0) {
        this.log(`Warning: ${dep} is not available`, 'warn');
      }
    }

    // Check if dev server tools are available in the project
    const packageJsonPath = path.join(this.testProjectPath, 'package.json');
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));

    for (const tool of devTools) {
      if (!packageJson.devDependencies?.[tool]) {
        this.log(`Warning: ${tool} is not installed in the project`, 'warn');
      }
    }

    this.log('Development server dependencies validation completed');
  }

  /**
   * Setup network monitoring
   */
  async setupNetworkMonitoring() {
    this.log('Setting up network monitoring');

    // Create network monitoring directory
    const monitoringDir = path.join(this.devServerOutputDir, 'network-monitoring');
    await fs.mkdir(monitoringDir, { recursive: true });

    // Setup network metrics tracking
    this.networkMetrics = {
      requests: [],
      responses: [],
      errors: [],
      performance: []
    };

    this.log('Network monitoring setup completed');
  }

  /**
   * Execute server startup tests
   */
  async executeServerStartupTests() {
    this.log('Executing server startup tests');

    const startupResults = new Map();

    for (const [configName, spec] of Object.entries(this.serverSpecs)) {
      this.log(`Testing server startup with configuration: ${configName}`);

      try {
        const result = await this.testServerStartup(configName, spec);
        startupResults.set(configName, result);
      } catch (error) {
        this.log(`Error testing server startup ${configName}: ${error.message}`, 'error');
        startupResults.set(configName, {
          status: 'failed',
          error: error.message,
          configName
        });
      }
    }

    this.testResults.set('ServerStartup', {
      status: startupResults.size === Object.keys(this.serverSpecs).length ? 'completed' : 'partial',
      startupResults: Object.fromEntries(startupResults),
      totalConfigs: Object.keys(this.serverSpecs).length,
      successfulStartups: Array.from(startupResults.values()).filter(r => r.status === 'completed').length
    });

    this.log('Server startup tests completed');
  }

  /**
   * Test server startup with specific configuration
   */
  async testServerStartup(configName, spec) {
    this.log(`Testing ${configName} server startup`);

    const testId = uuidv4();
    const startTime = Date.now();
    const startMemory = process.memoryUsage().heapUsed;

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(spec);

      // Wait for server to be ready
      const ready = await this.waitForServerReady(spec.expectedHost, spec.expectedPort);

      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Test server accessibility
      const accessibilityResult = await this.testServerAccessibility(spec.expectedHost, spec.expectedPort);

      // Calculate metrics
      const executionTime = Date.now() - startTime;
      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      const serverResult = {
        testId,
        configName,
        status: 'completed',
        startTime,
        endTime: Date.now(),
        executionTime,
        memoryUsage: {
          start: startMemory,
          end: endMemory,
          delta: memoryDelta
        },
        serverProcess: {
          pid: serverProcess.pid,
          command: spec.command,
          args: spec.args
        },
        accessibility: accessibilityResult,
        performance: {
          withinThresholds: {
            startupTime: executionTime <= spec.startupTime,
            memoryUsage: memoryDelta <= this.performanceThresholds.memoryUsage
          },
          thresholds: {
            startupTime: spec.startupTime,
            memoryUsage: this.performanceThresholds.memoryUsage
          },
          actual: {
            startupTime: executionTime,
            memoryUsage: memoryDelta
          }
        }
      };

      this.serverResults.set(testId, serverResult);

      // Shutdown server
      await this.shutdownServer(serverProcess);

      return serverResult;

    } catch (error) {
      const executionTime = Date.now() - startTime;
      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      const serverResult = {
        testId,
        configName,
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

      this.serverResults.set(testId, serverResult);
      throw error;
    }
  }

  /**
   * Start development server
   */
  async startDevServer(spec) {
    const command = 'npm';
    const args = ['run', 'dev', ...spec.args];

    const result = await this.commandExecutor.executeCommand(command, args, {
      cwd: this.testProjectPath,
      timeout: 30000,
      runInBackground: true
    });

    if (result.exitCode !== 0) {
      throw new Error(`Failed to start dev server: ${result.stderr}`);
    }

    return result.process;
  }

  /**
   * Wait for server to be ready
   */
  async waitForServerReady(host, port, timeout = 15000) {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        const response = await fetch(`http://${host}:${port}/`);
        if (response.ok) {
          return true;
        }
      } catch (error) {
        // Server not ready yet
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return false;
  }

  /**
   * Test server accessibility
   */
  async testServerAccessibility(host, port) {
    try {
      const testResults = [];

      // Test root endpoint
      const rootResponse = await this.testEndpoint(host, port, '/');
      testResults.push(rootResponse);

      // Test API endpoints
      for (const endpoint of ['/api/v1/health', '/api/v1/config']) {
        const response = await this.testEndpoint(host, port, endpoint);
        testResults.push(response);
      }

      // Test 404 handling
      const notFoundResponse = await this.testEndpoint(host, port, '/nonexistent-page');
      testResults.push(notFoundResponse);

      const allSuccessful = testResults.every(r => r.success);
      const averageResponseTime = testResults.reduce((sum, r) => sum + r.responseTime, 0) / testResults.length;

      return {
        accessible: allSuccessful,
        averageResponseTime,
        testResults,
        totalTests: testResults.length,
        successfulTests: testResults.filter(r => r.success).length
      };

    } catch (error) {
      return {
        accessible: false,
        error: error.message
      };
    }
  }

  /**
   * Test specific endpoint
   */
  async testEndpoint(host, port, endpoint) {
    const startTime = Date.now();

    try {
      const response = await fetch(`http://${host}:${port}${endpoint}`);
      const responseTime = Date.now() - startTime;

      return {
        endpoint,
        success: true,
        status: response.status,
        responseTime,
        headers: Object.fromEntries(response.headers),
        size: parseInt(response.headers.get('content-length') || '0')
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;

      return {
        endpoint,
        success: false,
        error: error.message,
        responseTime
      };
    }
  }

  /**
   * Shutdown server process
   */
  async shutdownServer(process) {
    if (process && !process.killed) {
      process.kill();
      // Wait for process to terminate
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  /**
   * Execute hot reload tests
   */
  async executeHotReloadTests() {
    this.log('Executing hot reload tests');

    const hotReloadResults = new Map();

    // Test each hot reload scenario
    for (const scenario of this.hotReloadScenarios) {
      this.log(`Testing hot reload scenario: ${scenario.name}`);

      try {
        const result = await this.testHotReloadScenario(scenario);
        hotReloadResults.set(scenario.name, result);
      } catch (error) {
        this.log(`Error testing hot reload scenario ${scenario.name}: ${error.message}`, 'error');
        hotReloadResults.set(scenario.name, {
          status: 'failed',
          error: error.message,
          scenario: scenario.name
        });
      }
    }

    // Test hot reload performance
    const performanceResult = await this.testHotReloadPerformance();
    hotReloadResults.set('performance', performanceResult);

    this.testResults.set('HotReload', {
      status: 'completed',
      hotReloadResults: Object.fromEntries(hotReloadResults),
      totalScenarios: this.hotReloadScenarios.length + 1,
      successfulScenarios: Array.from(hotReloadResults.values()).filter(r => r.status === 'completed').length
    });

    this.log('Hot reload tests completed');
  }

  /**
   * Test specific hot reload scenario
   */
  async testHotReloadScenario(scenario) {
    this.log(`Testing hot reload scenario: ${scenario.name}`);

    const testId = uuidv4();
    const startTime = Date.now();

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Get initial content
      const initialResponse = await this.testEndpoint('localhost', 5173, '/');

      // Create backup of original file
      const filePath = path.join(this.testProjectPath, scenario.file);
      const backupPath = filePath + '.backup';
      await fs.cp(filePath, backupPath);

      // Apply change
      await fs.writeFile(filePath, scenario.change);

      // Wait for hot reload to complete
      const reloadStartTime = Date.now();
      const reloadComplete = await this.waitForHotReload('localhost', 5173);
      const reloadTime = Date.now() - reloadStartTime;

      // Get updated content
      const updatedResponse = await this.testEndpoint('localhost', 5173, '/');

      // Restore original file
      await fs.cp(backupPath, filePath);
      await fs.rm(backupPath);

      // Wait for reload back to original
      await this.waitForHotReload('localhost', 5173);

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const executionTime = Date.now() - startTime;

      return {
        testId,
        scenario: scenario.name,
        status: 'completed',
        startTime,
        endTime: Date.now(),
        executionTime,
        hotReload: {
          reloadTime,
          reloadComplete,
          withinThreshold: reloadTime <= this.performanceThresholds.hotReloadTime
        },
        contentUpdate: {
          initialResponse: initialResponse.success,
          updatedResponse: updatedResponse.success,
          contentChanged: initialResponse.success && updatedResponse.success &&
                          initialResponse.size !== updatedResponse.size
        },
        performance: {
          thresholds: this.performanceThresholds,
          actual: {
            reloadTime,
            executionTime
          }
        }
      };

    } catch (error) {
      const executionTime = Date.now() - startTime;

      return {
        testId,
        scenario: scenario.name,
        status: 'failed',
        startTime,
        endTime: Date.now(),
        executionTime,
        error: {
          message: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  /**
   * Wait for hot reload to complete
   */
  async waitForHotReload(host, port, timeout = 5000) {
    const startTime = Date.now();
    let lastContentLength = -1;

    while (Date.now() - startTime < timeout) {
      try {
        const response = await fetch(`http://${host}:${port}/`);
        const currentContentLength = parseInt(response.headers.get('content-length') || '0');

        if (lastContentLength === -1) {
          lastContentLength = currentContentLength;
        } else if (currentContentLength !== lastContentLength) {
          return true; // Content has changed, indicating hot reload
        }
      } catch (error) {
        // Ignore connection errors during hot reload
      }

      await new Promise(resolve => setTimeout(resolve, 200));
    }

    return false;
  }

  /**
   * Test hot reload performance
   */
  async testHotReloadPerformance() {
    this.log('Testing hot reload performance');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const reloadTimes = [];
      const testFile = path.join(this.testProjectPath, 'src/routes/+page.svelte');
      const backupPath = testFile + '.backup';

      // Create backup
      await fs.cp(testFile, backupPath);

      // Test multiple reloads
      for (let i = 0; i < 5; i++) {
        const changeContent = `<h1>Test Change ${i}</h1>`;
        await fs.writeFile(testFile, changeContent);

        const startTime = Date.now();
        const reloadComplete = await this.waitForHotReload('localhost', 5173);
        const reloadTime = Date.now() - startTime;

        reloadTimes.push({
          iteration: i + 1,
          reloadTime,
          successful: reloadComplete
        });

        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Restore original file
      await fs.cp(backupPath, testFile);
      await fs.rm(backupPath);

      // Wait for final reload
      await this.waitForHotReload('localhost', 5173);

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const averageReloadTime = reloadTimes.reduce((sum, r) => sum + r.reloadTime, 0) / reloadTimes.length;
      const successfulReloads = reloadTimes.filter(r => r.successful).length;

      return {
        status: 'completed',
        performance: {
          averageReloadTime,
          minReloadTime: Math.min(...reloadTimes.map(r => r.reloadTime)),
          maxReloadTime: Math.max(...reloadTimes.map(r => r.reloadTime)),
          totalReloads: reloadTimes.length,
          successfulReloads,
          successRate: (successfulReloads / reloadTimes.length) * 100
        },
        thresholds: this.performanceThresholds,
        withinThreshold: averageReloadTime <= this.performanceThresholds.hotReloadTime
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Execute error handling tests
   */
  async executeErrorHandlingTests() {
    this.log('Executing error handling tests');

    const errorHandlingResults = new Map();

    // Test each error scenario
    for (const scenario of this.errorScenarios) {
      this.log(`Testing error scenario: ${scenario.name}`);

      try {
        const result = await this.testErrorScenario(scenario);
        errorHandlingResults.set(scenario.name, result);
      } catch (error) {
        this.log(`Error testing error scenario ${scenario.name}: ${error.message}`, 'error');
        errorHandlingResults.set(scenario.name, {
          status: 'failed',
          error: error.message,
          scenario: scenario.name
        });
      }
    }

    this.testResults.set('ErrorHandling', {
      status: 'completed',
      errorHandlingResults: Object.fromEntries(errorHandlingResults),
      totalScenarios: this.errorScenarios.length,
      handledScenarios: Array.from(errorHandlingResults.values()).filter(r => r.status === 'completed').length
    });

    this.log('Error handling tests completed');
  }

  /**
   * Test specific error scenario
   */
  async testErrorScenario(scenario) {
    this.log(`Testing error scenario: ${scenario.name}`);

    const testId = uuidv4();
    const startTime = Date.now();

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Create error file
      const errorFilePath = path.join(this.testProjectPath, scenario.file);
      await fs.mkdir(path.dirname(errorFilePath), { recursive: true });
      await fs.writeFile(errorFilePath, scenario.content);

      // Wait for server to process error
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Test error response
      const errorResponse = await this.testEndpoint('localhost', 5173, `/${path.basename(scenario.file, '.svelte')}`);

      // Clean up error file
      await fs.rm(errorFilePath);

      // Wait for server to recover
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Test that server recovered
      const recoveryResponse = await this.testEndpoint('localhost', 5173, '/');

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const executionTime = Date.now() - startTime;

      return {
        testId,
        scenario: scenario.name,
        status: 'completed',
        startTime,
        endTime: Date.now(),
        executionTime,
        errorHandling: {
          errorDetected: errorResponse.success || errorResponse.status >= 400,
          serverRecovered: recoveryResponse.success,
          expectedBehavior: scenario.expectedBehavior,
          actualBehavior: errorResponse.status >= 400 ? 'error-page' : 'success'
        },
        responses: {
          errorResponse,
          recoveryResponse
        }
      };

    } catch (error) {
      const executionTime = Date.now() - startTime;

      return {
        testId,
        scenario: scenario.name,
        status: 'failed',
        startTime,
        endTime: Date.now(),
        executionTime,
        error: {
          message: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  /**
   * Execute performance tests
   */
  async executePerformanceTests() {
    this.log('Executing performance tests');

    const performanceResults = new Map();

    // Test startup performance
    const startupPerformance = await this.testStartupPerformance();
    performanceResults.set('startup', startupPerformance);

    // Test response time performance
    const responseTimePerformance = await this.testResponseTimePerformance();
    performanceResults.set('responseTime', responseTimePerformance);

    // Test memory usage performance
    const memoryPerformance = await this.testMemoryPerformance();
    performanceResults.set('memory', memoryPerformance);

    // Test concurrent request performance
    const concurrentPerformance = await this.testConcurrentPerformance();
    performanceResults.set('concurrent', concurrentPerformance);

    this.testResults.set('Performance', {
      status: 'completed',
      performanceResults: Object.fromEntries(performanceResults),
      totalTests: performanceResults.size
    });

    this.log('Performance tests completed');
  }

  /**
   * Test startup performance
   */
  async testStartupPerformance() {
    this.log('Testing startup performance');

    try {
      const startupTimes = [];

      // Test multiple startups
      for (let i = 0; i < 3; i++) {
        const startTime = Date.now();
        const serverProcess = await this.startDevServer(this.serverSpecs.default);

        const ready = await this.waitForServerReady('localhost', 5173);
        const startupTime = Date.now() - startTime;

        startupTimes.push(startupTime);

        // Shutdown server
        await this.shutdownServer(serverProcess);

        // Wait between tests
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      const averageStartupTime = startupTimes.reduce((sum, time) => sum + time, 0) / startupTimes.length;
      const minStartupTime = Math.min(...startupTimes);
      const maxStartupTime = Math.max(...startupTimes);

      return {
        status: 'completed',
        startupPerformance: {
          averageStartupTime,
          minStartupTime,
          maxStartupTime,
          totalTests: startupTimes.length,
          withinThreshold: averageStartupTime <= this.performanceThresholds.startupTime
        },
        thresholds: this.performanceThresholds
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test response time performance
   */
  async testResponseTimePerformance() {
    this.log('Testing response time performance');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const responseTimes = [];

      // Test multiple requests
      for (let i = 0; i < 10; i++) {
        const response = await this.testEndpoint('localhost', 5173, '/');
        if (response.success) {
          responseTimes.push(response.responseTime);
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      if (responseTimes.length === 0) {
        throw new Error('No successful responses received');
      }

      const averageResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
      const minResponseTime = Math.min(...responseTimes);
      const maxResponseTime = Math.max(...responseTimes);

      return {
        status: 'completed',
        responseTimePerformance: {
          averageResponseTime,
          minResponseTime,
          maxResponseTime,
          totalRequests: responseTimes.length,
          withinThreshold: averageResponseTime <= this.performanceThresholds.responseTime
        },
        thresholds: this.performanceThresholds
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test memory usage performance
   */
  async testMemoryPerformance() {
    this.log('Testing memory usage performance');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const memorySnapshots = [];

      // Take memory snapshots over time
      for (let i = 0; i < 5; i++) {
        const memoryUsage = process.memoryUsage();
        memorySnapshots.push({
          time: i * 2000,
          heapUsed: memoryUsage.heapUsed,
          heapTotal: memoryUsage.heapTotal,
          external: memoryUsage.external
        });

        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const initialMemory = memorySnapshots[0].heapUsed;
      const peakMemory = Math.max(...memorySnapshots.map(s => s.heapUsed));
      const finalMemory = memorySnapshots[memorySnapshots.length - 1].heapUsed;
      const memoryGrowth = peakMemory - initialMemory;

      return {
        status: 'completed',
        memoryPerformance: {
          initialMemory,
          peakMemory,
          finalMemory,
          memoryGrowth,
          snapshots: memorySnapshots,
          withinThreshold: memoryGrowth <= this.performanceThresholds.memoryUsage
        },
        thresholds: this.performanceThresholds
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test concurrent request performance
   */
  async testConcurrentPerformance() {
    this.log('Testing concurrent request performance');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Test concurrent requests
      const concurrentRequests = 20;
      const requestPromises = [];

      for (let i = 0; i < concurrentRequests; i++) {
        requestPromises.push(this.testEndpoint('localhost', 5173, '/'));
      }

      const results = await Promise.all(requestPromises);

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const successfulRequests = results.filter(r => r.success).length;
      const averageResponseTime = results
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.responseTime, 0) / successfulRequests;

      return {
        status: 'completed',
        concurrentPerformance: {
          totalRequests: concurrentRequests,
          successfulRequests,
          successRate: (successfulRequests / concurrentRequests) * 100,
          averageResponseTime,
          withinThreshold: averageResponseTime <= this.performanceThresholds.responseTime
        },
        thresholds: this.performanceThresholds
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Execute API functionality tests
   */
  async executeAPIFunctionalityTests() {
    this.log('Executing API functionality tests');

    const apiResults = new Map();

    // Test API endpoints
    const apiEndpoints = await this.testAPIEndpoints();
    apiResults.set('endpoints', apiEndpoints);

    // Test API methods
    const apiMethods = await this.testAPIMethods();
    apiResults.set('methods', apiMethods);

    // Test API responses
    const apiResponses = await this.testAPIResponses();
    apiResults.set('responses', apiResponses);

    // Test API error handling
    const apiErrorHandling = await this.testAPIErrorHandling();
    apiResults.set('errorHandling', apiErrorHandling);

    this.testResults.set('APIFunctionality', {
      status: 'completed',
      apiResults: Object.fromEntries(apiResults),
      totalTests: apiResults.size
    });

    this.log('API functionality tests completed');
  }

  /**
   * Test API endpoints
   */
  async testAPIEndpoints() {
    this.log('Testing API endpoints');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const endpoints = [
        '/api/v1/health',
        '/api/v1/config'
      ];

      const endpointResults = new Map();

      for (const endpoint of endpoints) {
        const response = await this.testEndpoint('localhost', 5173, endpoint);
        endpointResults.set(endpoint, response);
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const allSuccessful = Array.from(endpointResults.values()).every(r => r.success);

      return {
        status: 'completed',
        endpoints: Object.fromEntries(endpointResults),
        totalEndpoints: endpoints.length,
        successfulEndpoints: Array.from(endpointResults.values()).filter(r => r.success).length,
        allSuccessful
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test API methods
   */
  async testAPIMethods() {
    this.log('Testing API methods');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const methodTests = [];

      // Test GET method
      const getResponse = await this.testEndpoint('localhost', 5173, '/api/v1/health');
      methodTests.push({ method: 'GET', endpoint: '/api/v1/health', response: getResponse });

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const successfulTests = methodTests.filter(t => t.response.success).length;

      return {
        status: 'completed',
        methodTests,
        totalTests: methodTests.length,
        successfulTests,
        successRate: (successfulTests / methodTests.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test API responses
   */
  async testAPIResponses() {
    this.log('Testing API responses');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const responseTests = [];

      // Test health endpoint response
      const healthResponse = await fetch('http://localhost:5173/api/v1/health');
      const healthData = await healthResponse.json();

      responseTests.push({
        endpoint: '/api/v1/health',
        validJson: true,
        hasStatus: healthData.status !== undefined,
        hasTimestamp: healthData.timestamp !== undefined,
        response: healthResponse
      });

      // Test config endpoint response
      const configResponse = await fetch('http://localhost:5173/api/v1/config');
      const configData = await configResponse.json();

      responseTests.push({
        endpoint: '/api/v1/config',
        validJson: true,
        hasEnvironment: configData.environment !== undefined,
        hasVersion: configData.version !== undefined,
        response: configResponse
      });

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const validResponses = responseTests.filter(r => r.validJson).length;

      return {
        status: 'completed',
        responseTests,
        totalTests: responseTests.length,
        validResponses,
        validationRate: (validResponses / responseTests.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test API error handling
   */
  async testAPIErrorHandling() {
    this.log('Testing API error handling');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const errorTests = [];

      // Test 404 error
      try {
        const notFoundResponse = await fetch('http://localhost:5173/api/v1/nonexistent');
        errorTests.push({
          endpoint: '/api/v1/nonexistent',
          status: notFoundResponse.status,
          handled: notFoundResponse.status === 404
        });
      } catch (error) {
        errorTests.push({
          endpoint: '/api/v1/nonexistent',
          error: error.message,
          handled: false
        });
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const handledErrors = errorTests.filter(t => t.handled).length;

      return {
        status: 'completed',
        errorTests,
        totalTests: errorTests.length,
        handledErrors,
        errorHandlingRate: (handledErrors / errorTests.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Execute static assets tests
   */
  async executeStaticAssetsTests() {
    this.log('Executing static assets tests');

    const staticAssetsResults = new Map();

    // Test static file serving
    const staticFileServing = await this.testStaticFileServing();
    staticAssetsResults.set('fileServing', staticFileServing);

    // Test asset caching
    const assetCaching = await this.testAssetCaching();
    staticAssetsResults.set('caching', assetCaching);

    // Test asset compression
    const assetCompression = await this.testAssetCompression();
    staticAssetsResults.set('compression', assetCompression);

    // Test asset types
    const assetTypes = await this.testAssetTypes();
    staticAssetsResults.set('types', assetTypes);

    this.testResults.set('StaticAssets', {
      status: 'completed',
      staticAssetsResults: Object.fromEntries(staticAssetsResults),
      totalTests: staticAssetsResults.size
    });

    this.log('Static assets tests completed');
  }

  /**
   * Test static file serving
   */
  async testStaticFileServing() {
    this.log('Testing static file serving');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Test static files
      const staticFiles = [
        '/favicon.png',
        '/app.css',
        '/_app/version.json'
      ];

      const fileResults = new Map();

      for (const file of staticFiles) {
        try {
          const response = await fetch(`http://localhost:5173${file}`);
          fileResults.set(file, {
            accessible: response.ok,
            status: response.status,
            size: parseInt(response.headers.get('content-length') || '0')
          });
        } catch (error) {
          fileResults.set(file, {
            accessible: false,
            error: error.message
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const accessibleFiles = Array.from(fileResults.values()).filter(f => f.accessible).length;

      return {
        status: 'completed',
        fileResults: Object.fromEntries(fileResults),
        totalFiles: staticFiles.length,
        accessibleFiles,
        accessibilityRate: (accessibleFiles / staticFiles.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test asset caching
   */
  async testAssetCaching() {
    this.log('Testing asset caching');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173');
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Test caching headers
      const cacheTestFiles = ['/app.css', '/favicon.png'];

      const cacheResults = new Map();

      for (const file of cacheTestFiles) {
        try {
          const response = await fetch(`http://localhost:5173${file}`);
          const cacheControl = response.headers.get('cache-control');
          const etag = response.headers.get('etag');

          cacheResults.set(file, {
            hasCacheControl: !!cacheControl,
            cacheControl,
            hasETag: !!etag,
            etag
          });
        } catch (error) {
          cacheResults.set(file, {
            error: error.message
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const filesWithCaching = Array.from(cacheResults.values()).filter(f => f.hasCacheControl || f.hasETag).length;

      return {
        status: 'completed',
        cacheResults: Object.fromEntries(cacheResults),
        totalFiles: cacheTestFiles.length,
        filesWithCaching,
        cachingRate: (filesWithCaching / cacheTestFiles.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test asset compression
   */
  async testAssetCompression() {
    this.log('Testing asset compression');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Test compression for different file types
      const compressionTestFiles = ['/app.css', '/favicon.png'];

      const compressionResults = new Map();

      for (const file of compressionTestFiles) {
        try {
          // Test without compression
          const response = await fetch(`http://localhost:5173${file}`, {
            headers: { 'Accept-Encoding': 'identity' }
          });
          const uncompressedSize = parseInt(response.headers.get('content-length') || '0');

          // Test with compression
          const compressedResponse = await fetch(`http://localhost:5173${file}`, {
            headers: { 'Accept-Encoding': 'gzip' }
          });
          const compressedSize = parseInt(compressedResponse.headers.get('content-length') || '0');

          const compressionRatio = uncompressedSize > 0 ? (uncompressedSize - compressedSize) / uncompressedSize : 0;

          compressionResults.set(file, {
            uncompressedSize,
            compressedSize,
            compressionRatio,
            compressed: compressedSize < uncompressedSize
          });
        } catch (error) {
          compressionResults.set(file, {
            error: error.message
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const compressedFiles = Array.from(compressionResults.values()).filter(f => f.compressed).length;

      return {
        status: 'completed',
        compressionResults: Object.fromEntries(compressionResults),
        totalFiles: compressionTestFiles.length,
        compressedFiles,
        compressionRate: (compressedFiles / compressionTestFiles.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test asset types
   */
  async testAssetTypes() {
    this.log('Testing asset types');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      // Test different asset types
      const assetTypes = [
        { path: '/app.css', expectedType: 'text/css' },
        { path: '/favicon.png', expectedType: 'image/png' },
        { path: '/', expectedType: 'text/html' }
      ];

      const typeResults = new Map();

      for (const asset of assetTypes) {
        try {
          const response = await fetch(`http://localhost:5173${asset.path}`);
          const contentType = response.headers.get('content-type') || '';

          typeResults.set(asset.path, {
            expectedType: asset.expectedType,
            actualType: contentType,
            correctType: contentType.includes(asset.expectedType.split('/')[0])
          });
        } catch (error) {
          typeResults.set(asset.path, {
            error: error.message
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const correctTypes = Array.from(typeResults.values()).filter(t => t.correctType).length;

      return {
        status: 'completed',
        typeResults: Object.fromEntries(typeResults),
        totalAssets: assetTypes.length,
        correctTypes,
        typeAccuracyRate: (correctTypes / assetTypes.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Execute configuration tests
   */
  async executeConfigurationTests() {
    this.log('Executing configuration tests');

    const configurationResults = new Map();

    // Test server configuration
    const serverConfig = await this.testServerConfiguration();
    configurationResults.set('server', serverConfig);

    // Test environment configuration
    const environmentConfig = await this.testEnvironmentConfiguration();
    configurationResults.set('environment', environmentConfig);

    // Test plugin configuration
    const pluginConfig = await this.testPluginConfiguration();
    configurationResults.set('plugins', pluginConfig);

    // Test security configuration
    const securityConfig = await this.testSecurityConfiguration();
    configurationResults.set('security', securityConfig);

    this.testResults.set('Configuration', {
      status: 'completed',
      configurationResults: Object.fromEntries(configurationResults),
      totalTests: configurationResults.size
    });

    this.log('Configuration tests completed');
  }

  /**
   * Test server configuration
   */
  async testServerConfiguration() {
    this.log('Testing server configuration');

    try {
      // Test different server configurations
      const configs = [
        { name: 'default', args: [] },
        { name: 'custom-port', args: ['--port', '3000'] },
        { name: 'custom-host', args: ['--host', '0.0.0.0'] }
      ];

      const configResults = new Map();

      for (const config of configs) {
        try {
          // Start server with specific config
          const serverProcess = await this.startDevServer({
            command: 'dev',
            args: config.args
          });

          // Wait for server to be ready
          const expectedPort = config.name === 'custom-port' ? 3000 : 5173;
          const expectedHost = config.name === 'custom-host' ? '0.0.0.0' : 'localhost';

          const ready = await this.waitForServerReady(expectedHost, expectedPort, 10000);

          if (ready) {
            // Test accessibility
            const response = await this.testEndpoint(expectedHost, expectedPort, '/');

            configResults.set(config.name, {
              started: true,
              accessible: response.success,
              port: expectedPort,
              host: expectedHost
            });
          } else {
            configResults.set(config.name, {
              started: false,
              accessible: false,
              port: expectedPort,
              host: expectedHost
            });
          }

          // Shutdown server
          await this.shutdownServer(serverProcess);

        } catch (error) {
          configResults.set(config.name, {
            started: false,
            error: error.message
          });
        }
      }

      const successfulConfigs = Array.from(configResults.values()).filter(c => c.started && c.accessible).length;

      return {
        status: 'completed',
        configResults: Object.fromEntries(configResults),
        totalConfigs: configs.length,
        successfulConfigs,
        successRate: (successfulConfigs / configs.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test environment configuration
   */
  async testEnvironmentConfiguration() {
    this.log('Testing environment configuration');

    try {
      // Test different environment variables
      const envVars = ['NODE_ENV', 'PORT', 'HOST'];

      const envResults = new Map();

      for (const envVar of envVars) {
        const originalValue = process.env[envVar];

        try {
          // Set test value
          process.env[envVar] = 'test-value';

          // Start server
          const serverProcess = await this.startDevServer(this.serverSpecs.default);

          // Wait for server to be ready
          const ready = await this.waitForServerReady('localhost', 5173, 10000);

          envResults.set(envVar, {
            configured: true,
            serverStarted: ready
          });

          // Shutdown server
          await this.shutdownServer(serverProcess);

        } catch (error) {
          envResults.set(envVar, {
            configured: true,
            serverStarted: false,
            error: error.message
          });
        } finally {
          // Restore original value
          if (originalValue !== undefined) {
            process.env[envVar] = originalValue;
          } else {
            delete process.env[envVar];
          }
        }
      }

      const successfulEnvs = Array.from(envResults.values()).filter(e => e.configured && e.serverStarted).length;

      return {
        status: 'completed',
        envResults: Object.fromEntries(envResults),
        totalEnvVars: envVars.length,
        successfulEnvs,
        successRate: (successfulEnvs / envVars.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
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
      // Check plugin configuration in the project
      const viteConfigPath = path.join(this.testProjectPath, 'vite.config.js');
      const configExists = await fs.access(viteConfigPath).then(() => true).catch(() => false);

      if (!configExists) {
        return {
          status: 'completed',
          configExists: false,
          message: 'Vite config file not found'
        };
      }

      const configContent = await fs.readFile(viteConfigPath, 'utf8');

      // Analyze plugin configuration
      const hasSvelteKit = configContent.includes('@sveltejs/kit');
      const hasCustomPlugins = configContent.includes('plugins:') && configContent.includes('[');
      const pluginCount = (configContent.match(/plugin\(/g) || []).length;

      return {
        status: 'completed',
        configExists: true,
        hasSvelteKit,
        hasCustomPlugins,
        pluginCount,
        pluginsDetected: hasSvelteKit || hasCustomPlugins
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test security configuration
   */
  async testSecurityConfiguration() {
    this.log('Testing security configuration');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const securityTests = [];

      // Test CORS headers
      try {
        const response = await fetch('http://localhost:5173/');
        const corsHeaders = {
          'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
          'access-control-allow-methods': response.headers.get('access-control-allow-methods'),
          'access-control-allow-headers': response.headers.get('access-control-allow-headers')
        };

        securityTests.push({
          test: 'CORS Headers',
          hasCORS: Object.values(corsHeaders).some(h => h !== null),
          headers: corsHeaders
        });
      } catch (error) {
        securityTests.push({
          test: 'CORS Headers',
          error: error.message
        });
      }

      // Test security headers
      try {
        const response = await fetch('http://localhost:5173/');
        const securityHeaders = {
          'x-content-type-options': response.headers.get('x-content-type-options'),
          'x-frame-options': response.headers.get('x-frame-options'),
          'x-xss-protection': response.headers.get('x-xss-protection')
        };

        securityTests.push({
          test: 'Security Headers',
          hasSecurityHeaders: Object.values(securityHeaders).some(h => h !== null),
          headers: securityHeaders
        });
      } catch (error) {
        securityTests.push({
          test: 'Security Headers',
          error: error.message
        });
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const passedTests = securityTests.filter(t => t.hasCORS || t.hasSecurityHeaders).length;

      return {
        status: 'completed',
        securityTests,
        totalTests: securityTests.length,
        passedTests,
        securityScore: (passedTests / securityTests.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Execute network connectivity tests
   */
  async executeNetworkConnectivityTests() {
    this.log('Executing network connectivity tests');

    const connectivityResults = new Map();

    // Test local network connectivity
    const localConnectivity = await this.testLocalConnectivity();
    connectivityResults.set('local', localConnectivity);

    // Test remote connectivity
    const remoteConnectivity = await this.testRemoteConnectivity();
    connectivityResults.set('remote', remoteConnectivity);

    // Test network performance
    const networkPerformance = await this.testNetworkPerformance();
    connectivityResults.set('performance', networkPerformance);

    // Test network reliability
    const networkReliability = await this.testNetworkReliability();
    connectivityResults.set('reliability', networkReliability);

    this.testResults.set('NetworkConnectivity', {
      status: 'completed',
      connectivityResults: Object.fromEntries(connectivityResults),
      totalTests: connectivityResults.size
    });

    this.log('Network connectivity tests completed');
  }

  /**
   * Test local network connectivity
   */
  async testLocalConnectivity() {
    this.log('Testing local network connectivity');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const connectivityTests = [];

      // Test localhost connections
      const localhostAddresses = ['localhost', '127.0.0.1'];

      for (const address of localhostAddresses) {
        try {
          const response = await this.testEndpoint(address, 5173, '/');
          connectivityTests.push({
            address,
            port: 5173,
            connected: response.success,
            responseTime: response.responseTime
          });
        } catch (error) {
          connectivityTests.push({
            address,
            port: 5173,
            connected: false,
            error: error.message
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const successfulConnections = connectivityTests.filter(t => t.connected).length;

      return {
        status: 'completed',
        connectivityTests,
        totalTests: connectivityTests.length,
        successfulConnections,
        connectivityRate: (successfulConnections / connectivityTests.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test remote connectivity
   */
  async testRemoteConnectivity() {
    this.log('Testing remote connectivity');

    try {
      // Start dev server with host binding
      const serverProcess = await this.startDevServer({
        command: 'dev',
        args: ['--host', '0.0.0.0']
      });

      // Wait for server to be ready
      const ready = await this.waitForServerReady('0.0.0.0', 5173, 10000);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const connectivityTests = [];

      // Test different network interfaces
      const interfaces = ['0.0.0.0', 'localhost'];

      for (const interfaceAddr of interfaces) {
        try {
          const response = await this.testEndpoint(interfaceAddr, 5173, '/');
          connectivityTests.push({
            interface: interfaceAddr,
            port: 5173,
            connected: response.success,
            responseTime: response.responseTime
          });
        } catch (error) {
          connectivityTests.push({
            interface: interfaceAddr,
            port: 5173,
            connected: false,
            error: error.message
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const successfulConnections = connectivityTests.filter(t => t.connected).length;

      return {
        status: 'completed',
        connectivityTests,
        totalTests: connectivityTests.length,
        successfulConnections,
        connectivityRate: (successfulConnections / connectivityTests.length) * 100
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test network performance
   */
  async testNetworkPerformance() {
    this.log('Testing network performance');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const performanceTests = [];

      // Test multiple requests to measure performance
      for (let i = 0; i < 20; i++) {
        const response = await this.testEndpoint('localhost', 5173, '/');
        if (response.success) {
          performanceTests.push({
            request: i + 1,
            responseTime: response.responseTime,
            size: response.size
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      if (performanceTests.length === 0) {
        throw new Error('No successful requests for performance testing');
      }

      const averageResponseTime = performanceTests.reduce((sum, t) => sum + t.responseTime, 0) / performanceTests.length;
      const minResponseTime = Math.min(...performanceTests.map(t => t.responseTime));
      const maxResponseTime = Math.max(...performanceTests.map(t => t.responseTime));

      return {
        status: 'completed',
        performanceTests,
        totalRequests: performanceTests.length,
        averageResponseTime,
        minResponseTime,
        maxResponseTime,
        withinThreshold: averageResponseTime <= this.performanceThresholds.responseTime
      };

    } catch (error) {
      return {
        status: 'failed',
        error: error.message
      };
    }
  }

  /**
   * Test network reliability
   */
  async testNetworkReliability() {
    this.log('Testing network reliability');

    try {
      // Start dev server
      const serverProcess = await this.startDevServer(this.serverSpecs.default);

      // Wait for server to be ready
      const ready = await this.waitForServerReady('localhost', 5173);
      if (!ready) {
        throw new Error('Server did not become ready within timeout');
      }

      const reliabilityTests = [];

      // Test connection reliability over time
      for (let i = 0; i < 10; i++) {
        try {
          const response = await this.testEndpoint('localhost', 5173, '/');
          reliabilityTests.push({
            attempt: i + 1,
            success: response.success,
            responseTime: response.responseTime,
            timestamp: new Date().toISOString()
          });

          // Wait between attempts
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
          reliabilityTests.push({
            attempt: i + 1,
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
          });
        }
      }

      // Shutdown server
      await this.shutdownServer(serverProcess);

      const successfulAttempts = reliabilityTests.filter(t => t.success).length;
      const reliabilityRate = (successfulAttempts / reliabilityTests.length) * 100;

      return {
        status: 'completed',
        reliabilityTests,
        totalAttempts: reliabilityTests.length,
        successfulAttempts,
        reliabilityRate,
        reliable: reliabilityRate >= 90 // 90% success rate threshold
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
    this.log('Processing development server test results');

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
      serverResults: Array.from(this.serverResults.values()),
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
        totalServersTested: this.serverResults.size,
        successfulServers: Array.from(this.serverResults.values()).filter(s => s.status === 'completed').length,
        performanceMetrics: {
          averageStartupTime: this.serverResults.size > 0 ?
            Array.from(this.serverResults.values()).reduce((sum, s) => sum + s.executionTime, 0) / this.serverResults.size : 0,
          averageMemoryUsage: this.serverResults.size > 0 ?
            Array.from(this.serverResults.values()).reduce((sum, s) => sum + s.memoryUsage.delta, 0) / this.serverResults.size : 0
        }
      }
    };

    await this.sessionManager.saveSession(this.testSession);
    this.log('Development server test results processed');
  }

  /**
   * Generate development server reports
   */
  async generateDevServerReports() {
    this.log('Generating development server reports');

    // Create comprehensive dev server report
    const devServerReport = {
      sessionId: this.sessionId,
      testType: 'development-server-testing',
      startTime: this.testSession.startTime,
      endTime: this.testSession.endTime,
      totalDuration: new Date(this.testSession.endTime) - new Date(this.testSession.startTime),
      testResults: Object.fromEntries(this.testResults),
      serverResults: Array.from(this.serverResults.values()),
      statistics: this.testSession.results.statistics,
      summary: this.testSession.results.summary,
      metadata: {
        serverConfigsTested: Object.keys(this.serverSpecs),
        testCategories: this.testCategories,
        hotReloadScenarios: this.hotReloadScenarios.map(s => s.name),
        errorScenarios: this.errorScenarios.map(s => s.name),
        framework: 'DevServerTests',
        version: '1.0.0',
        reportGenerated: new Date().toISOString()
      }
    };

    // Generate reports in different formats
    const reports = await this.reportGenerator.generateReports(devServerReport);

    // Save dev server-specific reports
    const devServerReportPath = path.join(this.devServerOutputDir, `dev-server-report-${this.sessionId}.json`);
    await fs.writeFile(devServerReportPath, JSON.stringify(devServerReport, null, 2));

    // Save network metrics
    const networkMetricsPath = path.join(this.devServerOutputDir, `network-metrics-${this.sessionId}.json`);
    await fs.writeFile(networkMetricsPath, JSON.stringify(this.networkMetrics, null, 2));

    this.log(`Development server reports generated: ${Object.keys(reports).length} formats`);
  }

  /**
   * Cleanup test environment
   */
  async cleanup() {
    this.log('Cleaning up development server test environment');

    try {
      // Clean test project if we created it
      if (this.cleanupAfterTests) {
        await fs.rm(this.testProjectPath, { recursive: true, force: true });
      }

      // Clean temporary files
      const tempDirs = [
        path.join(this.devServerOutputDir, 'temp'),
        path.join(this.devServerOutputDir, 'network-monitoring')
      ];

      for (const tempDir of tempDirs) {
        await fs.rm(tempDir, { recursive: true, force: true });
      }

      this.log('Development server test environment cleaned up successfully');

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
      const prefix = `[${timestamp}] [DevServerTests] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Execute development server tests and validation
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Test execution results
 */
export async function executeDevServerTests(options = {}) {
  const devServerTests = new DevServerTests(options);
  return await devServerTests.execute();
}