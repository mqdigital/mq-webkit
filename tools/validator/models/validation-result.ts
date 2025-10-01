import { CLICommand } from './cli-command';
import { TestProject } from './test-project';
import { ValidationFinding } from './validation-finding';

/**
 * Represents the result of validating CLI functionality.
 * Implements the ValidationResult entity from the data model.
 */
export class ValidationResult {
  readonly validationId: string;
  readonly testProject: TestProject;
  readonly commandsExecuted: CLICommand[];
  readonly overallSuccess: boolean;
  readonly validationTimestamp: Date;
  readonly findings: ValidationFinding[];
  readonly recommendations: string[];

  constructor(data: {
    validationId?: string;
    testProject: TestProject;
    commandsExecuted: CLICommand[];
    overallSuccess: boolean;
    validationTimestamp?: Date;
    findings?: ValidationFinding[];
    recommendations?: string[];
  }) {
    // Validate required fields
    if (!data.testProject) {
      throw new Error('Test project is required');
    }

    if (!data.commandsExecuted || !Array.isArray(data.commandsExecuted)) {
      throw new Error('Commands executed must be an array');
    }

    if (typeof data.overallSuccess !== 'boolean') {
      throw new Error('Overall success must be a boolean');
    }

    this.validationId = data.validationId || this.generateId();
    this.testProject = data.testProject;
    this.commandsExecuted = data.commandsExecuted;
    this.overallSuccess = data.overallSuccess;
    this.validationTimestamp = data.validationTimestamp || new Date();
    this.findings = data.findings || [];
    this.recommendations = data.recommendations || [];
  }

  /**
   * Create a new ValidationResult with updated findings
   */
  withFindings(findings: ValidationFinding[]): ValidationResult {
    return new ValidationResult({
      ...this,
      findings,
      overallSuccess: this.calculateOverallSuccess(findings)
    });
  }

  /**
   * Add a finding
   */
  withFinding(finding: ValidationFinding): ValidationResult {
    return new ValidationResult({
      ...this,
      findings: [...this.findings, finding],
      overallSuccess: this.calculateOverallSuccess([...this.findings, finding])
    });
  }

  /**
   * Add a recommendation
   */
  withRecommendation(recommendation: string): ValidationResult {
    return new ValidationResult({
      ...this,
      recommendations: [...this.recommendations, recommendation]
    });
  }

  /**
   * Add a command execution
   */
  withCommand(command: CLICommand): ValidationResult {
    return new ValidationResult({
      ...this,
      commandsExecuted: [...this.commandsExecuted, command]
    });
  }

