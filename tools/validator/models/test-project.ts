import { Module } from './module';
import { Page } from './page';
import { ValidationError } from './validation-error';

/**
 * Represents a WebKit project created for validation purposes.
 * Implements the TestProject entity from the data model.
 */
export class TestProject {
  readonly projectName: string;
  readonly projectPath: string;
  readonly templateName: 'base' | 'cms' | 'modern';
  readonly templateId: string;
  readonly creationTimestamp: Date;
  readonly status: 'pending' | 'creating' | 'created' | 'failed';
  readonly buildStatus: 'not_built' | 'building' | 'success' | 'failed';
  readonly modules: Module[];
  readonly pages: Page[];
  readonly errors: ValidationError[];

  constructor(data: {
    projectName: string;
    projectPath: string;
    templateName: 'base' | 'cms' | 'modern';
    templateId: string;
    creationTimestamp?: Date;
    status?: 'pending' | 'creating' | 'created' | 'failed';
    buildStatus?: 'not_built' | 'building' | 'success' | 'failed';
    modules?: Module[];
    pages?: Page[];
    errors?: ValidationError[];
  }) {
    // Validate required fields
    if (!data.projectName || !/^[a-zA-Z0-9_-]+$/.test(data.projectName)) {
      throw new Error('Invalid project name: must contain only letters, numbers, hyphens, and underscores');
    }

    if (!data.projectPath) {
      throw new Error('Project path is required');
    }

    if (!['base', 'cms', 'modern'].includes(data.templateName)) {
      throw new Error('Invalid template name: must be one of base, cms, modern');
    }

    if (!data.templateId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.templateId)) {
      throw new Error('Invalid template ID: must be a valid UUID');
    }

    this.projectName = data.projectName;
    this.projectPath = data.projectPath;
    this.templateName = data.templateName;
    this.templateId = data.templateId;
    this.creationTimestamp = data.creationTimestamp || new Date();
    this.status = data.status || 'pending';
    this.buildStatus = data.buildStatus || 'not_built';
    this.modules = data.modules || [];
    this.pages = data.pages || [];
    this.errors = data.errors || [];
  }

  /**
   * Create a new TestProject instance with updated status
   */
  withStatus(status: 'pending' | 'creating' | 'created' | 'failed'): TestProject {
    return new TestProject({ ...this, status });
  }

  /**
   * Create a new TestProject instance with updated build status
   */
  withBuildStatus(buildStatus: 'not_built' | 'building' | 'success' | 'failed'): TestProject {
    return new TestProject({ ...this, buildStatus });
  }

  /**
   * Add a module to the project
   */
  withModule(module: Module): TestProject {
    return new TestProject({
      ...this,
      modules: [...this.modules, module]
    });
  }

  /**
   * Add a page to the project
   */
  withPage(page: Page): TestProject {
    return new TestProject({
      ...this,
      pages: [...this.pages, page]
    });
  }

  /**
   * Add an error to the project
   */
  withError(error: ValidationError): TestProject {
    return new TestProject({
      ...this,
      errors: [...this.errors, error]
    });
  }

  /**
   * Check if project is in valid state
   */
  isValid(): boolean {
    return this.status === 'created' && this.errors.length === 0;
  }

  /**
   * Check if project build was successful
   */
  buildSuccessful(): boolean {
    return this.buildStatus === 'success';
  }

  /**
   * Get module by name
   */
  getModule(moduleName: string): Module | undefined {
    return this.modules.find(m => m.moduleName === moduleName);
  }

  /**
   * Get page by name
   */
  getPage(pageName: string): Page | undefined {
    return this.pages.find(p => p.pageName === pageName);
  }

  /**
   * Check if blog module is installed
   */
  hasBlogModule(): boolean {
    return this.modules.some(m => m.moduleName === 'blog');
  }

  /**
   * Get project directory contents
   */
  async getProjectFiles(): Promise<string[]> {
    const fs = await import('fs/promises');
    const path = await import('path');

    async function getFiles(dir: string, basePath: string = ''): Promise<string[]> {
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        const files: string[] = [];

        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          const relativePath = path.join(basePath, entry.name);

          if (entry.isDirectory()) {
            files.push(...await getFiles(fullPath, relativePath));
          } else {
            files.push(relativePath);
          }
        }

        return files;
      } catch (error) {
        return [];
      }
    }

    return getFiles(this.projectPath);
  }

  /**
   * Check if required project files exist
   */
  async validateRequiredFiles(): Promise<boolean> {
    const requiredFiles = [
      'package.json',
      'svelte.config.js',
      'tailwind.config.js',
      'src/routes/+page.svelte'
    ];

    try {
      const fs = await import('fs/promises');
      const path = await import('path');

      for (const file of requiredFiles) {
        const filePath = path.join(this.projectPath, file);
        if (!(await fs.stat(filePath)).isFile()) {
          return false;
        }
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      projectName: this.projectName,
      projectPath: this.projectPath,
      templateName: this.templateName,
      templateId: this.templateId,
      creationTimestamp: this.creationTimestamp.toISOString(),
      status: this.status,
      buildStatus: this.buildStatus,
      modules: this.modules.map(m => m.toJSON()),
      pages: this.pages.map(p => p.toJSON()),
      errors: this.errors.map(e => e.toJSON())
    };
  }

  /**
   * Create TestProject from JSON
   */
  static fromJSON(json: any): TestProject {
    return new TestProject({
      projectName: json.projectName,
      projectPath: json.projectPath,
      templateName: json.templateName,
      templateId: json.templateId,
      creationTimestamp: new Date(json.creationTimestamp),
      status: json.status,
      buildStatus: json.buildStatus,
      modules: json.modules?.map((m: any) => Module.fromJSON(m)) || [],
      pages: json.pages?.map((p: any) => Page.fromJSON(p)) || [],
      errors: json.errors?.map((e: any) => ValidationError.fromJSON(e)) || []
    });
  }

  /**
   * Create a test project from directory
   */
  static async fromDirectory(projectPath: string, projectName: string): Promise<TestProject> {
    const fs = await import('fs/promises');
    const path = await import('path');

    try {
      // Read package.json to get project info
      const packageJsonPath = path.join(projectPath, 'package.json');
      const packageJsonContent = await fs.readFile(packageJsonPath, 'utf-8');
      const packageJson = JSON.parse(packageJsonContent);

      // Determine template from package.json or default to base
      const templateName = packageJson.template || 'base';
      const templateId = packageJson.templateId || '39f55975-9cd7-465e-bf45-641782ee19ab';

      // Get file stats
      const stats = await fs.stat(projectPath);
      const creationTimestamp = new Date(stats.birthtime);

      return new TestProject({
        projectName,
        projectPath,
        templateName,
        templateId,
        creationTimestamp,
        status: 'created',
        buildStatus: 'not_built'
      });
    } catch (error) {
      throw new Error(`Failed to create TestProject from directory: ${error}`);
    }
  }
}