import {
  NonInteractiveCommand as NonInteractiveCommandType,
  CommandParameterValue
} from '../cli/enhanced/enhanced-cli-types.js';
import { NonInteractiveCommandModel } from '../models/non-interactive-command.js';

export interface ParseResult {
  success: boolean;
  command?: NonInteractiveCommandModel;
  error?: string;
  warnings?: string[];
}

export interface ParameterSource {
  source: 'flag' | 'env' | 'config' | 'default';
  value: any;
  priority: number; // Higher number = higher priority
}

export class NonInteractiveParser {
  private defaultExecutionMode: 'strict' | 'fallback' = 'fallback';

  /**
   * Set default execution mode
   */
  setDefaultExecutionMode(mode: 'strict' | 'fallback'): void {
    this.defaultExecutionMode = mode;
  }

  /**
   * Parse command line arguments into non-interactive command
   */
  parseCommand(
    commandName: string,
    args: string[],
    executionMode: 'strict' | 'fallback' = this.defaultExecutionMode
  ): ParseResult {
    try {
      const parameters: CommandParameterValue[] = [];
      const warnings: string[] = [];

      // Parse command line flags
      const flagParams = this.parseFlags(args);
      parameters.push(...flagParams);

      // Parse environment variables
      const envParams = this.parseEnvironmentVariables();
      parameters.push(...envParams);

      // Parse configuration files (if any)
      const configParams = this.parseConfigFiles();
      parameters.push(...configParams);

      // Resolve parameter conflicts (priority: flags > env > config > default)
      const resolvedParams = this.resolveParameterConflicts(parameters);
      warnings.push(...resolvedParams.warnings);

      // Create command
      const command = new NonInteractiveCommandModel({
        command: commandName,
        parameters: resolvedParams.parameters,
        executionMode,
      });

      // Validate command
      const validation = command.validate();
      if (!validation.valid) {
        return {
          success: false,
          error: `Validation failed: ${validation.errors.join(', ')}`,
        };
      }

      return {
        success: true,
        command,
        warnings: warnings.length > 0 ? warnings : undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to parse command',
      };
    }
  }

  /**
   * Parse command line flags
   */
  private parseFlags(args: string[]): CommandParameterValue[] {
    const parameters: CommandParameterValue[] = [];

    for (let i = 0; i < args.length; i++) {
      const arg = args[i];

      if (arg.startsWith('--')) {
        const result = this.parseFlag(arg, args[i + 1]);
        parameters.push(result.parameter);

        if (result.consumedNext) {
          i++; // Skip next argument as it was consumed as value
        }
      }
    }

    return parameters;
  }

  /**
   * Parse a single flag
   */
  private parseFlag(flag: string, nextArg?: string): { parameter: CommandParameterValue; consumedNext: boolean } {
    let paramId: string;
    let value: any = true;
    let consumedNext = false;

    // Handle --flag=value format
    if (flag.includes('=')) {
      const [id, val] = flag.split('=', 2);
      paramId = id.substring(2);
      value = this.parseValue(val);
    } else {
      paramId = flag.substring(2);

      // Handle boolean flags
      if (paramId.startsWith('no-')) {
        paramId = paramId.substring(3);
        value = false;
      } else if (nextArg && !nextArg.startsWith('--')) {
        // Next argument is the value
        value = this.parseValue(nextArg);
        consumedNext = true;
      }
    }

    return {
      parameter: {
        parameterId: paramId,
        value,
        source: 'flag',
      },
      consumedNext,
    };
  }

  /**
   * Parse environment variables
   */
  private parseEnvironmentVariables(): CommandParameterValue[] {
    const parameters: CommandParameterValue[] = [];
    const prefix = 'WEBKIT_';

    Object.entries(process.env).forEach(([key, value]) => {
      if (key.startsWith(prefix)) {
        const paramId = key.substring(prefix.length).toLowerCase();
        const parsedValue = this.parseValue(value);

        parameters.push({
          parameterId: paramId,
          value: parsedValue,
          source: 'env',
        });
      }
    });

    return parameters;
  }

  /**
   * Parse configuration files
   */
  private parseConfigFiles(): CommandParameterValue[] {
    const parameters: CommandParameterValue[] = [];

    try {
      // This would read from project config files like webkit.config.json
      // For now, return empty array as this would be implemented based on specific needs
      return parameters;
    } catch (error) {
      // Silently ignore config file parsing errors
      return parameters;
    }
  }

  /**
   * Resolve parameter conflicts based on priority
   */
  private resolveParameterConflicts(
    parameters: CommandParameterValue[]
  ): { parameters: CommandParameterValue[]; warnings: string[] } {
    const warnings: string[] = [];
    const paramGroups = new Map<string, ParameterSource[]>();

    // Group parameters by ID
    parameters.forEach(param => {
      if (!paramGroups.has(param.parameterId)) {
        paramGroups.set(param.parameterId, []);
      }
      paramGroups.get(param.parameterId)!.push({
        source: param.source,
        value: param.value,
        priority: this.getSourcePriority(param.source),
      });
    });

    const resolvedParams: CommandParameterValue[] = [];

    // Resolve conflicts for each parameter
    paramGroups.forEach((sources, paramId) => {
      if (sources.length === 1) {
        // No conflict
        const source = sources[0];
        resolvedParams.push({
          parameterId,
          value: source.value,
          source: source.source,
        });
      } else {
        // Conflict resolution
        sources.sort((a, b) => b.priority - a.priority);
        const selected = sources[0];

        // Add warning if there were conflicts
        if (sources.length > 1) {
          const conflictSources = sources
            .filter(s => s.source !== selected.source)
            .map(s => s.source)
            .join(', ');

          warnings.push(
            `Parameter "${paramId}" had conflicting sources (${conflictSources}). Using ${selected.source} value.`
          );
        }

        resolvedParams.push({
          parameterId,
          value: selected.value,
          source: selected.source,
        });
      }
    });

    return { parameters: resolvedParams, warnings };
  }

