import { ValidationService } from './services/validation-service';
import { CommandExecutor } from './services/command-executor';
import { ValidationResult } from './models/validation-result';

/**
 * Main orchestrator for WebKit CLI validation.
 * Coordinates all validation components and provides a unified interface.
 */
export class ValidationOrchestrator {
  private validationService: ValidationService;
  private commandExecutor: CommandExecutor;
  private validationId: string;
  private startTime: Date;

  constructor(testDir: string = 'test-websites') {
    this.validationService = new ValidationService(testDir);
    this.commandExecutor = new CommandExecutor();
    this.validationId = this.generateId();
    this.startTime = new Date();
  }

  /**
   * Run complete validation workflow
   */
  async runCompleteValidation(options: {
    projectName?: string;
    quickTest?: boolean;
    generateReport?: boolean;
    outputFormat?: 'json' | 'console' | 'both';
  } = {}): Promise<{
    result: ValidationResult;
    report?: string;
    executionTime: number;
  }> {
    console.log('🚀 Starting WebKit CLI Validation...');
    console.log(`📋 Validation ID: ${this.validationId}`);
    console.log(`📁 Test Directory: ${this.validationService['testDir']}`);

    try {
      let result: ValidationResult;

      if (options.quickTest) {
        // Quick validation
        console.log('⚡ Running quick validation...');
        const quickResult = await this.validationService.quickValidation();

        if (!quickResult.success) {
          result = ValidationResult.createFailed(
            { projectName: 'quick-test', projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'failed', buildStatus: 'not_built' } as any,
            quickResult.message
          );
        } else {
          result = await this.validationService.validateCompleteWorkflow(options.projectName);
        }
      } else {
        // Full validation
        result = await this.validationService.validateCompleteWorkflow(options.projectName);
      }

      const executionTime = Date.now() - this.startTime.getTime();
      let report: string | undefined;

      // Generate report if requested
      if (options.generateReport || options.outputFormat === 'console' || options.outputFormat === 'both') {
        report = this.generateValidationReport(result, executionTime);
      }

      // Output results based on format preference
      if (options.outputFormat === 'json' || options.outputFormat === 'both') {
        console.log('\n📄 JSON Results:');
        console.log(JSON.stringify(result.toJSON(), null, 2));
      }

      if (options.outputFormat === 'console' || options.outputFormat === 'both' || !options.outputFormat) {
        console.log('\n📊 Validation Results:');
        console.log(report || result.generateReport());
      }

      return {
        result,
        report,
        executionTime
      };

    } catch (error) {
      const executionTime = Date.now() - this.startTime.getTime();
      console.error('❌ Validation failed:', error);

      // Create failed result
      const failedResult = ValidationResult.createFailed(
        { projectName: 'validation-failed', projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'failed', buildStatus: 'not_built' } as any,
        error instanceof Error ? error.message : 'Unknown error'
      );

      return {
        result: failedResult,
        executionTime
      };
    } finally {
      // Cleanup
      await this.cleanup();
    }
  }

  /**
   * Run specific validation tests
   */
  async runSpecificValidation(test: 'init' | 'bootstrap' | 'template' | 'module' | 'build' | 'pages', options: {
    projectName?: string;
    outputFormat?: 'json' | 'console' | 'both';
  } = {}): Promise<{
    result: ValidationResult;
    executionTime: number;
  }> {
    console.log(`🎯 Running specific validation: ${test}`);
    console.log(`📋 Validation ID: ${this.validationId}`);

    const startTime = Date.now();
    try {
      let result: ValidationResult;

      switch (test) {
        case 'init':
          result = await this.validateInitCommand(options.projectName);
          break;
        case 'bootstrap':
          result = await this.validateBootstrapCommand(options.projectName);
          break;
        case 'template':
          result = await this.validateTemplateCommand();
          break;
        case 'module':
          result = await this.validateModuleCommand(options.projectName);
          break;
        case 'build':
          result = await this.validateBuildCommand(options.projectName);
          break;
        case 'pages':
          result = await this.validatePageCreation(options.projectName);
          break;
        default:
          throw new Error(`Unknown validation test: ${test}`);
      }

      const executionTime = Date.now() - startTime;

      // Output results
      if (options.outputFormat === 'json' || options.outputFormat === 'both') {
        console.log('\n📄 JSON Results:');
        console.log(JSON.stringify(result.toJSON(), null, 2));
      }

      if (options.outputFormat === 'console' || options.outputFormat === 'both' || !options.outputFormat) {
        console.log('\n📊 Validation Results:');
        console.log(result.generateReport());
      }

      return {
        result,
        executionTime
      };

    } catch (error) {
      const executionTime = Date.now() - startTime;
      console.error(`❌ ${test} validation failed:`, error);

      const failedResult = ValidationResult.createFailed(
        { projectName: `${test}-failed`, projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'failed', buildStatus: 'not_built' } as any,
        error instanceof Error ? error.message : 'Unknown error'
      );

      return {
        result: failedResult,
        executionTime
      };
    }
  }

