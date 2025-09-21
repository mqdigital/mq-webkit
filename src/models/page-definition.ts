import { PageDefinition as PageDefinitionType, PageMetadata, ComponentOrder } from '../cli/enhanced/enhanced-cli-types.js';
import { ComponentOrderModel } from './component-order.js';

export class PageDefinitionModel implements PageDefinitionType {
  public readonly name: string;
  public title: string;
  public description?: string;
  public components: ComponentOrderModel[];
  public metadata: PageMetadata;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(data: PageDefinitionType) {
    this.name = data.name;
    this.title = data.title;
    this.description = data.description;
    this.components = data.components.map(comp => new ComponentOrderModel(comp));
    this.metadata = { ...data.metadata };
    this.createdAt = new Date(data.createdAt);
    this.updatedAt = new Date(data.updatedAt);
  }

  /**
   * Validate page definition
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate page name
    if (!this.name || this.name.trim() === '') {
      errors.push('Page name is required');
    }

    // Validate page name format (URL-friendly)
    if (this.name && !/^[a-z0-9-]+$/.test(this.name)) {
      errors.push('Page name must contain only lowercase letters, numbers, and hyphens');
    }

    // Validate title
    if (!this.title || this.title.trim() === '') {
      errors.push('Page title is required');
    }

    // Validate components
    if (!this.components || this.components.length === 0) {
      errors.push('Page must have at least one component');
    }

    // Validate component order
    const seenOrders = new Set<number>();
    for (let i = 0; i < this.components.length; i++) {
      const component = this.components[i];

      // Check for duplicate orders
      if (seenOrders.has(component.order)) {
        errors.push(`Duplicate component order detected: ${component.order}`);
      }
      seenOrders.add(component.order);

      // Check order sequence
      if (component.order !== i) {
        errors.push(`Component order must be sequential starting from 0. Found order ${component.order} at position ${i}`);
      }

      // Validate component
      const componentValidation = component.validate();
      errors.push(...componentValidation.errors);
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Add a component to the page
   */
  addComponent(component: ComponentOrderModel): void {
    // Determine the next order
    const maxOrder = this.components.length > 0
      ? Math.max(...this.components.map(c => c.order))
      : -1;

    component.order = maxOrder + 1;
    this.components.push(component);
    this.updatedAt = new Date();
  }

  /**
   * Remove a component from the page
   */
  removeComponent(componentId: string): boolean {
    const initialLength = this.components.length;
    this.components = this.components.filter(comp => comp.id !== componentId);

    if (this.components.length < initialLength) {
      // Reorder remaining components
      this.reorderComponents();
      this.updatedAt = new Date();
      return true;
    }

    return false;
  }

  /**
   * Reorder components sequentially
   */
  private reorderComponents(): void {
    this.components.sort((a, b) => a.order - b.order);
    this.components.forEach((component, index) => {
      component.order = index;
    });
  }

  /**
   * Get component by ID
   */
  getComponent(componentId: string): ComponentOrderModel | undefined {
    return this.components.find(comp => comp.id === componentId);
  }

  /**
   * Get components in order
   */
  getComponentsInOrder(): ComponentOrderModel[] {
    return [...this.components].sort((a, b) => a.order - b.order);
  }

  /**
   * Update component configuration
   */
  updateComponentConfig(componentId: string, config: any): boolean {
    const component = this.getComponent(componentId);
    if (component) {
      component.updateConfig(config);
      this.updatedAt = new Date();
      return true;
    }
    return false;
  }

  /**
   * Move component to new position
   */
  moveComponent(componentId: string, newPosition: number): boolean {
    const component = this.getComponent(componentId);
    if (!component) {
      return false;
    }

    if (newPosition < 0 || newPosition >= this.components.length) {
      return false;
    }

    // Remove component from current position
    this.components = this.components.filter(comp => comp.id !== componentId);

    // Insert at new position
    this.components.splice(newPosition, 0, component);

    // Reorder all components
    this.reorderComponents();
    this.updatedAt = new Date();

    return true;
  }

  /**
   * Update page metadata
   */
  updateMetadata(metadata: Partial<PageMetadata>): void {
    this.metadata = { ...this.metadata, ...metadata };
    this.updatedAt = new Date();
  }

  /**
   * Update page title and/or description
   */
  updatePageInfo(title?: string, description?: string): void {
    if (title !== undefined) {
      this.title = title;
    }
    if (description !== undefined) {
      this.description = description;
    }
    this.updatedAt = new Date();
  }

  /**
   * Get the route path for this page
   */
  getRoutePath(): string {
    return this.metadata.route || `/${this.name}`;
  }

  /**
   * Check if page has a specific component type
   */
  hasComponentType(componentType: string): boolean {
    return this.components.some(comp => comp.type === componentType);
  }

  /**
   * Get components by type
   */
  getComponentsByType(componentType: string): ComponentOrderModel[] {
    return this.components.filter(comp => comp.type === componentType);
  }

  /**
   * Clone the page definition
   */
  clone(): PageDefinitionModel {
    return new PageDefinitionModel({
      name: this.name,
      title: this.title,
      description: this.description,
      components: this.components.map(comp => comp.toObject()),
      metadata: { ...this.metadata },
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    });
  }

  /**
   * Convert to plain object
   */
  toObject(): PageDefinitionType {
    return {
      name: this.name,
      title: this.title,
      description: this.description,
      components: this.components.map(comp => comp.toObject()),
      metadata: { ...this.metadata },
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Create a PageDefinitionModel from a plain object
   */
  static fromObject(data: any): PageDefinitionModel {
    return new PageDefinitionModel(data);
  }

  /**
   * Create a new page definition with minimal required data
   */
  static create(name: string, title: string): PageDefinitionModel {
    const now = new Date();
    return new PageDefinitionModel({
      name,
      title,
      components: [],
      metadata: {
        route: `/${name}`,
      },
      createdAt: now,
      updatedAt: now,
    });
  }
}