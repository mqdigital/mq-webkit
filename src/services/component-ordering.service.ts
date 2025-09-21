import {
  ComponentOrder as ComponentOrderType,
  ComponentConfig
} from '../cli/enhanced/enhanced-cli-types.js';
import { ComponentOrderModel } from '../models/component-order.js';
import { PageDefinitionModel } from '../models/page-definition.js';

export interface OrderingResult {
  success: boolean;
  orderedComponents?: ComponentOrderModel[];
  errors?: string[];
}

export interface Constraint {
  type: 'before' | 'after' | 'group';
  componentId: string;
  relatedComponent?: string;
  group?: string;
}

export class ComponentOrderingService {
  private constraints: Map<string, Constraint[]> = new Map();
  private componentGroups: Map<string, string[]> = new Map();

  /**
   * Add ordering constraint
   */
  addConstraint(constraint: Constraint): void {
    const componentConstraints = this.constraints.get(constraint.componentId) || [];
    componentConstraints.push(constraint);
    this.constraints.set(constraint.componentId, componentConstraints);
  }

  /**
   * Add components to a group (they will be ordered together)
   */
  addToGroup(groupId: string, componentIds: string[]): void {
    const existing = this.componentGroups.get(groupId) || [];
    this.componentGroups.set(groupId, [...existing, ...componentIds]);
  }

