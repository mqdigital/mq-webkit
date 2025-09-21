import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { homedir } from 'os';

export interface ConfigurationFile {
  version: string;
  created: Date;
  updated: Date;
  cli: {
    defaultFormat: 'json' | 'text' | 'table';
    defaultExecutionMode: 'strict' | 'fallback';
    enableColors: boolean;
    enableProgress: boolean;
    maxHistory: number;
    autoBackup: boolean;
    backupLocation: string;
  };
  validation: {
    strictMode: boolean;
    enableSuggestions: boolean;
    maxErrors: number;
    customRules: Record<string, any>;
  };
  pageBuilder: {
    defaultComponents: string[];
    defaultTemplate: string;
    autoValidate: boolean;
    preserveFormatting: boolean;
  };
  componentOrdering: {
    defaultStrategy: 'type-based' | 'constraint-based' | 'manual';
    autoOptimize: boolean;
    enableConstraints: boolean;
    defaultConstraints: any[];
  };
  destructiveOperations: {
    defaultRiskLevel: 'low' | 'medium' | 'high';
    requireConfirmation: boolean;
    autoBackup: boolean;
    backupRetention: number; // days
  };
  integration: {
    enableWorkflows: boolean;
    defaultWorkflow: 'page-creation' | 'interactive' | 'non-interactive';
    stepTimeout: number; // milliseconds
    enableRetry: boolean;
    maxRetries: number;
  };
  logging: {
    level: 'error' | 'warn' | 'info' | 'debug';
    file: string;
    maxSize: string; // e.g., '10MB'
    maxFiles: number;
    enableConsole: boolean;
  };
  plugins: {
    enabled: string[];
    disabled: string[];
    config: Record<string, any>;
  };
}

export interface ConfigurationManagerOptions {
  configPath?: string;
  environment?: string;
  createIfNotExists?: boolean;
}

export class ConfigurationManager {
  private configPath: string;
  private environment: string;
  private config: ConfigurationFile | null = null;
  private defaultConfig: ConfigurationFile;

  constructor(options: ConfigurationManagerOptions = {}) {
    this.environment = options.environment || process.env.NODE_ENV || 'development';
    this.configPath = options.configPath || this.getDefaultConfigPath();
    this.defaultConfig = this.createDefaultConfig();

    if (options.createIfNotExists !== false) {
      this.loadConfig();
    }
  }

  /**
   * Get configuration file path
   */
  getConfigPath(): string {
    return this.configPath;
  }

  /**
   * Load configuration from file
   */
  loadConfig(): ConfigurationFile {
    try {
      if (!existsSync(this.configPath)) {
        // Create default config file
        this.saveConfig(this.defaultConfig);
        return this.defaultConfig;
      }

      const configContent = readFileSync(this.configPath, 'utf8');
      const config = JSON.parse(configContent);

      // Merge with defaults to ensure all properties exist
      this.config = this.mergeWithDefaults(config);
      return this.config;
    } catch (error) {
      console.warn(`Failed to load config from ${this.configPath}:`, error);
      this.config = { ...this.defaultConfig };
      return this.config;
    }
  }

