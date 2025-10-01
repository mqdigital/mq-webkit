import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { TestReport } from '../models/test-report.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';

const ROOT_DIR = process.cwd();
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const REPORTS_DIR = path.join(TEST_OUTPUT_DIR, 'reports');

/**
 * Comprehensive Test Report Generator
 *
 * Generates detailed reports including:
 * - All command execution results
 * - Performance metrics and analysis
 * - Success/failure statistics
 * - File system changes
 * - Error analysis and recommendations
 * - Multi-format export capabilities
 */
export class ComprehensiveReportGenerator {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.outputDir = options.outputDir || REPORTS_DIR;
    this.verbose = options.verbose || false;
    this.includeCharts = options.includeCharts !== false;
    this.includeRecommendations = options.includeRecommendations !== false;
    this.formats = options.formats || ['json', 'html', 'markdown', 'csv'];

    // Core services
    this.commandExecutor = new CommandExecutor({
      verbose: this.verbose,
      trackPerformance: true
    });

    this.sessionManager = new SessionManager({
      outputDir: this.outputDir
    });

    this.resultValidator = new ResultValidator({
      strictMode: true,
      verbose: this.verbose
    });

    // Report data
    this.reportData = {
      sessionId: this.sessionId,
      generatedAt: new Date().toISOString(),
      testSessions: [],
      commandResults: [],
      performanceMetrics: {},
      fileSystemChanges: [],
      errorAnalysis: [],
      recommendations: [],
      summary: {}
    };

