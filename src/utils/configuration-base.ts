import { z } from 'zod';
import { ValidationError } from '../utils/config-validator.js';

/**
 * Base configuration class with common functionality
 */
export abstract class BaseConfiguration<T = any> {
  protected _config: T;
  protected _schema: z.ZodSchema<T>;

  constructor(config: Partial<T>, schema: z.ZodSchema<T>) {
    this._schema = schema;
    this._config = this.validateAndMerge(config);
  }

  /**
   * Validate and merge configuration with defaults
   */
  protected validateAndMerge(config: Partial<T>): T {
    const result = this._schema.safeParse(config);

    if (!result.success) {
      if (result.error && result.error.errors && result.error.errors.length > 0) {
        const errors = result.error.errors.map(err =>
          `${err.path.join('.')}: ${err.message}`
        );
        throw new ValidationError(`Configuration validation failed: ${errors.join(', ')}`);
      } else {
        throw new ValidationError('Configuration validation failed: Unknown validation error');
      }
    }

    return result.data!;
  }

  /**
   * Get the configuration object
   */
  get config(): T {
    return { ...this._config };
  }

  /**
   * Update configuration values
   */
  update(updates: Partial<T>): void {
    this._config = this.validateAndMerge({ ...this._config, ...updates });
  }

  /**
   * Reset to defaults
   */
  reset(): void {
    this._config = this.validateAndMerge({});
  }

  /**
   * Validate current configuration
   */
  validate(): boolean {
    try {
      this.validateAndMerge(this._config);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get validation errors
   */
  getValidationErrors(): string[] {
    const result = this._schema.safeParse(this._config);
    if (result.success) {
      return [];
    }
    return result.error?.errors?.map(err => `${err.path.join('.')}: ${err.message}`) || [];
  }

  /**
   * Serialize configuration to JSON
   */
  toJSON(): string {
    return JSON.stringify(this._config, null, 2);
  }

  /**
   * Create a copy of this configuration
   */
  clone(): this {
    const ClonedClass = this.constructor as new (config: Partial<T>) => this;
    return new ClonedClass(this._config);
  }

  /**
   * Get the schema (for testing purposes)
   */
  getSchema(): z.ZodSchema<T> {
    return this._schema;
  }

  /**
   * Validate against pattern (static method for testing)
   */
  static validatePattern(value: string, pattern: RegExp, fieldName: string): string | null {
    if (!pattern.test(value)) {
      return `${fieldName} contains invalid characters. Use only letters, numbers, and hyphens.`;
    }
    return null;
  }

  /**
   * Validate array uniqueness (static method for testing)
   */
  static validateUniqueItems(array: any[], fieldName: string): string | null {
    const uniqueItems = new Set(array);
    if (uniqueItems.size !== array.length) {
      return `${fieldName} contains duplicate items`;
    }
    return null;
  }
}

/**
 * Common Zod schema builders
 */
export const SchemaBuilders = {
  /**
   * Create a string schema with common validation
   */
  stringField: (minLength = 1, maxLength = 100) =>
    z.string()
      .min(minLength, `Must be at least ${minLength} characters`)
      .max(maxLength, `Must be at most ${maxLength} characters`)
      .trim(),

  /**
   * Create a port number schema
   */
  portNumber: () =>
    z.number()
      .int('Port must be an integer')
      .min(1, 'Port must be between 1 and 65535')
      .max(65535, 'Port must be between 1 and 65535'),

  /**
   * Create an enum schema with custom error message
   */
  enumField: <T extends readonly [string, ...string[]]>(
    values: T,
    fieldName: string
  ) => z.enum(values, {
    errorMap: () => ({ message: `${fieldName} must be one of: ${values.join(', ')}` })
  }),

  /**
   * Create a string array schema
   */
  stringArray: (itemMinLength = 1, itemMaxLength = 50) =>
    z.array(
      z.string()
        .min(itemMinLength, `Each item must be at least ${itemMinLength} characters`)
        .max(itemMaxLength, `Each item must be at most ${itemMaxLength} characters`)
        .trim()
    )
      .min(1, 'Array must contain at least one item')
      .max(50, 'Array must contain at most 50 items'),

  /**
   * Create a boolean schema with default value
   */
  booleanField: (defaultValue = false) =>
    z.boolean().default(defaultValue),

  /**
   * Create a numeric range schema
   */
  numericRange: (min: number, max: number, fieldName: string) =>
    z.number()
      .min(min, `${fieldName} must be at least ${min}`)
      .max(max, `${fieldName} must be at most ${max}`)
};

/**
 * Common validation patterns
 */
export const ValidationPatterns = {
  /**
   * Project name validation
   */
  projectName: /^[a-zA-Z][a-zA-Z0-9-]*$/,

  /**
   * Theme name validation
   */
  themeName: /^[a-zA-Z][a-zA-Z0-9-]*$/,

  /**
   * Component name validation
   */
  componentName: /^[a-zA-Z][a-zA-Z0-9-]*$/,

  /**
   * Template name validation
   */
  templateName: /^[a-zA-Z][a-zA-Z0-9-]*$/
};

/**
 * Base validation result interface
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings?: string[];
  suggestions?: string[];
}

/**
 * Abstract validator class
 */
export abstract class BaseValidator {
  /**
   * Validate configuration
   */
  abstract validate(config: any): ValidationResult;

  /**
   * Add custom validation rule
   */
  protected addCustomRule(
    result: ValidationResult,
    rule: () => { valid: boolean; error?: string; warning?: string; suggestion?: string }
  ): void {
    const customResult = rule();

    if (!customResult.valid && customResult.error) {
      result.errors.push(customResult.error);
    }

    if (customResult.warning) {
      result.warnings = result.warnings || [];
      result.warnings.push(customResult.warning);
    }

    if (customResult.suggestion) {
      result.suggestions = result.suggestions || [];
      result.suggestions.push(customResult.suggestion);
    }
  }

  /**
   * Validate against pattern
   */
  protected validatePattern(value: string, pattern: RegExp, fieldName: string): string | null {
    if (!pattern.test(value)) {
      return `${fieldName} contains invalid characters. Use only letters, numbers, and hyphens.`;
    }
    return null;
  }

  /**
   * Validate array uniqueness
   */
  protected validateUniqueItems(array: any[], fieldName: string): string | null {
    const uniqueItems = new Set(array);
    if (uniqueItems.size !== array.length) {
      return `${fieldName} contains duplicate items`;
    }
    return null;
  }
}