import {
  NonInteractiveCommand as NonInteractiveCommandType,
  CLICommandResult,
  CommandParameterValue
} from './enhanced-cli-types.js';
import { NonInteractiveParser } from '../../services/non-interactive-parser.service.js';

export interface NonInteractiveCommandOptions {
  command: string;
  args?: string[];
  executionMode?: 'strict' | 'fallback';
  environment?: Record<string, string>;
  configFile?: Record<string, any>;
  format?: 'json' | 'text' | 'table';
}

export interface NonInteractiveCommandResult extends CLICommandResult {
  command?: NonInteractiveCommandType;
  parameters?: CommandParameterValue[];
  warnings?: string[];
  parameterSources?: Record<string, string[]>;
  generatedCommandLine?: string;
}

export class EnhancedNonInteractiveCommand {
  private parser: NonInteractiveParser;

  constructor() {
    this.parser = new NonInteractiveParser();
  }

  /**
   * Parse and execute non-interactive command
   */
  async execute(options: NonInteractiveCommandOptions): Promise<NonInteractiveCommandResult> {
    try {
      // Set environment variables if provided
      if (options.environment) {
        Object.entries(options.environment).forEach(([key, value]) => {
          process.env[key] = value;
        });
      }

      // Parse the command
      const parseResult = this.parser.parseCommand(
        options.command,
        options.args || [],
        options.executionMode || 'fallback'
      );

      if (!parseResult.success) {
        return {
          success: false,
          error: parseResult.error || 'Command parsing failed',
        };
      }

      const command = parseResult.command!;

      // Validate for non-interactive execution
      const validation = this.parser.validateForNonInteractive(command);
      if (!validation.valid) {
        return {
          success: false,
          error: `Validation failed: ${validation.errors.join(', ')}`,
          warnings: validation.warnings,
        };
      }

      // Format the result
      const result: NonInteractiveCommandResult = {
        success: true,
        message: `Command "${options.command}" parsed successfully`,
        command,
        parameters: command.getParameters(),
        warnings: parseResult.warnings,
      };

      // Add additional information based on format
      if (options.format === 'json' || options.format === 'table') {
        result.parameterSources = this.parser.getParameterSourcesSummary(command);
        result.generatedCommandLine = this.parser.generateCommandLine(command);
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Command execution failed',
      };
    }
  }

  /**
   * Parse command string
   */
  async parseCommandString(
    commandString: string,
    options: Omit<NonInteractiveCommandOptions, 'command' | 'args'> = {}
  ): Promise<NonInteractiveCommandResult> {
    try {
      const parseResult = this.parser.parseCommandString(commandString);

      if (!parseResult.success) {
        return {
          success: false,
          error: parseResult.error || 'Command string parsing failed',
        };
      }

      const command = parseResult.command!;

      const result: NonInteractiveCommandResult = {
        success: true,
        message: 'Command string parsed successfully',
        command,
        parameters: command.getParameters(),
        warnings: parseResult.warnings,
      };

      // Add additional information based on format
      if (options.format === 'json' || options.format === 'table') {
        result.parameterSources = this.parser.getParameterSourcesSummary(command);
        result.generatedCommandLine = this.parser.generateCommandLine(command);
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Command string parsing failed',
      };
    }
  }

  /**
   * Get parameter value from mixed sources
   */
  async getParameterValue(
    parameterId: string,
    args: string[] = [],
    options: Omit<NonInteractiveCommandOptions, 'command'> = {}
  ): Promise<NonInteractiveCommandResult> {
    try {
      const result = this.parser.getParameterValue(
        parameterId,
        args,
        options.environment || process.env,
        options.configFile
      );

      if (result.priority === 0) {
        return {
          success: false,
          error: `Parameter "${parameterId}" not found in any source`,
        };
      }

      return {
        success: true,
        message: `Parameter "${parameterId}" value retrieved from ${result.source}`,
        parameters: [{
          parameterId,
          value: result.value,
          source: result.source as any,
        }],
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get parameter value',
      };
    }
  }

