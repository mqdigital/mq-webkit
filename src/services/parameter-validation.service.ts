import { CommandParameter as CommandParameterType } from '../cli/enhanced/enhanced-cli-types.js';
import { CommandParameterModel } from '../models/command-parameter.js';

export interface ValidationResult {
  valid: boolean;
  value?: any;
  errors: string[];
}

export interface SchemaValidationResult {
  valid: boolean;
  validated?: Record<string, any>;
  errors: string[];
}

export interface CommandLineParseResult {
  success: boolean;
  parameters?: Record<string, any>;
  error?: string;
}

export class ParameterValidator {
  private parameters: Map<string, CommandParameterModel> = new Map();

  /**
   * Register a parameter for validation
   */
  registerParameter(parameter: CommandParameterType): void {
    const model = new CommandParameterModel(parameter);
    this.parameters.set(parameter.id, model);
  }

  /**
   * Register multiple parameters
   */
  registerParameters(parameters: CommandParameterType[]): void {
    parameters.forEach(param => this.registerParameter(param));
  }

  /**
   * Validate a single parameter
   */
  validateParameter(parameter: CommandParameterType, value: any): ValidationResult {
    const model = new CommandParameterModel(parameter);
    const result = model.validate(value);
    return {
      valid: result.valid,
      value: result.processedValue,
      errors: result.errors,
    };
  }

  /**
   * Validate a parameter by ID
   */
  validateParameterById(parameterId: string, value: any): ValidationResult {
    const parameter = this.parameters.get(parameterId);
    if (!parameter) {
      return {
        valid: false,
        errors: [`Parameter "${parameterId}" not found`],
      };
    }

    const result = parameter.validate(value);
    return {
      valid: result.valid,
      value: result.processedValue,
      errors: result.errors,
    };
  }

  /**
   * Validate complete parameter schema
   */
  validateSchema(schema: CommandParameterType[], input: Record<string, any>): SchemaValidationResult {
    const errors: string[] = [];
    const validated: Record<string, any> = {};

    // Register schema parameters
    schema.forEach(param => this.registerParameter(param));

    // Validate each parameter
    for (const paramDef of schema) {
      const value = input[paramDef.id];
      const result = this.validateParameter(paramDef, value);

      if (!result.valid) {
        errors.push(...result.errors);
      } else if (result.value !== undefined) {
        validated[paramDef.id] = result.value;
      } else if (paramDef.defaultValue !== undefined) {
        validated[paramDef.id] = paramDef.defaultValue;
      }
    }

    // Check for missing required parameters
    for (const paramDef of schema) {
      if (paramDef.required && validated[paramDef.id] === undefined) {
        errors.push(`${paramDef.name} is required`);
      }
    }

    return {
      valid: errors.length === 0,
      validated: errors.length === 0 ? validated : undefined,
      errors,
    };
  }

