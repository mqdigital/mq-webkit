import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ValidationError, ConfigValidator } from '../../../src/utils/config-validator.js';

describe('ConfigValidator', () => {
  let validator: ConfigValidator;

  beforeEach(() => {
    validator = new ConfigValidator();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('ValidationError', () => {
    it('should create validation error with message', () => {
      const error = new ValidationError('Test error message');
      expect(error.message).toBe('Test error message');
      expect(error.name).toBe('ValidationError');
    });

    it('should create validation error with message and suggestions', () => {
      const suggestions = ['Suggestion 1', 'Suggestion 2'];
      const error = new ValidationError('Test error message', suggestions);
      expect(error.message).toBe('Test error message');
      expect(error.suggestions).toEqual(suggestions);
    });

    it('should handle empty suggestions array', () => {
      const error = new ValidationError('Test error message', []);
      expect(error.suggestions).toEqual([]);
    });

    it('should handle undefined suggestions', () => {
      const error = new ValidationError('Test error message');
      expect(error.suggestions).toBeUndefined();
    });
  });

  describe('String Validation', () => {
    it('should validate non-empty strings', () => {
      const result = validator.validateString('test-value', 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty strings', () => {
      const result = validator.validateString('', 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject undefined values', () => {
      const result = validator.validateString(undefined, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateString(null, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should validate minimum length', () => {
      const result = validator.validateString('ab', 'Test Field', { minLength: 3 });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be at least 3 characters long');
    });

    it('should validate maximum length', () => {
      const result = validator.validateString('toolongstring', 'Test Field', { maxLength: 5 });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be no more than 5 characters long');
    });

    it('should validate pattern matching', () => {
      const result = validator.validateString('invalid-name!', 'Test Field', {
        pattern: /^[a-zA-Z0-9-]+$/
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field contains invalid characters');
    });

    it('should validate custom pattern message', () => {
      const result = validator.validateString('123name', 'Test Field', {
        pattern: /^[a-zA-Z][a-zA-Z0-9-]*$/,
        patternMessage: 'Test Field must start with a letter'
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must start with a letter');
    });
  });

  describe('Number Validation', () => {
    it('should validate positive numbers', () => {
      const result = validator.validateNumber(42, 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate zero', () => {
      const result = validator.validateNumber(0, 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject negative numbers when not allowed', () => {
      const result = validator.validateNumber(-5, 'Test Field', { allowNegative: false });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field cannot be negative');
    });

    it('should allow negative numbers when specified', () => {
      const result = validator.validateNumber(-5, 'Test Field', { allowNegative: true });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate minimum value', () => {
      const result = validator.validateNumber(5, 'Test Field', { min: 10 });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be at least 10');
    });

    it('should validate maximum value', () => {
      const result = validator.validateNumber(15, 'Test Field', { max: 10 });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be no more than 10');
    });

    it('should reject non-numeric values', () => {
      const result = validator.validateNumber('not-a-number', 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be a number');
    });

    it('should reject undefined values', () => {
      const result = validator.validateNumber(undefined, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateNumber(null, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });
  });

  describe('Boolean Validation', () => {
    it('should validate true values', () => {
      const result = validator.validateBoolean(true, 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate false values', () => {
      const result = validator.validateBoolean(false, 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject string "true" when strict mode', () => {
      const result = validator.validateBoolean('true', 'Test Field', { strict: true });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be a boolean');
    });

    it('should accept string "true" when not strict mode', () => {
      const result = validator.validateBoolean('true', 'Test Field', { strict: false });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject undefined values', () => {
      const result = validator.validateBoolean(undefined, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateBoolean(null, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });
  });

  describe('Array Validation', () => {
    it('should validate valid arrays', () => {
      const result = validator.validateArray(['item1', 'item2'], 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate empty arrays', () => {
      const result = validator.validateArray([], 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject non-array values', () => {
      const result = validator.validateArray('not-an-array', 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be an array');
    });

    it('should validate minimum array length', () => {
      const result = validator.validateArray(['item1'], 'Test Field', { minLength: 2 });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must contain at least 2 items');
    });

    it('should validate maximum array length', () => {
      const result = validator.validateArray(['item1', 'item2', 'item3'], 'Test Field', { maxLength: 2 });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must contain no more than 2 items');
    });

    it('should validate array item uniqueness', () => {
      const result = validator.validateArray(['item1', 'item2', 'item1'], 'Test Field', { unique: true });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must contain unique items');
    });

    it('should validate array items with custom validator', () => {
      const customValidator = vi.fn().mockReturnValue({ valid: true, errors: [] });
      const result = validator.validateArray(['item1', 'item2'], 'Test Field', { itemValidator: customValidator });
      expect(result.valid).toBe(true);
      expect(customValidator).toHaveBeenCalledTimes(2);
    });

    it('should reject undefined values', () => {
      const result = validator.validateArray(undefined, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateArray(null, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });
  });

  describe('Object Validation', () => {
    it('should validate valid objects', () => {
      const result = validator.validateObject({ key: 'value' }, 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate empty objects', () => {
      const result = validator.validateObject({}, 'Test Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject non-object values', () => {
      const result = validator.validateObject('not-an-object', 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be an object');
    });

    it('should reject arrays', () => {
      const result = validator.validateObject(['item1', 'item2'], 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be an object');
    });

    it('should validate required fields', () => {
      const result = validator.validateObject({ key1: 'value1' }, 'Test Field', {
        requiredFields: ['key1', 'key2']
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is missing required field: key2');
    });

    it('should validate field types', () => {
      const result = validator.validateObject({ key1: 'value1', key2: 123 }, 'Test Field', {
        fieldTypes: { key1: 'string', key2: 'string' }
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field field key2 must be of type string');
    });

    it('should reject undefined values', () => {
      const result = validator.validateObject(undefined, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateObject(null, 'Test Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });
  });

  describe('Email Validation', () => {
    it('should validate valid email addresses', () => {
      const result = validator.validateEmail('test@example.com', 'Email Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate email with subdomain', () => {
      const result = validator.validateEmail('test@sub.example.com', 'Email Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject email without @ symbol', () => {
      const result = validator.validateEmail('invalid-email', 'Email Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email Field must be a valid email address');
    });

    it('should reject email without domain', () => {
      const result = validator.validateEmail('test@', 'Email Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email Field must be a valid email address');
    });

    it('should reject email without local part', () => {
      const result = validator.validateEmail('@example.com', 'Email Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email Field must be a valid email address');
    });

    it('should reject email with invalid characters', () => {
      const result = validator.validateEmail('test@exa mple.com', 'Email Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email Field must be a valid email address');
    });

    it('should reject undefined values', () => {
      const result = validator.validateEmail(undefined, 'Email Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateEmail(null, 'Email Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email Field is required');
    });
  });

  describe('URL Validation', () => {
    it('should validate valid URLs', () => {
      const result = validator.validateUrl('https://example.com', 'URL Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate URLs with paths', () => {
      const result = validator.validateUrl('https://example.com/path/to/resource', 'URL Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate URLs with query parameters', () => {
      const result = validator.validateUrl('https://example.com?param=value', 'URL Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate URLs with ports', () => {
      const result = validator.validateUrl('https://example.com:8080', 'URL Field');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject URLs without protocol', () => {
      const result = validator.validateUrl('example.com', 'URL Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('URL Field must be a valid URL');
    });

    it('should reject invalid protocol', () => {
      const result = validator.validateUrl('ftp://example.com', 'URL Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('URL Field must be a valid URL');
    });

    it('should reject undefined values', () => {
      const result = validator.validateUrl(undefined, 'URL Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('URL Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateUrl(null, 'URL Field');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('URL Field is required');
    });
  });

  describe('Enum Validation', () => {
    it('should validate valid enum values', () => {
      const result = validator.validateEnum('option1', 'Test Field', ['option1', 'option2', 'option3']);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject invalid enum values', () => {
      const result = validator.validateEnum('invalid-option', 'Test Field', ['option1', 'option2', 'option3']);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be one of: option1, option2, option3');
    });

    it('should reject empty enum array', () => {
      const result = validator.validateEnum('option1', 'Test Field', []);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field enum options cannot be empty');
    });

    it('should handle case sensitivity', () => {
      const result = validator.validateEnum('Option1', 'Test Field', ['option1', 'option2'], { caseSensitive: true });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field must be one of: option1, option2');
    });

    it('should ignore case when not case sensitive', () => {
      const result = validator.validateEnum('Option1', 'Test Field', ['option1', 'option2'], { caseSensitive: false });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject undefined values', () => {
      const result = validator.validateEnum(undefined, 'Test Field', ['option1', 'option2']);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });

    it('should reject null values', () => {
      const result = validator.validateEnum(null, 'Test Field', ['option1', 'option2']);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Test Field is required');
    });
  });

  describe('Configuration Validation', () => {
    it('should validate complete project configuration', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        port: 3000,
        dependencies: {
          'svelte': '^4.0.0'
        }
      };

      const result = validator.validateProjectConfiguration(config);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject invalid project configuration', () => {
      const config = {
        projectName: '',
        template: 'base',
        theme: 'light'
      };

      const result = validator.validateProjectConfiguration(config);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should validate configuration with optional fields', () => {
      const config = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      const result = validator.validateProjectConfiguration(config);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should provide detailed error messages', () => {
      const config = {
        projectName: 'invalid name!',
        template: '',
        theme: 'light'
      };

      const result = validator.validateProjectConfiguration(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Project name contains invalid characters');
      expect(result.errors).toContain('Template is required');
    });
  });

  describe('Validation Utility Methods', () => {
    it('should check if value is defined', () => {
      expect(validator.isDefined('value')).toBe(true);
      expect(validator.isDefined(0)).toBe(true);
      expect(validator.isDefined(false)).toBe(true);
      expect(validator.isDefined('')).toBe(true);
      expect(validator.isDefined(undefined)).toBe(false);
      expect(validator.isDefined(null)).toBe(false);
    });

    it('should check if value is empty', () => {
      expect(validator.isEmpty('')).toBe(true);
      expect(validator.isEmpty([])).toBe(true);
      expect(validator.isEmpty({})).toBe(true);
      expect(validator.isEmpty('value')).toBe(false);
      expect(validator.isEmpty([1])).toBe(false);
      expect(validator.isEmpty({ key: 'value' })).toBe(false);
    });

    it('should format error messages', () => {
      const message = validator.formatErrorMessage('Test Field', 'is required');
      expect(message).toBe('Test Field is required');
    });

    it('should combine multiple error messages', () => {
      const errors = ['Error 1', 'Error 2', 'Error 3'];
      const combined = validator.combineErrorMessages(errors);
      expect(combined).toBe('Error 1, Error 2, Error 3');
    });

    it('should handle empty error array', () => {
      const combined = validator.combineErrorMessages([]);
      expect(combined).toBe('');
    });
  });
});