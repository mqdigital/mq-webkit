import {
  ComponentOrder as ComponentOrderType,
  CLICommandResult,
  Constraint
} from './enhanced-cli-types.js';
import { ComponentOrderingService } from '../../services/component-ordering.service.js';
import { ComponentOrderModel } from '../../models/component-order.js';

export interface ComponentOrderingCommandOptions {
  action: 'order' | 'move' | 'add-constraint' | 'add-group' | 'get-constraints' | 'clear-constraints' | 'suggest' | 'optimal';
  components?: ComponentOrderType[];
  componentId?: string;
  newPosition?: number;
  constraint?: Constraint;
  groupId?: string;
  groupComponents?: string[];
  pageType?: string;
  format?: 'json' | 'text' | 'table';
}

export interface ComponentOrderingCommandResult extends CLICommandResult {
  orderedComponents?: ComponentOrderModel[];
  constraints?: Constraint[];
  suggestions?: string[];
  optimalOrder?: string[];
}

export class EnhancedComponentOrderingCommand {
  private orderingService: ComponentOrderingService;

  constructor() {
    this.orderingService = new ComponentOrderingService();
  }

  /**
   * Execute component ordering command
   */
  async execute(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    try {
      switch (options.action) {
        case 'order':
          return await this.orderComponents(options);
        case 'move':
          return await this.moveComponent(options);
        case 'add-constraint':
          return await this.addConstraint(options);
        case 'add-group':
          return await this.addGroup(options);
        case 'get-constraints':
          return await this.getConstraints(options);
        case 'clear-constraints':
          return await this.clearConstraints(options);
        case 'suggest':
          return await this.getSuggestions(options);
        case 'optimal':
          return await this.getOptimalOrder(options);
        default:
          return {
            success: false,
            error: `Unknown action: ${options.action}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Component ordering command failed',
      };
    }
  }

  /**
   * Order components
   */
  private async orderComponents(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.components || options.components.length === 0) {
      return {
        success: false,
        error: 'Components are required for order action',
      };
    }

    // Convert to ComponentOrderModel
    const componentModels = options.components.map(comp =>
      new ComponentOrderModel(comp)
    );

    const result = await this.orderingService.orderComponents(componentModels);

    if (!result.success) {
      return {
        success: false,
        error: result.errors?.join(', ') || 'Component ordering failed',
      };
    }

    const message = this.formatOrderingResult(result.orderedComponents!, options.format);

    return {
      success: true,
      message,
      orderedComponents: result.orderedComponents,
    };
  }

  /**
   * Move component to new position
   */
  private async moveComponent(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.components || options.components.length === 0) {
      return {
        success: false,
        error: 'Components are required for move action',
      };
    }

    if (!options.componentId) {
      return {
        success: false,
        error: 'Component ID is required for move action',
      };
    }

    if (options.newPosition === undefined) {
      return {
        success: false,
        error: 'New position is required for move action',
      };
    }

    // Convert to ComponentOrderModel
    const componentModels = options.components.map(comp =>
      new ComponentOrderModel(comp)
    );

    const result = await this.orderingService.moveComponent(
      componentModels,
      options.componentId,
      options.newPosition
    );

    if (!result.success) {
      return {
        success: false,
        error: result.errors?.join(', ') || 'Component move failed',
      };
    }

    const message = this.formatOrderingResult(result.orderedComponents!, options.format);

    return {
      success: true,
      message,
      orderedComponents: result.orderedComponents,
    };
  }

  /**
   * Add ordering constraint
   */
  private async addConstraint(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.constraint) {
      return {
        success: false,
        error: 'Constraint is required for add-constraint action',
      };
    }

    this.orderingService.addConstraint(options.constraint);

    return {
      success: true,
      message: `Constraint added for component "${options.constraint.componentId}"`,
    };
  }

  /**
   * Add components to group
   */
  private async addGroup(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.groupId) {
      return {
        success: false,
        error: 'Group ID is required for add-group action',
      };
    }

    if (!options.groupComponents || options.groupComponents.length === 0) {
      return {
        success: false,
        error: 'Group components are required for add-group action',
      };
    }

    this.orderingService.addToGroup(options.groupId, options.groupComponents);

    return {
      success: true,
      message: `Added ${options.groupComponents.length} components to group "${options.groupId}"`,
    };
  }

  /**
   * Get constraints for component
   */
  private async getConstraints(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.componentId) {
      return {
        success: false,
        error: 'Component ID is required for get-constraints action',
      };
    }

    const constraints = this.orderingService.getComponentConstraints(options.componentId);

    if (constraints.length === 0) {
      return {
        success: true,
        message: `No constraints found for component "${options.componentId}"`,
        constraints: [],
      };
    }

    const message = this.formatConstraints(constraints, options.format);

    return {
      success: true,
      message,
      constraints,
    };
  }

  /**
   * Clear all constraints
   */
  private async clearConstraints(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    this.orderingService.clearConstraints();

    return {
      success: true,
      message: 'All constraints cleared',
    };
  }

  /**
   * Get ordering suggestions
   */
  private async getSuggestions(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.components || options.components.length === 0) {
      return {
        success: false,
        error: 'Components are required for suggest action',
      };
    }

    // Convert to ComponentOrderModel
    const componentModels = options.components.map(comp =>
      new ComponentOrderModel(comp)
    );

    const suggestions = await this.orderingService.suggestOrdering(componentModels);

    if (suggestions.length === 0) {
      return {
        success: true,
        message: 'No ordering suggestions available',
        suggestions: [],
      };
    }

    const message = this.formatSuggestions(suggestions, options.format);

    return {
      success: true,
      message,
      suggestions,
    };
  }

  /**
   * Get optimal order for page type
   */
  private async getOptimalOrder(options: ComponentOrderingCommandOptions): Promise<ComponentOrderingCommandResult> {
    if (!options.pageType) {
      return {
        success: false,
        error: 'Page type is required for optimal action',
      };
    }

    const optimalOrder = await this.orderingService.getOptimalOrdering(options.pageType);

    const message = this.formatOptimalOrder(optimalOrder, options.format);

    return {
      success: true,
      message,
      optimalOrder,
    };
  }

  /**
   * Export ordering rules
   */
  async exportRules(options: ComponentOrderingCommandOptions = {}): Promise<ComponentOrderingCommandResult> {
    try {
      const rules = this.orderingService.exportOrderingRules();

      if (options.format === 'json') {
        return {
          success: true,
          message: 'Ordering rules exported successfully',
        };
      }

      const message = this.formatExportedRules(rules);

      return {
        success: true,
        message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to export rules',
      };
    }
  }

  /**
   * Import ordering rules
   */
  async importRules(
    rules: { constraints?: Record<string, Constraint[]>; groups?: Record<string, string[]> }
  ): Promise<ComponentOrderingCommandResult> {
    try {
      this.orderingService.importOrderingRules(rules);

      return {
        success: true,
        message: 'Ordering rules imported successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to import rules',
      };
    }
  }

  /**
   * Format ordering result
   */
  private formatOrderingResult(components: ComponentOrderModel[], format: string = 'text'): string {
    if (format === 'table') {
      const lines = ['┌─ Component Order'];

      components.forEach((component, index) => {
        lines.push(`│  ${index + 1}. ${component.name} (${component.type})`);
        lines.push(`│     ID: ${component.id}`);
        lines.push(`│     Order: ${component.order}`);
        if (Object.keys(component.configuration).length > 0) {
          lines.push(`│     Config: ${JSON.stringify(component.configuration)}`);
        }
        lines.push('│');
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Component Order:\n\n';
    components.forEach((component, index) => {
      output += `${index + 1}. ${component.name} (${component.type})\n`;
      output += `   ID: ${component.id}\n`;
      output += `   Order: ${component.order}\n`;
      if (Object.keys(component.configuration).length > 0) {
        output += `   Config: ${JSON.stringify(component.configuration)}\n`;
      }
      output += '\n';
    });

    return output;
  }

  /**
   * Format constraints
   */
  private formatConstraints(constraints: Constraint[], format: string = 'text'): string {
    if (constraints.length === 0) {
      return 'No constraints';
    }

    if (format === 'table') {
      const lines = ['┌─ Component Constraints'];

      constraints.forEach(constraint => {
        lines.push(`│  • ${constraint.type} constraint for "${constraint.componentId}"`);
        if (constraint.relatedComponent) {
          lines.push(`│    Related: ${constraint.relatedComponent}`);
        }
        if (constraint.group) {
          lines.push(`│    Group: ${constraint.group}`);
        }
        lines.push('│');
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Component Constraints:\n\n';
    constraints.forEach(constraint => {
      output += `• ${constraint.type} constraint for "${constraint.componentId}"\n`;
      if (constraint.relatedComponent) {
        output += `  Related: ${constraint.relatedComponent}\n`;
      }
      if (constraint.group) {
        output += `  Group: ${constraint.group}\n`;
      }
      output += '\n';
    });

    return output;
  }

  /**
   * Format suggestions
   */
  private formatSuggestions(suggestions: string[], format: string = 'text'): string {
    if (suggestions.length === 0) {
      return 'No suggestions';
    }

    if (format === 'table') {
      const lines = ['┌─ Ordering Suggestions'];

      suggestions.forEach(suggestion => {
        lines.push(`│  • ${suggestion}`);
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Ordering Suggestions:\n\n';
    suggestions.forEach(suggestion => {
      output += `• ${suggestion}\n`;
    });

    return output;
  }

  /**
   * Format optimal order
   */
  private formatOptimalOrder(order: string[], format: string = 'text'): string {
    if (format === 'table') {
      const lines = ['┌─ Optimal Component Order'];

      order.forEach((component, index) => {
        lines.push(`│  ${index + 1}. ${component}`);
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Optimal Component Order:\n\n';
    order.forEach((component, index) => {
      output += `${index + 1}. ${component}\n`;
    });

    return output;
  }

  /**
   * Format exported rules
   */
  private formatExportedRules(rules: { constraints: Record<string, Constraint[]>; groups: Record<string, string[]> }): string {
    let output = 'Exported Ordering Rules:\n\n';

    output += 'Constraints:\n';
    Object.entries(rules.constraints).forEach(([componentId, constraints]) => {
      output += `  ${componentId}:\n`;
      constraints.forEach(constraint => {
        output += `    - ${constraint.type}`;
        if (constraint.relatedComponent) {
          output += ` (related: ${constraint.relatedComponent})`;
        }
        if (constraint.group) {
          output += ` (group: ${constraint.group})`;
        }
        output += '\n';
      });
    });

    output += '\nGroups:\n';
    Object.entries(rules.groups).forEach(([groupId, components]) => {
      output += `  ${groupId}: ${components.join(', ')}\n`;
    });

    return output;
  }

  /**
   * Generate help text
   */
  generateHelpText(): string {
    return `Component Ordering Command Help

Actions:
  order              Order components according to constraints and best practices
  move               Move component to new position
  add-constraint     Add ordering constraint
  add-group          Add components to group
  get-constraints    Get constraints for component
  clear-constraints  Clear all constraints
  suggest            Get ordering suggestions
  optimal            Get optimal order for page type

Options:
  --components <json>     Components array as JSON
  --component-id <id>    Component ID (required for move, constraints)
  --new-position <num>   New position (required for move)
  --constraint <json>    Constraint as JSON
  --group-id <id>        Group ID (required for group actions)
  --group-components <list> Comma-separated component IDs
  --page-type <type>     Page type (home, about, contact, etc.)
  --format <format>      Output format (json, text, table)

Examples:
  Order components:
    component-ordering order --components '[{"id":"header","type":"header",...}]'

  Move component:
    component-ordering move --components [...] --component-id hero --new-position 1

  Add constraint:
    component-ordering add-constraint --constraint '{"type":"before","componentId":"hero","relatedComponent":"header"}'

  Get optimal order:
    component-ordering optimal --page-type home`;
  }
}