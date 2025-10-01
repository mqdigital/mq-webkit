import { v4 as uuidv4 } from 'uuid';
import { TestBatch } from './test-batch.js';
import { TestSuite } from './test-suite.js';
import { TestCase } from './test-case.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

/**
 * Test Template Model
 *
 * Provides reusable test configurations and templates:
 * - Template creation and management
 * - Template inheritance and composition
 * - Template variables and parameterization
 * - Template validation and preview
 * - Template categories and organization
 * - Template versioning and history
 * - Template export and import
 * - Template library management
 */
export class TestTemplate {
  constructor({
    id = uuidv4(),
    name,
    description = '',
    version = '1.0.0',
    category = 'general',
    type = 'batch', // batch, suite, case
    template,
    variables = {},
    validation = {},
    defaults = {},
    requiredVariables = [],
    author = '',
    tags = [],
    metadata = {},
    createdAt = new Date(),
    updatedAt = new Date()
  } = {}) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.version = version;
    this.category = category;
    this.type = type;
    this.template = template;
    this.variables = variables;
    this.validation = validation;
    this.defaults = defaults;
    this.requiredVariables = requiredVariables;
    this.author = author;
    this.tags = tags;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    // Runtime properties
    this.usageCount = 0;
    this.lastUsed = null;
    this.rating = 0;
    this.ratingCount = 0;
    this.isPublic = false;
    this.dependencies = [];
  }

  /**
   * Create test instance from template
   */
  instantiate(variables = {}) {
    const resolvedVariables = this.resolveVariables(variables);
    const validatedVariables = this.validateVariables(resolvedVariables);

    switch (this.type) {
      case 'batch':
        return this.createBatch(validatedVariables);
      case 'suite':
        return this.createSuite(validatedVariables);
      case 'case':
        return this.createCase(validatedVariables);
      default:
        throw new Error(`Unknown template type: ${this.type}`);
    }
  }

  /**
   * Create test batch from template
   */
  createBatch(variables) {
    const batchConfig = this.interpolateTemplate(this.template, variables);
    return new TestBatch(batchConfig);
  }

  /**
   * Create test suite from template
   */
  createSuite(variables) {
    const suiteConfig = this.interpolateTemplate(this.template, variables);
    return new TestSuite(suiteConfig);
  }

  /**
   * Create test case from template
   */
  createCase(variables) {
    const caseConfig = this.interpolateTemplate(this.template, variables);
    return new TestCase(caseConfig);
  }

  /**
   * Resolve template variables
   */
  resolveVariables(providedVariables) {
    const resolved = { ...this.defaults, ...providedVariables };

    // Validate required variables
    for (const variable of this.requiredVariables) {
      if (!(variable in resolved)) {
        throw new Error(`Required variable '${variable}' is missing`);
      }
    }

    return resolved;
  }

  /**
   * Validate variables against validation rules
   */
  validateVariables(variables) {
    const validated = { ...variables };

    for (const [variable, rules] of Object.entries(this.validation)) {
      const value = variables[variable];
      if (value !== undefined) {
        validated[variable] = this.applyValidationRules(value, rules);
      }
    }

    return validated;
  }

  /**
   * Apply validation rules to a variable
   */
  applyValidationRules(value, rules) {
    let validatedValue = value;

    if (rules.type) {
      validatedValue = this.validateType(validatedValue, rules.type);
    }

    if (rules.min !== undefined) {
      validatedValue = this.validateMin(validatedValue, rules.min);
    }

    if (rules.max !== undefined) {
      validatedValue = this.validateMax(validatedValue, rules.max);
    }

    if (rules.pattern) {
      validatedValue = this.validatePattern(validatedValue, rules.pattern);
    }

    if (rules.enum) {
      validatedValue = this.validateEnum(validatedValue, rules.enum);
    }

    if (rules.transform) {
      validatedValue = this.applyTransform(validatedValue, rules.transform);
    }

    return validatedValue;
  }

  /**
   * Validate type
   */
  validateType(value, type) {
    switch (type) {
      case 'string':
        return String(value);
      case 'number':
        return Number(value);
      case 'boolean':
        return Boolean(value);
      case 'array':
        return Array.isArray(value) ? value : [value];
      default:
        return value;
    }
  }

  /**
   * Validate minimum value
   */
  validateMin(value, min) {
    if (typeof value === 'number' && value < min) {
      throw new Error(`Value ${value} is less than minimum ${min}`);
    }
    return value;
  }

  /**
   * Validate maximum value
   */
  validateMax(value, max) {
    if (typeof value === 'number' && value > max) {
      throw new Error(`Value ${value} is greater than maximum ${max}`);
    }
    return value;
  }

  /**
   * Validate pattern
   */
  validatePattern(value, pattern) {
    const regex = new RegExp(pattern);
    if (!regex.test(String(value))) {
      throw new Error(`Value '${value}' does not match pattern '${pattern}'`);
    }
    return value;
  }

  /**
   * Validate enum
   */
  validateEnum(value, enumValues) {
    if (!enumValues.includes(value)) {
      throw new Error(`Value '${value}' is not one of: ${enumValues.join(', ')}`);
    }
    return value;
  }

  /**
   * Apply transformation
   */
  applyTransform(value, transform) {
    switch (transform) {
      case 'uppercase':
        return String(value).toUpperCase();
      case 'lowercase':
        return String(value).toLowerCase();
      case 'trim':
        return String(value).trim();
      case 'abs':
        return Math.abs(Number(value));
      case 'round':
        return Math.round(Number(value));
      default:
        return value;
    }
  }

  /**
   * Interpolate template with variables
   */
  interpolateTemplate(template, variables) {
    if (typeof template === 'string') {
      return this.interpolateString(template, variables);
    } else if (typeof template === 'object' && template !== null) {
      return this.interpolateObject(template, variables);
    } else {
      return template;
    }
  }

  /**
   * Interpolate string with variables
   */
  interpolateString(str, variables) {
    return str.replace(/\{\{(\w+)\}\}/g, (match, variable) => {
      return variables[variable] !== undefined ? String(variables[variable]) : match;
    });
  }

  /**
   * Interpolate object with variables
   */
  interpolateObject(obj, variables) {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = this.interpolateTemplate(value, variables);
    }
    return result;
  }

  /**
   * Preview template with sample variables
   */
  preview(sampleVariables = {}) {
    try {
      const variables = { ...this.defaults, ...sampleVariables };
      const preview = this.instantiate(variables);
      return {
        success: true,
        preview: preview.toJSON ? preview.toJSON() : preview,
        variables
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        variables: sampleVariables
      };
    }
  }

  /**
   * Get template schema
   */
  getSchema() {
    return {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        description: { type: 'string' },
        version: { type: 'string' },
        category: { type: 'string' },
        type: { type: 'string', enum: ['batch', 'suite', 'case'] },
        template: { type: 'object' },
        variables: { type: 'object' },
        validation: { type: 'object' },
        defaults: { type: 'object' },
        requiredVariables: { type: 'array', items: { type: 'string' } },
        author: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        metadata: { type: 'object' },
        createdAt: { type: 'string' },
        updatedAt: { type: 'string' }
      },
      required: ['id', 'name', 'type', 'template']
    };
  }

  /**
   * Validate template
   */
  validate() {
    const errors = [];

    if (!this.name || this.name.trim() === '') {
      errors.push('Template name is required');
    }

    if (!this.type || !['batch', 'suite', 'case'].includes(this.type)) {
      errors.push('Template type must be batch, suite, or case');
    }

    if (!this.template) {
      errors.push('Template configuration is required');
    }

    // Validate required variables are defined
    for (const variable of this.requiredVariables) {
      if (!(variable in this.defaults) && !(variable in this.variables)) {
        errors.push(`Required variable '${variable}' must have a default value or be defined`);
      }
    }

    // Validate that variables exist in template
    if (typeof this.template === 'string') {
      const matches = this.template.match(/\{\{(\w+)\}\}/g);
      if (matches) {
        const usedVariables = matches.map(m => m.replace(/[{}]/g, ''));
        for (const variable of usedVariables) {
          if (!(variable in this.defaults) && !(variable in this.variables)) {
            errors.push(`Variable '${variable}' is used in template but not defined`);
          }
        }
      }
    }

    return errors;
  }

  /**
   * Clone template
   */
  clone() {
    return new TestTemplate({
      id: uuidv4(),
      name: `${this.name} (Clone)`,
      description: this.description,
      version: `${this.version}-clone`,
      category: this.category,
      type: this.type,
      template: JSON.parse(JSON.stringify(this.template)),
      variables: { ...this.variables },
      validation: { ...this.validation },
      defaults: { ...this.defaults },
      requiredVariables: [...this.requiredVariables],
      author: this.author,
      tags: [...this.tags],
      metadata: { ...this.metadata }
    });
  }

  /**
   * Update template
   */
  update(updates) {
    const allowedFields = ['name', 'description', 'template', 'variables', 'validation', 'defaults', 'requiredVariables', 'tags', 'metadata'];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        this[key] = value;
      }
    }

    this.updatedAt = new Date();
    this.version = this.incrementVersion(this.version);

    return this;
  }

  /**
   * Increment version
   */
  incrementVersion(version) {
    const parts = version.split('.');
    parts[2] = String(parseInt(parts[2]) + 1);
    return parts.join('.');
  }

  /**
   * Record usage
   */
  recordUsage() {
    this.usageCount++;
    this.lastUsed = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Rate template
   */
  rate(rating) {
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const totalRating = this.rating * this.ratingCount + rating;
    this.ratingCount++;
    this.rating = totalRating / this.ratingCount;

    return this.rating;
  }

  /**
   * Convert to JSON
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      version: this.version,
      category: this.category,
      type: this.type,
      template: this.template,
      variables: this.variables,
      validation: this.validation,
      defaults: this.defaults,
      requiredVariables: this.requiredVariables,
      author: this.author,
      tags: this.tags,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      usageCount: this.usageCount,
      lastUsed: this.lastUsed,
      rating: this.rating,
      ratingCount: this.ratingCount,
      isPublic: this.isPublic,
      dependencies: this.dependencies
    };
  }

  /**
   * Create from JSON
   */
  static fromJSON(json) {
    return new TestTemplate({
      id: json.id,
      name: json.name,
      description: json.description,
      version: json.version,
      category: json.category,
      type: json.type,
      template: json.template,
      variables: json.variables,
      validation: json.validation,
      defaults: json.defaults,
      requiredVariables: json.requiredVariables,
      author: json.author,
      tags: json.tags,
      metadata: json.metadata,
      createdAt: new Date(json.createdAt),
      updatedAt: new Date(json.updatedAt),
      usageCount: json.usageCount,
      lastUsed: json.lastUsed ? new Date(json.lastUsed) : null,
      rating: json.rating,
      ratingCount: json.ratingCount,
      isPublic: json.isPublic,
      dependencies: json.dependencies
    });
  }

  /**
   * Create predefined templates
   */
  static createPredefined() {
    return {
      // Basic API test template
      apiTestSuite: new TestTemplate({
        name: 'API Test Suite',
        description: 'Basic API testing suite template',
        type: 'suite',
        category: 'api',
        template: {
          name: '{{name}} API Tests',
          description: 'API tests for {{service}}',
          testCases: [
            {
              name: '{{service}} Health Check',
              category: TestCategory.API,
              priority: TestPriority.HIGH,
              testFunction: 'testHealthCheck',
              config: { endpoint: '{{endpoint}}' }
            },
            {
              name: '{{service}} Authentication',
              category: TestCategory.API,
              priority: TestPriority.CRITICAL,
              testFunction: 'testAuthentication',
              config: { endpoint: '{{endpoint}}', credentials: '{{credentials}}' }
            }
          ]
        },
        variables: {
          service: { description: 'Service name' },
          endpoint: { description: 'API endpoint URL' },
          credentials: { description: 'Authentication credentials' }
        },
        defaults: {
          service: 'API',
          endpoint: 'http://localhost:3000'
        },
        requiredVariables: ['service'],
        tags: ['api', 'http', 'integration']
      }),

      // Database test template
      databaseTestBatch: new TestTemplate({
        name: 'Database Test Batch',
        description: 'Database testing batch template',
        type: 'batch',
        category: 'database',
        template: {
          name: '{{database}} Database Tests',
          description: 'Database tests for {{database}}',
          executionMode: 'sequential',
          testCases: [
            {
              name: '{{database}} Connection Test',
              category: TestCategory.INTEGRATION,
              priority: TestPriority.CRITICAL,
              testFunction: 'testConnection',
              config: { connectionString: '{{connectionString}}' }
            },
            {
              name: '{{database}} Schema Validation',
              category: TestCategory.INTEGRATION,
              priority: TestPriority.HIGH,
              testFunction: 'testSchema',
              config: { connectionString: '{{connectionString}}', schemaFile: '{{schemaFile}}' }
            }
          ]
        },
        variables: {
          database: { description: 'Database name' },
          connectionString: { description: 'Database connection string' },
          schemaFile: { description: 'Schema definition file' }
        },
        defaults: {
          database: 'PostgreSQL'
        },
        requiredVariables: ['connectionString'],
        tags: ['database', 'integration', 'persistence']
      })
    };
  }
}