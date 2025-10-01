/**
 * Test Configuration Management System
 * Phase 3.10 - Task T067
 *
 * Provides comprehensive configuration management for test environments,
 * including environment-specific settings, test parameters, and configuration validation.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Configuration Types
 */
export const ConfigType = {
  TEST_ENVIRONMENT: 'test_environment',
  TEST_SUITE: 'test_suite',
  TEST_CASE: 'test_case',
  REPORTING: 'reporting',
  COVERAGE: 'coverage',
  PERFORMANCE: 'performance',
  SECURITY: 'security',
  DEPLOYMENT: 'deployment',
  INTEGRATION: 'integration'
};

/**
 * Environment Types
 */
export const EnvironmentType = {
  DEVELOPMENT: 'development',
  TESTING: 'testing',
  STAGING: 'staging',
  PRODUCTION: 'production',
  CI_CD: 'ci_cd'
};

/**
 * Configuration Sources
 */
export const ConfigSource = {
  FILE: 'file',
  ENVIRONMENT: 'environment',
  COMMAND_LINE: 'command_line',
  DEFAULT: 'default',
  REMOTE: 'remote'
};

/**
 * Configuration Schema Types
 */
export const SchemaType = {
  OBJECT: 'object',
  ARRAY: 'array',
  STRING: 'string',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  INTEGER: 'integer',
  DATE: 'date',
  EMAIL: 'email',
  URL: 'url',
  ENUM: 'enum',
  ANY: 'any'
};

/**
 * Configuration Validation Level
 */
export const ValidationLevel = {
  STRICT: 'strict',
  LENIENT: 'lenient',
  WARNING: 'warning',
  NONE: 'none'
};

/**
 * Configuration Schema
 */
export class ConfigSchema {
  constructor({
    type = SchemaType.OBJECT,
    properties = {},
    required = [],
    additionalProperties = true,
    description = '',
    defaultValue = undefined,
    enumValues = [],
    validator = null,
    dependencies = {}
  }) {
    this.type = type;
    this.properties = properties;
    this.required = required;
    this.additionalProperties = additionalProperties;
    this.description = description;
    this.defaultValue = defaultValue;
    this.enumValues = enumValues;
    this.validator = validator;
    this.dependencies = dependencies;
  }

  validate(value, path = '') {
    const errors = [];

    // Type validation
    if (this.type !== SchemaType.ANY && !this.validateType(value, this.type)) {
      errors.push({
        path,
        message: `Expected type ${this.type}, got ${typeof value}`,
        value,
        type: 'type_error'
      });
    }

    // Enum validation
    if (this.enumValues.length > 0 && !this.enumValues.includes(value)) {
      errors.push({
        path,
        message: `Value must be one of: ${this.enumValues.join(', ')}`,
        value,
        type: 'enum_error'
      });
    }

    // Custom validator
    if (this.validator) {
      try {
        const validationResult = this.validator(value);
        if (validationResult !== true) {
          errors.push({
            path,
            message: typeof validationResult === 'string' ? validationResult : 'Custom validation failed',
            value,
            type: 'custom_error'
          });
        }
      } catch (error) {
        errors.push({
          path,
          message: `Validator error: ${error.message}`,
          value,
          type: 'validator_error'
        });
      }
    }

    // Object validation
    if (this.type === SchemaType.OBJECT && typeof value === 'object' && value !== null) {
      // Check required properties
      for (const requiredProp of this.required) {
        if (!(requiredProp in value)) {
          errors.push({
            path: path ? `${path}.${requiredProp}` : requiredProp,
            message: `Required property '${requiredProp}' is missing`,
            value: undefined,
            type: 'required_error'
          });
        }
      }

      // Validate properties
      for (const [propName, propValue] of Object.entries(value)) {
        const propSchema = this.properties[propName];
        if (propSchema) {
          const propErrors = propSchema.validate(propValue, path ? `${path}.${propName}` : propName);
          errors.push(...propErrors);
        } else if (!this.additionalProperties) {
          errors.push({
            path: path ? `${path}.${propName}` : propName,
            message: `Additional property '${propName}' is not allowed`,
            value: propValue,
            type: 'additional_property_error'
          });
        }
      }

      // Check dependencies
      for (const [prop, dependencies] of Object.entries(this.dependencies)) {
        if (prop in value) {
          for (const dep of dependencies) {
            if (!(dep in value)) {
              errors.push({
                path: path ? `${path}.${dep}` : dep,
                message: `Property '${dep}' is required when '${prop}' is present`,
                value: undefined,
                type: 'dependency_error'
              });
            }
          }
        }
      }
    }

    // Array validation
    if (this.type === SchemaType.ARRAY && Array.isArray(value)) {
      if (this.items) {
        value.forEach((item, index) => {
          const itemErrors = this.items.validate(item, path ? `${path}[${index}]` : `[${index}]`);
          errors.push(...itemErrors);
        });
      }
    }

    return errors;
  }

