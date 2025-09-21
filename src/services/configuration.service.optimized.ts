import { readFile, writeFile, mkdir, access } from 'fs/promises';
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

/**
 * Optimized Configuration Service with performance improvements
 */
export class ConfigurationManager {
  private configPath: string;
  private environment: string;
  private config: ConfigurationFile | null = null;
  private defaultConfig: ConfigurationFile;
  private configCache: Map<string, ConfigurationFile> = new Map();
  private loadingPromise: Promise<ConfigurationFile> | null = null;

  constructor(options: ConfigurationManagerOptions = {}) {
    this.environment = options.environment || process.env.NODE_ENV || 'development';
    this.configPath = options.configPath || this.getDefaultConfigPath();
    this.defaultConfig = this.createDefaultConfig();

    // Only load config if explicitly requested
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
   * Load configuration from file (optimized with caching and async)
   */
  async loadConfig(): Promise<ConfigurationFile> {
    // Return cached config if available
    if (this.config) {
      return this.config;
    }

    // Return existing loading promise if already loading
    if (this.loadingPromise) {
      return this.loadingPromise;
    }

    // Check environment-specific cache
    const cacheKey = `${this.environment}:${this.configPath}`;
    if (this.configCache.has(cacheKey)) {
      this.config = this.configCache.get(cacheKey)!;
      return this.config;
    }

    // Start loading
    this.loadingPromise = this.performLoadConfig();

    try {
      const result = await this.loadingPromise;
      return result;
    } finally {
      this.loadingPromise = null;
    }
  }

  /**
   * Perform the actual config loading
   */
  private async performLoadConfig(): Promise<ConfigurationFile> {
    try {
      // Check if file exists asynchronously
      await access(this.configPath);

      const configContent = await readFile(this.configPath, 'utf8');
      const config = JSON.parse(configContent);

      // Merge with defaults to ensure all properties exist
      this.config = this.mergeWithDefaults(config);

      // Cache the result
      const cacheKey = `${this.environment}:${this.configPath}`;
      this.configCache.set(cacheKey, this.config);

      return this.config;
    } catch (error) {
      if (error.code === 'ENOENT') {
        // Create default config file
        await this.saveConfig(this.defaultConfig);
        this.config = this.defaultConfig;
        return this.defaultConfig;
      }

      console.warn(`Failed to load config from ${this.configPath}:`, error);
      this.config = { ...this.defaultConfig };
      return this.config;
    }
  }

  /**
   * Save configuration to file (optimized async)
   */
  async saveConfig(config: ConfigurationFile = this.config || this.defaultConfig): Promise<void> {
    try {
      // Ensure directory exists asynchronously
      const configDir = dirname(this.configPath);
      try {
        await access(configDir);
      } catch (error) {
        if (error.code === 'ENOENT') {
          await mkdir(configDir, { recursive: true });
        }
      }

      // Update timestamp
      config.updated = new Date();

      // Save to file asynchronously
      const configContent = JSON.stringify(config, null, 2);
      await writeFile(this.configPath, configContent);

      this.config = config;

      // Update cache
      const cacheKey = `${this.environment}:${this.configPath}`;
      this.configCache.set(cacheKey, config);

    } catch (error) {
      throw new Error(`Failed to save config to ${this.configPath}: ${error}`);
    }
  }

  /**
   * Get current configuration (async version)
   */
  async getConfig(): Promise<ConfigurationFile> {
    if (!this.config) {
      return await this.loadConfig();
    }
    return this.config;
  }

  /**
   * Get specific configuration value (async version)
   */
  async get<T>(path: string): Promise<T> {
    const config = await this.getConfig();
    return this.getNestedValue(config, path) as T;
  }

  /**
   * Set specific configuration value (async version)
   */
  async set<T>(path: string, value: T): Promise<void> {
    const config = await this.getConfig();
    this.setNestedValue(config, path, value);
    await this.saveConfig(config);
  }

  /**
   * Update multiple configuration values (batched for performance)
   */
  async update(updates: Record<string, any>): Promise<void> {
    const config = await this.getConfig();

    // Batch updates to minimize file writes
    let hasChanges = false;
    Object.entries(updates).forEach(([path, value]) => {
      const currentValue = this.getNestedValue(config, path);
      if (JSON.stringify(currentValue) !== JSON.stringify(value)) {
        this.setNestedValue(config, path, value);
        hasChanges = true;
      }
    });

    if (hasChanges) {
      await this.saveConfig(config);
    }
  }

  /**
   * Reset configuration to defaults (async version)
   */
  async reset(path?: string): Promise<void> {
    if (path) {
      // Reset specific path
      const defaultValue = this.getNestedValue(this.defaultConfig, path);
      await this.set(path, defaultValue);
    } else {
      // Reset entire configuration
      await this.saveConfig(this.defaultConfig);
    }
  }

  /**
   * Validate configuration (cached for performance)
   */
  private validationCache: Map<string, { valid: boolean; errors: string[]; warnings: string[] }> = new Map();

  async validate(): Promise<{ valid: boolean; errors: string[]; warnings: string[] }> {
    const config = await this.getConfig();
    const configHash = JSON.stringify(config);

    // Check cache
    if (this.validationCache.has(configHash)) {
      return this.validationCache.get(configHash)!;
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Validate required fields
      if (!config.version) {
        errors.push('Configuration version is required');
      }

      if (!config.cli) {
        errors.push('CLI configuration is required');
      }

      // Validate CLI settings
      if (config.cli) {
        if (!['json', 'text', 'table'].includes(config.cli.defaultFormat)) {
          errors.push('Invalid default format');
        }

        if (!['strict', 'fallback'].includes(config.cli.defaultExecutionMode)) {
          errors.push('Invalid default execution mode');
        }

        if (config.cli.maxHistory < 0) {
          errors.push('Max history must be non-negative');
        }
      }

      // Validate validation settings
      if (config.validation) {
        if (config.validation.maxErrors < 0) {
          errors.push('Max errors must be non-negative');
        }
      }

      // Validate integration settings
      if (config.integration) {
        if (config.integration.stepTimeout < 0) {
          errors.push('Step timeout must be non-negative');
        }

        if (config.integration.maxRetries < 0) {
          errors.push('Max retries must be non-negative');
        }
      }

      // Validate logging settings
      if (config.logging) {
        if (!['error', 'warn', 'info', 'debug'].includes(config.logging.level)) {
          errors.push('Invalid logging level');
        }

        if (config.logging.maxFiles < 0) {
          errors.push('Max files must be non-negative');
        }
      }

      // Performance warnings
      if (config.cli && config.cli.maxHistory > 1000) {
        warnings.push('Large max history may impact performance');
      }

      if (config.validation && config.validation.maxErrors > 100) {
        warnings.push('Large max errors may impact performance');
      }

      const result = { valid: errors.length === 0, errors, warnings };

      // Cache result
      this.validationCache.set(configHash, result);

      return result;
    } catch (error) {
      return {
        valid: false,
        errors: [`Configuration validation failed: ${error}`],
        warnings: []
      };
    }
  }

  /**
   * Get default configuration path
   */
  private getDefaultConfigPath(): string {
    return join(homedir(), '.webkit', 'config.json');
  }

  /**
   * Create default configuration (optimized with object reuse)
   */
  private static defaultConfigCache: ConfigurationFile | null = null;

  private createDefaultConfig(): ConfigurationFile {
    // Reuse default config object to reduce memory allocation
    if (ConfigurationManager.defaultConfigCache) {
      return JSON.parse(JSON.stringify(ConfigurationManager.defaultConfigCache));
    }

    const defaultConfig: ConfigurationFile = {
      version: '1.0.0',
      created: new Date(),
      updated: new Date(),
      cli: {
        defaultFormat: 'json',
        defaultExecutionMode: 'strict',
        enableColors: true,
        enableProgress: true,
        maxHistory: 100,
        autoBackup: true,
        backupLocation: join(homedir(), '.webkit', 'backups')
      },
      validation: {
        strictMode: true,
        enableSuggestions: true,
        maxErrors: 10,
        customRules: {}
      },
      pageBuilder: {
        defaultComponents: ['navigation', 'hero', 'footer'],
        defaultTemplate: 'base',
        autoValidate: true,
        preserveFormatting: true
      },
      componentOrdering: {
        defaultStrategy: 'type-based',
        autoOptimize: true,
        enableConstraints: true,
        defaultConstraints: []
      },
      destructiveOperations: {
        defaultRiskLevel: 'medium',
        requireConfirmation: true,
        autoBackup: true,
        backupRetention: 30
      },
      integration: {
        enableWorkflows: true,
        defaultWorkflow: 'interactive',
        stepTimeout: 30000,
        enableRetry: true,
        maxRetries: 3
      },
      logging: {
        level: 'info',
        file: join(homedir(), '.webkit', 'logs', 'webkit.log'),
        maxSize: '10MB',
        maxFiles: 5,
        enableConsole: true
      },
      plugins: {
        enabled: [],
        disabled: [],
        config: {}
      }
    };

    // Cache the default config
    ConfigurationManager.defaultConfigCache = JSON.parse(JSON.stringify(defaultConfig));

    return defaultConfig;
  }

  /**
   * Merge configuration with defaults (optimized for performance)
   */
  private mergeWithDefaults(config: Partial<ConfigurationFile>): ConfigurationFile {
    const merged = JSON.parse(JSON.stringify(this.defaultConfig));

    // Deep merge helper function
    const deepMerge = (target: any, source: any): void => {
      for (const key in source) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          if (!target[key]) target[key] = {};
          deepMerge(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
    };

    deepMerge(merged, config);
    return merged;
  }

  /**
   * Get nested value from configuration
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Set nested value in configuration
   */
  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    const target = keys.reduce((current, key) => {
      if (!current[key]) current[key] = {};
      return current[key];
    }, obj);
    target[lastKey] = value;
  }

  /**
   * Clear cache (useful for testing or config reload)
   */
  clearCache(): void {
    this.configCache.clear();
    this.validationCache.clear();
    this.config = null;
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { configCacheSize: number; validationCacheSize: number } {
    return {
      configCacheSize: this.configCache.size,
      validationCacheSize: this.validationCache.size
    };
  }
}