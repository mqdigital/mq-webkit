import { z } from 'zod';
import { ProjectConfiguration } from '../cli/enhanced/project-config.js';
import { DaisyUIConfig } from '../cli/enhanced/daisyui-config.js';

/**
 * Custom error class for configuration validation errors
 */
export class ValidationError extends Error {
  public readonly field?: string;
  public suggestions: string[];
  public readonly code?: string;

  constructor(
    message: string,
    suggestions: string[] = [],
    field?: string,
    code?: string
  ) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    this.suggestions = suggestions;
    this.code = code;
    this.message = message;
  }

  /**
   * Create validation error from Zod error
   * @param error Zod validation error
   * @param context Additional context
   * @returns ValidationError instance
   */
  static fromZodError(error: z.ZodError, context?: string): ValidationError {
    const firstError = error.errors[0];
    const field = firstError.path.join('.');
    const suggestions = this.getSuggestionsForZodError(firstError);

    const message = context
      ? `${context}: ${firstError.message} at ${field}`
      : `${firstError.message} at ${field}`;

    return new ValidationError(message, suggestions, field, firstError.code);
  }

  /**
   * Get suggestions for Zod validation error
   * @param error Zod validation error
   * @returns Array of suggestions
   */
  private static getSuggestionsForZodError(error: z.ZodIssue): string[] {
    switch (error.code) {
      case 'invalid_type':
        return this.getTypeErrorSuggestions(error);
      case 'too_small':
        return this.getTooSmallErrorSuggestions(error);
      case 'too_big':
        return this.getTooBigErrorSuggestions(error);
      case 'invalid_enum_value':
        return [`Valid values are: ${error.options.join(', ')}`];
      case 'invalid_union':
        return ['Value must match one of the allowed types'];
      case 'invalid_literal':
        return ['Value must match the exact literal'];
      case 'unrecognized_keys':
        return ['Remove unrecognized keys from the object'];
      case 'invalid_string':
        return this.getStringErrorSuggestions(error);
      case 'invalid_date':
        return ['Provide a valid date'];
      case 'invalid_number':
        return ['Provide a valid number'];
      default:
        return ['Please check the configuration value'];
    }
  }

  /**
   * Get suggestions for type errors
   * @param error Zod error
   * @returns Array of suggestions
   */
  private static getTypeErrorSuggestions(error: z.ZodInvalidTypeIssue): string[] {
    switch (error.expected) {
      case 'string':
        return ['Please provide a text value'];
      case 'number':
        return ['Please provide a numeric value'];
      case 'boolean':
        return ['Please provide true or false'];
      case 'array':
        return ['Please provide an array of values'];
      case 'object':
        return ['Please provide an object'];
      default:
        return [`Please provide a ${error.expected} value`];
    }
  }

  /**
   * Get suggestions for too small errors
   * @param error Zod error
   * @returns Array of suggestions
   */
  private static getTooSmallErrorSuggestions(error: z.ZodTooSmallIssue): string[] {
    if (error.type === 'string') {
      return ['Value must not be empty', 'Provide a non-empty string'];
    } else if (error.type === 'number') {
      return [`Value must be at least ${error.minimum}`];
    } else if (error.type === 'array') {
      return [`Array must have at least ${error.minimum} items`];
    }
    return ['Value is too small'];
  }

  /**
   * Get suggestions for too big errors
   * @param error Zod error
   * @returns Array of suggestions
   */
  private static getTooBigErrorSuggestions(error: z.ZodTooBigIssue): string[] {
    if (error.type === 'string') {
      return [`Value must not exceed ${error.maximum} characters`];
    } else if (error.type === 'number') {
      return [`Value must not exceed ${error.maximum}`];
    } else if (error.type === 'array') {
      return [`Array must not exceed ${error.maximum} items`];
    }
    return ['Value is too big'];
  }

  /**
   * Get suggestions for string errors
   * @param error Zod error
   * @returns Array of suggestions
   */
  private static getStringErrorSuggestions(error: z.ZodInvalidStringIssue): string[] {
    switch (error.validation) {
      case 'email':
        return ['Please provide a valid email address'];
      case 'url':
        return ['Please provide a valid URL'];
      case 'uuid':
        return ['Please provide a valid UUID'];
      case 'regex':
        return ['Value must match the required pattern'];
      default:
        return ['Please provide a valid string value'];
    }
  }

  /**
   * Convert error to JSON
   * @returns JSON representation
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      field: this.field,
      suggestions: this.suggestions,
      code: this.code,
      stack: this.stack
    };
  }

  /**
   * Create ValidationError from JSON
   * @param json JSON representation
   * @returns ValidationError instance
   */
  static fromJSON(json: any): ValidationError {
    const error = new ValidationError(
      json.message,
      json.suggestions || [],
      json.field,
      json.code
    );
    error.stack = json.stack;
    return error;
  }
}

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  score: number; // 0-100 confidence score
}

