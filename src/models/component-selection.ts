import { ComponentSelection as ComponentSelectionType, ComponentConfig } from '../cli/enhanced/enhanced-cli-types.js';

export class ComponentSelectionModel implements ComponentSelectionType {
  public readonly sessionId: string;
  public readonly componentId: string;
  public order: number;
  public configuration: ComponentConfig;
  public confirmed: boolean;
  public readonly timestamp: Date;

  constructor(data: ComponentSelectionType) {
    this.sessionId = data.sessionId;
    this.componentId = data.componentId;
    this.order = data.order;
    this.configuration = { ...data.configuration };
    this.confirmed = data.confirmed;
    this.timestamp = new Date(data.timestamp);
  }

  /**
   * Confirm the selection
   */
  confirm(): void {
    this.confirmed = true;
  }

  /**
   * Cancel the selection
   */
  cancel(): void {
    this.confirmed = false;
  }

  /**
   * Check if selection is confirmed
   */
  isConfirmed(): boolean {
    return this.confirmed;
  }

  /**
   * Update configuration
   */
  updateConfiguration(config: Partial<ComponentConfig>): void {
    this.configuration = { ...this.configuration, ...config };
  }

  /**
   * Set configuration value
   */
  setConfigurationValue(key: string, value: any): void {
    this.configuration[key] = value;
  }

  /**
   * Get configuration value
   */
  getConfigurationValue(key: string): any {
    return this.configuration[key];
  }

  /**
   * Check if has specific configuration
   */
  hasConfiguration(key: string): boolean {
    return this.configuration[key] !== undefined;
  }

  /**
   * Update order
   */
  updateOrder(newOrder: number): void {
    this.order = newOrder;
  }

  /**
   * Validate selection
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate session ID
    if (!this.sessionId || this.sessionId.trim() === '') {
      errors.push('Session ID is required');
    }

    // Validate component ID
    if (!this.componentId || this.componentId.trim() === '') {
      errors.push('Component ID is required');
    }

    // Validate order
    if (this.order < 0) {
      errors.push('Order must be a non-negative number');
    }

    // Validate configuration
    if (!this.configuration || Object.keys(this.configuration).length === 0) {
      errors.push('Configuration is required');
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Get selection age in milliseconds
   */
  getAge(): number {
    return Date.now() - this.timestamp.getTime();
  }

  /**
   * Check if selection is recent (within 5 minutes)
   */
  isRecent(): boolean {
    return this.getAge() < 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Get summary information
   */
  getSummary(): {
    sessionId: string;
    componentId: string;
    order: number;
    confirmed: boolean;
    age: number;
    configKeys: string[];
  } {
    return {
      sessionId: this.sessionId,
      componentId: this.componentId,
      order: this.order,
      confirmed: this.confirmed,
      age: this.getAge(),
      configKeys: Object.keys(this.configuration),
    };
  }

  /**
   * Clone the selection
   */
  clone(): ComponentSelectionModel {
    return new ComponentSelectionModel({
      sessionId: this.sessionId,
      componentId: this.componentId,
      order: this.order,
      configuration: { ...this.configuration },
      confirmed: this.confirmed,
      timestamp: new Date(this.timestamp),
    });
  }

  /**
   * Convert to plain object
   */
  toObject(): ComponentSelectionType {
    return {
      sessionId: this.sessionId,
      componentId: this.componentId,
      order: this.order,
      configuration: { ...this.configuration },
      confirmed: this.confirmed,
      timestamp: this.timestamp,
    };
  }

  /**
   * Create a ComponentSelectionModel from a plain object
   */
  static fromObject(data: any): ComponentSelectionModel {
    return new ComponentSelectionModel(data);
  }

  /**
   * Create a new component selection
   */
  static create(
    sessionId: string,
    componentId: string,
    order: number,
    configuration: ComponentConfig = {}
  ): ComponentSelectionModel {
    return new ComponentSelectionModel({
      sessionId,
      componentId,
      order,
      configuration,
      confirmed: false,
      timestamp: new Date(),
    });
  }

  /**
   * Create from user input
   */
  static createFromUserInput(
    sessionId: string,
    componentId: string,
    order: number,
    userInput: Record<string, any>
  ): ComponentSelectionModel {
    const configuration: ComponentConfig = {};

    // Map common user inputs to configuration
    if (userInput.title) configuration.title = userInput.title;
    if (userInput.subtitle) configuration.subtitle = userInput.subtitle;
    if (userInput.content) configuration.content = userInput.content;
    if (userInput.theme) configuration.styling = { theme: userInput.theme };
    if (userInput.colors) configuration.styling = { ...configuration.styling, colors: userInput.colors };

    // Add any additional configuration
    Object.entries(userInput).forEach(([key, value]) => {
      if (!['title', 'subtitle', 'content', 'theme', 'colors'].includes(key)) {
        configuration[key] = value;
      }
    });

    return new ComponentSelectionModel({
      sessionId,
      componentId,
      order,
      configuration,
      confirmed: false,
      timestamp: new Date(),
    });
  }

  /**
   * Compare two selections for equality
   */
  equals(other: ComponentSelectionModel): boolean {
    return (
      this.sessionId === other.sessionId &&
      this.componentId === other.componentId &&
      this.order === other.order &&
      this.confirmed === other.confirmed
    );
  }

  /**
   * Export for persistence
   */
  exportForPersistence(): {
    sessionId: string;
    componentId: string;
    order: number;
    configuration: ComponentConfig;
    confirmed: boolean;
    timestamp: string;
  } {
    return {
      sessionId: this.sessionId,
      componentId: this.componentId,
      order: this.order,
      configuration: { ...this.configuration },
      confirmed: this.confirmed,
      timestamp: this.timestamp.toISOString(),
    };
  }

  /**
   * Import from persistence
   */
  static importFromPersistence(data: any): ComponentSelectionModel {
    return new ComponentSelectionModel({
      sessionId: data.sessionId,
      componentId: data.componentId,
      order: data.order,
      configuration: data.configuration,
      confirmed: data.confirmed,
      timestamp: new Date(data.timestamp),
    });
  }
}