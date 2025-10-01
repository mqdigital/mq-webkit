import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { TestReport } from '../models/test-report.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';
import { ReportGenerator } from '../services/report-generator.js';
import { ProjectCreationWorkflow } from './project-creation.js';
import { ModuleManagementWorkflow } from './module-management.js';
import { ContentCreationWorkflow } from './content-creation.js';
import { BuildProcessWorkflow } from './build-process.js';
import { DevServerWorkflow } from './dev-server.js';

const ROOT_DIR = process.cwd();
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const WORKFLOWS_DIR = path.join(TEST_OUTPUT_DIR, 'workflows');

/**
 * Complete CLI Testing Workflow Orchestrator
 *
 * Coordinates all individual workflows into a unified testing framework:
 * - Project Creation Workflow
 * - Module Management Workflow
 * - Content Creation Workflow
 * - Build Process Workflow
 * - Development Server Workflow
 * - Comprehensive Reporting and Analysis
 */
export class TestOrchestrator {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.outputDir = options.outputDir || TEST_OUTPUT_DIR;
    this.workflowsDir = options.workflowsDir || WORKFLOWS_DIR;
    this.verbose = options.verbose || false;
    this.parallel = options.parallel || false;
    this.retryFailed = options.retryFailed || true;
    this.maxRetries = options.maxRetries || 3;
    this.generateReports = options.generateReports !== false;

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

    // Individual workflows
    this.workflows = {
      projectCreation: new ProjectCreationWorkflow({
        commandExecutor: this.commandExecutor,
        sessionManager: this.sessionManager,
        resultValidator: this.resultValidator,
        verbose: this.verbose
      }),

      moduleManagement: new ModuleManagementWorkflow({
        commandExecutor: this.commandExecutor,
        sessionManager: this.sessionManager,
        resultValidator: this.resultValidator,
        verbose: this.verbose
      }),

      contentCreation: new ContentCreationWorkflow({
        commandExecutor: this.commandExecutor,
        sessionManager: this.sessionManager,
        resultValidator: this.resultValidator,
        verbose: this.verbose
      }),

      buildProcess: new BuildProcessWorkflow({
        commandExecutor: this.commandExecutor,
        sessionManager: this.sessionManager,
        resultValidator: this.resultValidator,
        verbose: this.verbose
      }),

      devServer: new DevServerWorkflow({
        commandExecutor: this.commandExecutor,
        sessionManager: this.sessionManager,
        resultValidator: this.resultValidator,
        verbose: this.verbose
      })
    };

    // Execution state
    this.testSession = null;
    this.workflowResults = new Map();
    this.overallStats = {
      totalWorkflows: 5,
      completedWorkflows: 0,
      failedWorkflows: 0,
      totalCommands: 0,
      successfulCommands: 0,
      failedCommands: 0,
      totalExecutionTime: 0,
      memoryUsage: { start: 0, end: 0, peak: 0 }
    };

    this.log(`Test Orchestrator initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Execute complete testing workflow
   */
  async execute() {
    try {
      this.log('Starting complete CLI testing workflow execution');

      // Initialize test session
      await this.initializeTestSession();

      // Setup execution environment
      await this.setupExecutionEnvironment();

      // Execute workflows in sequence or parallel
      const workflowPromises = Object.entries(this.workflows).map(([name, workflow]) =>
        this.executeWorkflow(name, workflow)
      );

      const results = this.parallel
        ? await Promise.allSettled(workflowPromises)
        : await this.executeSequentially(workflowPromises);

      // Process results and update statistics
      await this.processWorkflowResults(results);

      // Generate comprehensive reports
      if (this.generateReports) {
        await this.generateComprehensiveReports();
      }

      // Finalize test session
      await this.finalizeTestSession();

      this.log('Complete CLI testing workflow execution finished');
      return this.testSession;

    } catch (error) {
      this.log(`Error in test orchestrator execution: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Initialize test session
   */
  async initializeTestSession() {
    this.log('Initializing test session');

    this.testSession = new TestSession({
      sessionId: this.sessionId,
      testType: 'complete-cli-testing',
      startTime: new Date().toISOString(),
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        cwd: process.cwd()
      },
      configuration: {
        parallel: this.parallel,
        retryFailed: this.retryFailed,
        maxRetries: this.maxRetries,
        generateReports: this.generateReports,
        verbose: this.verbose
      },
      metadata: {
        orchestrator: 'TestOrchestrator',
        version: '1.0.0',
        totalWorkflows: Object.keys(this.workflows).length
      }
    });

    // Capture initial memory usage
    this.overallStats.memoryUsage.start = process.memoryUsage().heapUsed;

    await this.sessionManager.saveSession(this.testSession);
    this.log('Test session initialized successfully');
  }