  /**
   * Order components according to constraints and best practices
   */
  async orderComponents(
    components: ComponentOrderModel[],
    pageDefinition?: PageDefinitionModel
  ): Promise<OrderingResult> {
    try {
      const errors: string[] = [];
      let orderedComponents = [...components];

      // Apply default ordering rules
      orderedComponents = this.applyDefaultOrdering(orderedComponents);

      // Apply constraints
      orderedComponents = this.applyConstraints(orderedComponents, errors);

      // Validate ordering
      this.validateOrdering(orderedComponents, errors);

      if (errors.length > 0) {
        return {
          success: false,
          errors,
        };
      }

      // Update order numbers
      orderedComponents.forEach((component, index) => {
        component.order = index;
      });

      return {
        success: true,
        orderedComponents,
      };
    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to order components'],
      };
    }
  }

  /**
   * Apply default ordering rules based on component types
   */
  private applyDefaultOrdering(components: ComponentOrderModel[]): ComponentOrderModel[] {
    const typeOrder = [
      'header',      // Should be first
      'navigation',  // After header
      'hero',        // Main content section
      'content',     // General content
      'card',        // Card components
      'form',        // Forms
      'testimonials', // Social proof
      'footer',      // Should be last
    ];

    // Sort by component type precedence
    return components.sort((a, b) => {
      const aIndex = typeOrder.indexOf(a.type);
      const bIndex = typeOrder.indexOf(b.type);

      // If both types are in the order list, sort by precedence
      if (aIndex !== -1 && bIndex !== -1) {
        return aIndex - bIndex;
      }

      // If only one type is in the order list, it comes first
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;

      // For unknown types, maintain original order
      return a.order - b.order;
    });
  }

  /**
   * Apply user-defined constraints
   */
  private applyConstraints(components: ComponentOrderModel[], errors: string[]): ComponentOrderModel[] {
    const componentMap = new Map<string, ComponentOrderModel>();
    components.forEach(comp => {
      componentMap.set(comp.id, comp);
    });

    // Process each constraint
    this.constraints.forEach((constraints, componentId) => {
      const component = componentMap.get(componentId);
      if (!component) return;

      constraints.forEach(constraint => {
        switch (constraint.type) {
          case 'before':
            this.applyBeforeConstraint(component, constraint, componentMap, errors);
            break;
          case 'after':
            this.applyAfterConstraint(component, constraint, componentMap, errors);
            break;
          case 'group':
            this.applyGroupConstraint(component, constraint, componentMap, errors);
            break;
        }
      });
    });

    // Apply group constraints
    this.applyGroupOrdering(components, errors);

    return components;
  }

  /**
   * Apply "before" constraint
   */
  private applyBeforeConstraint(
    component: ComponentOrderModel,
    constraint: Constraint,
    componentMap: Map<string, ComponentOrderModel>,
    errors: string[]
  ): void {
    if (!constraint.relatedComponent) {
      errors.push(`"before" constraint for ${componentId} requires relatedComponent`);
      return;
    }

    const relatedComponent = componentMap.get(constraint.relatedComponent);
    if (!relatedComponent) {
      errors.push(`Related component ${constraint.relatedComponent} not found for "before" constraint`);
      return;
    }

    // Ensure component comes before related component
    if (component.order >= relatedComponent.order) {
      component.order = relatedComponent.order - 1;
    }
  }

  /**
   * Apply "after" constraint
   */
  private applyAfterConstraint(
    component: ComponentOrderModel,
    constraint: Constraint,
    componentMap: Map<string, ComponentOrderModel>,
    errors: string[]
  ): void {
    if (!constraint.relatedComponent) {
      errors.push(`"after" constraint for ${componentId} requires relatedComponent`);
      return;
    }

    const relatedComponent = componentMap.get(constraint.relatedComponent);
    if (!relatedComponent) {
      errors.push(`Related component ${constraint.relatedComponent} not found for "after" constraint`);
      return;
    }

    // Ensure component comes after related component
    if (component.order <= relatedComponent.order) {
      component.order = relatedComponent.order + 1;
    }
  }

  /**
   * Apply group constraint
   */
  private applyGroupConstraint(
    component: ComponentOrderModel,
    constraint: Constraint,
    componentMap: Map<string, ComponentOrderModel>,
    errors: string[]
  ): void {
    if (!constraint.group) {
      errors.push(`"group" constraint for ${componentId} requires group`);
      return;
    }

    // Group constraints are applied separately
  }

  /**
   * Apply group ordering
   */
  private applyGroupOrdering(components: ComponentOrderModel[], errors: string[]): void {
    this.componentGroups.forEach((groupComponents, groupId) => {
      const groupMembers = components.filter(comp =>
        groupComponents.includes(comp.id)
      );

      if (groupMembers.length < 2) return;

      // Find the position of the first group member
      const firstMember = groupMembers.reduce((first, current) =>
        current.order < first.order ? current : first
      );

      // Place all group members consecutively after the first member
      groupMembers.forEach((member, index) => {
        member.order = firstMember.order + index;
      });
    });
  }

  /**
   * Validate component ordering
   */
  private validateOrdering(components: ComponentOrderModel[], errors: string[]): void {
    // Check for duplicate orders
    const orders = new Set<number>();
    const duplicateOrders = new Set<number>();

    components.forEach(comp => {
      if (orders.has(comp.order)) {
        duplicateOrders.add(comp.order);
      } else {
        orders.add(comp.order);
      }
    });

    if (duplicateOrders.size > 0) {
      errors.push(`Duplicate component orders found: ${Array.from(duplicateOrders).join(', ')}`);
    }

    // Check for gaps in ordering
    const minOrder = Math.min(...components.map(c => c.order));
    const maxOrder = Math.max(...components.map(c => c.order));

    for (let i = minOrder; i <= maxOrder; i++) {
      if (!orders.has(i)) {
        // Gaps are acceptable, just warn
        console.warn(`Gap in component ordering: missing order ${i}`);
      }
    }

    // Validate logical flow
    this.validateLogicalFlow(components, errors);
  }

  /**
   * Validate logical flow of components
   */
  private validateLogicalFlow(components: ComponentOrderModel[], errors: string[]): void {
    const componentTypes = components.map(c => c.type);

    // Header should be first or near the beginning
    const headerIndex = componentTypes.indexOf('header');
    if (headerIndex > 2) {
      errors.push('Header component should be near the beginning of the page');
    }

    // Footer should be last or near the end
    const footerIndex = componentTypes.indexOf('footer');
    if (footerIndex !== -1 && footerIndex < componentTypes.length - 2) {
      errors.push('Footer component should be near the end of the page');
    }

    // Navigation should be early in the page
    const navIndex = componentTypes.indexOf('navigation');
    if (navIndex > 3) {
      errors.push('Navigation component should be early in the page');
    }

    // Check for reasonable component counts by type
    const typeCounts = new Map<string, number>();
    componentTypes.forEach(type => {
      typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
    });

    // Limit certain component types
    const limits: Record<string, number> = {
      'header': 1,
      'footer': 1,
      'hero': 2,
    };

    Object.entries(limits).forEach(([type, limit]) => {
      const count = typeCounts.get(type) || 0;
      if (count > limit) {
        errors.push(`Too many ${type} components. Maximum: ${limit}, Found: ${count}`);
      }
    });
  }

  /**
   * Move component to new position
   */
  async moveComponent(
    components: ComponentOrderModel[],
    componentId: string,
    newPosition: number
  ): Promise<OrderingResult> {
    try {
      const component = components.find(c => c.id === componentId);
      if (!component) {
        return {
          success: false,
          errors: [`Component "${componentId}" not found`],
        };
      }

      if (newPosition < 0 || newPosition >= components.length) {
        return {
          success: false,
          errors: [`Invalid position: ${newPosition}. Must be between 0 and ${components.length - 1}`],
        };
      }

      // Remove component from current position
      const filteredComponents = components.filter(c => c.id !== componentId);

      // Insert at new position
      filteredComponents.splice(newPosition, 0, component);

      // Reorder all components
      filteredComponents.forEach((comp, index) => {
        comp.order = index;
      });

      return {
        success: true,
        orderedComponents: filteredComponents,
      };
    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to move component'],
      };
    }
  }

  /**
   * Get optimal ordering for page type
   */
  async getOptimalOrdering(pageType: string): Promise<string[]> {
    const orderings: Record<string, string[]> = {
      'home': ['header', 'navigation', 'hero', 'cards', 'testimonials', 'footer'],
      'about': ['header', 'navigation', 'hero', 'content', 'cards', 'footer'],
      'contact': ['header', 'navigation', 'hero', 'form', 'map', 'footer'],
      'blog': ['header', 'navigation', 'hero', 'cards', 'footer'],
      'services': ['header', 'navigation', 'hero', 'cards', 'testimonials', 'footer'],
      'products': ['header', 'navigation', 'hero', 'cards', 'footer'],
    };

    return orderings[pageType] || orderings['home'];
  }

  /**
   * Suggest component ordering based on content
   */
  async suggestOrdering(components: ComponentOrderModel[]): Promise<string[]> {
    const componentTypes = components.map(c => c.type);
    const suggestions: string[] = [];

    // Analyze component types and suggest optimal flow
    if (componentTypes.includes('hero')) {
      suggestions.push('Hero should be early in the page for impact');
    }

    if (componentTypes.includes('form') && componentTypes.includes('testimonials')) {
      suggestions.push('Consider placing testimonials before the form for social proof');
    }

    if (componentTypes.includes('header') && componentTypes.includes('navigation')) {
      suggestions.push('Header and navigation should be at the top of the page');
    }

    return suggestions;
  }

  /**
   * Get ordering constraints for a component
   */
  getComponentConstraints(componentId: string): Constraint[] {
    return this.constraints.get(componentId) || [];
  }

  /**
   * Clear all constraints
   */
  clearConstraints(): void {
    this.constraints.clear();
    this.componentGroups.clear();
  }

  /**
   * Export ordering rules
   */
  exportOrderingRules(): {
    constraints: Record<string, Constraint[]>;
    groups: Record<string, string[]>;
  } {
    const exportedConstraints: Record<string, Constraint[]> = {};
    const exportedGroups: Record<string, string[]> = {};

    this.constraints.forEach((value, key) => {
      exportedConstraints[key] = value;
    });

    this.componentGroups.forEach((value, key) => {
      exportedGroups[key] = value;
    });

    return {
      constraints: exportedConstraints,
      groups: exportedGroups,
    };
  }

  /**
   * Import ordering rules
   */
  importOrderingRules(rules: { constraints?: Record<string, Constraint[]>; groups?: Record<string, string[]> }): void {
    if (rules.constraints) {
      Object.entries(rules.constraints).forEach(([componentId, constraints]) => {
        this.constraints.set(componentId, constraints);
      });
    }

    if (rules.groups) {
      Object.entries(rules.groups).forEach(([groupId, components]) => {
        this.componentGroups.set(groupId, components);
      });
    }
  }
}