  /**
   * Generate command line from parameters
   */
  async generateCommandLine(
    command: NonInteractiveCommandType
  ): Promise<NonInteractiveCommandResult> {
    try {
      const commandLine = this.parser.generateCommandLine(command);

      return {
        success: true,
        message: 'Command line generated successfully',
        generatedCommandLine: commandLine,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate command line',
      };
    }
  }

  /**
   * Get parameter sources summary
   */
  async getParameterSources(
    command: NonInteractiveCommandType
  ): Promise<NonInteractiveCommandResult> {
    try {
      const summary = this.parser.getParameterSourcesSummary(command);

      return {
        success: true,
        message: 'Parameter sources retrieved successfully',
        parameterSources: summary,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get parameter sources',
      };
    }
  }

  /**
   * Set default execution mode
   */
  setDefaultExecutionMode(mode: 'strict' | 'fallback'): void {
    this.parser.setDefaultExecutionMode(mode);
  }

  /**
   * Format command result
   */
  formatResult(
    result: NonInteractiveCommandResult,
    format: string = 'text'
  ): string {
    if (format === 'json') {
      return JSON.stringify({
        success: result.success,
        message: result.message,
        error: result.error,
        command: result.command,
        parameters: result.parameters,
        warnings: result.warnings,
        parameterSources: result.parameterSources,
        generatedCommandLine: result.generatedCommandLine,
      }, null, 2);
    }

    if (format === 'table') {
      const lines = [
        `┌─ Non-Interactive Command`,
        `│ Success: ${result.success ? '✓' : '✗'}`,
      ];

      if (result.message) {
        lines.push(`│ Message: ${result.message}`);
      }

      if (result.error) {
        lines.push(`│ Error: ${result.error}`);
      }

      if (result.command) {
        lines.push(`│ Command: ${result.command.command}`);
        lines.push(`│ Execution Mode: ${result.command.executionMode}`);
      }

      if (result.parameters && result.parameters.length > 0) {
        lines.push('├─ Parameters:');
        result.parameters.forEach(param => {
          lines.push(`│  • ${param.parameterId}: ${param.value} (${param.source})`);
        });
      }

      if (result.warnings && result.warnings.length > 0) {
        lines.push('├─ Warnings:');
        result.warnings.forEach(warning => {
          lines.push(`│  • ${warning}`);
        });
      }

      if (result.parameterSources) {
        lines.push('├─ Parameter Sources:');
        Object.entries(result.parameterSources).forEach(([source, params]) => {
          lines.push(`│  • ${source}: ${params.join(', ')}`);
        });
      }

      if (result.generatedCommandLine) {
        lines.push(`├─ Generated Command: ${result.generatedCommandLine}`);
      }

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = `Non-Interactive Command\n`;
    output += `Success: ${result.success ? 'Yes' : 'No'}\n`;

    if (result.message) {
      output += `Message: ${result.message}\n`;
    }

    if (result.error) {
      output += `Error: ${result.error}\n`;
    }

    if (result.command) {
      output += `Command: ${result.command.command}\n`;
      output += `Execution Mode: ${result.command.executionMode}\n`;
    }

    if (result.parameters && result.parameters.length > 0) {
      output += 'Parameters:\n';
      result.parameters.forEach(param => {
        output += `  ${param.parameterId}: ${param.value} (${param.source})\n`;
      });
    }

    if (result.warnings && result.warnings.length > 0) {
      output += 'Warnings:\n';
      result.warnings.forEach(warning => {
        output += `  - ${warning}\n`;
      });
    }

    if (result.parameterSources) {
      output += 'Parameter Sources:\n';
      Object.entries(result.parameterSources).forEach(([source, params]) => {
        output += `  ${source}: ${params.join(', ')}\n`;
      });
    }

    if (result.generatedCommandLine) {
      output += `Generated Command: ${result.generatedCommandLine}\n`;
    }

    return output;
  }
}