import { InteractiveSession as InteractiveSessionType, SessionParameter } from '../cli/enhanced/enhanced-cli-types.js';

export class InteractiveSessionModel implements InteractiveSessionType {
  public readonly id: string;
  public readonly command: string;
  public readonly startTime: Date;
  public parameters: SessionParameter[];
  public currentStep: number;
  public completed: boolean;
  public cancelled: boolean;

  constructor(data: InteractiveSessionType) {
    this.id = data.id;
    this.command = data.command;
    this.startTime = new Date(data.startTime);
    this.parameters = data.parameters.map(param => ({ ...param, collectedAt: new Date(param.collectedAt) }));
    this.currentStep = data.currentStep;
    this.completed = data.completed;
    this.cancelled = data.cancelled;
  }

  /**
   * Add a parameter to the session
   */
  addParameter(parameter: SessionParameter): void {
    this.parameters.push({
      ...parameter,
      collectedAt: new Date(parameter.collectedAt),
    });
    this.currentStep++;
  }

  /**
   * Get a parameter by ID
   */
  getParameter(parameterId: string): SessionParameter | undefined {
    return this.parameters.find(param => param.parameterId === parameterId);
  }

  /**
   * Get all parameters
   */
  getParameters(): SessionParameter[] {
    return [...this.parameters];
  }

  /**
   * Check if parameter exists
   */
  hasParameter(parameterId: string): boolean {
    return this.parameters.some(param => param.parameterId === parameterId);
  }

  /**
   * Get parameter value by ID
   */
  getParameterValue(parameterId: string): any {
    const param = this.getParameter(parameterId);
    return param ? param.value : undefined;
  }

  /**
   * Check if session is active
   */
  isActive(): boolean {
    return !this.completed && !this.cancelled;
  }

  /**
   * Complete the session
   */
  complete(): void {
    this.completed = true;
    this.cancelled = false;
  }

  /**
   * Cancel the session
   */
  cancel(): void {
    this.cancelled = true;
    this.completed = false;
  }

  /**
   * Get session duration in milliseconds
   */
  getDuration(): number {
    const endTime = this.completed || this.cancelled ? new Date() : this.startTime;
    return endTime.getTime() - this.startTime.getTime();
  }

  /**
   * Get session status
   */
  getStatus(): 'active' | 'completed' | 'cancelled' {
    if (this.cancelled) return 'cancelled';
    if (this.completed) return 'completed';
    return 'active';
  }

  /**
   * Get progress percentage
   */
  getProgressPercentage(totalSteps: number): number {
    if (totalSteps === 0) return 0;
    return Math.min((this.currentStep / totalSteps) * 100, 100);
  }

  /**
   * Clone the session
   */
  clone(): InteractiveSessionModel {
    return new InteractiveSessionModel({
      id: this.id,
      command: this.command,
      startTime: this.startTime,
      parameters: this.parameters.map(param => ({ ...param })),
      currentStep: this.currentStep,
      completed: this.completed,
      cancelled: this.cancelled,
    });
  }

  /**
   * Convert to plain object
   */
  toObject(): InteractiveSessionType {
    return {
      id: this.id,
      command: this.command,
      startTime: this.startTime,
      parameters: this.parameters.map(param => ({ ...param })),
      currentStep: this.currentStep,
      completed: this.completed,
      cancelled: this.cancelled,
    };
  }

  /**
   * Create an InteractiveSessionModel from a plain object
   */
  static fromObject(data: any): InteractiveSessionModel {
    return new InteractiveSessionModel(data);
  }

  /**
   * Create a new interactive session
   */
  static create(command: string): InteractiveSessionModel {
    return new InteractiveSessionModel({
      id: this.generateSessionId(),
      command,
      startTime: new Date(),
      parameters: [],
      currentStep: 0,
      completed: false,
      cancelled: false,
    });
  }

  /**
   * Generate a unique session ID
   */
  private static generateSessionId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `session-${timestamp}-${random}`;
  }

  /**
   * Get session summary
   */
  getSummary(): {
    id: string;
    command: string;
    status: string;
    duration: number;
    parameterCount: number;
    currentStep: number;
  } {
    return {
      id: this.id,
      command: this.command,
      status: this.getStatus(),
      duration: this.getDuration(),
      parameterCount: this.parameters.length,
      currentStep: this.currentStep,
    };
  }

  /**
   * Export session data for persistence
   */
  exportForPersistence(): {
    id: string;
    command: string;
    startTime: string;
    parameters: SessionParameter[];
    currentStep: number;
    completed: boolean;
    cancelled: boolean;
  } {
    return {
      id: this.id,
      command: this.command,
      startTime: this.startTime.toISOString(),
      parameters: this.parameters.map(param => ({
        ...param,
        collectedAt: param.collectedAt.toISOString(),
      })),
      currentStep: this.currentStep,
      completed: this.completed,
      cancelled: this.cancelled,
    };
  }

  /**
   * Import session data from persistence
   */
  static importFromPersistence(data: any): InteractiveSessionModel {
    return new InteractiveSessionModel({
      id: data.id,
      command: data.command,
      startTime: new Date(data.startTime),
      parameters: data.parameters.map((param: any) => ({
        ...param,
        collectedAt: new Date(param.collectedAt),
      })),
      currentStep: data.currentStep,
      completed: data.completed,
      cancelled: data.cancelled,
    });
  }
}