  validateType(value, type) {
    switch (type) {
      case SchemaType.STRING:
        return typeof value === 'string';
      case SchemaType.NUMBER:
        return typeof value === 'number';
      case SchemaType.BOOLEAN:
        return typeof value === 'boolean';
      case SchemaType.INTEGER:
        return typeof value === 'number' && Number.isInteger(value);
      case SchemaType.OBJECT:
        return typeof value === 'object' && value !== null && !Array.isArray(value);
      case SchemaType.ARRAY:
        return Array.isArray(value);
      case SchemaType.EMAIL:
        return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      case SchemaType.URL:
        return typeof value === 'string' && /^https?:\/\/.+/.test(value);
      case SchemaType.DATE:
        return value instanceof Date || (typeof value === 'string' && !isNaN(Date.parse(value)));
      case SchemaType.ANY:
        return true;
      default:
        return true;
    }
  }
}

/**
 * Configuration Value
 */
export class ConfigValue {
  constructor({
    key,
    value,
    source = ConfigSource.DEFAULT,
    schema = null,
    environment = null,
    isSecret = false,
    isRequired = false,
    description = '',
    lastModified = Date.now()
  }) {
    this.key = key;
    this.value = value;
    this.source = source;
    this.schema = schema;
    this.environment = environment;
    this.isSecret = isSecret;
    this.isRequired = isRequired;
    this.description = description;
    this.lastModified = lastModified;
  }

  validate() {
    if (!this.schema) return [];

    return this.schema.validate(this.value, this.key);
  }

  toJSON() {
    return {
      key: this.key,
      value: this.isSecret ? '[REDACTED]' : this.value,
      source: this.source,
      environment: this.environment,
      isSecret: this.isSecret,
      isRequired: this.isRequired,
      description: this.description,
      lastModified: this.lastModified
    };
  }
}

/**
 * Test Configuration Manager
 */
export class TestConfigManager {
  constructor(options = {}) {
    this.options = {
      configDir: options.configDir || './config',
      environment: options.environment || EnvironmentType.TESTING,
      validationLevel: options.validationLevel || ValidationLevel.STRICT,
      enableCache: options.enableCache !== false,
      enableWatch: options.enableWatch !== false,
      enableEncryption: options.enableEncryption !== false,
      ...options
    };

    this.configurations = new Map();
    this.schemas = new Map();
    this.watchers = new Set();
    this.cache = new Map();
    this.validators = new Map();

    this.initializeDefaultSchemas();
    this.initializeValidators();
  }

  initializeDefaultSchemas() {
    // Test environment schema
    this.schemas.set(ConfigType.TEST_ENVIRONMENT, new ConfigSchema({
      type: SchemaType.OBJECT,
      properties: {
        nodeEnv: new ConfigSchema({
          type: SchemaType.ENUM,
          enumValues: ['development', 'test', 'production'],
          defaultValue: 'test'
        }),
        testTimeout: new ConfigSchema({
          type: SchemaType.NUMBER,
          defaultValue: 30000,
          validator: (value) => value > 0 && value <= 300000
        }),
        testReporter: new ConfigSchema({
          type: SchemaType.STRING,
          defaultValue: 'spec'
        }),
        coverageEnabled: new ConfigSchema({
          type: SchemaType.BOOLEAN,
          defaultValue: true
        }),
        coverageThreshold: new ConfigSchema({
          type: SchemaType.NUMBER,
          defaultValue: 80,
          validator: (value) => value >= 0 && value <= 100
        })
      },
      required: ['nodeEnv']
    }));

    // Test suite schema
    this.schemas.set(ConfigType.TEST_SUITE, new ConfigSchema({
      type: SchemaType.OBJECT,
      properties: {
        name: new ConfigSchema({
          type: SchemaType.STRING,
          required: true
        }),
        timeout: new ConfigSchema({
          type: SchemaType.NUMBER,
          defaultValue: 30000
        }),
        retryCount: new ConfigSchema({
          type: SchemaType.INTEGER,
          defaultValue: 0,
          validator: (value) => value >= 0 && value <= 5
        }),
        parallel: new ConfigSchema({
          type: SchemaType.BOOLEAN,
          defaultValue: false
        }),
        tags: new ConfigSchema({
          type: SchemaType.ARRAY,
          defaultValue: []
        })
      },
      required: ['name']
    }));

    // Reporting schema
    this.schemas.set(ConfigType.REPORTING, new ConfigSchema({
      type: SchemaType.OBJECT,
      properties: {
        format: new ConfigSchema({
          type: SchemaType.ENUM,
          enumValues: ['json', 'html', 'junit', 'text'],
          defaultValue: 'json'
        }),
        outputDir: new ConfigSchema({
          type: SchemaType.STRING,
          defaultValue: './test-reports'
        }),
        includeConsole: new ConfigSchema({
          type: SchemaType.BOOLEAN,
          defaultValue: true
        }),
        verbose: new ConfigSchema({
          type: SchemaType.BOOLEAN,
          defaultValue: false
        })
      }
    }));
  }

