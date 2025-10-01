/**
 * Represents an individual issue found during validation.
 * Implements the ValidationFinding entity from the data model.
 */
export class ValidationFinding {
  readonly findingId: string;
  readonly severity: 'critical' | 'major' | 'minor' | 'info';
  readonly category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime';
  readonly title: string;
  readonly description: string;
  readonly reproductionSteps: string[];
  readonly expectedBehavior: string;
  readonly actualBehavior: string;
  readonly suggestedFix?: string;

  constructor(data: {
    severity: 'critical' | 'major' | 'minor' | 'info';
    category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime';
    title: string;
    description: string;
    reproductionSteps: string[];
    expectedBehavior: string;
    actualBehavior: string;
    suggestedFix?: string;
    findingId?: string;
  }) {
    // Validate required fields
    if (!data.severity) {
      throw new Error('Severity is required');
    }

    if (!data.category) {
      throw new Error('Category is required');
    }

    if (!data.title || data.title.length === 0) {
      throw new Error('Title is required');
    }

    if (!data.description || data.description.length === 0) {
      throw new Error('Description is required');
    }

    if (!data.reproductionSteps || data.reproductionSteps.length === 0) {
      throw new Error('At least one reproduction step is required');
    }

    if (!data.expectedBehavior || data.expectedBehavior.length === 0) {
      throw new Error('Expected behavior is required');
    }

    if (!data.actualBehavior || data.actualBehavior.length === 0) {
      throw new Error('Actual behavior is required');
    }

    this.findingId = data.findingId || this.generateId();
    this.severity = data.severity;
    this.category = data.category;
    this.title = data.title;
    this.description = data.description;
    this.reproductionSteps = data.reproductionSteps;
    this.expectedBehavior = data.expectedBehavior;
    this.actualBehavior = data.actualBehavior;
    this.suggestedFix = data.suggestedFix;
  }

  /**
   * Create a new ValidationFinding with suggested fix
   */
  withSuggestedFix(suggestedFix: string): ValidationFinding {
    return new ValidationFinding({ ...this, suggestedFix });
  }

  /**
   * Check if finding is critical
   */
  isCritical(): boolean {
    return this.severity === 'critical';
  }

  /**
   * Check if finding blocks validation success
   */
  blocksSuccess(): boolean {
    return this.severity === 'critical' || this.severity === 'major';
  }

  /**
   * Get impact level description
   */
  getImpactDescription(): string {
    switch (this.severity) {
      case 'critical':
        return 'Blocks complete functionality - must be fixed for CLI to work';
      case 'major':
        return 'Significantly impacts user experience - should be fixed';
      case 'minor':
        return 'Small issue that doesn\'t block functionality';
      case 'info':
        return 'Informational finding - no action required';
      default:
        return 'Unknown impact level';
    }
  }

  /**
   * Get user-friendly reproduction steps
   */
  getReproductionSteps(): string {
    return this.reproductionSteps.map((step, index) => `${index + 1}. ${step}`).join('\n');
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `finding-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      findingId: this.findingId,
      severity: this.severity,
      category: this.category,
      title: this.title,
      description: this.description,
      reproductionSteps: this.reproductionSteps,
      expectedBehavior: this.expectedBehavior,
      actualBehavior: this.actualBehavior,
      suggestedFix: this.suggestedFix
    };
  }

  /**
   * Create ValidationFinding from JSON
   */
  static fromJSON(json: any): ValidationFinding {
    return new ValidationFinding({
      findingId: json.findingId,
      severity: json.severity,
      category: json.category,
      title: json.title,
      description: json.description,
      reproductionSteps: json.reproductionSteps || [],
      expectedBehavior: json.expectedBehavior,
      actualBehavior: json.actualBehavior,
      suggestedFix: json.suggestedFix
    });
  }

  /**
   * Create critical finding
   */
  static critical(
    category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime',
    title: string,
    description: string,
    reproductionSteps: string[],
    expectedBehavior: string,
    actualBehavior: string
  ): ValidationFinding {
    return new ValidationFinding({
      severity: 'critical',
      category,
      title,
      description,
      reproductionSteps,
      expectedBehavior,
      actualBehavior
    });
  }

  /**
   * Create major finding
   */
  static major(
    category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime',
    title: string,
    description: string,
    reproductionSteps: string[],
    expectedBehavior: string,
    actualBehavior: string
  ): ValidationFinding {
    return new ValidationFinding({
      severity: 'major',
      category,
      title,
      description,
      reproductionSteps,
      expectedBehavior,
      actualBehavior
    });
  }

  /**
   * Create minor finding
   */
  static minor(
    category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime',
    title: string,
    description: string,
    reproductionSteps: string[],
    expectedBehavior: string,
    actualBehavior: string
  ): ValidationFinding {
    return new ValidationFinding({
      severity: 'minor',
      category,
      title,
      description,
      reproductionSteps,
      expectedBehavior,
      actualBehavior
    });
  }

  /**
   * Create info finding
   */
  static info(
    category: 'cli_command' | 'dependency' | 'template' | 'module' | 'build' | 'runtime',
    title: string,
    description: string,
    reproductionSteps: string[],
    expectedBehavior: string,
    actualBehavior: string
  ): ValidationFinding {
    return new ValidationFinding({
      severity: 'info',
      category,
      title,
      description,
      reproductionSteps,
      expectedBehavior,
      actualBehavior
    });
  }

  /**
   * Create from command failure
   */
  static fromCommandFailure(
    command: string,
    args: string[],
    exitCode: number,
    stderr: string
  ): ValidationFinding {
    return ValidationFinding.critical(
      'cli_command',
      `Command failed: ${command} ${args.join(' ')}`,
      `Command execution failed with exit code ${exitCode}`,
      [`Run: ${command} ${args.join(' ')}`],
      'Command should execute successfully',
      `Command failed with exit code ${exitCode}: ${stderr}`
    );
  }

  /**
   * Create from missing file
   */
  static fromMissingFile(
    filePath: string,
    context: string
  ): ValidationFinding {
    return ValidationFinding.major(
      'file_system',
      `Missing required file: ${filePath}`,
      `Required file not found at ${filePath}`,
      [`Check for file at: ${filePath}`],
      `File should exist at ${filePath}`,
      `File not found: ${filePath}`
    );
  }

  /**
   * Create from missing module
   */
  static fromMissingModule(
    moduleName: string,
    context: string
  ): ValidationFinding {
    return ValidationFinding.major(
      'module',
      `Module not installed: ${moduleName}`,
      `Required module '${moduleName}' is not installed`,
      [`Install ${moduleName} module`],
      `Module should be installed and available`,
      `Module '${moduleName}' not found`
    );
  }

  /**
   * Create from build failure
   */
  static fromBuildFailure(
    buildCommand: string,
    errorMessage: string
  ): ValidationFinding {
    return ValidationFinding.critical(
      'build',
      'Build failed',
      `Project build failed: ${errorMessage}`,
      [`Run build command: ${buildCommand}`],
      'Project should build successfully',
      `Build failed: ${errorMessage}`
    );
  }

  /**
   * Create from dependency issue
   */
  static fromDependencyIssue(
    dependency: string,
    issue: string
  ): ValidationFinding {
    return ValidationFinding.major(
      'dependency',
      `Dependency issue: ${dependency}`,
      `Issue with dependency '${dependency}': ${issue}`,
      [`Check dependency: ${dependency}`],
      'Dependencies should be compatible and properly installed',
      `Dependency issue: ${issue}`
    );
  }
}