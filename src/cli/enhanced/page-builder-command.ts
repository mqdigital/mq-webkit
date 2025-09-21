import {
  PageBuilderOptions,
  ComponentConfig,
  CLICommandResult,
  ComponentInfo,
  SessionInfo
} from './enhanced-cli-types.js';
import { PageBuilderService } from '../../services/page-builder.service.js';

export interface PageBuilderCommandOptions {
  action: 'create' | 'start-session' | 'add-component' | 'complete-session' | 'cancel-session' | 'list-components' | 'list-sessions';
  pageName?: string;
  components?: string[];
  title?: string;
  description?: string;
  force?: boolean;
  sessionId?: string;
  componentId?: string;
  order?: number;
  configuration?: ComponentConfig;
  format?: 'json' | 'text' | 'table';
}

export interface PageBuilderCommandResult extends CLICommandResult {
  page?: any;
  filePath?: string;
  backupPath?: string;
  session?: SessionInfo;
  components?: ComponentInfo[];
  sessions?: SessionInfo[];
}

export class EnhancedPageBuilderCommand {
  private pageBuilder: PageBuilderService;

  constructor() {
    this.pageBuilder = new PageBuilderService();
  }

  /**
   * Execute page builder command
   */
  async execute(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    try {
      switch (options.action) {
        case 'create':
          return await this.createPage(options);
        case 'start-session':
          return await this.startSession(options);
        case 'add-component':
          return await this.addComponent(options);
        case 'complete-session':
          return await this.completeSession(options);
        case 'cancel-session':
          return await this.cancelSession(options);
        case 'list-components':
          return await this.listComponents(options);
        case 'list-sessions':
          return await this.listSessions(options);
        default:
          return {
            success: false,
            error: `Unknown action: ${options.action}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Page builder command failed',
      };
    }
  }

  /**
   * Create a new page
   */
  private async createPage(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    if (!options.pageName) {
      return {
        success: false,
        error: 'Page name is required for create action',
      };
    }

    const createOptions: PageBuilderOptions = {
      pageName: options.pageName,
      components: options.components || [],
      title: options.title,
      description: options.description,
      force: options.force || false,
    };

    const result = await this.pageBuilder.createPage(createOptions);

    return {
      success: result.success,
      message: result.message,
      page: result.page,
      filePath: result.filePath,
      backupPath: result.backupPath,
      error: result.error,
    };
  }

  /**
   * Start interactive session
   */
  private async startSession(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    if (!options.pageName) {
      return {
        success: false,
        error: 'Page name is required for start-session action',
      };
    }

    const session = await this.pageBuilder.startInteractiveSession(
      options.pageName,
      options.sessionId
    );

    return {
      success: true,
      message: `Interactive session started for page "${options.pageName}"`,
      session,
    };
  }

  /**
   * Add component to session
   */
  private async addComponent(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    if (!options.sessionId) {
      return {
        success: false,
        error: 'Session ID is required for add-component action',
      };
    }

    if (!options.componentId) {
      return {
        success: false,
        error: 'Component ID is required for add-component action',
      };
    }

    const result = await this.pageBuilder.addComponentToSession(options.sessionId, {
      componentId: options.componentId,
      order: options.order,
      configuration: options.configuration,
    });

    return {
      success: result.success,
      message: result.message,
      error: result.error,
    };
  }

  /**
   * Complete interactive session
   */
  private async completeSession(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    if (!options.sessionId) {
      return {
        success: false,
        error: 'Session ID is required for complete-session action',
      };
    }

    const result = await this.pageBuilder.completeInteractiveSession(options.sessionId);

    return {
      success: result.success,
      message: result.message,
      page: result.page,
      filePath: result.filePath,
      backupPath: result.backupPath,
      error: result.error,
    };
  }

  /**
   * Cancel interactive session
   */
  private async cancelSession(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    if (!options.sessionId) {
      return {
        success: false,
        error: 'Session ID is required for cancel-session action',
      };
    }

    const result = await this.pageBuilder.cancelInteractiveSession(options.sessionId);

    return {
      success: result.success,
      message: result.message,
      error: result.error,
    };
  }

  /**
   * List available components
   */
  private async listComponents(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    const components = await this.pageBuilder.getAvailableComponents();

    const message = this.formatComponentList(components, options.format);

    return {
      success: true,
      message,
      components,
    };
  }

  /**
   * List active sessions
   */
  private async listSessions(options: PageBuilderCommandOptions): Promise<PageBuilderCommandResult> {
    const sessions = this.pageBuilder.getActiveSessions();

    const message = this.formatSessionList(sessions, options.format);

    return {
      success: true,
      message,
      sessions,
    };
  }

  /**
   * Validate component configuration
   */
  async validateComponentConfig(
    componentId: string,
    config: ComponentConfig,
    options: Omit<PageBuilderCommandOptions, 'action'> = {}
  ): Promise<PageBuilderCommandResult> {
    try {
      const result = await this.pageBuilder.validateComponentConfig(componentId, config);

      if (options.format === 'json') {
        return {
          success: result.valid,
          message: result.valid ? 'Configuration valid' : 'Configuration invalid',
        };
      }

      const message = this.formatValidationResult(result, componentId);

      return {
        success: result.valid,
        message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Configuration validation failed',
      };
    }
  }

  /**
   * Format component list
   */
  private formatComponentList(components: ComponentInfo[], format: string = 'text'): string {
    if (components.length === 0) {
      return 'No components available';
    }

    if (format === 'table') {
      const lines = ['┌─ Available Components'];

      components.forEach(component => {
        lines.push(`│  • ${component.name} (${component.type})`);
        lines.push(`│    ID: ${component.id}`);
        lines.push(`│    Configurable: ${component.configurable ? 'Yes' : 'No'}`);
        if (component.description) {
          lines.push(`│    Description: ${component.description}`);
        }
        lines.push('│');
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Available Components:\n\n';
    components.forEach(component => {
      output += `• ${component.name}\n`;
      output += `  ID: ${component.id}\n`;
      output += `  Type: ${component.type}\n`;
      output += `  Configurable: ${component.configurable ? 'Yes' : 'No'}\n`;
      if (component.description) {
        output += `  Description: ${component.description}\n`;
      }
      output += '\n';
    });

    return output;
  }

  /**
   * Format session list
   */
  private formatSessionList(sessions: SessionInfo[], format: string = 'text'): string {
    if (sessions.length === 0) {
      return 'No active sessions';
    }

    if (format === 'table') {
      const lines = ['┌─ Active Sessions'];

      sessions.forEach(session => {
        lines.push(`│  • Session: ${session.sessionId}`);
        lines.push(`│    Page: ${session.pageName}`);
        lines.push(`│    Status: ${session.status}`);
        lines.push(`│    Components: ${session.componentCount}`);
        lines.push(`│    Created: ${session.createdAt.toISOString()}`);
        lines.push('│');
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Active Sessions:\n\n';
    sessions.forEach(session => {
      output += `• Session: ${session.sessionId}\n`;
      output += `  Page: ${session.pageName}\n`;
      output += `  Status: ${session.status}\n`;
      output += `  Components: ${session.componentCount}\n`;
      output += `  Created: ${session.createdAt.toISOString()}\n`;
      output += '\n';
    });

    return output;
  }

  /**
   * Format validation result
   */
  private formatValidationResult(
    result: { valid: boolean; errors: string[]; config?: ComponentConfig },
    componentId: string
  ): string {
    let output = `Configuration validation for "${componentId}":\n`;
    output += `Valid: ${result.valid ? 'Yes' : 'No'}\n`;

    if (result.errors.length > 0) {
      output += 'Errors:\n';
      result.errors.forEach(error => {
        output += `  - ${error}\n`;
      });
    }

    if (result.valid && result.config) {
      output += 'Configuration:\n';
      Object.entries(result.config).forEach(([key, value]) => {
        output += `  ${key}: ${value}\n`;
      });
    }

    return output;
  }

  /**
   * Generate help text
   */
  generateHelpText(): string {
    return `Page Builder Command Help

Actions:
  create                     Create a new page
  start-session             Start interactive page builder session
  add-component             Add component to interactive session
  complete-session          Complete session and create page
  cancel-session            Cancel interactive session
  list-components           List available components
  list-sessions            List active sessions

Options:
  --page-name <name>       Page name (required for create and start-session)
  --components <list>      Comma-separated list of component IDs
  --title <title>          Page title
  --description <desc>      Page description
  --force                  Overwrite existing page
  --session-id <id>        Session ID (required for session actions)
  --component-id <id>      Component ID (required for add-component)
  --order <number>         Component order position
  --config <json>          Component configuration as JSON
  --format <format>        Output format (json, text, table)

Examples:
  Create a page:
    page-builder create --page-name home --components header,hero,footer

  Start interactive session:
    page-builder start-session --page-name about

  Add component to session:
    page-builder add-component --session-id abc123 --component-id hero --order 1

  List available components:
    page-builder list-components --format table`;
  }
}