  initializeValidators() {
    // Environment variable validator
    this.validators.set('environment', (value) => {
      const validEnvs = ['development', 'test', 'staging', 'production'];
      return validEnvs.includes(value);
    });

    // URL validator
    this.validators.set('url', (value) => {
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    });

    // Port validator
    this.validators.set('port', (value) => {
      const port = parseInt(value);
      return port > 0 && port <= 65535;
    });

    // File path validator
    this.validators.set('filePath', (value) => {
      return typeof value === 'string' && value.length > 0;
    });
  }

  async loadConfiguration(configType, configPath = null) {
    const key = configType;

    // Check cache first
    if (this.options.enableCache && this.cache.has(key)) {
      return this.cache.get(key);
    }

    try {
      let configData = {};

      // Load from file if specified
      if (configPath) {
        configData = await this.loadConfigFile(configPath);
      } else {
        // Load default config file
        const defaultPath = path.join(this.options.configDir, `${configType}.json`);
        configData = await this.loadConfigFile(defaultPath);
      }

      // Override with environment variables
      const envOverride = this.loadEnvironmentVariables(configType);
      configData = { ...configData, ...envOverride };

      // Validate configuration
      const schema = this.schemas.get(configType);
      if (schema) {
        const errors = schema.validate(configData);
        if (errors.length > 0) {
          if (this.options.validationLevel === ValidationLevel.STRICT) {
            throw new Error(`Configuration validation failed: ${errors.map(e => e.message).join(', ')}`);
          } else if (this.options.validationLevel === ValidationLevel.WARNING) {
            console.warn(`Configuration validation warnings: ${errors.map(e => e.message).join(', ')}`);
          }
        }
      }

      const configValue = new ConfigValue({
        key,
        value: configData,
        source: ConfigSource.FILE,
        schema,
        environment: this.options.environment
      });

      // Cache the configuration
      if (this.options.enableCache) {
        this.cache.set(key, configValue);
      }

      this.configurations.set(key, configValue);
      return configValue;

    } catch (error) {
      throw new Error(`Failed to load configuration ${configType}: ${error.message}`);
    }
  }

  async loadConfigFile(configPath) {
    try {
      const fileContent = await fs.readFile(configPath, 'utf-8');
      return JSON.parse(fileContent);
    } catch (error) {
      if (error.code === 'ENOENT') {
        // File doesn't exist, return empty object
        return {};
      }
      throw error;
    }
  }

  loadEnvironmentVariables(configType) {
    const envConfig = {};
    const prefix = `${configType.toUpperCase()}_`;

    for (const [key, value] of Object.entries(process.env)) {
      if (key.startsWith(prefix)) {
        const configKey = key.substring(prefix.length).toLowerCase();
        envConfig[configKey] = this.parseEnvironmentValue(value);
      }
    }

    return envConfig;
  }

  parseEnvironmentValue(value) {
    // Try to parse as JSON first
    try {
      return JSON.parse(value);
    } catch {
      // If not JSON, try to parse as number or boolean
      if (value.toLowerCase() === 'true') return true;
      if (value.toLowerCase() === 'false') return false;
      if (!isNaN(value) && value.trim() !== '') return Number(value);
      return value;
    }
  }