  /**
   * Parse command line arguments
   */
  parseCommandLine(commandLine: string): CommandLineParseResult {
    try {
      const parameters: Record<string, any> = {};

      // Parse command line string into arguments
      const args = this.parseCommandLineString(commandLine);

      // Process each argument
      for (let i = 0; i < args.length; i++) {
        const arg = args[i];

        if (arg.startsWith('--')) {
          const paramId = arg.substring(2);
          let value: any = true;

          // Check if it's a flag with value (--flag=value)
          if (arg.includes('=')) {
            const [id, val] = arg.split('=', 2);
            const cleanId = id.substring(2);
            value = this.parseValue(val);
            parameters[cleanId] = value;
          } else if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
            // Next argument is the value
            value = this.parseValue(args[i + 1]);
            parameters[paramId] = value;
            i++; // Skip next argument
          } else {
            // Boolean flag
            parameters[paramId] = true;
          }
        }
      }

      // Apply environment variable fallbacks
      this.applyEnvironmentVariables(parameters);

      return {
        success: true,
        parameters,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Invalid command line format',
      };
    }
  }

  /**
   * Parse command line string into arguments array
   */
  private parseCommandLineString(commandLine: string): string[] {
    const args: string[] = [];
    let current = '';
    let inQuotes = false;
    let escapeNext = false;

    for (let i = 0; i < commandLine.length; i++) {
      const char = commandLine[i];

      if (escapeNext) {
        current += char;
        escapeNext = false;
        continue;
      }

      switch (char) {
        case '\\':
          escapeNext = true;
          break;
        case '"':
          inQuotes = !inQuotes;
          break;
        case ' ':
          if (!inQuotes) {
            if (current) {
              args.push(current);
              current = '';
            }
          } else {
            current += char;
          }
          break;
        default:
          current += char;
          break;
      }
    }

    if (current) {
      args.push(current);
    }

    return args;
  }

  /**
   * Parse string value to appropriate type
   */
  private parseValue(value: string): any {
    // Boolean
    if (value === 'true' || value === 'yes' || value === '1') return true;
    if (value === 'false' || value === 'no' || value === '0') return false;

    // Number
    if (!isNaN(Number(value)) && value.trim() !== '') {
      return Number(value);
    }

    // String
    return value;
  }

  /**
   * Apply environment variable fallbacks
   */
  private applyEnvironmentVariables(parameters: Record<string, any>): void {
    const envPrefix = 'WEBKIT_';

    Object.entries(process.env).forEach(([key, value]) => {
      if (key.startsWith(envPrefix)) {
        const paramId = key.substring(envPrefix.length).toLowerCase();
        if (parameters[paramId] === undefined) {
          parameters[paramId] = this.parseValue(value);
        }
      }
    });
  }

  /**
   * Get parameter information
   */
  getParameterInfo(parameterId: string): CommandParameterModel | undefined {
    return this.parameters.get(parameterId);
  }

  /**
   * Get all registered parameters
   */
  getAllParameters(): CommandParameterModel[] {
    return Array.from(this.parameters.values());
  }

  /**
   * Get parameters by type
   */
  getParametersByType(type: string): CommandParameterModel[] {
    return Array.from(this.parameters.values()).filter(param => param.type === type);
  }

  /**
   * Get required parameters
   */
  getRequiredParameters(): CommandParameterModel[] {
    return Array.from(this.parameters.values()).filter(param => param.required);
  }

  /**
   * Get optional parameters
   */
  getOptionalParameters(): CommandParameterModel[] {
    return Array.from(this.parameters.values()).filter(param => !param.required);
  }

  /**
   * Check if parameter exists
   */
  hasParameter(parameterId: string): boolean {
    return this.parameters.has(parameterId);
  }

  /**
   * Clear all registered parameters
   */
  clear(): void {
    this.parameters.clear();
  }

  /**
   * Get parameter default value
   */
  getDefaultValue(parameterId: string): any {
    const param = this.parameters.get(parameterId);
    return param?.getDefaultValue();
  }

  /**
   * Get command line flag for parameter
   */
  getCommandLineFlag(parameterId: string): string {
    const param = this.parameters.get(parameterId);
    return param?.getCommandLineFlag() || `--${parameterId}`;
  }

  /**
   * Get interactive prompt for parameter
   */
  getInteractivePrompt(parameterId: string): string {
    const param = this.parameters.get(parameterId);
    return param?.getInteractivePrompt() || `Enter ${parameterId}`;
  }

  /**
   * Format parameter help text
   */
  formatParameterHelp(parameterId: string): string {
    const param = this.parameters.get(parameterId);
    if (!param) return '';

    const flag = param.getCommandLineFlag();
    const type = param.type;
    const required = param.required ? 'required' : 'optional';
    const def = param.hasDefaultValue() ? `default: ${param.getDefaultValue()}` : '';
    const desc = param.description;

    return `${flag}\n  Type: ${type}, ${required}\n  ${desc}${def ? `\n  ${def}` : ''}`;
  }

  /**
   * Generate help text for all parameters
   */
  generateHelpText(): string {
    const params = this.getAllParameters();
    if (params.length === 0) return 'No parameters available';

    return 'Available parameters:\n\n' +
           params.map(param => this.formatParameterHelp(param.id)).join('\n\n');
  }

  /**
   * Validate parameter values in real-time (for interactive mode)
   */
  validateParameterRealTime(parameterId: string, value: any): {
    isValid: boolean;
    message?: string;
    suggestions?: string[];
  } {
    const param = this.parameters.get(parameterId);
    if (!param) {
      return { isValid: false, message: `Parameter "${parameterId}" not found` };
    }

    const result = param.validate(value);
    if (result.valid) {
      return { isValid: true };
    }

    return {
      isValid: false,
      message: result.errors[0] || 'Invalid value',
      suggestions: this.getSuggestions(param, value),
    };
  }

  /**
   * Get suggestions for invalid parameter values
   */
  private getSuggestions(param: CommandParameterModel, value: any): string[] {
    const suggestions: string[] = [];

    if (param.type === 'select' && param.options) {
      // Find closest matches for select type
      const valueStr = String(value).toLowerCase();
      suggestions.push(...param.options.filter(opt => opt.toLowerCase().includes(valueStr)));
    }

    if (param.type === 'string' && typeof value === 'string') {
      // Suggest based on validation patterns
      param.validation?.forEach(rule => {
        if (rule.type === 'minLength' && value.length < rule.value) {
          suggestions.push(`Minimum length is ${rule.value} characters`);
        }
        if (rule.type === 'maxLength' && value.length > rule.value) {
          suggestions.push(`Maximum length is ${rule.value} characters`);
        }
      });
    }

    return suggestions.slice(0, 3); // Return max 3 suggestions
  }
}