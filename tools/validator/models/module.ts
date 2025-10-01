/**
 * Represents a functional module that can be added to a WebKit project.
 * Implements the Module entity from the data model.
 */
export class Module {
  readonly moduleName: string;
  readonly version: string;
  readonly installStatus: 'not_installed' | 'installing' | 'installed' | 'failed';
  readonly installTimestamp?: Date;
  readonly dependencies: string[];
  readonly configFiles: string[];
  readonly errors: string[];

  constructor(data: {
    moduleName: string;
    version: string;
    installStatus: 'not_installed' | 'installing' | 'installed' | 'failed';
    installTimestamp?: Date;
    dependencies?: string[];
    configFiles?: string[];
    errors?: string[];
  }) {
    // Validate required fields
    if (!data.moduleName || data.moduleName.length === 0) {
      throw new Error('Module name is required');
    }

    if (!data.version || !/^\d+\.\d+\.\d+$/.test(data.version)) {
      throw new Error('Version must follow semantic versioning (x.y.z)');
    }

    if (!['not_installed', 'installing', 'installed', 'failed'].includes(data.installStatus)) {
      throw new Error('Invalid install status');
    }

    this.moduleName = data.moduleName;
    this.version = data.version;
    this.installStatus = data.installStatus;
    this.installTimestamp = data.installTimestamp;
    this.dependencies = data.dependencies || [];
    this.configFiles = data.configFiles || [];
    this.errors = data.errors || [];
  }

  /**
   * Create a new Module instance with updated status
   */
  withStatus(status: 'not_installed' | 'installing' | 'installed' | 'failed'): Module {
    return new Module({
      ...this,
      installStatus: status,
      installTimestamp: status === 'installed' ? new Date() : this.installTimestamp
    });
  }

  /**
   * Add a dependency
   */
  withDependency(dependency: string): Module {
    return new Module({
      ...this,
      dependencies: [...this.dependencies, dependency]
    });
  }

  /**
   * Add a config file
   */
  withConfigFile(configFile: string): Module {
    return new Module({
      ...this,
      configFiles: [...this.configFiles, configFile]
    });
  }

  /**
   * Add an error
   */
  withError(error: string): Module {
    return new Module({
      ...this,
      errors: [...this.errors, error],
      installStatus: 'failed'
    });
  }

  /**
   * Check if module is successfully installed
   */
  isInstalled(): boolean {
    return this.installStatus === 'installed' && this.errors.length === 0;
  }

  /**
   * Check if module is currently being installed
   */
  isInstalling(): boolean {
    return this.installStatus === 'installing';
  }

  /**
   * Get installation duration
   */
  getInstallationDuration(): number | null {
    if (!this.installTimestamp) {
      return null;
    }
    return Date.now() - this.installTimestamp.getTime();
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      moduleName: this.moduleName,
      version: this.version,
      installStatus: this.installStatus,
      installTimestamp: this.installTimestamp?.toISOString(),
      dependencies: this.dependencies,
      configFiles: this.configFiles,
      errors: this.errors
    };
  }

  /**
   * Create Module from JSON
   */
  static fromJSON(json: any): Module {
    return new Module({
      moduleName: json.moduleName,
      version: json.version,
      installStatus: json.installStatus,
      installTimestamp: json.installTimestamp ? new Date(json.installTimestamp) : undefined,
      dependencies: json.dependencies || [],
      configFiles: json.configFiles || [],
      errors: json.errors || []
    });
  }

  /**
   * Create a blog module instance
   */
  static createBlog(): Module {
    return new Module({
      moduleName: 'blog',
      version: '1.0.0',
      installStatus: 'not_installed',
      dependencies: ['@sveltejs/kit', 'tailwindcss'],
      configFiles: ['blog.config.js', 'src/routes/blog/+page.svelte']
    });
  }

  /**
   * Create a cms module instance
   */
  static createCMS(): Module {
    return new Module({
      moduleName: 'cms',
      version: '1.0.0',
      installStatus: 'not_installed',
      dependencies: ['payload/cms', '@payloadcms/richtext-slate'],
      configFiles: ['payload.config.ts', 'src/cms/components']
    });
  }

  /**
   * Create a contact module instance
   */
  static createContact(): Module {
    return new Module({
      moduleName: 'contact',
      version: '1.0.0',
      installStatus: 'not_installed',
      dependencies: [],
      configFiles: ['src/routes/contact/+page.svelte', 'src/lib/contact-form.ts']
    });
  }
}