  /**
   * Setup execution environment
   */
  async setupExecutionEnvironment() {
    this.log('Setting up execution environment');

    // Create output directories
    await fs.mkdir(this.outputDir, { recursive: true });
    await fs.mkdir(this.workflowsDir, { recursive: true });

    // Validate CLI availability
    const cliCheck = await this.commandExecutor.executeCommand('webkit', ['--version']);
    if (cliCheck.exitCode !== 0) {
      throw new Error('WebKit CLI is not available or not working properly');
    }

    // Validate environment dependencies
    const dependencies = ['node', 'npm', 'bun'];
    for (const dep of dependencies) {
      const check = await this.commandExecutor.executeCommand(dep, ['--version']);
      if (check.exitCode !== 0) {
        this.log(`Warning: ${dep} is not available`, 'warn');
      }
    }

    this.log('Execution environment setup completed');
  }

  /**
   * Execute individual workflow
   */
  async executeWorkflow(name, workflow) {
    const workflowId = uuidv4();
    const startTime = Date.now();
    const startMemory = process.memoryUsage().heapUsed;

    this.log(`Starting workflow: ${name}`);

    try {
      // Execute workflow
      const result = await workflow.execute();

      // Calculate metrics
      const executionTime = Date.now() - startTime;
      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      // Update workflow result
      const workflowResult = {
        workflowId,
        name,
        status: 'completed',
        startTime,
        endTime: Date.now(),
        executionTime,
        memoryUsage: {
          start: startMemory,
          end: endMemory,
          delta: memoryDelta
        },
        result
      };

      this.workflowResults.set(name, workflowResult);
      this.log(`Workflow completed: ${name} (${executionTime}ms)`);

      return workflowResult;

    } catch (error) {
      const executionTime = Date.now() - startTime;
      const endMemory = process.memoryUsage().heapUsed;
      const memoryDelta = endMemory - startMemory;

      const workflowResult = {
        workflowId,
        name,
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

      this.workflowResults.set(name, workflowResult);
      this.log(`Workflow failed: ${name} - ${error.message}`, 'error');

      // Retry failed workflow if enabled
      if (this.retryFailed) {
        this.log(`Retrying workflow: ${name}`);
        return await this.retryWorkflow(name, workflow);
      }

      return workflowResult;
    }
  }

  /**
   * Retry failed workflow
   */
  async retryWorkflow(name, workflow) {
    this.log(`Retrying workflow: ${name} (attempt 2 of ${this.maxRetries})`);

    try {
      const result = await workflow.execute();

      // Update workflow result to successful
      const existingResult = this.workflowResults.get(name);
      existingResult.status = 'completed';
      existingResult.result = result;
      existingResult.retried = true;
      existingResult.retryAttempts = 1;

      this.workflowResults.set(name, existingResult);
      this.log(`Workflow retry successful: ${name}`);

      return existingResult;

    } catch (error) {
      const existingResult = this.workflowResults.get(name);
      existingResult.retryAttempts = (existingResult.retryAttempts || 1) + 1;
      existingResult.lastError = {
        message: error.message,
        timestamp: new Date().toISOString()
      };

      this.workflowResults.set(name, existingResult);
      this.log(`Workflow retry failed: ${name} - ${error.message}`, 'error');

      return existingResult;
    }
  }

  /**
   * Execute workflows sequentially
   */
  async executeSequentially(workflowPromises) {
    const results = [];

    for (const promise of workflowPromises) {
      try {
        const result = await promise;
        results.push({ status: 'fulfilled', value: result });
      } catch (error) {
        results.push({ status: 'rejected', reason: error });
      }
    }

    return results;
  }

  /**
   * Process workflow results and update statistics
   */
  async processWorkflowResults(results) {
    this.log('Processing workflow results');

    let totalCommands = 0;
    let successfulCommands = 0;
    let failedCommands = 0;
    let totalExecutionTime = 0;
    let peakMemory = 0;

    results.forEach((result, index) => {
      const workflowName = Object.keys(this.workflows)[index];
      const workflowResult = result.status === 'fulfilled' ? result.value : this.workflowResults.get(workflowName);

      if (workflowResult) {
        // Update workflow statistics
        if (workflowResult.status === 'completed') {
          this.overallStats.completedWorkflows++;
        } else {
          this.overallStats.failedWorkflows++;
        }

        // Extract command statistics
        if (workflowResult.result && workflowResult.result.commands) {
          totalCommands += workflowResult.result.commands.length;
          successfulCommands += workflowResult.result.commands.filter(cmd => cmd.exitCode === 0).length;
          failedCommands += workflowResult.result.commands.filter(cmd => cmd.exitCode !== 0).length;
        }

        // Update timing and memory
        totalExecutionTime += workflowResult.executionTime;
        peakMemory = Math.max(peakMemory, workflowResult.memoryUsage.end);
      }
    });

    // Update overall statistics
    this.overallStats.totalCommands = totalCommands;
    this.overallStats.successfulCommands = successfulCommands;
    this.overallStats.failedCommands = failedCommands;
    this.overallStats.totalExecutionTime = totalExecutionTime;
    this.overallStats.memoryUsage.end = process.memoryUsage().heapUsed;
    this.overallStats.memoryUsage.peak = peakMemory;

    this.log(`Results processed: ${this.overallStats.completedWorkflows}/${this.overallStats.totalWorkflows} workflows completed`);
  }

  /**
   * Generate comprehensive reports
   */
  async generateComprehensiveReports() {
    this.log('Generating comprehensive reports');

    // Create test report
    const testReport = new TestReport({
      sessionId: this.sessionId,
      testType: 'complete-cli-testing',
      startTime: this.testSession.startTime,
      endTime: new Date().toISOString(),
      totalDuration: this.overallStats.totalExecutionTime,
      totalTests: this.overallStats.totalWorkflows,
      passedTests: this.overallStats.completedWorkflows,
      failedTests: this.overallStats.failedWorkflows,
      workflowResults: Array.from(this.workflowResults.values()),
      statistics: this.overallStats,
      metadata: {
        orchestrator: 'TestOrchestrator',
        version: '1.0.0',
        reportGenerated: new Date().toISOString()
      }
    });

    // Generate reports in different formats
    const reports = await this.reportGenerator.generateReports(testReport);

    // Save workflow-specific reports
    for (const [name, result] of this.workflowResults) {
      const workflowReportPath = path.join(this.workflowsDir, `${name}-report.json`);
      await fs.writeFile(workflowReportPath, JSON.stringify(result, null, 2));
    }

    this.log(`Comprehensive reports generated: ${Object.keys(reports).length} formats`);
  }

  /**
   * Finalize test session
   */
  async finalizeTestSession() {
    this.log('Finalizing test session');

    // Update test session with final results
    this.testSession.endTime = new Date().toISOString();
    this.testSession.results = {
      workflows: Array.from(this.workflowResults.values()),
      statistics: this.overallStats,
      summary: {
        status: this.overallStats.failedWorkflows === 0 ? 'passed' : 'failed',
        completionRate: (this.overallStats.completedWorkflows / this.overallStats.totalWorkflows) * 100,
        successRate: this.overallStats.totalCommands > 0
          ? (this.overallStats.successfulCommands / this.overallStats.totalCommands) * 100
          : 0
      }
    };

    // Calculate session metrics
    const sessionDuration = new Date(this.testSession.endTime) - new Date(this.testSession.startTime);
    this.testSession.metrics = {
      totalDuration: sessionDuration,
      averageWorkflowTime: sessionDuration / this.overallStats.totalWorkflows,
      throughput: this.overallStats.totalCommands / (sessionDuration / 1000), // commands per second
      memoryEfficiency: this.overallStats.memoryUsage.delta / this.overallStats.totalCommands,
      successRate: this.testSession.results.summary.successRate
    };

    // Save final session
    await this.sessionManager.saveSession(this.testSession);

    this.log('Test session finalized successfully');
  }

  /**
   * Get execution summary
   */
  getExecutionSummary() {
    return {
      sessionId: this.sessionId,
      status: this.testSession ? this.testSession.results.summary.status : 'unknown',
      workflows: {
        total: this.overallStats.totalWorkflows,
        completed: this.overallStats.completedWorkflows,
        failed: this.overallStats.failedWorkflows
      },
      commands: {
        total: this.overallStats.totalCommands,
        successful: this.overallStats.successfulCommands,
        failed: this.overallStats.failedCommands
      },
      performance: {
        totalTime: this.overallStats.totalExecutionTime,
        memoryUsage: {
          start: this.overallStats.memoryUsage.start,
          end: this.overallStats.memoryUsage.end,
          delta: this.overallStats.memoryUsage.delta
        }
      }
    };
  }

  /**
   * Get detailed results for a specific workflow
   */
  getWorkflowResults(workflowName) {
    return this.workflowResults.get(workflowName);
  }

  /**
   * Get all workflow results
   */
  getAllWorkflowResults() {
    return Array.from(this.workflowResults.values());
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [TestOrchestrator] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Execute complete CLI testing workflow
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Test execution results
 */
export async function executeCompleteCLITesting(options = {}) {
  const orchestrator = new TestOrchestrator(options);
  return await orchestrator.execute();
}