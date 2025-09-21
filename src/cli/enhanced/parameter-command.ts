import {
  CommandParameter as CommandParameterType,
  CLICommandResult,
  ParameterValidationResult
} from './enhanced-cli-types.js';
import { ParameterValidator } from '../../services/parameter-validation.service.js';

export interface ParameterCommandOptions {
  parameter?: CommandParameterType;
  value?: any;
  schema?: CommandParameterType[];
  input?: Record<string, any>;
  commandLine?: string;
  format?: 'json' | 'text' | 'table';
}

export interface ParameterCommandResult extends CLICommandResult {
  validationResult?: ParameterValidationResult;
  parsedParameters?: Record<string, any>;
  suggestions?: string[];
}

export class EnhancedParameterCommand {
  private validator: ParameterValidator;

  constructor() {
    this.validator = new ParameterValidator();
  }

  /**
   * Validate a single parameter
   */
  async validateParameter(
    parameter: CommandParameterType,
    value: any,
    options: ParameterCommandOptions = {}
  ): Promise<ParameterCommandResult> {
    try {
      // Register the parameter
      this.validator.registerParameter(parameter);

      // Validate the value
      const result = this.validator.validateParameter(parameter, value);

      if (options.format === 'json') {
        return {
          success: result.valid,
          message: result.valid ? 'Parameter validation successful' : 'Parameter validation failed',
          validationResult: {
            valid: result.valid,
            value: result.value,
            errors: result.errors,
          },
        };
      }

      // Format human-readable output
      const message = this.formatValidationResult(parameter, result, options.format);

      return {
        success: result.valid,
        message,
        validationResult: {
          valid: result.valid,
          value: result.value,
          errors: result.errors,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Parameter validation failed',
      };
    }
  }

  /**
   * Validate parameter schema
   */
  async validateSchema(
    schema: CommandParameterType[],
    input: Record<string, any>,
    options: ParameterCommandOptions = {}
  ): Promise<ParameterCommandResult> {
    try {
      // Register all parameters
      this.validator.registerParameters(schema);

      // Validate the schema
      const result = this.validator.validateSchema(schema, input);

      if (options.format === 'json') {
        return {
          success: result.valid,
          message: result.valid ? 'Schema validation successful' : 'Schema validation failed',
          validationResult: result,
          parsedParameters: result.validated,
        };
      }

      // Format human-readable output
      const message = this.formatSchemaResult(result, options.format);

      return {
        success: result.valid,
        message,
        validationResult: result,
        parsedParameters: result.validated,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Schema validation failed',
      };
    }
  }

  /**
   * Parse command line
   */
  async parseCommandLine(
    commandLine: string,
    options: ParameterCommandOptions = {}
  ): Promise<ParameterCommandResult> {
    try {
      const result = this.validator.parseCommandLine(commandLine);

      if (!result.success) {
        return {
          success: false,
          error: result.error,
        };
      }

      if (options.format === 'json') {
        return {
          success: true,
          message: 'Command line parsed successfully',
          parsedParameters: result.parameters,
        };
      }

      // Format human-readable output
      const message = this.formatParseResult(result.parameters, options.format);

      return {
        success: true,
        message,
        parsedParameters: result.parameters,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Command line parsing failed',
      };
    }
  }

  /**
   * Get parameter information
   */
  async getParameterInfo(parameterId: string): Promise<ParameterCommandResult> {
    try {
      const parameter = this.validator.getParameterInfo(parameterId);

      if (!parameter) {
        return {
          success: false,
          error: `Parameter "${parameterId}" not found`,
        };
      }

      const info = this.formatParameterInfo(parameter);

      return {
        success: true,
        message: info,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get parameter info',
      };
    }
  }

  /**
   * List all parameters
   */
  async listParameters(options: ParameterCommandOptions = {}): Promise<ParameterCommandResult> {
    try {
      const parameters = this.validator.getAllParameters();

      if (parameters.length === 0) {
        return {
          success: true,
          message: 'No parameters registered',
        };
      }

      const message = this.formatParameterList(parameters, options.format);

      return {
        success: true,
        message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list parameters',
      };
    }
  }

  /**
   * Get help text for parameters
   */
  async getHelpText(parameterId?: string): Promise<ParameterCommandResult> {
    try {
      let helpText: string;

      if (parameterId) {
        helpText = this.validator.formatParameterHelp(parameterId);

        if (!helpText) {
          return {
            success: false,
            error: `Parameter "${parameterId}" not found`,
          };
        }
      } else {
        helpText = this.validator.generateHelpText();
      }

      return {
        success: true,
        message: helpText,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate help text',
      };
    }
  }

  /**
   * Validate parameter in real-time (for interactive mode)
   */
  async validateRealTime(
    parameterId: string,
    value: any
  ): Promise<ParameterCommandResult> {
    try {
      const result = this.validator.validateParameterRealTime(parameterId, value);

      return {
        success: result.isValid,
        message: result.message || 'Validation successful',
        suggestions: result.suggestions,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Real-time validation failed',
      };
    }
  }

  /**
   * Format validation result
   */
  private formatValidationResult(
    parameter: CommandParameterType,
    result: { valid: boolean; value?: any; errors: string[] },
    format: string = 'text'
  ): string {
    if (format === 'table') {
      const lines = [
        `┌─ Parameter: ${parameter.name}`,
        `│ Type: ${parameter.type}`,
        `│ Required: ${parameter.required ? 'Yes' : 'No'}`,
        `│ Valid: ${result.valid ? '✓' : '✗'}`,
      ];

      if (result.value !== undefined) {
        lines.push(`│ Value: ${result.value}`);
      }

      if (result.errors.length > 0) {
        lines.push('├─ Errors:');
        result.errors.forEach(error => {
          lines.push(`│  • ${error}`);
        });
      }

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = `Parameter: ${parameter.name}\n`;
    output += `Type: ${parameter.type}\n`;
    output += `Required: ${parameter.required ? 'Yes' : 'No'}\n`;
    output += `Valid: ${result.valid ? 'Yes' : 'No'}\n`;

    if (result.value !== undefined) {
      output += `Value: ${result.value}\n`;
    }

    if (result.errors.length > 0) {
      output += 'Errors:\n';
      result.errors.forEach(error => {
        output += `  - ${error}\n`;
      });
    }

    return output;
  }

  /**
   * Format schema validation result
   */
  private formatSchemaResult(
    result: { valid: boolean; validated?: Record<string, any>; errors: string[] },
    format: string = 'text'
  ): string {
    if (format === 'table') {
      const lines = [
        `┌─ Schema Validation`,
        `│ Valid: ${result.valid ? '✓' : '✗'}`,
      ];

      if (result.validated) {
        lines.push('├─ Validated Parameters:');
        Object.entries(result.validated).forEach(([key, value]) => {
          lines.push(`│  • ${key}: ${value}`);
        });
      }

      if (result.errors.length > 0) {
        lines.push('├─ Errors:');
        result.errors.forEach(error => {
          lines.push(`│  • ${error}`);
        });
      }

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = `Schema Validation\n`;
    output += `Valid: ${result.valid ? 'Yes' : 'No'}\n`;

    if (result.validated) {
      output += 'Validated Parameters:\n';
      Object.entries(result.validated).forEach(([key, value]) => {
        output += `  ${key}: ${value}\n`;
      });
    }

    if (result.errors.length > 0) {
      output += 'Errors:\n';
      result.errors.forEach(error => {
        output += `  - ${error}\n`;
      });
    }

    return output;
  }

  /**
   * Format parse result
   */
  private formatParseResult(
    parameters: Record<string, any>,
    format: string = 'text'
  ): string {
    if (Object.keys(parameters).length === 0) {
      return 'No parameters found in command line';
    }

    if (format === 'table') {
      const lines = ['┌─ Parsed Parameters'];

      Object.entries(parameters).forEach(([key, value]) => {
        lines.push(`│  • ${key}: ${value}`);
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Parsed Parameters:\n';
    Object.entries(parameters).forEach(([key, value]) => {
      output += `  ${key}: ${value}\n`;
    });

    return output;
  }

  /**
   * Format parameter information
   */
  private formatParameterInfo(parameter: any): string {
    return `Parameter Information:
  ID: ${parameter.id}
  Name: ${parameter.name}
  Type: ${parameter.type}
  Required: ${parameter.required ? 'Yes' : 'No'}
  Description: ${parameter.description}
  Default Value: ${parameter.getDefaultValue?.() || 'None'}
  Command Line Flag: ${parameter.getCommandLineFlag?.() || `--${parameter.id}`}
  Interactive Prompt: ${parameter.getInteractivePrompt?.() || `Enter ${parameter.name}`}`;
  }

  /**
   * Format parameter list
   */
  private formatParameterList(parameters: any[], format: string = 'text'): string {
    if (format === 'table') {
      const lines = ['┌─ Registered Parameters'];

      parameters.forEach(param => {
        lines.push(`│  • ${param.name} (${param.type}) - ${param.required ? 'Required' : 'Optional'}`);
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Registered Parameters:\n';
    parameters.forEach(param => {
      output += `  • ${param.name} (${param.type}) - ${param.required ? 'Required' : 'Optional'}\n`;
    });

    return output;
  }
}