  /**
   * Get priority for parameter source
   */
  private getSourcePriority(source: 'flag' | 'env' | 'config' | 'default'): number {
    switch (source) {
      case 'flag': return 4; // Highest priority
      case 'env': return 3;
      case 'config': return 2;
      case 'default': return 1; // Lowest priority
      default: return 0;
    }
  }

  /**
   * Parse string value to appropriate type
   */
  private parseValue(value: string): any {
    if (value === null || value === undefined) {
      return value;
    }

    const stringValue = String(value).trim();

    // Empty string
    if (stringValue === '') {
      return '';
    }

    // Boolean values
    if (stringValue.toLowerCase() === 'true' || stringValue === 'yes' || stringValue === '1') {
      return true;
    }
    if (stringValue.toLowerCase() === 'false' || stringValue === 'no' || stringValue === '0') {
      return false;
    }

    // Numbers
    if (!isNaN(Number(stringValue)) && stringValue !== '') {
      const num = Number(stringValue);
      if (stringValue === num.toString()) {
        return num;
      }
    }

    // Arrays (comma-separated)
    if (stringValue.includes(',')) {
      return stringValue.split(',').map(item => this.parseValue(item.trim()));
    }

    // JSON objects
    if (stringValue.startsWith('{') && stringValue.endsWith('}')) {
      try {
        return JSON.parse(stringValue);
      } catch {
        // Not valid JSON, return as string
      }
    }

    // Return as string
    return stringValue;
  }

  /**
   * Parse command string (for backward compatibility)
   */
  parseCommandString(commandString: string): ParseResult {
    try {
      // Split command string into parts
      const parts = commandString.split(' ');
      const commandName = parts[0];
      const args = parts.slice(1);

      return this.parseCommand(commandName, args);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to parse command string',
      };
    }
  }

  /**
   * Get parameter value from mixed sources
   */
  getParameterValue(
    paramId: string,
    args: string[] = [],
    envVars: Record<string, string> = process.env,
    configFile?: Record<string, any>
  ): { value?: any; source?: string; priority: number } {
    const sources: Array<{ value: any; source: string; priority: number }> = [];

    // Check flags
    const flagValue = this.getFlagValue(paramId, args);
    if (flagValue !== undefined) {
      sources.push({ value: flagValue, source: 'flag', priority: 4 });
    }

    // Check environment variables
    const envValue = envVars[`WEBKIT_${paramId.toUpperCase()}`];
    if (envValue !== undefined) {
      sources.push({ value: this.parseValue(envValue), source: 'env', priority: 3 });
    }

    // Check config file
    if (configFile && configFile[paramId] !== undefined) {
      sources.push({ value: configFile[paramId], source: 'config', priority: 2 });
    }

    // Return highest priority source
    if (sources.length > 0) {
      sources.sort((a, b) => b.priority - a.priority);
      const selected = sources[0];
      return {
        value: selected.value,
        source: selected.source,
        priority: selected.priority,
      };
    }

    return { priority: 0 };
  }

  /**
   * Get flag value from arguments
   */
  private getFlagValue(paramId: string, args: string[]): any {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];

      if (arg.startsWith(`--${paramId}`)) {
        if (arg.includes('=')) {
          const [, value] = arg.split('=', 2);
          return this.parseValue(value);
        } else if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
          return this.parseValue(args[i + 1]);
        } else {
          return true;
        }
      }

      // Handle negated flags
      if (arg === `--no-${paramId}`) {
        return false;
      }
    }

    return undefined;
  }

  /**
   * Generate command line string from parameters
   */
  generateCommandLine(command: NonInteractiveCommandModel): string {
    const parts = [command.command];

    command.getParameters().forEach(param => {
      if (param.source === 'flag') {
        if (typeof param.value === 'boolean') {
          if (param.value) {
            parts.push(`--${param.parameterId}`);
          } else {
            parts.push(`--no-${param.parameterId}`);
          }
        } else {
          parts.push(`--${param.parameterId}=${param.value}`);
        }
      }
    });

    return parts.join(' ');
  }

  /**
   * Get parameter sources summary
   */
  getParameterSourcesSummary(command: NonInteractiveCommandModel): Record<string, string[]> {
    const summary: Record<string, string[]> = {};

    command.getParameters().forEach(param => {
      const source = param.source;
      if (!summary[source]) {
        summary[source] = [];
      }
      summary[source].push(param.parameterId);
    });

    return summary;
  }

  /**
   * Validate command for non-interactive execution
   */
  validateForNonInteractive(command: NonInteractiveCommandModel): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if command has any parameters
    if (command.getParameters().length === 0) {
      warnings.push('No parameters provided for non-interactive execution');
    }

    // Validate each parameter
    command.getParameters().forEach(param => {
      if (!param.parameterId || param.parameterId.trim() === '') {
        errors.push('Parameter ID cannot be empty');
      }

      if (param.value === undefined || param.value === null) {
        errors.push(`Parameter "${param.parameterId}" has no value`);
      }
    });

    // Check for strict mode requirements
    if (command.isStrictMode()) {
      // In strict mode, all required parameters must be provided
      // This would need to be enhanced with parameter metadata
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}