import { ComponentOrder as ComponentOrderType, ComponentConfig } from '../cli/enhanced/enhanced-cli-types.js';

export class ComponentOrderModel implements ComponentOrderType {
  public readonly id: string;
  public name: string;
  public type: string;
  public order: number;
  public config: ComponentConfig;
  public sectionId?: string;

  constructor(data: ComponentOrderType) {
    this.id = data.id;
    this.name = data.name;
    this.type = data.type;
    this.order = data.order;
    this.config = { ...data.config };
    this.sectionId = data.sectionId;
  }

  /**
   * Validate component order
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate ID
    if (!this.id || this.id.trim() === '') {
      errors.push('Component ID is required');
    }

    // Validate name
    if (!this.name || this.name.trim() === '') {
      errors.push('Component name is required');
    }

    // Validate type
    if (!this.type || this.type.trim() === '') {
      errors.push('Component type is required');
    }

    // Validate order
    if (this.order < 0) {
      errors.push('Component order must be a non-negative number');
    }

    // Validate configuration based on component type
    const configValidation = this.validateComponentConfig();
    errors.push(...configValidation.errors);

    return { valid: errors.length === 0, errors };
  }

  /**
   * Validate component configuration based on type
   */
  private validateComponentConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    switch (this.type) {
      case 'hero':
        if (!this.config.title || this.config.title.trim() === '') {
          errors.push('Hero component requires a title');
        }
        break;
      case 'card':
        if (!this.config.title || this.config.title.trim() === '') {
          errors.push('Card component requires a title');
        }
        break;
      case 'form':
        if (!this.config.title || this.config.title.trim() === '') {
          errors.push('Form component requires a title');
        }
        break;
      case 'header':
        if (!this.config.title || this.config.title.trim() === '') {
          errors.push('Header component requires a title');
        }
        break;
      case 'footer':
        // Footer might not require a title
        break;
      case 'navigation':
        if (!this.config.title || this.config.title.trim() === '') {
          errors.push('Navigation component requires a title');
        }
        break;
      case 'testimonials':
        if (!this.config.title || this.config.title.trim() === '') {
          errors.push('Testimonials component requires a title');
        }
        break;
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Update component configuration
   */
  updateConfig(config: Partial<ComponentConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Set specific configuration value
   */
  setConfigValue(key: string, value: any): void {
    this.config[key] = value;
  }

  /**
   * Get configuration value
   */
  getConfigValue(key: string): any {
    return this.config[key];
  }

  /**
   * Check if component has specific configuration
   */
  hasConfig(key: string): boolean {
    return this.config[key] !== undefined;
  }

  /**
   * Get component display name
   */
  getDisplayName(): string {
    return this.config.title || this.name;
  }

  /**
   * Check if component has styling configuration
   */
  hasStyling(): boolean {
    return this.config.styling !== undefined;
  }

  /**
   * Get styling configuration
   */
  getStyling(): any {
    return this.config.styling || {};
  }

  /**
   * Update styling configuration
   */
  updateStyling(styling: any): void {
    this.config.styling = { ...this.getStyling(), ...styling };
  }

  /**
   * Check if component has data configuration
   */
  hasData(): boolean {
    return this.config.data !== undefined;
  }

  /**
   * Get data configuration
   */
  getData(): any {
    return this.config.data || {};
  }

  /**
   * Update data configuration
   */
  updateData(data: any): void {
    this.config.data = { ...this.getData(), ...data };
  }

  /**
   * Clone the component order
   */
  clone(): ComponentOrderModel {
    return new ComponentOrderModel({
      id: this.id,
      name: this.name,
      type: this.type,
      order: this.order,
      config: { ...this.config },
      sectionId: this.sectionId,
    });
  }

  /**
   * Convert to plain object
   */
  toObject(): ComponentOrderType {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      order: this.order,
      config: { ...this.config },
      sectionId: this.sectionId,
    };
  }

  /**
   * Create a ComponentOrderModel from a plain object
   */
  static fromObject(data: any): ComponentOrderModel {
    return new ComponentOrderModel(data);
  }

  /**
   * Create a new component order with minimal required data
   */
  static create(
    id: string,
    name: string,
    type: string,
    order: number,
    config: ComponentConfig = {}
  ): ComponentOrderModel {
    return new ComponentOrderModel({
      id,
      name,
      type,
      order,
      config,
    });
  }

  /**
   * Generate a unique component ID
   */
  static generateId(type: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${type}-${timestamp}-${random}`;
  }

  /**
   * Get default configuration for component type
   */
  static getDefaultConfig(type: string): ComponentConfig {
    const defaults: Record<string, ComponentConfig> = {
      hero: {
        title: 'Hero Section',
        subtitle: 'Welcome to our website',
        content: 'Discover amazing features and services',
      },
      card: {
        title: 'Card Title',
        content: 'Card content goes here',
      },
      form: {
        title: 'Contact Form',
        description: 'Get in touch with us',
      },
      header: {
        title: 'Website Header',
      },
      footer: {
        title: 'Website Footer',
      },
      navigation: {
        title: 'Navigation Menu',
      },
      testimonials: {
        title: 'What Our Clients Say',
      },
    };

    return defaults[type] || { title: 'Untitled Component' };
  }
}