  /**
   * Save configuration to file
   */
  saveConfig(config: ConfigurationFile = this.config || this.defaultConfig): void {
    try {
      // Ensure directory exists
      const configDir = dirname(this.configPath);
      if (!existsSync(configDir)) {
        mkdirSync(configDir, { recursive: true });
      }

      // Update timestamp
      config.updated = new Date();

      // Save to file
      writeFileSync(this.configPath, JSON.stringify(config, null, 2));
      this.config = config;
    } catch (error) {
      throw new Error(`Failed to save config to ${this.configPath}: ${error}`);
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): ConfigurationFile {
    if (!this.config) {
      return this.loadConfig();
    }
    return this.config;
  }

  /**
   * Get specific configuration value
   */
  get<T>(path: string): T {
    const config = this.getConfig();
    return this.getNestedValue(config, path) as T;
  }

  /**
   * Set specific configuration value
   */
  set<T>(path: string, value: T): void {
    const config = this.getConfig();
    this.setNestedValue(config, path, value);
    this.saveConfig(config);
  }

  /**
   * Update multiple configuration values
   */
  update(updates: Record<string, any>): void {
    const config = this.getConfig();

    Object.entries(updates).forEach(([path, value]) => {
      this.setNestedValue(config, path, value);
    });

    this.saveConfig(config);
  }

  /**
   * Reset configuration to defaults
   */
  reset(path?: string): void {
    if (path) {
      // Reset specific path
      const defaultValue = this.getNestedValue(this.defaultConfig, path);
      this.set(path, defaultValue);
    } else {
      // Reset entire configuration
      this.saveConfig(this.defaultConfig);
    }
  }

  /**
   * Validate configuration
   */
  validate(): { valid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      const config = this.getConfig();

      // Validate structure
      if (!config.version || typeof config.version !== 'string') {
        errors.push('Configuration version is required and must be a string');
      }

      if (!config.cli || typeof config.cli !== 'object') {
        errors.push('CLI configuration is required');
      }

      if (!config.validation || typeof config.validation !== 'object') {
        errors.push('Validation configuration is required');
      }

      // Validate specific values
      if (config.cli && !['json', 'text', 'table'].includes(config.cli.defaultFormat)) {
        errors.push('Invalid default format in CLI configuration');
      }

      if (config.cli && !['strict', 'fallback'].includes(config.cli.defaultExecutionMode)) {
        errors.push('Invalid default execution mode in CLI configuration');
      }

      if (config.logging && !['error', 'warn', 'info', 'debug'].includes(config.logging.level)) {
        errors.push('Invalid log level in logging configuration');
      }

      // Validate numeric ranges
      if (config.cli && config.cli.maxHistory < 0) {
        errors.push('Max history must be non-negative');
      }

      if (config.integration && config.integration.stepTimeout <= 0) {
        errors.push('Step timeout must be positive');
      }

      // Warnings for potentially problematic configurations
      if (config.validation && config.validation.strictMode && config.validation.enableSuggestions) {
        warnings.push('Strict mode with suggestions enabled may produce verbose output');
      }

      if (config.destructiveOperations && config.destructiveOperations.requireConfirmation === false) {
        warnings.push('Confirmation disabled for destructive operations - use with caution');
      }

    } catch (error) {
      errors.push(`Configuration validation failed: ${error}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Get environment-specific configuration
   */
  getEnvironmentConfig(environment?: string): ConfigurationFile {
    const env = environment || this.environment;
    const config = this.getConfig();

    // In a real implementation, this would load environment-specific overrides
    // For now, return the base configuration
    return config;
  }

  /**
   * Export configuration
   */
  export(format: 'json' | 'env' = 'json'): string {
    const config = this.getConfig();

    if (format === 'json') {
      return JSON.stringify(config, null, 2);
    }

    if (format === 'env') {
      const envLines: string[] = [];
      this.flattenConfig(config, '', envLines);
      return envLines.join('\n');
    }

    throw new Error(`Unsupported export format: ${format}`);
  }

  /**
   * Import configuration
   */
  import(configData: string, format: 'json' | 'env' = 'json'): void {
    let config: any;

    if (format === 'json') {
      config = JSON.parse(configData);
    } else if (format === 'env') {
      config = this.parseEnvFormat(configData);
    } else {
      throw new Error(`Unsupported import format: ${format}`);
    }

    // Merge with existing configuration
    const mergedConfig = this.mergeWithDefaults(config);
    this.saveConfig(mergedConfig);
  }

  /**
   * Get configuration schema for validation
   */
  getSchema(): any {
    return {
      type: 'object',
      properties: {
        version: { type: 'string' },
        created: { type: 'string', format: 'date-time' },
        updated: { type: 'string', format: 'date-time' },
        cli: {
          type: 'object',
          properties: {
            defaultFormat: { enum: ['json', 'text', 'table'] },
            defaultExecutionMode: { enum: ['strict', 'fallback'] },
            enableColors: { type: 'boolean' },
            enableProgress: { type: 'boolean' },
            maxHistory: { type: 'number', minimum: 0 },
            autoBackup: { type: 'boolean' },
            backupLocation: { type: 'string' },
          },
          required: ['defaultFormat', 'defaultExecutionMode'],
        },
        validation: {
          type: 'object',
          properties: {
            strictMode: { type: 'boolean' },
            enableSuggestions: { type: 'boolean' },
            maxErrors: { type: 'number', minimum: 1 },
            customRules: { type: 'object' },
          },
          required: ['strictMode', 'enableSuggestions'],
        },
      },
      required: ['version', 'cli', 'validation'],
    };
  }

  /**
   * Create default configuration
   */
  private createDefaultConfig(): ConfigurationFile {
    const now = new Date();

    return {
      version: '1.0.0',
      created: now,
      updated: now,
      cli: {
        defaultFormat: 'text',
        defaultExecutionMode: 'fallback',
        enableColors: true,
        enableProgress: true,
        maxHistory: 1000,
        autoBackup: true,
        backupLocation: join(homedir(), '.webkit', 'backups'),
      },
      validation: {
        strictMode: false,
        enableSuggestions: true,
        maxErrors: 10,
        customRules: {},
      },
      pageBuilder: {
        defaultComponents: ['header', 'content', 'footer'],
        defaultTemplate: 'default',
        autoValidate: true,
        preserveFormatting: true,
      },
      componentOrdering: {
        defaultStrategy: 'type-based',
        autoOptimize: true,
        enableConstraints: true,
        defaultConstraints: [],
      },
      destructiveOperations: {
        defaultRiskLevel: 'medium',
        requireConfirmation: true,
        autoBackup: true,
        backupRetention: 30,
      },
      integration: {
        enableWorkflows: true,
        defaultWorkflow: 'page-creation',
        stepTimeout: 30000,
        enableRetry: true,
        maxRetries: 3,
      },
      logging: {
        level: 'info',
        file: join(homedir(), '.webkit', 'logs', 'webkit.log'),
        maxSize: '10MB',
        maxFiles: 5,
        enableConsole: true,
      },
      plugins: {
        enabled: [],
        disabled: [],
        config: {},
      },
    };
  }

  /**
   * Get default configuration path
   */
  private getDefaultConfigPath(): string {
    const configDir = join(homedir(), '.webkit');
    return join(configDir, 'config.json');
  }

  /**
   * Merge configuration with defaults
   */
  private mergeWithDefaults(config: any): ConfigurationFile {
    const merged = { ...this.defaultConfig };

    // Deep merge configuration
    this.deepMerge(merged, config);

    return merged;
  }

  /**
   * Deep merge objects
   */
  private deepMerge(target: any, source: any): void {
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        this.deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  /**
   * Get nested value from object using dot notation
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Set nested value in object using dot notation
   */
  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;

    let current = obj;
    for (const key of keys) {
      if (!current[key] || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }

    current[lastKey] = value;
  }

  /**
   * Flatten configuration for env format
   */
  private flattenConfig(obj: any, prefix: string, lines: string[]): void {
    for (const key in obj) {
      const value = obj[key];
      const fullKey = prefix ? `${prefix}_${key.toUpperCase()}` : key.toUpperCase();

      if (value && typeof value === 'object' && !Array.isArray(value)) {
        this.flattenConfig(value, fullKey, lines);
      } else {
        lines.push(`WEBKIT_${fullKey}=${value}`);
      }
    }
  }

  /**
   * Parse environment format configuration
   */
  private parseEnvFormat(envContent: string): any {
    const config: any = {};
    const lines = envContent.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, value] = trimmed.split('=', 2);
        if (key && value !== undefined) {
          const configKey = key.replace(/^WEBKIT_/, '').toLowerCase().replace(/_/g, '.');
          this.setNestedValue(config, configKey, this.parseValue(value));
        }
      }
    }

    return config;
  }

  /**
   * Parse string value to appropriate type
   */
  private parseValue(value: string): any {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === 'null') return null;
    if (value === 'undefined') return undefined;

    // Try to parse as number
    if (!isNaN(Number(value)) && value.trim() !== '') {
      return Number(value);
    }

    // Try to parse as JSON
    if ((value.startsWith('{') && value.endsWith('}')) || (value.startsWith('[') && value.endsWith(']'))) {
      try {
        return JSON.parse(value);
      } catch {
        // Not valid JSON, return as string
      }
    }

    return value;
  }
}

export class ConfigurationService {
  private configPath: string;
  private config: ConfigurationFile;
  private environment: string;

  constructor(options: {
    configPath?: string;
    environment?: string;
  } = {}) {
    this.configPath = options.configPath || join(homedir(), '.webkit', 'config.json');
    this.environment = options.environment || 'development';

    this.loadConfiguration();
  }

  /**
   * Load configuration from file
   */
  private loadConfiguration(): void {
    if (existsSync(this.configPath)) {
      try {
        const configData = readFileSync(this.configPath, 'utf8');
        const loadedConfig = JSON.parse(configData);
        this.config = this.mergeWithDefaults(loadedConfig);
      } catch (error) {
        this.warn('Failed to load configuration, using defaults', { error });
        this.config = this.defaultConfig;
      }
    } else {
      this.config = this.defaultConfig;
      this.saveConfiguration();
    }
  }

  /**
   * Public method to reload configuration
   */
  public loadConfig(): void {
    this.loadConfiguration();
  }

  /**
   * Save configuration to file
   */
  public saveConfiguration(): void {
    try {
      this.config.updated = new Date();
      const configDir = dirname(this.configPath);
      if (!existsSync(configDir)) {
        mkdirSync(configDir, { recursive: true });
      }
      writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
    } catch (error) {
      this.error('Failed to save configuration', { error });
    }
  }

  /**
   * Get configuration value
   */
  public get<T = any>(path: string): T {
    return this.getNestedValue(this.config, path);
  }

  /**
   * Set configuration value
   */
  public set(path: string, value: any): void {
    this.setNestedValue(this.config, path, value);
    this.saveConfiguration();
  }

  /**
   * Get complete configuration
   */
  public getConfig(): ConfigurationFile {
    return { ...this.config };
  }

  /**
   * Reset configuration to defaults
   */
  public reset(): void {
    this.config = this.defaultConfig;
    this.saveConfiguration();
  }

  /**
   * Export configuration to environment format
   */
  public exportToEnv(filePath: string): void {
    const lines: string[] = [];
    this.flattenConfig(this.config, '', lines);

    try {
      writeFileSync(filePath, lines.join('\n'));
    } catch (error) {
      this.error('Failed to export configuration to env format', { error });
    }
  }

  /**
   * Import configuration from environment format
   */
  public importFromEnv(filePath: string): void {
    try {
      const envContent = readFileSync(filePath, 'utf8');
      const envConfig = this.parseEnvFormat(envContent);
      this.config = this.mergeWithDefaults(envConfig);
      this.saveConfiguration();
    } catch (error) {
      this.error('Failed to import configuration from env format', { error });
    }
  }

  /**
   * Get environment-specific configuration
   */
  public getEnvironmentConfig(env?: string): ConfigurationFile {
    const targetEnv = env || this.environment;
    const envConfig = this.getNestedValue(this.config, `environments.${targetEnv}`);
    return envConfig || this.config;
  }

  /**
   * Get default configuration
   */
  private get defaultConfig(): ConfigurationFile {
    const now = new Date();
    return {
      version: '1.0.0',
      created: now,
      updated: now,
      cli: {
        defaultFormat: 'text',
        defaultExecutionMode: 'fallback',
        enableColors: true,
        enableProgress: true,
        maxHistory: 1000,
        autoBackup: true,
        backupLocation: join(homedir(), '.webkit', 'backups'),
      },
      validation: {
        strictMode: false,
        enableSuggestions: true,
        maxErrors: 10,
        customRules: {},
      },
      pageBuilder: {
        defaultComponents: ['header', 'content', 'footer'],
        defaultTemplate: 'default',
        autoValidate: true,
        preserveFormatting: true,
      },
      componentOrdering: {
        defaultStrategy: 'type-based',
        autoOptimize: true,
        enableConstraints: true,
        defaultConstraints: [],
      },
      destructiveOperations: {
        defaultRiskLevel: 'medium',
        requireConfirmation: true,
        autoBackup: true,
        backupRetention: 30,
      },
      integration: {
        enableWorkflows: true,
        defaultWorkflow: 'page-creation',
        stepTimeout: 30000,
        enableRetry: true,
        maxRetries: 3,
      },
      logging: {
        level: 'info',
        file: join(homedir(), '.webkit', 'logs', 'webkit.log'),
        maxSize: '10MB',
        maxFiles: 5,
        enableConsole: true,
      },
      plugins: {
        enabled: [],
        disabled: [],
        config: {},
      },
    };
  }

  /**
   * Get default configuration path
   */
  private getDefaultConfigPath(): string {
    const configDir = join(homedir(), '.webkit');
    return join(configDir, 'config.json');
  }

  /**
   * Merge configuration with defaults
   */
  private mergeWithDefaults(config: any): ConfigurationFile {
    const merged = { ...this.defaultConfig };

    // Deep merge configuration
    this.deepMerge(merged, config);

    return merged;
  }

  /**
   * Deep merge objects
   */
  private deepMerge(target: any, source: any): void {
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        this.deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  /**
   * Get nested value from object using dot notation
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Set nested value in object using dot notation
   */
  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;

    let current = obj;
    for (const key of keys) {
      if (!current[key] || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }

    current[lastKey] = value;
  }

  /**
   * Flatten configuration for env format
   */
  private flattenConfig(obj: any, prefix: string, lines: string[]): void {
    for (const key in obj) {
      const value = obj[key];
      const fullKey = prefix ? `${prefix}_${key.toUpperCase()}` : key.toUpperCase();

      if (value && typeof value === 'object' && !Array.isArray(value)) {
        this.flattenConfig(value, fullKey, lines);
      } else {
        lines.push(`WEBKIT_${fullKey}=${value}`);
      }
    }
  }

  /**
   * Parse environment format configuration
   */
  private parseEnvFormat(envContent: string): any {
    const config: any = {};
    const lines = envContent.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, value] = trimmed.split('=', 2);
        if (key && value !== undefined) {
          const configKey = key.replace(/^WEBKIT_/, '').toLowerCase().replace(/_/g, '.');
          this.setNestedValue(config, configKey, this.parseValue(value));
        }
      }
    }

    return config;
  }

  /**
   * Parse string value to appropriate type
   */
  private parseValue(value: string): any {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === 'null') return null;
    if (value === 'undefined') return undefined;

    // Try to parse as number
    if (!isNaN(Number(value)) && value.trim() !== '') {
      return Number(value);
    }

    // Try to parse as JSON
    if ((value.startsWith('{') && value.endsWith('}')) || (value.startsWith('[') && value.endsWith(']'))) {
      try {
        return JSON.parse(value);
      } catch {
        // Not valid JSON, return as string
      }
    }

    return value;
  }

  /**
   * Log info message
   */
  private info(message: string, metadata?: any): void {
    console.log(`[Config] ${message}`, metadata);
  }

  /**
   * Log warning message
   */
  private warn(message: string, metadata?: any): void {
    console.warn(`[Config] ${message}`, metadata);
  }

  /**
   * Log error message
   */
  private error(message: string, metadata?: any): void {
    console.error(`[Config] ${message}`, metadata);
  }
}