  /**
   * Add multiple command executions
   */
  withCommands(commands: CLICommand[]): ValidationResult {
    return new ValidationResult({
      ...this,
      commandsExecuted: [...this.commandsExecuted, ...commands]
    });
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `validation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Calculate overall success based on findings
   */
  private calculateOverallSuccess(findings: ValidationFinding[]): boolean {
    const criticalFindings = findings.filter(f => f.severity === 'critical');
    return criticalFindings.length === 0;
  }

  /**
   * Get JSON representation for updates
   */
  toJSON(): any {
    return {
      validationId: this.validationId,
      testProject: this.testProject,
      commandsExecuted: this.commandsExecuted,
      overallSuccess: this.overallSuccess,
      validationTimestamp: this.validationTimestamp,
      findings: this.findings,
      recommendations: this.recommendations
    };
  }

  /**
   * Get findings by severity
   */
  getFindingsBySeverity(severity: 'critical' | 'major' | 'minor' | 'info'): ValidationFinding[] {
    return this.findings.filter(f => f.severity === severity);
  }

  /**
   * Get findings by category
   */
  getFindingsByCategory(category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime'): ValidationFinding[] {
    return this.findings.filter(f => f.category === category);
  }

  /**
   * Get failed commands
   */
  getFailedCommands(): CLICommand[] {
    return this.commandsExecuted.filter(c => !c.success);
  }

  /**
   * Get successful commands
   */
  getSuccessfulCommands(): CLICommand[] {
    return this.commandsExecuted.filter(c => c.success);
  }

  /**
   * Get total execution time
   */
  getTotalExecutionTime(): number {
    return this.commandsExecuted.reduce((total, cmd) => total + (cmd.executionTime || 0), 0);
  }

  /**
   * Get command success rate
   */
  getCommandSuccessRate(): number {
    if (this.commandsExecuted.length === 0) {
      return 0;
    }
    return (this.getSuccessfulCommands().length / this.commandsExecuted.length) * 100;
  }

  /**
   * Check if validation passed specific criteria
   */
  hasCriteriaPassed(criteria: {
    projectCreated?: boolean;
    blogModuleInstalled?: boolean;
    pagesCreated?: boolean;
    buildSuccessful?: boolean;
  }): boolean {
    if (criteria.projectCreated && !this.testProject.isValid()) {
      return false;
    }

    if (criteria.blogModuleInstalled && !this.testProject.hasBlogModule()) {
      return false;
    }

    if (criteria.pagesCreated && this.testProject.pages.length < 3) {
      return false;
    }

    if (criteria.buildSuccessful && !this.testProject.buildSuccessful()) {
      return false;
    }

    return true;
  }

  /**
   * Generate summary statistics
   */
  getSummary(): {
    totalCommands: number;
    successfulCommands: number;
    failedCommands: number;
    totalFindings: number;
    criticalFindings: number;
    majorFindings: number;
    minorFindings: number;
    infoFindings: number;
    totalExecutionTime: number;
    successRate: number;
  } {
    return {
      totalCommands: this.commandsExecuted.length,
      successfulCommands: this.getSuccessfulCommands().length,
      failedCommands: this.getFailedCommands().length,
      totalFindings: this.findings.length,
      criticalFindings: this.getFindingsBySeverity('critical').length,
      majorFindings: this.getFindingsBySeverity('major').length,
      minorFindings: this.getFindingsBySeverity('minor').length,
      infoFindings: this.getFindingsBySeverity('info').length,
      totalExecutionTime: this.getTotalExecutionTime(),
      successRate: this.getCommandSuccessRate()
    };
  }

  /**
   * Generate human-readable report
   */
  generateReport(): string {
    const summary = this.getSummary();
    const timestamp = this.validationTimestamp.toLocaleString();

    let report = `🔍 WebKit CLI Validation Report
=====================================
Validation ID: ${this.validationId}
Timestamp: ${timestamp}
Overall Success: ${this.overallSuccess ? '✅ PASSED' : '❌ FAILED'}

📊 Summary:
  Total Commands: ${summary.totalCommands}
  Successful: ${summary.successfulCommands}
  Failed: ${summary.failedCommands}
  Success Rate: ${summary.successRate.toFixed(1)}%

  Total Findings: ${summary.totalFindings}
  Critical: ${summary.criticalFindings}
  Major: ${summary.majorFindings}
  Minor: ${summary.minorFindings}
  Info: ${summary.infoFindings}

  Total Execution Time: ${summary.totalExecutionTime.toFixed(2)}ms

`;

    // Add findings
    if (this.findings.length > 0) {
      report += '🔍 Findings:\n';
      for (const finding of this.findings) {
        const emoji = {
          critical: '🚨',
          major: '⚠️',
          minor: 'ℹ️',
          info: 'ℹ️'
        }[finding.severity];

        report += `  ${emoji} ${finding.title} (${finding.severity})\n`;
        report += `     ${finding.description}\n`;
        if (finding.suggestedFix) {
          report += `     Fix: ${finding.suggestedFix}\n`;
        }
        report += '\n';
      }
    }

    // Add recommendations
    if (this.recommendations.length > 0) {
      report += '💡 Recommendations:\n';
      for (const rec of this.recommendations) {
        report += `  • ${rec}\n`;
      }
      report += '\n';
    }

    // Add command execution details
    report += '💻 Commands Executed:\n';
    for (const cmd of this.commandsExecuted) {
      const status = cmd.success ? '✅' : '❌';
      report += `  ${status} ${cmd.command} ${cmd.args.join(' ')} (${cmd.executionTime || 0}ms)\n`;
    }

    return report;
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      validationId: this.validationId,
      testProject: this.testProject.toJSON(),
      commandsExecuted: this.commandsExecuted.map(c => c.toJSON()),
      overallSuccess: this.overallSuccess,
      validationTimestamp: this.validationTimestamp.toISOString(),
      findings: this.findings.map(f => f.toJSON()),
      recommendations: this.recommendations
    };
  }

  /**
   * Create ValidationResult from JSON
   */
  static fromJSON(json: any): ValidationResult {
    return new ValidationResult({
      validationId: json.validationId,
      testProject: TestProject.fromJSON(json.testProject),
      commandsExecuted: json.commandsExecuted?.map((c: any) => CLICommand.fromJSON(c)) || [],
      overallSuccess: json.overallSuccess,
      validationTimestamp: new Date(json.validationTimestamp),
      findings: json.findings?.map((f: any) => ValidationFinding.fromJSON(f)) || [],
      recommendations: json.recommendations || []
    });
  }

  /**
   * Create initial validation result
   */
  static createInitial(testProject: TestProject): ValidationResult {
    return new ValidationResult({
      testProject,
      commandsExecuted: [],
      overallSuccess: true,
      findings: [],
      recommendations: []
    });
  }

  /**
   * Create failed validation result
   */
  static createFailed(testProject: TestProject, reason: string): ValidationResult {
    const finding = new ValidationFinding({
      category: 'cli_command',
      severity: 'critical',
      title: 'Validation failed',
      description: reason,
      reproductionSteps: ['Run validation workflow'],
      expectedBehavior: 'Validation should complete successfully',
      actualBehavior: reason
    });

    return new ValidationResult({
      testProject,
      commandsExecuted: [],
      overallSuccess: false,
      findings: [finding],
      recommendations: [`Address the critical issue: ${reason}`]
    });
  }
}