  async saveConfiguration(configType, configData, configPath = null) {
    const key = configType;
    const schema = this.schemas.get(configType);

    // Validate before saving
    if (schema) {
      const errors = schema.validate(configData);
      if (errors.length > 0) {
        throw new Error(`Configuration validation failed: ${errors.map(e => e.message).join(', ')}`);
      }
    }

    const configValue = new ConfigValue({
      key,
      value: configData,
      source: ConfigSource.FILE,
      schema,
      environment: this.options.environment,
      lastModified: Date.now()
    });

    // Save to file
    if (configPath) {
      await this.saveConfigFile(configPath, configData);
    } else {
      const defaultPath = path.join(this.options.configDir, `${configType}.json`);
      await this.saveConfigFile(defaultPath, configData);
    }

    // Update cache and memory
    if (this.options.enableCache) {
      this.cache.set(key, configValue);
    }
    this.configurations.set(key, configValue);

    return configValue;
  }

  async saveConfigFile(configPath, configData) {
    // Ensure directory exists
    const dir = path.dirname(configPath);
    await fs.mkdir(dir, { recursive: true });

    // Save file
    await fs.writeFile(configPath, JSON.stringify(configData, null, 2));
  }

  getConfiguration(configType, defaultValue = null) {
    const configValue = this.configurations.get(configType);
    if (!configValue) {
      return defaultValue;
    }
    return configValue.value;
  }

  setConfiguration(configType, configData, source = ConfigSource.FILE) {
    const schema = this.schemas.get(configType);
    const configValue = new ConfigValue({
      key: configType,
      value: configData,
      source,
      schema,
      environment: this.options.environment,
      lastModified: Date.now()
    });

    this.configurations.set(configType, configValue);

    // Update cache
    if (this.options.enableCache) {
      this.cache.set(configType, configValue);
    }

    return configValue;
  }

  async validateConfiguration(configType) {
    const configValue = this.configurations.get(configType);
    if (!configValue) {
      throw new Error(`Configuration ${configType} not found`);
    }

    const errors = configValue.validate();
    return {
      isValid: errors.length === 0,
      errors,
      config: configValue
    };
  }

  async validateAllConfigurations() {
    const results = {};

    for (const [configType, configValue] of this.configurations) {
      const errors = configValue.validate();
      results[configType] = {
        isValid: errors.length === 0,
        errors,
        config: configValue
      };
    }

    return results;
  }

  registerSchema(configType, schema) {
    this.schemas.set(configType, schema);
  }

  registerValidator(name, validator) {
    this.validators.set(name, validator);
  }

  addConfigurationWatcher(configType, callback) {
    const watcher = {
      configType,
      callback,
      lastValue: this.getConfiguration(configType)
    };

    this.watchers.add(watcher);

    // Return function to remove watcher
    return () => {
      this.watchers.delete(watcher);
    };
  }

  notifyWatchers(configType) {
    const currentValue = this.getConfiguration(configType);

    for (const watcher of this.watchers) {
      if (watcher.configType === configType) {
        try {
          watcher.callback(currentValue, watcher.lastValue);
          watcher.lastValue = currentValue;
        } catch (error) {
          console.error(`Error in configuration watcher for ${configType}:`, error);
        }
      }
    }
  }

  async exportConfigurations(outputPath) {
    const exportData = {
      exportedAt: new Date().toISOString(),
      environment: this.options.environment,
      configurations: {}
    };

    for (const [configType, configValue] of this.configurations) {
      exportData.configurations[configType] = configValue.toJSON();
    }

    await fs.writeFile(outputPath, JSON.stringify(exportData, null, 2));
    return outputPath;
  }

  async importConfigurations(inputPath) {
    const importData = JSON.parse(await fs.readFile(inputPath, 'utf-8'));

    for (const [configType, configData] of Object.entries(importData.configurations)) {
      await this.saveConfiguration(configType, configData.value);
    }

    return importData;
  }

  clearCache() {
    this.cache.clear();
  }

  reset() {
    this.configurations.clear();
    this.cache.clear();
    this.watchers.clear();
  }

  getSummary() {
    return {
      totalConfigurations: this.configurations.size,
      totalSchemas: this.schemas.size,
      totalValidators: this.validators.size,
      watchersCount: this.watchers.size,
      cacheSize: this.cache.size,
      environment: this.options.environment,
      validationLevel: this.options.validationLevel,
      hasCache: this.options.enableCache,
      hasWatch: this.options.enableWatch
    };
  }
}

// Export default instance
export default new TestConfigManager();