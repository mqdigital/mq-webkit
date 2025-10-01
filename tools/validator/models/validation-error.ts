/**
 * Represents an error encountered during project creation or validation.
 * Implements the ValidationError entity from the data model.
 */
export class ValidationError {
  readonly errorId: string;
  readonly errorType: 'validation_error' | 'file_system_error' | 'dependency_error' | 'template_error' | 'module_error' | 'build_error';
  readonly errorMessage: string;
  readonly technicalDetails?: string;
  readonly context?: string;
  readonly timestamp: Date;
  readonly resolved: boolean;

  constructor(data: {
    errorType: 'validation_error' | 'file_system_error' | 'dependency_error' | 'template_error' | 'module_error' | 'build_error';
    errorMessage: string;
    technicalDetails?: string;
    context?: string;
    timestamp?: Date;
    resolved?: boolean;
    errorId?: string;
  }) {
    // Validate required fields
    if (!data.errorType) {
      throw new Error('Error type is required');
    }

    if (!data.errorMessage || data.errorMessage.length === 0) {
      throw new Error('Error message is required');
    }

    this.errorId = data.errorId || this.generateId();
    this.errorType = data.errorType;
    this.errorMessage = data.errorMessage;
    this.technicalDetails = data.technicalDetails;
    this.context = data.context;
    this.timestamp = data.timestamp || new Date();
    this.resolved = data.resolved || false;
  }

  /**
   * Create a new ValidationError instance with resolved status
   */
  withResolved(resolved: boolean = true): ValidationError {
    return new ValidationError({ ...this, resolved });
  }

  /**
   * Add technical details
   */
  withTechnicalDetails(technicalDetails: string): ValidationError {
    return new ValidationError({ ...this, technicalDetails });
  }

  /**
   * Add context
   */
  withContext(context: string): ValidationError {
    return new ValidationError({ ...this, context });
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if error is resolved
   */
  isResolved(): boolean {
    return this.resolved;
  }

  /**
   * Get error severity based on type
   */
  getSeverity(): 'critical' | 'major' | 'minor' | 'info' {
    switch (this.errorType) {
      case 'file_system_error':
      case 'build_error':
        return 'critical';
      case 'dependency_error':
      case 'module_error':
        return 'major';
      case 'template_error':
        return 'minor';
      case 'validation_error':
      default:
        return 'info';
    }
  }

  /**
   * Create user-friendly error message
   */
  getUserMessage(): string {
    const severity = this.getSeverity();
    const prefix = {
      critical: '🚨 Critical Error',
      major: '⚠️ Major Error',
      minor: 'ℹ️ Minor Issue',
      info: 'ℹ️ Information'
    }[severity];

    let message = `${prefix}: ${this.errorMessage}`;

    if (this.context) {
      message += `\nContext: ${this.context}`;
    }

    if (this.technicalDetails) {
      message += `\nTechnical Details: ${this.technicalDetails}`;
    }

    return message;
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      errorId: this.errorId,
      errorType: this.errorType,
      errorMessage: this.errorMessage,
      technicalDetails: this.technicalDetails,
      context: this.context,
      timestamp: this.timestamp.toISOString(),
      resolved: this.resolved
    };
  }

  /**
   * Create ValidationError from JSON
   */
  static fromJSON(json: any): ValidationError {
    return new ValidationError({
      errorType: json.errorType,
      errorMessage: json.errorMessage,
      technicalDetails: json.technicalDetails,
      context: json.context,
      timestamp: new Date(json.timestamp),
      resolved: json.resolved,
      errorId: json.errorId
    });
  }

  /**
   * Create a validation error
   */
  static validation(message: string, context?: string): ValidationError {
    return new ValidationError({
      errorType: 'validation_error',
      errorMessage: message,
      context
    });
  }

  /**
   * Create a file system error
   */
  static fileSystem(message: string, context?: string, technicalDetails?: string): ValidationError {
    return new ValidationError({
      errorType: 'file_system_error',
      errorMessage: message,
      context,
      technicalDetails
    });
  }

  /**
   * Create a dependency error
   */
  static dependency(message: string, context?: string, technicalDetails?: string): ValidationError {
    return new ValidationError({
      errorType: 'dependency_error',
      errorMessage: message,
      context,
      technicalDetails
    });
  }

  /**
   * Create a template error
   */
  static template(message: string, context?: string, technicalDetails?: string): ValidationError {
    return new ValidationError({
      errorType: 'template_error',
      errorMessage: message,
      context,
      technicalDetails
    });
  }

  /**
   * Create a module error
   */
  static module(message: string, context?: string, technicalDetails?: string): ValidationError {
    return new ValidationError({
      errorType: 'module_error',
      errorMessage: message,
      context,
      technicalDetails
    });
  }

  /**
   * Create a build error
   */
  static build(message: string, context?: string, technicalDetails?: string): ValidationError {
    return new ValidationError({
      errorType: 'build_error',
      errorMessage: message,
      context,
      technicalDetails
    });
  }

  /**
   * Create from exception
   */
  static fromException(error: Error, context?: string): ValidationError {
    return new ValidationError({
      errorType: 'validation_error',
      errorMessage: error.message,
      technicalDetails: error.stack,
      context
    });
  }

  /**
   * Create from file system exception
   */
  static fromFileSystemError(error: Error, context?: string): ValidationError {
    return new ValidationError({
      errorType: 'file_system_error',
      errorMessage: `File system error: ${error.message}`,
      technicalDetails: error.stack,
      context
    });
  }

  /**
   * Create from command execution
   */
  static fromCommand(command: string, exitCode: number, stderr: string, context?: string): ValidationError {
    return new ValidationError({
      errorType: 'validation_error',
      errorMessage: `Command '${command}' failed with exit code ${exitCode}`,
      technicalDetails: stderr,
      context
    });
  }
}