/**
 * Validation warning interface
 */
export interface ValidationWarning {
  message: string;
  field?: string;
  severity: 'low' | 'medium' | 'high';
  suggestions: string[];
}

/**
 * Configuration validation utilities
 */
export class ConfigValidator {
  private static readonly PROJECT_NAME_REGEX = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
  private static readonly VERSION_REGEX = /^\d+\.\d+\.\d+(-[\w\d-]+)?$/;
  private static readonly URL_REGEX = /^https?:\/\/.+/;
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /**
   * Validate project configuration
   * @param config Project configuration
   * @param options Validation options
   * @returns Validation result
   */
  static validateProjectConfig(
    config: any,
    options: {
      strict?: boolean;
      checkDependencies?: boolean;
      checkPaths?: boolean;
    } = {}
  ): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    let score = 100;

    try {
      // Validate required fields
      this.validateRequiredFields(config, errors, warnings);

      // Validate project name
      this.validateProjectName(config, errors, warnings);

      // Validate template
      this.validateTemplate(config, errors, warnings);

      // Validate theme
      this.validateTheme(config, errors, warnings);

      // Validate paths if enabled
      if (options.checkPaths !== false) {
        this.validatePaths(config, errors, warnings);
      }

      // Validate dependencies if enabled
      if (options.checkDependencies !== false) {
        this.validateDependencies(config, errors, warnings);
      }

      // Validate build configuration
      this.validateBuildConfig(config, errors, warnings);

      // Validate port configuration
      this.validatePort(config, errors, warnings);

      // Validate environment configuration
      this.validateEnvironment(config, errors, warnings);

    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push(error);
      } else {
        errors.push(new ValidationError('Unexpected validation error', [], 'unknown', 'validation_error'));
      }
    }

    // Calculate score
    score = Math.max(0, score - (errors.length * 20) - (warnings.length * 5));

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      score
    };
  }

  /**
   * Validate Daisy UI configuration
   * @param config Daisy UI configuration
   * @returns Validation result
   */
  static validateDaisyUIConfig(config: any): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    let score = 100;

    try {
      // Validate required fields
      if (!config.enabled) {
        warnings.push({
          message: 'Daisy UI is disabled',
          severity: 'low',
          suggestions: ['Enable Daisy UI for enhanced styling']
        });
      }

      if (!config.theme) {
        errors.push(new ValidationError(
          'Theme is required',
          ['Specify a theme for Daisy UI'],
          'theme'
        ));
      }

      if (!config.themes || !Array.isArray(config.themes)) {
        errors.push(new ValidationError(
          'Themes must be an array',
          ['Provide an array of themes'],
          'themes'
        ));
      }

      // Validate theme configuration
      if (config.theme && config.themes) {
        this.validateThemeConfig(config, errors, warnings);
      }

      // Validate component configuration
      this.validateComponentConfig(config, errors, warnings);

    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push(error);
      } else {
        errors.push(new ValidationError('Unexpected Daisy UI validation error', [], 'unknown', 'daisyui_validation_error'));
      }
    }

    // Calculate score
    score = Math.max(0, score - (errors.length * 20) - (warnings.length * 5));

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      score
    };
  }

  /**
   * Validate schema completeness
   * @param data Data to validate
   * @param schema Zod schema
   * @param context Context for error messages
   * @returns Validation result
   */
  static validateSchema<T>(
    data: any,
    schema: z.ZodSchema<T>,
    context: string = 'Schema validation'
  ): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    let score = 100;

    try {
      schema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.errors.forEach(zodError => {
          errors.push(ValidationError.fromZodError(zodError, context));
        });
        score = Math.max(0, score - (errors.length * 15));
      } else {
        errors.push(new ValidationError(
          `${context}: Unexpected validation error`,
          [],
          'unknown',
          'schema_validation_error'
        ));
        score = 0;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      score
    };
  }

  /**
   * Validate file path accessibility
   * @param paths Path configuration
   * @param basePath Base path to resolve from
   * @returns Validation result
   */
  static validateFilePaths(
    paths: Record<string, string>,
    basePath: string = process.cwd()
  ): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    let score = 100;

    Object.entries(paths).forEach(([key, path]) => {
      // Basic path validation
      if (typeof path !== 'string' || path.trim() === '') {
        errors.push(new ValidationError(
          `Path ${key} must be a non-empty string`,
          [`Provide a valid path for ${key}`],
          key
        ));
        score -= 10;
        return;
      }

      // Check for dangerous paths
      if (path.includes('..') || path.startsWith('/')) {
        errors.push(new ValidationError(
          `Invalid path for ${key}: ${path}`,
          ['Use relative paths without parent directory references'],
          key
        ));
        score -= 15;
      }

      // Check for path length
      if (path.length > 255) {
        warnings.push({
          message: `Path ${key} is very long (${path.length} characters)`,
          field: key,
          severity: 'low',
          suggestions: ['Consider using shorter paths']
        });
        score -= 2;
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      score
    };
  }

  /**
   * Validate migration compatibility
   * @param oldConfig Old configuration
   * @param newConfig New configuration
   * @returns Migration validation result
   */
  static validateMigrationCompatibility(
    oldConfig: any,
    newConfig: any
  ): {
    compatible: boolean;
    migrationNeeded: boolean;
    deprecatedFields: string[];
    newFields: string[];
    conflicts: string[];
  } {
    const oldKeys = new Set(Object.keys(oldConfig));
    const newKeys = new Set(Object.keys(newConfig));

    const deprecatedFields = Array.from(oldKeys).filter(key => !newKeys.has(key));
    const newFields = Array.from(newKeys).filter(key => !oldKeys.has(key));
    const conflicts: string[] = [];

    // Check for value conflicts
    Array.from(oldKeys).filter(key => newKeys.has(key)).forEach(key => {
      if (JSON.stringify(oldConfig[key]) !== JSON.stringify(newConfig[key])) {
        conflicts.push(`Value conflict for ${key}: ${oldConfig[key]} -> ${newConfig[key]}`);
      }
    });

    return {
      compatible: conflicts.length === 0,
      migrationNeeded: deprecatedFields.length > 0 || newFields.length > 0,
      deprecatedFields,
      newFields,
      conflicts
    };
  }

  /**
   * Validate required fields
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateRequiredFields(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const requiredFields = ['projectName', 'template', 'theme'];

    requiredFields.forEach(field => {
      if (!config[field]) {
        errors.push(new ValidationError(
          `${field} is required`,
          [`Provide a value for ${field}`],
          field,
          'required_field'
        ));
      }
    });
  }

  /**
   * Validate project name
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateProjectName(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.projectName) {
      if (!this.PROJECT_NAME_REGEX.test(config.projectName)) {
        errors.push(new ValidationError(
          `Invalid project name: ${config.projectName}`,
          [
            'Use lowercase letters, numbers, and hyphens only',
            'Must start and end with alphanumeric character',
            'Example: my-project, project-123'
          ],
          'projectName',
          'invalid_project_name'
        ));
      }

      if (config.projectName.length > 50) {
        warnings.push({
          message: `Project name is very long (${config.projectName.length} characters)`,
          field: 'projectName',
          severity: 'low',
          suggestions: ['Consider using a shorter project name']
        });
      }
    }
  }

  /**
   * Validate template
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateTemplate(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.template) {
      const validTemplates = ['base', 'cms', 'blog', 'ecommerce', 'portfolio'];
      if (!validTemplates.includes(config.template)) {
        errors.push(new ValidationError(
          `Invalid template: ${config.template}`,
          [`Available templates: ${validTemplates.join(', ')}`],
          'template',
          'invalid_template'
        ));
      }
    }
  }

  /**
   * Validate theme
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateTheme(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.theme) {
      const validThemes = ['light', 'dark', 'corporate', 'synthwave', 'retro', 'cyberpunk'];
      if (!validThemes.includes(config.theme)) {
        errors.push(new ValidationError(
          `Invalid theme: ${config.theme}`,
          [`Available themes: ${validThemes.join(', ')}`],
          'theme',
          'invalid_theme'
        ));
      }
    }
  }

  /**
   * Validate paths
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validatePaths(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.paths) {
      Object.entries(config.paths).forEach(([key, value]) => {
        if (typeof value !== 'string' || value.trim() === '') {
          errors.push(new ValidationError(
            `Path ${key} must be a non-empty string`,
            [`Provide a valid path for ${key}`],
            `paths.${key}`,
            'invalid_path'
          ));
        }
      });
    }
  }

  /**
   * Validate dependencies
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateDependencies(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.dependencies) {
      Object.entries(config.dependencies).forEach(([key, value]) => {
        if (typeof value !== 'string' || value.trim() === '') {
          errors.push(new ValidationError(
            `Dependency ${key} must have a valid version`,
            [`Provide a version for ${key}`],
            `dependencies.${key}`,
            'invalid_dependency'
          ));
        }

        if (!this.VERSION_REGEX.test(value)) {
          warnings.push({
            message: `Dependency version ${value} may not follow semantic versioning`,
            field: `dependencies.${key}`,
            severity: 'medium',
            suggestions: ['Use semantic versioning (e.g., 1.0.0)']
          });
        }
      });
    }
  }

  /**
   * Validate build configuration
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateBuildConfig(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.build) {
      if (config.build.outDir && typeof config.build.outDir !== 'string') {
        errors.push(new ValidationError(
          'Build output directory must be a string',
          ['Provide a valid output directory path'],
          'build.outDir',
          'invalid_build_config'
        ));
      }

      if (config.build.environment && !['development', 'production', 'test'].includes(config.build.environment)) {
        errors.push(new ValidationError(
          `Invalid build environment: ${config.build.environment}`,
          ['Valid environments: development, production, test'],
          'build.environment',
          'invalid_build_environment'
        ));
      }
    }
  }

  /**
   * Validate port configuration
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validatePort(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.port !== undefined) {
      if (typeof config.port !== 'number' || config.port < 1 || config.port > 65535) {
        errors.push(new ValidationError(
          `Invalid port: ${config.port}`,
          ['Port must be between 1 and 65535'],
          'port',
          'invalid_port'
        ));
      }

      if (config.port < 1024) {
        warnings.push({
          message: `Port ${config.port} may require elevated privileges`,
          field: 'port',
          severity: 'medium',
          suggestions: ['Consider using a port above 1024']
        });
      }
    }
  }

  /**
   * Validate environment configuration
   * @param config Configuration to validate
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateEnvironment(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.environments) {
      Object.entries(config.environments).forEach(([envName, envConfig]: [string, any]) => {
        if (!['development', 'production', 'test'].includes(envName)) {
          warnings.push({
            message: `Unknown environment: ${envName}`,
            field: `environments.${envName}`,
            severity: 'low',
            suggestions: ['Use standard environment names']
          });
        }

        if (envConfig && envConfig.sourceMap && envName === 'production') {
          warnings.push({
            message: 'Source maps enabled in production',
            field: `environments.${envName}.sourceMap`,
            severity: 'medium',
            suggestions: ['Disable source maps in production for security']
          });
        }
      });
    }
  }

  /**
   * Validate theme configuration for Daisy UI
   * @param config Daisy UI configuration
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateThemeConfig(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const validThemes = ['light', 'dark', 'corporate', 'synthwave', 'retro', 'cyberpunk'];

    if (!validThemes.includes(config.theme)) {
      errors.push(new ValidationError(
        `Invalid Daisy UI theme: ${config.theme}`,
        [`Available themes: ${validThemes.join(', ')}`],
        'theme',
        'invalid_daisyui_theme'
      ));
    }

    if (!config.themes.includes(config.theme)) {
      errors.push(new ValidationError(
        `Default theme ${config.theme} not found in themes array`,
        ['Add the default theme to the themes array'],
        'theme'
      ));
    }
  }

  /**
   * Validate component configuration for Daisy UI
   * @param config Daisy UI configuration
   * @param errors Array to collect errors
   * @param warnings Array to collect warnings
   */
  private static validateComponentConfig(
    config: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (config.components) {
      if (!Array.isArray(config.components)) {
        errors.push(new ValidationError(
          'Components must be an array',
          ['Provide an array of components'],
          'components',
          'invalid_components'
        ));
      } else {
        config.components.forEach((component: any, index: number) => {
          if (!component.name) {
            errors.push(new ValidationError(
              `Component at index ${index} must have a name`,
              ['Provide a name for each component'],
              `components.${index}`,
              'invalid_component_name'
            ));
          }
        });
      }
    }
  }
}