  /**
   * Validate init command specifically
   */
  private async validateInitCommand(projectName?: string): Promise<ValidationResult> {
    const nameToUse = projectName || `test-init-${Date.now()}`;
    const command = await this.commandExecutor.executeWebKitCommand('init', [nameToUse, '--template', 'base']);

    // Create basic result
    const testProject = { projectName: nameToUse, projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'created', buildStatus: 'not_built' } as any;
    let result = ValidationResult.createInitial(testProject).withCommand(command);

    if (!command.success) {
      const finding = ValidationFinding.fromCommandFailure(
        'init',
        [nameToUse, '--template', 'base'],
        command.exitCode,
        command.stderr || 'Init command failed'
      );
      result = result.withFinding(finding);
    }

    return result;
  }

  /**
   * Validate bootstrap command specifically
   */
  private async validateBootstrapCommand(projectName?: string): Promise<ValidationResult> {
    const nameToUse = projectName || `test-bootstrap-${Date.now()}`;
    const command = await this.commandExecutor.executeWebKitCommand('bootstrap', [nameToUse, '--template', 'base', '--non-interactive']);

    const testProject = { projectName: nameToUse, projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'created', buildStatus: 'not_built' } as any;
    let result = ValidationResult.createInitial(testProject).withCommand(command);

    if (!command.success) {
      const finding = ValidationFinding.fromCommandFailure(
        'bootstrap',
        [nameToUse, '--template', 'base', '--non-interactive'],
        command.exitCode,
        command.stderr || 'Bootstrap command failed'
      );
      result = result.withFinding(finding);
    }

    return result;
  }

  /**
   * Validate template command specifically
   */
  private async validateTemplateCommand(): Promise<ValidationResult> {
    const command = await this.commandExecutor.executeWebKitCommand('template', ['list']);

    const testProject = { projectName: 'template-test', projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'created', buildStatus: 'not_built' } as any;
    let result = ValidationResult.createInitial(testProject).withCommand(command);

    if (!command.success) {
      const finding = ValidationFinding.fromCommandFailure(
        'template',
        ['list'],
        command.exitCode,
        command.stderr || 'Template list command failed'
      );
      result = result.withFinding(finding);
    } else {
      // Check if expected templates are listed
      const expectedTemplates = ['base', 'cms', 'modern'];
      const output = (command.stdout || '').toLowerCase();

      for (const template of expectedTemplates) {
        if (!output.includes(template)) {
          const finding = ValidationFinding.minor(
            'cli_command',
            `Template missing from list: ${template}`,
            `Expected template '${template}' not found in template list`,
            ['webkit template list'],
            'All templates should be listed',
            `Template '${template}' not found in output`
          );
          result = result.withFinding(finding);
        }
      }
    }

    return result;
  }

  /**
   * Validate module command specifically
   */
  private async validateModuleCommand(projectName?: string): Promise<ValidationResult> {
    const nameToUse = projectName || `test-module-${Date.now()}`;
    const command = await this.commandExecutor.executeWebKitCommand('module', ['install', 'blog'], {
      cwd: `test-websites/${nameToUse}`
    });

    const testProject = { projectName: nameToUse, projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'created', buildStatus: 'not_built' } as any;
    let result = ValidationResult.createInitial(testProject).withCommand(command);

    if (!command.success) {
      const finding = ValidationFinding.major(
        'module',
        'Module installation failed',
        `Failed to install blog module: ${command.stderr || 'Unknown error'}`,
        ['webkit module install blog'],
        'Module should install successfully',
        'Module installation failed'
      );
      result = result.withFinding(finding);
    }

    return result;
  }

  /**
   * Validate build command specifically
   */
  private async validateBuildCommand(projectName?: string): Promise<ValidationResult> {
    const nameToUse = projectName || `test-build-${Date.now()}`;
    const command = await this.commandExecutor.executePackageManagerCommand('run', ['build'], 'npm', {
      cwd: `test-websites/${nameToUse}`
    });

    const testProject = { projectName: nameToUse, projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'created', buildStatus: command.success ? 'success' : 'failed' } as any;
    let result = ValidationResult.createInitial(testProject).withCommand(command);

    if (!command.success) {
      const finding = ValidationFinding.fromBuildFailure(
        'npm run build',
        command.stderr || 'Build failed'
      );
      result = result.withFinding(finding);
    }

    return result;
  }

