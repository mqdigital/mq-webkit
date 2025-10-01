/**
 * Represents a CLI command execution for validation.
 * Implements the CLICommand entity from the data model.
 */
export class CLICommand {
  readonly command: string;
  readonly args: string[];
  readonly executionTimestamp: Date;
  readonly exitCode: number;
  readonly stdout?: string;
  readonly stderr?: string;
  readonly executionTime?: number;
  readonly success: boolean;

  constructor(data: {
    command: string;
    args: string[];
    executionTimestamp?: Date;
    exitCode: number;
    stdout?: string;
    stderr?: string;
    executionTime?: number;
    success?: boolean;
  }) {
    // Validate required fields
    if (!data.command) {
      throw new Error('Command is required');
    }

    if (!Array.isArray(data.args)) {
      throw new Error('Args must be an array');
    }

    if (typeof data.exitCode !== 'number') {
      throw new Error('Exit code must be a number');
    }

    this.command = data.command;
    this.args = data.args;
    this.executionTimestamp = data.executionTimestamp || new Date();
    this.exitCode = data.exitCode;
    this.stdout = data.stdout;
    this.stderr = data.stderr;
    this.executionTime = data.executionTime;
    this.success = data.success !== undefined ? data.success : data.exitCode === 0;
  }

  /**
   * Get full command string
   */
  getFullCommand(): string {
    return `webkit ${this.command} ${this.args.join(' ')}`;
  }

  /**
   * Get command duration as human-readable string
   */
  getDuration(): string {
    if (!this.executionTime) {
      return 'Unknown';
    }

    if (this.executionTime < 1000) {
      return `${this.executionTime.toFixed(0)}ms`;
    } else if (this.executionTime < 60000) {
      return `${(this.executionTime / 1000).toFixed(1)}s`;
    } else {
      return `${(this.executionTime / 60000).toFixed(1)}min`;
    }
  }

  /**
   * Check if command timed out
   */
  isTimeout(): boolean {
    return this.exitCode === 124 || this.stderr?.includes('timeout') || false;
  }

  /**
   * Get error summary
   */
  getErrorSummary(): string {
    if (this.success) {
      return 'Success';
    }

    if (this.isTimeout()) {
      return 'Command timed out';
    }

    if (this.stderr) {
      const firstLine = this.stderr.split('\n')[0];
      return firstLine.length > 100 ? firstLine.substring(0, 100) + '...' : firstLine;
    }

    return `Failed with exit code ${this.exitCode}`;
  }

  /**
   * Check if output contains specific text
   */
  outputContains(text: string): boolean {
    const combinedOutput = (this.stdout || '') + (this.stderr || '');
    return combinedOutput.toLowerCase().includes(text.toLowerCase());
  }

  /**
   * Check if this is a dependency error
   */
  isDependencyError(): boolean {
    return this.outputContains('dependency') ||
           this.outputContains('incompatible') ||
           this.outputContains('package.json');
  }

  /**
   * Check if this is a permission error
   */
  isPermissionError(): boolean {
    return this.outputContains('permission') ||
           this.outputContains('denied') ||
           this.outputContains('eacces') ||
           this.exitCode === 126;
  }

  /**
   * Check if this is a file not found error
   */
  isFileNotFoundError(): boolean {
    return this.outputContains('not found') ||
           this.outputContains('enoent') ||
           this.exitCode === 127;
  }

  /**
   * Create new CLICommand with different exit code
   */
  withExitCode(exitCode: number): CLICommand {
    return new CLICommand({
      ...this,
      exitCode,
      success: exitCode === 0
    });
  }

  /**
   * Get user-friendly status
   */
  getStatus(): string {
    if (this.success) {
      return '✅ Success';
    }

    if (this.isTimeout()) {
      return '⏰ Timeout';
    }

    if (this.isPermissionError()) {
      return '🔒 Permission Error';
    }

    if (this.isFileNotFoundError()) {
      return '❓ Not Found';
    }

    if (this.isDependencyError()) {
      return '📦 Dependency Error';
    }

    return '❌ Failed';
  }

  /**
   * Get relevant output lines
   */
  getRelevantOutput(maxLines: number = 5): string[] {
    const output = this.stderr || this.stdout || '';
    const lines = output.split('\n').filter(line => line.trim());

    // Filter out common noise
    const filteredLines = lines.filter(line =>
      !line.includes('npm WARN') &&
      !line.includes('npm notice') &&
      !line.includes('added') &&
      !line.includes('audited') &&
      !line.includes('found 0 vulnerabilities')
    );

    return filteredLines.slice(0, maxLines);
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      command: this.command,
      args: this.args,
      executionTimestamp: this.executionTimestamp.toISOString(),
      exitCode: this.exitCode,
      stdout: this.stdout,
      stderr: this.stderr,
      executionTime: this.executionTime,
      success: this.success
    };
  }

  /**
   * Create CLICommand from JSON
   */
  static fromJSON(json: any): CLICommand {
    return new CLICommand({
      command: json.command,
      args: json.args || [],
      executionTimestamp: new Date(json.executionTimestamp),
      exitCode: json.exitCode,
      stdout: json.stdout,
      stderr: json.stderr,
      executionTime: json.executionTime,
      success: json.success
    });
  }

  /**
   * Create successful command
   */
  static success(
    command: string,
    args: string[],
    stdout?: string,
    executionTime?: number
  ): CLICommand {
    return new CLICommand({
      command,
      args,
      exitCode: 0,
      stdout,
      executionTime,
      success: true
    });
  }

  /**
   * Create failed command
   */
  static failed(
    command: string,
    args: string[],
    exitCode: number,
    stderr?: string,
    executionTime?: number
  ): CLICommand {
    return new CLICommand({
      command,
      args,
      exitCode,
      stderr,
      executionTime,
      success: false
    });
  }

  /**
   * Create from child process result
   */
  static fromChildProcess(
    command: string,
    args: string[],
    result: {
      exitCode: number;
      stdout?: string;
      stderr?: string;
      executionTime?: number;
    }
  ): CLICommand {
    return new CLICommand({
      command,
      args,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      executionTime: result.executionTime,
      success: result.exitCode === 0
    });
  }

  /**
   * Create init command
   */
  static init(args: string[] = []): CLICommand {
    return new CLICommand({
      command: 'init',
      args,
      exitCode: 0,
      success: true
    });
  }

  /**
   * Create bootstrap command
   */
  static bootstrap(args: string[] = []): CLICommand {
    return new CLICommand({
      command: 'bootstrap',
      args,
      exitCode: 0,
      success: true
    });
  }

  /**
   * Create template command
   */
  static template(args: string[] = []): CLICommand {
    return new CLICommand({
      command: 'template',
      args,
      exitCode: 0,
      success: true
    });
  }

  /**
   * Create module command
   */
  static module(args: string[] = []): CLICommand {
    return new CLICommand({
      command: 'module',
      args,
      exitCode: 0,
      success: true
    });
  }

  /**
   * Create build command
   */
  static build(args: string[] = []): CLICommand {
    return new CLICommand({
      command: 'build',
      args,
      exitCode: 0,
      success: true
    });
  }

  /**
   * Create dev command
   */
  static dev(args: string[] = []): CLICommand {
    return new CLICommand({
      command: 'dev',
      args,
      exitCode: 0,
      success: true
    });
  }
}