    this.log(`Comprehensive Report Generator initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Generate comprehensive test report
   */
  async generate() {
    try {
      this.log('Starting comprehensive report generation');

      // Setup report directories
      await this.setupReportDirectories();

      // Collect test session data
      await this.collectTestSessionData();

      // Collect command execution results
      await this.collectCommandResults();

      // Calculate performance metrics
      await this.calculatePerformanceMetrics();

      // Analyze file system changes
      await this.analyzeFileSystemChanges();

      // Perform error analysis
      await this.performErrorAnalysis();

      // Generate recommendations
      await this.generateRecommendations();

      // Calculate summary statistics
      await this.calculateSummaryStatistics();

      // Generate reports in all formats
      const reports = await this.generateReports();

      this.log('Comprehensive report generation completed');
      return reports;

    } catch (error) {
      this.log(`Error generating comprehensive report: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Setup report directories
   */
  async setupReportDirectories() {
    this.log('Setting up report directories');

    await fs.mkdir(this.outputDir, { recursive: true });

    // Create format-specific directories
    for (const format of this.formats) {
      await fs.mkdir(path.join(this.outputDir, format), { recursive: true });
    }

    this.log('Report directories setup completed');
  }

  /**
   * Collect test session data
   */
  async collectTestSessionData() {
    this.log('Collecting test session data');

    try {
      // Load all test sessions from the session manager
      const sessions = await this.sessionManager.getAllSessions();

      for (const session of sessions) {
        const sessionData = {
          sessionId: session.sessionId,
          testType: session.testType,
          startTime: session.startTime,
          endTime: session.endTime,
          duration: session.endTime ? new Date(session.endTime) - new Date(session.startTime) : 0,
          status: session.status || 'unknown',
          environment: session.environment,
          configuration: session.configuration,
          results: session.results,
          metadata: session.metadata
        };

        this.reportData.testSessions.push(sessionData);
      }

      this.log(`Collected ${this.reportData.testSessions.length} test sessions`);

    } catch (error) {
      this.log(`Error collecting test session data: ${error.message}`, 'error');
      // Add empty sessions array to continue report generation
      this.reportData.testSessions = [];
    }
  }

  /**
   * Collect command execution results
   */
  async collectCommandResults() {
    this.log('Collecting command execution results');

    try {
      // Collect command results from all test sessions
      for (const session of this.reportData.testSessions) {
        if (session.results && session.results.commands) {
          for (const command of session.results.commands) {
            const commandData = {
              sessionId: session.sessionId,
              testType: session.testType,
              command: command.command,
              args: command.args,
              exitCode: command.exitCode,
              executionTime: command.executionTime,
              memoryUsage: command.memoryUsage,
              stdout: command.stdout,
              stderr: command.stderr,
              error: command.error,
              timestamp: command.timestamp || session.startTime,
              category: this.categorizeCommand(command.command),
              success: command.exitCode === 0
            };

            this.reportData.commandResults.push(commandData);
          }
        }

        // Collect workflow results
        if (session.results && session.results.workflows) {
          for (const workflow of session.results.workflows) {
            if (workflow.commands) {
              for (const command of workflow.commands) {
                const commandData = {
                  sessionId: session.sessionId,
                  testType: session.testType,
                  workflowName: workflow.name,
                  command: command.command,
                  args: command.args,
                  exitCode: command.exitCode,
                  executionTime: command.executionTime,
                  memoryUsage: command.memoryUsage,
                  stdout: command.stdout,
                  stderr: command.stderr,
                  error: command.error,
                  timestamp: command.timestamp || session.startTime,
                  category: this.categorizeCommand(command.command),
                  success: command.exitCode === 0
                };

                this.reportData.commandResults.push(commandData);
              }
            }
          }
        }
      }

      this.log(`Collected ${this.reportData.commandResults.length} command results`);

    } catch (error) {
      this.log(`Error collecting command results: ${error.message}`, 'error');
      this.reportData.commandResults = [];
    }
  }

  /**
   * Categorize command
   */
  categorizeCommand(command) {
    const commandLower = command.toLowerCase();

    if (commandLower.includes('init')) return 'project_creation';
    if (commandLower.includes('bootstrap')) return 'project_creation';
    if (commandLower.includes('add') || commandLower.includes('remove')) return 'module_management';
    if (commandLower.includes('create')) return 'content_creation';
    if (commandLower.includes('build')) return 'build_process';
    if (commandLower.includes('dev')) return 'development_server';
    if (commandLower.includes('help')) return 'help_system';
    if (commandLower.includes('cleanup')) return 'cleanup_process';
    if (commandLower.includes('test')) return 'testing';
    return 'other';
  }

  /**
   * Calculate performance metrics
   */
  async calculatePerformanceMetrics() {
    this.log('Calculating performance metrics');

    const metrics = {
      totalCommands: this.reportData.commandResults.length,
      successfulCommands: this.reportData.commandResults.filter(c => c.success).length,
      failedCommands: this.reportData.commandResults.filter(c => !c.success).length,
      totalExecutionTime: 0,
      averageExecutionTime: 0,
      minExecutionTime: Infinity,
      maxExecutionTime: 0,
      totalMemoryUsage: 0,
      averageMemoryUsage: 0,
      minMemoryUsage: Infinity,
      maxMemoryUsage: 0,
      commandCategories: {},
      sessionPerformance: {},
      timeDistribution: {
        fast: 0,    // < 1s
        normal: 0,  // 1-10s
        slow: 0,    // 10-60s
        verySlow: 0 // > 60s
      },
      memoryDistribution: {
        low: 0,     // < 10MB
        normal: 0,  // 10-100MB
        high: 0,    // 100MB-1GB
        veryHigh: 0 // > 1GB
      }
    };

    // Calculate overall metrics
    for (const command of this.reportData.commandResults) {
      if (command.executionTime) {
        metrics.totalExecutionTime += command.executionTime;
        metrics.minExecutionTime = Math.min(metrics.minExecutionTime, command.executionTime);
        metrics.maxExecutionTime = Math.max(metrics.maxExecutionTime, command.executionTime);

        // Time distribution
        if (command.executionTime < 1000) metrics.timeDistribution.fast++;
        else if (command.executionTime < 10000) metrics.timeDistribution.normal++;
        else if (command.executionTime < 60000) metrics.timeDistribution.slow++;
        else metrics.timeDistribution.verySlow++;
      }

      if (command.memoryUsage && command.memoryUsage.delta) {
        const memoryDelta = command.memoryUsage.delta;
        metrics.totalMemoryUsage += memoryDelta;
        metrics.minMemoryUsage = Math.min(metrics.minMemoryUsage, memoryDelta);
        metrics.maxMemoryUsage = Math.max(metrics.maxMemoryUsage, memoryDelta);

        // Memory distribution
        if (memoryDelta < 10 * 1024 * 1024) metrics.memoryDistribution.low++;
        else if (memoryDelta < 100 * 1024 * 1024) metrics.memoryDistribution.normal++;
        else if (memoryDelta < 1024 * 1024 * 1024) metrics.memoryDistribution.high++;
        else metrics.memoryDistribution.veryHigh++;
      }

      // Category metrics
      const category = command.category;
      if (!metrics.commandCategories[category]) {
        metrics.commandCategories[category] = {
          total: 0,
          successful: 0,
          failed: 0,
          totalExecutionTime: 0,
          totalMemoryUsage: 0
        };
      }

      metrics.commandCategories[category].total++;
      if (command.success) metrics.commandCategories[category].successful++;
      else metrics.commandCategories[category].failed++;

      if (command.executionTime) {
        metrics.commandCategories[category].totalExecutionTime += command.executionTime;
      }

      if (command.memoryUsage && command.memoryUsage.delta) {
        metrics.commandCategories[category].totalMemoryUsage += command.memoryUsage.delta;
      }
    }

    // Calculate averages
    metrics.averageExecutionTime = metrics.totalCommands > 0 ? metrics.totalExecutionTime / metrics.totalCommands : 0;
    metrics.averageMemoryUsage = metrics.totalCommands > 0 ? metrics.totalMemoryUsage / metrics.totalCommands : 0;

    // Calculate session performance
    for (const session of this.reportData.testSessions) {
      const sessionCommands = this.reportData.commandResults.filter(c => c.sessionId === session.sessionId);

      metrics.sessionPerformance[session.sessionId] = {
        testType: session.testType,
        totalCommands: sessionCommands.length,
        successfulCommands: sessionCommands.filter(c => c.success).length,
        failedCommands: sessionCommands.filter(c => !c.success).length,
        sessionDuration: session.duration,
        averageCommandTime: sessionCommands.length > 0
          ? sessionCommands.reduce((sum, c) => sum + (c.executionTime || 0), 0) / sessionCommands.length
          : 0,
        successRate: sessionCommands.length > 0
          ? (sessionCommands.filter(c => c.success).length / sessionCommands.length) * 100
          : 0
      };
    }

    // Calculate category averages
    for (const category in metrics.commandCategories) {
      const cat = metrics.commandCategories[category];
      cat.averageExecutionTime = cat.total > 0 ? cat.totalExecutionTime / cat.total : 0;
      cat.averageMemoryUsage = cat.total > 0 ? cat.totalMemoryUsage / cat.total : 0;
      cat.successRate = cat.total > 0 ? (cat.successful / cat.total) * 100 : 0;
    }

    this.reportData.performanceMetrics = metrics;
    this.log('Performance metrics calculated');
  }

  /**
   * Analyze file system changes
   */
  async analyzeFileSystemChanges() {
    this.log('Analyzing file system changes');

    const fileChanges = {
      filesCreated: [],
      filesModified: [],
      filesDeleted: [],
      directoriesCreated: [],
      directoriesDeleted: [],
      totalSize: 0,
      changeTypes: {
        creation: 0,
        modification: 0,
        deletion: 0
      },
      fileTypes: {},
      changePatterns: {
        testFiles: 0,
        projectFiles: 0,
        tempFiles: 0,
        configFiles: 0,
        otherFiles: 0
      }
    };

    try {
      // This would typically involve analyzing file system snapshots
      // For now, we'll simulate based on command results
      for (const command of this.reportData.commandResults) {
        if (command.success) {
          // Analyze command type and infer file changes
          const changes = this.inferFileChanges(command);

          if (changes.filesCreated) fileChanges.filesCreated.push(...changes.filesCreated);
          if (changes.filesModified) fileChanges.filesModified.push(...changes.filesModified);
          if (changes.filesDeleted) fileChanges.filesDeleted.push(...changes.filesDeleted);
          if (changes.directoriesCreated) fileChanges.directoriesCreated.push(...changes.directoriesCreated);
          if (changes.directoriesDeleted) fileChanges.directoriesDeleted.push(...changes.directoriesDeleted);

          // Update statistics
          if (changes.filesCreated) {
            fileChanges.changeTypes.creation += changes.filesCreated.length;
            changes.filesCreated.forEach(file => this.categorizeFile(file, fileChanges));
          }
          if (changes.filesModified) {
            fileChanges.changeTypes.modification += changes.filesModified.length;
            changes.filesModified.forEach(file => this.categorizeFile(file, fileChanges));
          }
          if (changes.filesDeleted) {
            fileChanges.changeTypes.deletion += changes.filesDeleted.length;
          }
        }
      }

      this.reportData.fileSystemChanges = fileChanges;
      this.log('File system changes analyzed');

    } catch (error) {
      this.log(`Error analyzing file system changes: ${error.message}`, 'error');
      this.reportData.fileSystemChanges = fileChanges;
    }
  }

  /**
   * Infer file changes from command
   */
  inferFileChanges(command) {
    const changes = {
      filesCreated: [],
      filesModified: [],
      filesDeleted: [],
      directoriesCreated: [],
      directoriesDeleted: []
    };

    const commandLower = command.command.toLowerCase();
    const args = command.args || [];

    // Infer changes based on command type
    if (commandLower.includes('init') || commandLower.includes('bootstrap')) {
      // Project creation typically creates many files
      changes.filesCreated = [
        'package.json',
        'svelte.config.js',
        'tailwind.config.js',
        'tsconfig.json',
        'src/lib/components/Header.svelte',
        'src/routes/+page.svelte'
      ];
      changes.directoriesCreated = ['src', 'src/lib', 'src/routes', 'static'];
    } else if (commandLower.includes('add')) {
      // Module addition creates files
      const module = args[0];
      if (module) {
        changes.filesCreated = [
          `src/lib/components/${module}/${module}Card.svelte`,
          `src/lib/components/${module}/${module}Grid.svelte`,
          `src/routes/${module}/+page.svelte`,
          `src/data/${module}.ts`
        ];
      }
    } else if (commandLower.includes('build')) {
      // Build process creates output files
      changes.filesCreated = ['build/', '.svelte-kit/'];
      changes.filesModified = ['package.json'];
    } else if (commandLower.includes('cleanup')) {
      // Cleanup process removes files
      changes.filesDeleted = ['.tmp', '.cache', 'dist/'];
    }

    return changes;
  }

  /**
   * Categorize file
   */
  categorizeFile(filePath, fileChanges) {
    const ext = path.extname(filePath).toLowerCase();
    const name = path.basename(filePath).toLowerCase();

    // File type categorization
    if (!fileChanges.fileTypes[ext]) {
      fileChanges.fileTypes[ext] = 0;
    }
    fileChanges.fileTypes[ext]++;

    // Change pattern categorization
    if (filePath.includes('test') || filePath.includes('spec')) {
      fileChanges.changePatterns.testFiles++;
    } else if (filePath.includes('src/') && !filePath.includes('node_modules')) {
      fileChanges.changePatterns.projectFiles++;
    } else if (filePath.includes('.tmp') || filePath.includes('.cache') || filePath.includes('temp')) {
      fileChanges.changePatterns.tempFiles++;
    } else if (filePath.includes('config') || ext === '.json' || ext === '.js') {
      fileChanges.changePatterns.configFiles++;
    } else {
      fileChanges.changePatterns.otherFiles++;
    }
  }

  /**
   * Perform error analysis
   */
  async performErrorAnalysis() {
    this.log('Performing error analysis');

    const errorAnalysis = {
      totalErrors: 0,
      errorCategories: {},
      commonErrors: [],
      errorDistribution: {
        commandErrors: 0,
        timeoutErrors: 0,
        permissionErrors: 0,
        fileErrors: 0,
        networkErrors: 0,
        otherErrors: 0
      },
      errorTrends: {
        increasing: [],
        decreasing: [],
        stable: []
      },
      recommendations: []
    };

    // Analyze failed commands
    const failedCommands = this.reportData.commandResults.filter(c => !c.success);
    errorAnalysis.totalErrors = failedCommands.length;

    for (const command of failedCommands) {
      const errorInfo = this.analyzeCommandError(command);

      // Update error distribution
      if (!errorAnalysis.errorCategories[errorInfo.category]) {
        errorAnalysis.errorCategories[errorInfo.category] = {
          count: 0,
          examples: [],
          severity: errorInfo.severity
        };
      }

      errorAnalysis.errorCategories[errorInfo.category].count++;
      errorAnalysis.errorCategories[errorInfo.category].examples.push({
        command: `${command.command} ${command.args.join(' ')}`,
        error: command.error || command.stderr,
        sessionId: command.sessionId
      });

      // Update distribution
      if (errorAnalysis.errorDistribution[errorInfo.type] !== undefined) {
        errorAnalysis.errorDistribution[errorInfo.type]++;
      } else {
        errorAnalysis.errorDistribution.otherErrors++;
      }

      // Check for common error patterns
      if (errorAnalysis.errorCategories[errorInfo.category].count > 2) {
        errorAnalysis.commonErrors.push({
          category: errorInfo.category,
          count: errorAnalysis.errorCategories[errorInfo.category].count,
          description: errorInfo.description,
          recommendation: errorInfo.recommendation
        });
      }
    }

    // Generate error recommendations
    for (const [category, info] of Object.entries(errorAnalysis.errorCategories)) {
      if (info.count > 1) {
        errorAnalysis.recommendations.push({
          priority: info.count > 5 ? 'high' : 'medium',
          category: category,
          issue: `Multiple ${category} errors detected (${info.count} occurrences)`,
          recommendation: info.recommendation || `Investigate and resolve ${category} issues`
        });
      }
    }

    this.reportData.errorAnalysis = errorAnalysis;
    this.log('Error analysis completed');
  }

  /**
   * Analyze command error
   */
  analyzeCommandError(command) {
    const errorText = (command.error || command.stderr || '').toLowerCase();

    // Determine error category
    if (errorText.includes('timeout') || errorText.includes('etime')) {
      return {
        category: 'timeout',
        type: 'timeoutErrors',
        severity: 'medium',
        description: 'Command timeout',
        recommendation: 'Increase timeout or optimize command performance'
      };
    } else if (errorText.includes('permission') || errorText.includes('eacces') || errorText.includes('denied')) {
      return {
        category: 'permission',
        type: 'permissionErrors',
        severity: 'high',
        description: 'Permission denied',
        recommendation: 'Check file permissions and user access rights'
      };
    } else if (errorText.includes('ENOENT') || errorText.includes('no such file')) {
      return {
        category: 'file_not_found',
        type: 'fileErrors',
        severity: 'medium',
        description: 'File not found',
        recommendation: 'Ensure required files exist and paths are correct'
      };
    } else if (errorText.includes('network') || errorText.includes('ECONN') || errorText.includes('fetch')) {
      return {
        category: 'network',
        type: 'networkErrors',
        severity: 'medium',
        description: 'Network error',
        recommendation: 'Check network connectivity and retry'
      };
    } else if (errorText.includes('command not found') || errorText.includes('not recognized')) {
      return {
        category: 'command_not_found',
        type: 'commandErrors',
        severity: 'high',
        description: 'Command not found',
        recommendation: 'Verify command availability and installation'
      };
    } else {
      return {
        category: 'unknown',
        type: 'otherErrors',
        severity: 'medium',
        description: 'Unknown error',
        recommendation: 'Investigate error details and logs'
      };
    }
  }

  /**
   * Generate recommendations
   */
  async generateRecommendations() {
    this.log('Generating recommendations');

    const recommendations = [];
    const metrics = this.reportData.performanceMetrics;
    const errorAnalysis = this.reportData.errorAnalysis;

    // Performance recommendations
    if (metrics.averageExecutionTime > 10000) { // 10 seconds
      recommendations.push({
        category: 'performance',
        priority: 'high',
        issue: 'High average command execution time',
        recommendation: 'Optimize command performance and consider parallel execution'
      });
    }

    if (metrics.averageMemoryUsage > 100 * 1024 * 1024) { // 100MB
      recommendations.push({
        category: 'performance',
        priority: 'medium',
        issue: 'High memory usage per command',
        recommendation: 'Implement memory optimization and cleanup procedures'
      });
    }

    // Success rate recommendations
    const successRate = (metrics.successfulCommands / metrics.totalCommands) * 100;
    if (successRate < 90) {
      recommendations.push({
        category: 'reliability',
        priority: 'high',
        issue: `Low success rate (${successRate.toFixed(1)}%)`,
        recommendation: 'Address failing commands and improve error handling'
      });
    }

    // Error-based recommendations
    for (const errorRec of errorAnalysis.recommendations) {
      recommendations.push({
        category: 'error_handling',
        priority: errorRec.priority,
        issue: errorRec.issue,
        recommendation: errorRec.recommendation
      });
    }

    // Category-specific recommendations
    for (const [category, catMetrics] of Object.entries(metrics.commandCategories)) {
      if (catMetrics.successRate < 80) {
        recommendations.push({
          category: 'category_improvement',
          priority: 'medium',
          issue: `Low success rate for ${category} commands (${catMetrics.successRate.toFixed(1)}%)`,
          recommendation: `Focus on improving ${category} command reliability`
        });
      }

      if (catMetrics.averageExecutionTime > 20000) { // 20 seconds
        recommendations.push({
          category: 'category_performance',
          priority: 'medium',
          issue: `Slow execution time for ${category} commands (${catMetrics.averageExecutionTime.toFixed(0)}ms)`,
          recommendation: `Optimize ${category} command performance`
        });
      }
    }

    // General recommendations
    if (metrics.totalCommands < 10) {
      recommendations.push({
        category: 'testing_coverage',
        priority: 'low',
        issue: 'Limited test coverage',
        recommendation: 'Increase test coverage for better validation'
      });
    }

    // Sort recommendations by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    this.reportData.recommendations = recommendations;
    this.log('Recommendations generated');
  }

  /**
   * Calculate summary statistics
   */
  async calculateSummaryStatistics() {
    this.log('Calculating summary statistics');

    const metrics = this.reportData.performanceMetrics;
    const errorAnalysis = this.reportData.errorAnalysis;
    const fileChanges = this.reportData.fileSystemChanges;

    const summary = {
      overallStatus: 'success',
      testExecution: {
        totalSessions: this.reportData.testSessions.length,
        completedSessions: this.reportData.testSessions.filter(s => s.status === 'completed').length,
        failedSessions: this.reportData.testSessions.filter(s => s.status === 'failed').length,
        totalDuration: this.reportData.testSessions.reduce((sum, s) => sum + s.duration, 0)
      },
      commandPerformance: {
        totalCommands: metrics.totalCommands,
        successfulCommands: metrics.successfulCommands,
        failedCommands: metrics.failedCommands,
        successRate: metrics.totalCommands > 0 ? (metrics.successfulCommands / metrics.totalCommands) * 100 : 0,
        averageExecutionTime: metrics.averageExecutionTime,
        averageMemoryUsage: metrics.averageMemoryUsage
      },
      errorSummary: {
        totalErrors: errorAnalysis.totalErrors,
        errorCategories: Object.keys(errorAnalysis.errorCategories).length,
        commonErrorTypes: errorAnalysis.commonErrors.length,
        criticalErrors: Object.values(errorAnalysis.errorCategories).filter(c => c.severity === 'high').length
      },
      fileSystemSummary: {
        totalFilesChanged: fileChanges.filesCreated.length + fileChanges.filesModified.length + fileChanges.filesDeleted.length,
        filesCreated: fileChanges.filesCreated.length,
        filesModified: fileChanges.filesModified.length,
        filesDeleted: fileChanges.filesDeleted.length
      },
      recommendations: {
        totalRecommendations: this.reportData.recommendations.length,
        highPriority: this.reportData.recommendations.filter(r => r.priority === 'high').length,
        mediumPriority: this.reportData.recommendations.filter(r => r.priority === 'medium').length,
        lowPriority: this.reportData.recommendations.filter(r => r.priority === 'low').length
      }
    };

    // Determine overall status
    const successRate = summary.commandPerformance.successRate;
    const criticalErrors = summary.errorSummary.criticalErrors;

    if (successRate >= 95 && criticalErrors === 0) {
      summary.overallStatus = 'excellent';
    } else if (successRate >= 85 && criticalErrors <= 1) {
      summary.overallStatus = 'good';
    } else if (successRate >= 70) {
      summary.overallStatus = 'fair';
    } else {
      summary.overallStatus = 'needs_attention';
    }

    this.reportData.summary = summary;
    this.log('Summary statistics calculated');
  }

  /**
   * Generate reports in all formats
   */
  async generateReports() {
    this.log('Generating reports in all formats');

    const reports = {};

    // Generate JSON report
    if (this.formats.includes('json')) {
      reports.json = await this.generateJsonReport();
    }

    // Generate HTML report
    if (this.formats.includes('html')) {
      reports.html = await this.generateHtmlReport();
    }

    // Generate Markdown report
    if (this.formats.includes('markdown')) {
      reports.markdown = await this.generateMarkdownReport();
    }

    // Generate CSV report
    if (this.formats.includes('csv')) {
      reports.csv = await this.generateCsvReport();
    }

    this.log(`Generated reports in ${Object.keys(reports).length} formats`);
    return reports;
  }

  /**
   * Generate JSON report
   */
  async generateJsonReport() {
    const report = {
      metadata: {
        generatedAt: this.reportData.generatedAt,
        sessionId: this.sessionId,
        generator: 'ComprehensiveReportGenerator',
        version: '1.0.0'
      },
      data: this.reportData
    };

    const reportPath = path.join(this.outputDir, 'json', 'comprehensive-report.json');
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    this.log(`JSON report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate HTML report
   */
  async generateHtmlReport() {
    const html = this.generateHtmlContent();

    const reportPath = path.join(this.outputDir, 'html', 'comprehensive-report.html');
    await fs.writeFile(reportPath, html);

    this.log(`HTML report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate HTML content
   */
  generateHtmlContent() {
    const summary = this.reportData.summary;
    const metrics = this.reportData.performanceMetrics;
    const errorAnalysis = this.reportData.errorAnalysis;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Comprehensive Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #007bff; }
        .status-${summary.overallStatus} { padding: 10px; border-radius: 5px; margin-bottom: 20px; text-align: center; font-weight: bold; }
        .status-excellent { background-color: #d4edda; color: #155724; }
        .status-good { background-color: #d1ecf1; color: #0c5460; }
        .status-fair { background-color: #fff3cd; color: #856404; }
        .status-needs_attention { background-color: #f8d7da; color: #721c24; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
        .metric-card { background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff; }
        .metric-card h3 { margin: 0 0 10px 0; color: #333; }
        .metric-value { font-size: 24px; font-weight: bold; color: #007bff; }
        .error-section { background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #dc3545; }
        .recommendation { background: #e9ecef; padding: 10px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #28a745; }
        .priority-high { border-left-color: #dc3545; }
        .priority-medium { border-left-color: #ffc107; }
        .priority-low { border-left-color: #28a745; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f8f9fa; }
        .success { color: #28a745; }
        .failure { color: #dc3545; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Comprehensive Test Report</h1>
            <p>Generated on ${new Date(this.reportData.generatedAt).toLocaleString()}</p>
            <p>Session ID: ${this.sessionId}</p>
        </div>

        <div class="status-${summary.overallStatus}">
            Overall Status: ${summary.overallStatus.replace('_', ' ').toUpperCase()}
        </div>

        <div class="section">
            <h2>Executive Summary</h2>
            <div class="metrics">
                <div class="metric-card">
                    <h3>Test Sessions</h3>
                    <div class="metric-value">${summary.testExecution.totalSessions}</div>
                    <p>${summary.testExecution.completedSessions} completed, ${summary.testExecution.failedSessions} failed</p>
                </div>
                <div class="metric-card">
                    <h3>Commands Executed</h3>
                    <div class="metric-value">${summary.commandPerformance.totalCommands}</div>
                    <p>${summary.commandPerformance.successRate.toFixed(1)}% success rate</p>
                </div>
                <div class="metric-card">
                    <h3>Total Errors</h3>
                    <div class="metric-value">${summary.errorSummary.totalErrors}</div>
                    <p>${summary.errorSummary.criticalErrors} critical errors</p>
                </div>
                <div class="metric-card">
                    <h3>Files Changed</h3>
                    <div class="metric-value">${summary.fileSystemSummary.totalFilesChanged}</div>
                    <p>${summary.fileSystemSummary.filesCreated} created, ${summary.fileSystemSummary.filesDeleted} deleted</p>
                </div>
            </div>
        </div>

        <div class="section">
            <h2>Performance Metrics</h2>
            <div class="metrics">
                <div class="metric-card">
                    <h3>Average Execution Time</h3>
                    <div class="metric-value">${metrics.averageExecutionTime.toFixed(0)}ms</div>
                </div>
                <div class="metric-card">
                    <h3>Average Memory Usage</h3>
                    <div class="metric-value">${(metrics.averageMemoryUsage / 1024 / 1024).toFixed(1)}MB</div>
                </div>
                <div class="metric-card">
                    <h3>Fast Commands</h3>
                    <div class="metric-value">${metrics.timeDistribution.fast}</div>
                    <p>(&lt; 1s)</p>
                </div>
                <div class="metric-card">
                    <h3>Slow Commands</h3>
                    <div class="metric-value">${metrics.timeDistribution.slow + metrics.timeDistribution.verySlow}</div>
                    <p>(&gt; 10s)</p>
                </div>
            </div>
        </div>

        <div class="section">
            <h2>Command Categories</h2>
            <table>
                <thead>
                    <tr>
                        <th>Category</th>
                        <th>Total Commands</th>
                        <th>Success Rate</th>
                        <th>Avg Time</th>
                        <th>Avg Memory</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(metrics.commandCategories).map(([category, cat]) => `
                        <tr>
                            <td>${category.replace('_', ' ')}</td>
                            <td>${cat.total}</td>
                            <td class="${cat.successRate >= 90 ? 'success' : 'failure'}">${cat.successRate.toFixed(1)}%</td>
                            <td>${cat.averageExecutionTime.toFixed(0)}ms</td>
                            <td>${(cat.averageMemoryUsage / 1024 / 1024).toFixed(1)}MB</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        ${errorAnalysis.totalErrors > 0 ? `
        <div class="section">
            <h2>Error Analysis</h2>
            <div class="error-section">
                <h3>Error Distribution</h3>
                <ul>
                    ${Object.entries(errorAnalysis.errorDistribution).map(([type, count]) => `
                        <li>${type.replace('_', ' ')}: ${count}</li>
                    `).join('')}
                </ul>
            </div>
        </div>
        ` : ''}

        <div class="section">
            <h2>Recommendations</h2>
            ${this.reportData.recommendations.map(rec => `
                <div class="recommendation priority-${rec.priority}">
                    <h4>${rec.category.replace('_', ' ').toUpperCase()} (${rec.priority.toUpperCase()})</h4>
                    <p><strong>Issue:</strong> ${rec.issue}</p>
                    <p><strong>Recommendation:</strong> ${rec.recommendation}</p>
                </div>
            `).join('')}
        </div>

        <div class="footer">
            <p>Report generated by Comprehensive Report Generator v1.0.0</p>
            <p>Session ID: ${this.sessionId}</p>
        </div>
    </div>
</body>
</html>`;
  }

  /**
   * Generate Markdown report
   */
  async generateMarkdownReport() {
    const summary = this.reportData.summary;
    const metrics = this.reportData.performanceMetrics;
    const errorAnalysis = this.reportData.errorAnalysis;

    const markdown = `# Comprehensive Test Report

**Generated on:** ${new Date(this.reportData.generatedAt).toLocaleString()}
**Session ID:** ${this.sessionId}
**Overall Status:** ${summary.overallStatus.replace('_', ' ').toUpperCase()}

## Executive Summary

- **Test Sessions:** ${summary.testExecution.totalSessions} (${summary.testExecution.completedSessions} completed, ${summary.testExecution.failedSessions} failed)
- **Commands Executed:** ${summary.commandPerformance.totalCommands} (${summary.commandPerformance.successRate.toFixed(1)}% success rate)
- **Total Errors:** ${summary.errorSummary.totalErrors} (${summary.errorSummary.criticalErrors} critical)
- **Files Changed:** ${summary.fileSystemSummary.totalFilesChanged} (${summary.fileSystemSummary.filesCreated} created, ${summary.fileSystemSummary.filesDeleted} deleted)

## Performance Metrics

| Metric | Value |
|--------|-------|
| Average Execution Time | ${metrics.averageExecutionTime.toFixed(0)}ms |
| Average Memory Usage | ${(metrics.averageMemoryUsage / 1024 / 1024).toFixed(1)}MB |
| Fast Commands (< 1s) | ${metrics.timeDistribution.fast} |
| Normal Commands (1-10s) | ${metrics.timeDistribution.normal} |
| Slow Commands (> 10s) | ${metrics.timeDistribution.slow + metrics.timeDistribution.verySlow} |

## Command Categories

| Category | Total | Success Rate | Avg Time | Avg Memory |
|----------|-------|--------------|-----------|------------|
${Object.entries(metrics.commandCategories).map(([category, cat]) =>
  `| ${category.replace('_', ' ')} | ${cat.total} | ${cat.successRate.toFixed(1)}% | ${cat.averageExecutionTime.toFixed(0)}ms | ${(cat.averageMemoryUsage / 1024 / 1024).toFixed(1)}MB |`
).join('\n')}

${errorAnalysis.totalErrors > 0 ? `
## Error Analysis

### Error Distribution
${Object.entries(errorAnalysis.errorDistribution).map(([type, count]) =>
  `- **${type.replace('_', ' ')}:** ${count}`
).join('\n')}

### Common Error Types
${errorAnalysis.commonErrors.map(error =>
  `- **${error.category}:** ${error.description} (${error.count} occurrences)`
).join('\n')}
` : ''}

## Recommendations

${this.reportData.recommendations.map(rec => `
### ${rec.category.replace('_', ' ').toUpperCase()} (${rec.priority.toUpperCase()})
- **Issue:** ${rec.issue}
- **Recommendation:** ${rec.recommendation}
`).join('\n')}

---

*Report generated by Comprehensive Report Generator v1.0.0*
*Session ID: ${this.sessionId}*
`;

    const reportPath = path.join(this.outputDir, 'markdown', 'comprehensive-report.md');
    await fs.writeFile(reportPath, markdown);

    this.log(`Markdown report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate CSV report
   */
  async generateCsvReport() {
    const csv = this.generateCsvContent();

    const reportPath = path.join(this.outputDir, 'csv', 'comprehensive-report.csv');
    await fs.writeFile(reportPath, csv);

    this.log(`CSV report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Generate CSV content
   */
  generateCsvContent() {
    const metrics = this.reportData.performanceMetrics;

    let csv = 'Session ID,Command,Args,Category,Exit Code,Execution Time,Memory Usage,Success,Timestamp\n';

    for (const command of this.reportData.commandResults) {
      csv += [
        command.sessionId,
        command.command,
        `"${command.args.join(' ')}"`,
        command.category,
        command.exitCode,
        command.executionTime || 0,
        command.memoryUsage?.delta || 0,
        command.success,
        command.timestamp
      ].join(',') + '\n';
    }

    return csv;
  }

  /**
   * Get report summary
   */
  getReportSummary() {
    return this.reportData.summary;
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics() {
    return this.reportData.performanceMetrics;
  }

  /**
   * Get error analysis
   */
  getErrorAnalysis() {
    return this.reportData.errorAnalysis;
  }

  /**
   * Get recommendations
   */
  getRecommendations() {
    return this.reportData.recommendations;
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [ComprehensiveReportGenerator] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Generate comprehensive test report with all command results
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Report generation results
 */
export async function generateComprehensiveTestReport(options = {}) {
  const generator = new ComprehensiveReportGenerator(options);
  return await generator.generate();
}