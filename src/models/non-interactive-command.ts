import { NonInteractiveCommand as NonInteractiveCommandType, CommandParameterValue } from '../cli/enhanced/enhanced-cli-types.js';

export class NonInteractiveCommandModel implements NonInteractiveCommandType {
  public readonly command: string;
  public parameters: CommandParameterValue[];
  public executionMode: 'strict' | 'fallback';
  public timeout?: number;

  constructor(data: NonInteractiveCommandType) {
    this.command = data.command;
    this.parameters = data.parameters.map(param => ({ ...param }));
    this.executionMode = data.executionMode;
    this.timeout = data.timeout;
  }

  /**
   * Get parameter value by ID
   */
  getParameterValue(parameterId: string): any {
    const param = this.parameters.find(p => p.parameterId === parameterId);
    return param ? param.value : undefined;
  }

  /**
   * Check if parameter exists
   */
  hasParameter(parameterId: string): boolean {
    return this.parameters.some(p => p.parameterId === parameterId);
  }

  /**
   * Add a parameter
   */
  addParameter(parameter: CommandParameterValue): void {
    // Remove existing parameter with same ID
    this.parameters = this.parameters.filter(p => p.parameterId !== parameter.parameterId);
    this.parameters.push({ ...parameter });
  }

  /**
   * Remove a parameter
   */
  removeParameter(parameterId: string): boolean {
    const initialLength = this.parameters.length;
    this.parameters = this.parameters.filter(p => p.parameterId !== parameterId);
    return this.parameters.length < initialLength;
  }

  /**
   * Get all parameters
   */
  getParameters(): CommandParameterValue[] {
    return [...this.parameters];
  }

  /**
   * Get parameters by source
   */
  getParametersBySource(source: 'flag' | 'env' | 'config'): CommandParameterValue[] {
    return this.parameters.filter(p => p.source === source);
  }

  /**
   * Check if command has timeout
   */
  hasTimeout(): boolean {
    return this.timeout !== undefined;
  }

  /**
   * Get timeout duration
   */
  getTimeout(): number {
    return this.timeout || 30000; // Default 30 seconds
  }

  /**
   * Check if execution mode is strict
   */
  isStrictMode(): boolean {
    return this.executionMode === 'strict';
  }

  /**
   * Check if execution mode is fallback
   */
  isFallbackMode(): boolean {
    return this.executionMode === 'fallback';
  }

  /**
   * Validate command configuration
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate command
    if (!this.command || this.command.trim() === '') {
      errors.push('Command is required');
    }

    // Validate execution mode
    if (!['strict', 'fallback'].includes(this.executionMode)) {
      errors.push('Execution mode must be either "strict" or "fallback"');
    }

    // Validate timeout
    if (this.timeout !== undefined && this.timeout <= 0) {
      errors.push('Timeout must be a positive number');
    }

    // Validate parameters
    const parameterIds = new Set<string>();
    for (const param of this.parameters) {
      if (!param.parameterId || param.parameterId.trim() === '') {
        errors.push('Parameter ID is required');
      }

      if (parameterIds.has(param.parameterId)) {
        errors.push(`Duplicate parameter ID: ${param.parameterId}`);
      }
      parameterIds.add(param.parameterId);

      if (!['flag', 'env', 'config'].includes(param.source)) {
        errors.push(`Invalid parameter source: ${param.source}`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Convert to environment variables object
   */
  toEnvironmentVariables(): Record<string, string> {
    const envVars: Record<string, string> = {};

    this.parameters.forEach(param => {
      if (param.source === 'env') {
        envVars[`WEBKIT_${param.parameterId.toUpperCase()}`] = String(param.value);
      }
    });

    return envVars;
  }

  /**
   * Convert to command line arguments
   */
  toCommandLineArguments(): string[] {
    const args: string[] = [];

    this.parameters.forEach(param => {
      if (param.source === 'flag') {
        const flag = `--${param.parameterId}`;
        if (typeof param.value === 'boolean' && param.value) {
          args.push(flag);
        } else {
          args.push(`${flag}=${param.value}`);
        }
      }
    });

    return args;
  }

  /**
   * Get execution summary
   */
  getExecutionSummary(): {
    command: string;
    executionMode: string;
    parameterCount: number;
    timeout: number | undefined;
    hasStrictMode: boolean;
    hasTimeout: boolean;
  } {
    return {
      command: this.command,
      executionMode: this.executionMode,
      parameterCount: this.parameters.length,
      timeout: this.timeout,
      hasStrictMode: this.isStrictMode(),
      hasTimeout: this.hasTimeout(),
    };
  }

  /**
   * Clone the command
   */
  clone(): NonInteractiveCommandModel {
    return new NonInteractiveCommandModel({
      command: this.command,
      parameters: this.parameters.map(param => ({ ...param })),
      executionMode: this.executionMode,
      timeout: this.timeout,
    });
  }

  /**
   * Convert to plain object
   */
  toObject(): NonInteractiveCommandType {
    return {
      command: this.command,
      parameters: this.parameters.map(param => ({ ...param })),
      executionMode: this.executionMode,
      timeout: this.timeout,
    };
  }

  /**
   * Create a NonInteractiveCommandModel from a plain object
   */
  static fromObject(data: any): NonInteractiveCommandModel {
    return new NonInteractiveCommandModel(data);
  }

  /**
   * Create a new non-interactive command
   */
  static create(
    command: string,
    executionMode: 'strict' | 'fallback' = 'fallback',
    timeout?: number
  ): NonInteractiveCommandModel {
    return new NonInteractiveCommandModel({
      command,
      parameters: [],
      executionMode,
      timeout,
    });
  }

  /**
   * Parse command line arguments into non-interactive command
   */
  static parseFromCommandLine(
    command: string,
    args: string[],
    executionMode: 'strict' | 'fallback' = 'fallback'
  ): NonInteractiveCommandModel {
    const parameters: CommandParameterValue[] = [];

    // Simple argument parsing
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg.startsWith('--')) {
        let paramId = arg.substring(2);
        let paramValue: any = true;

        // Check if value is provided with = or next argument
        if (arg.includes('=')) {
          const [id, value] = arg.split('=', 2);
          paramId = id.substring(2);
          paramValue = value;
        } else if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
          paramValue = args[i + 1];
          i++; // Skip next argument as it's the value
        }

        // Convert value types
        if (paramValue === 'true') paramValue = true;
        else if (paramValue === 'false') paramValue = false;
        else if (!isNaN(Number(paramValue))) paramValue = Number(paramValue);

        parameters.push({
          parameterId: paramId,
          value: paramValue,
          source: 'flag',
        });
      }
    }

    return new NonInteractiveCommandModel({
      command,
      parameters,
      executionMode,
    });
  }

  /**
   * Create from environment variables
   */
  static createFromEnvironment(
    command: string,
    envVars: Record<string, string> = process.env,
    executionMode: 'strict' | 'fallback' = 'fallback'
  ): NonInteractiveCommandModel {
    const parameters: CommandParameterValue[] = [];

    Object.entries(envVars).forEach(([key, value]) => {
      if (key.startsWith('WEBKIT_')) {
        const paramId = key.substring(7).toLowerCase();
        let paramValue: any = value;

        // Convert value types
        if (value === 'true') paramValue = true;
        else if (value === 'false') paramValue = false;
        else if (!isNaN(Number(value))) paramValue = Number(value);

        parameters.push({
          parameterId: paramId,
          value: paramValue,
          source: 'env',
        });
      }
    });

    return new NonInteractiveCommandModel({
      command,
      parameters,
      executionMode,
    });
  }
}