  /**
   * Validate page creation specifically
   */
  private async validatePageCreation(projectName?: string): Promise<ValidationResult> {
    const nameToUse = projectName || `test-pages-${Date.now()}`;
    const commands = [
      this.commandExecutor.executeWebKitCommand('page', ['create', 'home'], { cwd: `test-websites/${nameToUse}` }),
      this.commandExecutor.executeWebKitCommand('page', ['create', 'about'], { cwd: `test-websites/${nameToUse}` }),
      this.commandExecutor.executeWebKitCommand('page', ['create', 'contact'], { cwd: `test-websites/${nameToUse}` })
    ];

    const results = await Promise.all(commands);
    const testProject = { projectName: nameToUse, projectPath: '', templateName: 'base', templateId: '', creationTimestamp: new Date(), status: 'created', buildStatus: 'not_built' } as any;
    let validationResult = ValidationResult.createInitial(testProject);

    for (const command of results) {
      validationResult = validationResult.withCommand(command);

      if (!command.success) {
        const finding = ValidationFinding.major(
          'cli_command',
          'Page creation failed',
          `Failed to create page: ${command.stderr || 'Unknown error'}`,
          ['webkit page create <page-name>'],
          'Page should be created successfully',
          'Page creation failed'
        );
        validationResult = validationResult.withFinding(finding);
      }
    }

    return validationResult;
  }

  /**
   * Generate comprehensive validation report
   */
  private generateValidationReport(result: ValidationResult, executionTime: number): string {
    const timestamp = new Date().toLocaleString();
    const summary = result.getSummary();

    let report = `
╔══════════════════════════════════════════════════════════════════════════════╗
║                          WEBKIT CLI VALIDATION REPORT                          ║
╠══════════════════════════════════════════════════════════════════════════════╣
║ Validation ID: ${this.validationId.padEnd(56)} ║
║ Timestamp: ${timestamp.padEnd(56)} ║
║ Execution Time: ${executionTime.toFixed(0).padEnd(2)}ms${' '.padEnd(40)} ║
║ Overall Result: ${result.overallSuccess ? '✅ PASSED' : '❌ FAILED'.padEnd(46)} ║
╚══════════════════════════════════════════════════════════════════════════════╝

📊 EXECUTION SUMMARY:
  Total Commands: ${summary.totalCommands}
  Successful: ${summary.successfulCommands}
  Failed: ${summary.failedCommands}
  Success Rate: ${summary.successRate.toFixed(1)}%
  Total Execution Time: ${summary.totalExecutionTime.toFixed(0)}ms

🔍 FINDINGS SUMMARY:
  Total Findings: ${summary.totalFindings}
  Critical: ${summary.criticalFindings}
  Major: ${summary.majorFindings}
  Minor: ${summary.minorFindings}
  Info: ${summary.infoFindings}
`;

    // Add detailed findings
    if (result.findings.length > 0) {
      report += '\n📋 DETAILED FINDINGS:\n';
      for (const finding of result.findings) {
        const emoji = {
          critical: '🚨',
          major: '⚠️',
          minor: 'ℹ️',
          info: 'ℹ️'
        }[finding.severity];

        report += `\n  ${emoji} ${finding.title} (${finding.severity.toUpperCase()})`;
        report += `\n     Description: ${finding.description}`;
        report += `\n     Category: ${finding.category}`;

        if (finding.suggestedFix) {
          report += `\n     Suggested Fix: ${finding.suggestedFix}`;
        }

        report += '\n     Reproduction Steps:';
        finding.reproductionSteps.forEach((step, index) => {
          report += `\n       ${index + 1}. ${step}`;
        });

        report += '\n';
      }
    }

    // Add command execution details
    if (result.commandsExecuted.length > 0) {
      report += '\n💻 COMMAND EXECUTION:\n';
      for (const cmd of result.commandsExecuted) {
        const status = cmd.getStatus();
        const duration = cmd.executionTime ? ` (${cmd.executionTime.toFixed(0)}ms)` : '';
        report += `\n  ${status} webkit ${cmd.command} ${cmd.args.join(' ')}${duration}`;

        if (!cmd.success && cmd.stderr) {
          const errorPreview = cmd.stderr.length > 100 ? cmd.stderr.substring(0, 100) + '...' : cmd.stderr;
          report += `\n     Error: ${errorPreview}`;
        }
      }
    }

    // Add recommendations
    if (result.recommendations.length > 0) {
      report += '\n💡 RECOMMENDATIONS:\n';
      for (const rec of result.recommendations) {
        report += `\n  • ${rec}`;
      }
    }

    report += '\n' + '='.repeat(80) + '\n';

    return report;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `orchestrator-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get validation ID
   */
  getValidationId(): string {
    return this.validationId;
  }

  /**
   * Cleanup resources
   */
  private async cleanup(): Promise<void> {
    try {
      await this.validationService.cleanup();
      await this.commandExecutor.cleanup();
      console.log(`🧹 Cleanup completed for validation ${this.validationId}`);
    } catch (error) {
      console.warn('⚠️ Cleanup completed with errors:', error);
    }
  }
}