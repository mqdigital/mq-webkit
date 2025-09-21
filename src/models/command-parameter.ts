import { CommandParameter as CommandParameterType, ValidationRule } from '../cli/enhanced/enhanced-cli-types.js';

export class CommandParameterModel implements CommandParameterType {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly type: 'string' | 'number' | 'boolean' | 'select';
  public readonly required: boolean;
  public readonly defaultValue?: any;
  public readonly validation?: ValidationRule[];
  public readonly options?: string[];
  public readonly interactivePrompt?: string;
  public readonly commandLineFlag?: string;

  constructor(data: CommandParameterType) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.type = data.type;
    this.required = data.required;
    this.defaultValue = data.defaultValue;
    this.validation = data.validation;
    this.options = data.options;
    this.interactivePrompt = data.interactivePrompt;
    this.commandLineFlag = data.commandLineFlag;
  }

  /**
   * Validate a value against this parameter's rules
   */
  validate(value: any): { valid: boolean; errors: string[]; processedValue?: any } {
    const errors: string[] = [];
    let processedValue = value;

    // Check required
    if (this.required && (value === undefined || value === null || value === '')) {
      errors.push(`${this.name} is required`);
    }

    // Skip further validation if not required and value is empty
    if (!this.required && (value === undefined || value === null || value === '')) {
      processedValue = this.defaultValue;
      return { valid: errors.length === 0, errors, processedValue };
    }

    // Type validation
    switch (this.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push(`${this.name} must be a string`);
        }
        break;
      case 'number':
        const numValue = Number(value);
        if (isNaN(numValue)) {
          errors.push(`${this.name} must be a number`);
        } else {
          processedValue = numValue;
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean' && value !== 'true' && value !== 'false') {
          // Handle string boolean values
          if (value === 'true' || value === '1' || value === 'yes') {
            processedValue = true;
          } else if (value === 'false' || value === '0' || value === 'no') {
            processedValue = false;
          } else {
            errors.push(`${this.name} must be a boolean`);
          }
        }
        break;
      case 'select':
        if (!this.options?.includes(value)) {
          errors.push(`${this.name} must be one of: ${this.options?.join(', ')}`);
        }
        break;
    }

    // Custom validation rules
    if (this.validation) {
      for (const rule of this.validation) {
        switch (rule.type) {
          case 'required':
            if (!value || value.toString().trim() === '') {
              errors.push(rule.message);
            }
            break;
          case 'minLength':
            if (value && value.toString().length < rule.value) {
              errors.push(rule.message);
            }
            break;
          case 'maxLength':
            if (value && value.toString().length > rule.value) {
              errors.push(rule.message);
            }
            break;
          case 'pattern':
            if (value && !new RegExp(rule.value).test(value.toString())) {
              errors.push(rule.message);
            }
            break;
          case 'min':
            if (processedValue !== undefined && processedValue < rule.value) {
              errors.push(rule.message);
            }
            break;
          case 'max':
            if (processedValue !== undefined && processedValue > rule.value) {
              errors.push(rule.message);
            }
            break;
          case 'custom':
            // Custom validation function would be implemented here
            break;
        }
      }
    }

    return { valid: errors.length === 0, errors, processedValue };
  }

  /**
   * Get the command line flag for this parameter
   */
  getCommandLineFlag(): string {
    return this.commandLineFlag || `--${this.id}`;
  }

  /**
   * Get the interactive prompt text
   */
  getInteractivePrompt(): string {
    return this.interactivePrompt || `Enter ${this.name}`;
  }

  /**
   * Check if this parameter has a default value
   */
  hasDefaultValue(): boolean {
    return this.defaultValue !== undefined;
  }

  /**
   * Get the default value
   */
  getDefaultValue(): any {
    return this.defaultValue;
  }

  /**
   * Create a CommandParameterModel from a plain object
   */
  static fromObject(data: any): CommandParameterModel {
    return new CommandParameterModel(data);
  }

  /**
   * Convert to plain object
   */
  toObject(): CommandParameterType {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      type: this.type,
      required: this.required,
      defaultValue: this.defaultValue,
      validation: this.validation,
      options: this.options,
      interactivePrompt: this.interactivePrompt,
      commandLineFlag: this.commandLineFlag,
    };
  }

  /**
   * Clone this parameter
   */
  clone(): CommandParameterModel {
    return new CommandParameterModel(this.toObject());
  }
}