import {
  PageDefinition as PageDefinitionType,
  ComponentOrder as ComponentOrderType,
  ComponentConfig,
  CLICommandResult,
  PageBuilderOptions
} from '../cli/enhanced/enhanced-cli-types.js';
import { PageDefinitionModel } from '../models/page-definition.js';
import { ComponentOrderModel } from '../models/component-order.js';
import { InteractiveSessionModel } from '../models/interactive-session.js';
import { ComponentSelectionModel } from '../models/component-selection.js';
import { DestructiveOperationWarningModel } from '../models/destructive-operation-warning.js';

export interface PageCreateResult extends CLICommandResult {
  page?: PageDefinitionModel;
  filePath?: string;
  backupPath?: string;
}

export interface SessionInfo {
  sessionId: string;
  pageName: string;
  status: 'active' | 'completed' | 'cancelled';
  componentCount: number;
  createdAt: Date;
}

export interface ComponentInfo {
  id: string;
  name: string;
  type: string;
  description: string;
  configurable: boolean;
  configSchema?: Record<string, any>;
}

export class PageBuilderService {
  private activeSessions: Map<string, InteractiveSessionModel> = new Map();
  private availableComponents: ComponentInfo[] = [
    {
      id: 'header',
      name: 'Header',
      type: 'navigation',
      description: 'Website header with navigation',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: true },
        logo: { type: 'string', required: false },
        navigation: { type: 'array', required: false },
      },
    },
    {
      id: 'footer',
      name: 'Footer',
      type: 'layout',
      description: 'Website footer with links',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: false },
        links: { type: 'array', required: false },
        copyright: { type: 'string', required: false },
      },
    },
    {
      id: 'hero',
      name: 'Hero Section',
      type: 'content',
      description: 'Main hero section with title and subtitle',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: true },
        subtitle: { type: 'string', required: false },
        content: { type: 'string', required: false },
        backgroundImage: { type: 'string', required: false },
      },
    },
    {
      id: 'card',
      name: 'Card Component',
      type: 'content',
      description: 'Content card with image and text',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: true },
        content: { type: 'string', required: true },
        image: { type: 'string', required: false },
        link: { type: 'string', required: false },
      },
    },
    {
      id: 'navigation',
      name: 'Navigation Menu',
      type: 'navigation',
      description: 'Navigation menu with links',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: true },
        items: { type: 'array', required: true },
        orientation: { type: 'string', enum: ['horizontal', 'vertical'], required: false },
      },
    },
    {
      id: 'form',
      name: 'Contact Form',
      type: 'form',
      description: 'Contact form with validation',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: true },
        description: { type: 'string', required: false },
        fields: { type: 'array', required: true },
        submitButton: { type: 'string', required: false },
      },
    },
    {
      id: 'testimonials',
      name: 'Testimonials',
      type: 'content',
      description: 'Customer testimonials section',
      configurable: true,
      configSchema: {
        title: { type: 'string', required: true },
        testimonials: { type: 'array', required: true },
        layout: { type: 'string', enum: ['grid', 'carousel'], required: false },
      },
    },
  ];

  /**
   * Create a new page
   */
  async createPage(options: PageBuilderOptions): Promise<PageCreateResult> {
    try {
      // Validate page name
      if (!this.isValidPageName(options.pageName)) {
        return {
          success: false,
          error: `Invalid page name: ${options.pageName}. Page names must contain only lowercase letters, numbers, and hyphens.`,
        };
      }

      // Check if page already exists
      if (await this.pageExists(options.pageName) && !options.force) {
        return {
          success: false,
          error: `Page "${options.pageName}" already exists. Use --force to overwrite.`,
        };
      }

      // Validate components
      const components = options.components || [];
      const invalidComponents = components.filter(comp => !this.isValidComponent(comp));
      if (invalidComponents.length > 0) {
        return {
          success: false,
          error: `Invalid components: ${invalidComponents.join(', ')}. Available components: ${this.availableComponents.map(c => c.id).join(', ')}`,
        };
      }

      // Create backup if overwriting
      let backupPath: string | undefined;
      if (await this.pageExists(options.pageName)) {
        const backupResult = await this.createPageBackup(options.pageName);
        if (!backupResult.success) {
          return {
            success: false,
            error: `Failed to create backup: ${backupResult.error}`,
          };
        }
        backupPath = backupResult.backupPath;
      }

      // Create page definition
      const page = this.createPageDefinition(options);

      // Generate page files
      const filePath = await this.generatePageFiles(page);

      // Save page configuration
      await this.savePageConfiguration(page);

      return {
        success: true,
        message: `Page "${options.pageName}" created successfully.`,
        page,
        filePath,
        backupPath,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create page',
      };
    }
  }

  /**
   * Start interactive page builder session
   */
  async startInteractiveSession(pageName: string, sessionId?: string): Promise<SessionInfo> {
    // Validate page name
    if (!this.isValidPageName(pageName)) {
      throw new Error(`Invalid page name: ${pageName}`);
    }

    // Create session
    const session = InteractiveSessionModel.create('page-builder');
    this.activeSessions.set(session.id, session);

    return {
      sessionId: session.id,
      pageName,
      status: 'active',
      componentCount: 0,
      createdAt: session.startTime,
    };
  }

  /**
   * Add component to interactive session
   */
  async addComponentToSession(
    sessionId: string,
    selection: {
      componentId: string;
      order?: number;
      configuration?: ComponentConfig;
    }
  ): Promise<CLICommandResult> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      return {
        success: false,
        error: `Session "${sessionId}" not found`,
      };
    }

    if (!session.isActive()) {
      return {
        success: false,
        error: `Session "${sessionId}" is not active`,
      };
    }

    // Validate component
    if (!this.isValidComponent(selection.componentId)) {
      return {
        success: false,
        error: `Invalid component: ${selection.componentId}`,
      };
    }

    // Create component selection
    const componentSelection = ComponentSelectionModel.create(
      sessionId,
      selection.componentId,
      selection.order || session.parameters.length,
      selection.configuration || {}
    );

    // Add to session
    session.addParameter({
      parameterId: 'component',
      value: componentSelection,
      collectedAt: new Date(),
      method: 'interactive',
    });

    return {
      success: true,
      message: `Component "${selection.componentId}" added to session`,
    };
  }

  /**
   * Complete interactive session and create page
   */
  async completeInteractiveSession(sessionId: string): Promise<PageCreateResult> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      return {
        success: false,
        error: `Session "${sessionId}" not found`,
      };
    }

    try {
      // Get page name from session
      const pageName = this.getPageNameFromSession(session);
      if (!pageName) {
        return {
          success: false,
          error: 'Page name not found in session',
        };
      }

      // Extract component selections
      const selections = session.getParameters()
        .filter(param => param.parameterId === 'component')
        .map(param => param.value as ComponentSelectionModel);

      // Create page
      const page = PageDefinitionModel.create(pageName, pageName);

      // Add components to page
      selections.forEach(selection => {
        const component = ComponentOrderModel.create(
          selection.componentId,
          this.getComponentName(selection.componentId),
          this.getComponentType(selection.componentId),
          selection.order,
          selection.configuration
        );
        page.addComponent(component);
      });

      // Validate page
      const validation = page.validate();
      if (!validation.valid) {
        return {
          success: false,
          error: `Page validation failed: ${validation.errors.join(', ')}`,
        };
      }

      // Generate files
      const filePath = await this.generatePageFiles(page);

      // Save configuration
      await this.savePageConfiguration(page);

      // Complete session
      session.complete();
      this.activeSessions.delete(sessionId);

      return {
        success: true,
        message: `Page "${pageName}" created successfully from interactive session.`,
        page,
        filePath,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to complete session',
      };
    }
  }

  /**
   * Cancel interactive session
   */
  async cancelInteractiveSession(sessionId: string): Promise<CLICommandResult> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      return {
        success: false,
        error: `Session "${sessionId}" not found`,
      };
    }

    session.cancel();
    this.activeSessions.delete(sessionId);

    return {
      success: true,
      message: `Session "${sessionId}" cancelled`,
    };
  }

  /**
   * Get available components
   */
  async getAvailableComponents(): Promise<ComponentInfo[]> {
    return [...this.availableComponents];
  }

  /**
   * Validate component configuration
   */
  async validateComponentConfig(componentId: string, config: ComponentConfig): Promise<{
    valid: boolean;
    errors: string[];
    config?: ComponentConfig;
  }> {
    const component = this.availableComponents.find(c => c.id === componentId);
    if (!component) {
      return {
        valid: false,
        errors: [`Component "${componentId}" not found`],
      };
    }

    const errors: string[] = [];

    // Validate against schema if available
    if (component.configSchema) {
      Object.entries(component.configSchema).forEach(([key, schema]) => {
        const value = config[key];

        if (schema.required && (value === undefined || value === null || value === '')) {
          errors.push(`${key} is required for ${component.name} component`);
        }

        // Additional validation can be added here based on schema type
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      config: errors.length === 0 ? config : undefined,
    };
  }

  /**
   * Get active sessions
   */
  getActiveSessions(): SessionInfo[] {
    return Array.from(this.activeSessions.values()).map(session => ({
      sessionId: session.id,
      pageName: this.getPageNameFromSession(session) || 'unknown',
      status: session.getStatus(),
      componentCount: session.parameters.length,
      createdAt: session.startTime,
    }));
  }

  /**
   * Check if page name is valid
   */
  private isValidPageName(name: string): boolean {
    return /^[a-z0-9-]+$/.test(name);
  }

  /**
   * Check if component is valid
   */
  private isValidComponent(componentId: string): boolean {
    return this.availableComponents.some(c => c.id === componentId);
  }

  /**
   * Check if page exists
   */
  private async pageExists(pageName: string): Promise<boolean> {
    // This would check the file system for existing page
    // For now, return false (assume page doesn't exist)
    return false;
  }

  /**
   * Create page backup
   */
  private async createPageBackup(pageName: string): Promise<{ success: boolean; backupPath?: string; error?: string }> {
    try {
      // This would create a backup of existing page files
      // For now, return success with mock backup path
      return {
        success: true,
        backupPath: `/backup/${pageName}-${Date.now()}.backup`,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create backup',
      };
    }
  }

  /**
   * Create page definition from options
   */
  private createPageDefinition(options: PageBuilderOptions): PageDefinitionModel {
    const page = PageDefinitionModel.create(options.pageName, options.title || options.pageName);

    if (options.description) {
      page.updatePageInfo(undefined, options.description);
    }

    // Add components
    const components = options.components || [];
    components.forEach((componentId, index) => {
      const component = ComponentOrderModel.create(
        componentId,
        this.getComponentName(componentId),
        this.getComponentType(componentId),
        index,
        ComponentOrderModel.getDefaultConfig(componentId)
      );
      page.addComponent(component);
    });

    return page;
  }

  /**
   * Generate page files
   */
  private async generatePageFiles(page: PageDefinitionModel): Promise<string> {
    // This would generate actual Svelte page files
    // For now, return mock file path
    return `/src/routes/${page.name}/+page.svelte`;
  }

  /**
   * Save page configuration
   */
  private async savePageConfiguration(page: PageDefinitionModel): Promise<void> {
    // This would save page configuration to webkit.config.json
    // For now, just log the action
    console.log(`Saving configuration for page: ${page.name}`);
  }

  /**
   * Get component name by ID
   */
  private getComponentName(componentId: string): string {
    const component = this.availableComponents.find(c => c.id === componentId);
    return component?.name || componentId;
  }

  /**
   * Get component type by ID
   */
  private getComponentType(componentId: string): string {
    const component = this.availableComponents.find(c => c.id === componentId);
    return component?.type || 'unknown';
  }

  /**
   * Get page name from session
   */
  private getPageNameFromSession(session: InteractiveSessionModel): string | undefined {
    const pageNameParam = session.getParameter('pageName');
    return pageNameParam?.value as string;
  }
}