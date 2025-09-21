import { describe, it, expect, beforeEach } from 'bun:test';
import { ParameterValidator } from '../../src/services/parameter-validation.service';

describe('CLI Command Parameter Parsing - Contract Tests', () => {
  let validator: ParameterValidator;

  beforeEach(() => {
    validator = new ParameterValidator();
  });

  describe('Command Parameter Validation', () => {
    it('should validate required string parameters', () => {
      const parameter = {
        id: 'name',
        name: 'Name',
        description: 'User name',
        type: 'string' as const,
        required: true,
      };

      const result = validator.validateParameter(parameter, 'John Doe');
      expect(result.valid).toBe(true);
      expect(result.value).toBe('John Doe');
    });

    it('should reject missing required parameters', () => {
      const parameter = {
        id: 'name',
        name: 'Name',
        description: 'User name',
        type: 'string' as const,
        required: true,
      };

      const result = validator.validateParameter(parameter, undefined);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Name is required');
    });

    it('should validate parameter type constraints', () => {
      const parameter = {
        id: 'age',
        name: 'Age',
        description: 'User age',
        type: 'number' as const,
        required: true,
      };

      const result = validator.validateParameter(parameter, 'not-a-number');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Age must be a number');
    });

    it('should validate select parameter options', () => {
      const parameter = {
        id: 'theme',
        name: 'Theme',
        description: 'Color theme',
        type: 'select' as const,
        required: true,
        options: ['light', 'dark', 'auto'],
      };

      const result = validator.validateParameter(parameter, 'invalid-theme');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Theme must be one of: light, dark, auto');
    });

    it('should apply custom validation rules', () => {
      const parameter = {
        id: 'email',
        name: 'Email',
        description: 'User email',
        type: 'string' as const,
        required: true,
        validation: [
          {
            type: 'pattern',
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Email must be a valid email address',
          },
        ],
      };

      const result = validator.validateParameter(parameter, 'invalid-email');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email must be a valid email address');
    });

    it('should use default values when not provided', () => {
      const parameter = {
        id: 'verbose',
        name: 'Verbose',
        description: 'Verbose output',
        type: 'boolean' as const,
        required: false,
        defaultValue: false,
      };

      const result = validator.validateParameter(parameter, undefined);
      expect(result.valid).toBe(true);
      expect(result.value).toBe(false);
    });
  });

  describe('Non-Interactive Command Parsing', () => {
    it('should parse command line flags correctly', () => {
      const commandLine = '--name="John Doe" --age=25 --theme=dark';
      const result = validator.parseCommandLine(commandLine);

      expect(result.success).toBe(true);
      expect(result.parameters).toEqual({
        name: 'John Doe',
        age: 25,
        theme: 'dark',
      });
    });

    it('should handle boolean flags without values', () => {
      const commandLine = '--verbose --force';
      const result = validator.parseCommandLine(commandLine);

      expect(result.success).toBe(true);
      expect(result.parameters).toEqual({
        verbose: true,
        force: true,
      });
    });

    it('should reject invalid command line format', () => {
      const commandLine = '--name"John Doe" --invalid-flag';
      const result = validator.parseCommandLine(commandLine);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid command line format');
    });

    it('should support environment variable fallback', () => {
      process.env.WEBKIT_DEFAULT_THEME = 'dark';

      const result = validator.parseCommandLine('--name=John');
      expect(result.success).toBe(true);
      expect(result.parameters).toEqual({
        name: 'John',
        theme: 'dark',
      });

      delete process.env.WEBKIT_DEFAULT_THEME;
    });
  });

  describe('Parameter Schema Validation', () => {
    it('should validate complete parameter schema', () => {
      const schema = [
        {
          id: 'pageName',
          name: 'Page Name',
          description: 'Name of the page',
          type: 'string' as const,
          required: true,
          validation: [
            {
              type: 'pattern',
              value: /^[a-z0-9-]+$/,
              message: 'Page name must contain only lowercase letters, numbers, and hyphens',
            },
          ],
        },
        {
          id: 'components',
          name: 'Components',
          description: 'Components to add to page',
          type: 'select' as const,
          required: false,
          options: ['header', 'footer', 'hero', 'card'],
        },
      ];

      const input = {
        pageName: 'about-us',
        components: ['header', 'hero'],
      };

      const result = validator.validateSchema(schema, input);
      expect(result.valid).toBe(true);
      expect(result.validated).toEqual(input);
    });

    it('should reject invalid schema input', () => {
      const schema = [
        {
          id: 'pageName',
          name: 'Page Name',
          description: 'Name of the page',
          type: 'string' as const,
          required: true,
        },
      ];

      const input = {
        pageName: 'Invalid@Name',
      };

      const result = validator.validateSchema(schema, input);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});