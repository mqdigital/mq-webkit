import {
  DestructiveOperationWarning as DestructiveOperationWarningType
} from '../cli/enhanced/enhanced-cli-types.js';

export class DestructiveOperationWarningModel implements DestructiveOperationWarningType {
  public readonly operationId: string;
  public readonly operationType: 'page-overwrite' | 'component-replace' | 'file-delete';
  public readonly targetPath: string;
  public riskLevel: 'low' | 'medium' | 'high';
  public readonly warningMessage: string;
  public readonly confirmationRequired: boolean;
  public readonly backupPath?: string;
  public readonly timestamp: Date;

  constructor(data: DestructiveOperationWarningType) {
    this.operationId = data.operationId;
    this.operationType = data.operationType;
    this.targetPath = data.targetPath;
    this.riskLevel = data.riskLevel;
    this.warningMessage = data.warningMessage;
    this.confirmationRequired = data.confirmationRequired;
    this.backupPath = data.backupPath;
    this.timestamp = new Date(data.timestamp);
  }

  /**
   * Check if backup is available
   */
  hasBackup(): boolean {
    return this.backupPath !== undefined;
  }

  /**
   * Check if operation is high risk
   */
  isHighRisk(): boolean {
    return this.riskLevel === 'high';
  }

  /**
   * Check if operation is medium risk
   */
  isMediumRisk(): boolean {
    return this.riskLevel === 'medium';
  }

  /**
   * Check if operation is low risk
   */
  isLowRisk(): boolean {
    return this.riskLevel === 'low';
  }

  /**
   * Check if confirmation is required
   */
  requiresConfirmation(): boolean {
    return this.confirmationRequired;
  }

  /**
   * Get warning age in milliseconds
   */
  getAge(): number {
    return Date.now() - this.timestamp.getTime();
  }

  /**
   * Check if warning is recent (within 1 hour)
   */
  isRecent(): boolean {
    return this.getAge() < 60 * 60 * 1000; // 1 hour
  }

  /**
   * Get file name from target path
   */
  getFileName(): string {
    const parts = this.targetPath.split('/');
    return parts[parts.length - 1];
  }

  /**
   * Get directory from target path
   */
  getDirectory(): string {
    const parts = this.targetPath.split('/');
    parts.pop(); // Remove filename
    return parts.join('/');
  }

  /**
   * Get user-friendly operation type name
   */
  getOperationTypeName(): string {
    switch (this.operationType) {
      case 'page-overwrite':
        return 'Page Overwrite';
      case 'component-replace':
        return 'Component Replacement';
      case 'file-delete':
        return 'File Deletion';
      default:
        return 'Unknown Operation';
    }
  }

  /**
   * Get user-friendly risk level name
   */
  getRiskLevelName(): string {
    switch (this.riskLevel) {
      case 'high':
        return 'High Risk';
      case 'medium':
        return 'Medium Risk';
      case 'low':
        return 'Low Risk';
      default:
        return 'Unknown Risk';
    }
  }

  /**
   * Get formatted warning message
   */
  getFormattedMessage(): string {
    const operationName = this.getOperationTypeName();
    const fileName = this.getFileName();
    const riskLevel = this.getRiskLevelName();

    return `${riskLevel}: ${operationName}\n\n` +
           `Target: ${fileName}\n` +
           `Location: ${this.getDirectory()}\n\n` +
           `${this.warningMessage}\n\n` +
           (this.hasBackup() ? `Backup will be created at: ${this.backupPath}\n` : '') +
           (this.requiresConfirmation() ? 'Confirmation required to proceed.' : '');
  }

  /**
   * Validate warning
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate operation ID
    if (!this.operationId || this.operationId.trim() === '') {
      errors.push('Operation ID is required');
    }

    // Validate operation type
    if (!['page-overwrite', 'component-replace', 'file-delete'].includes(this.operationType)) {
      errors.push('Invalid operation type');
    }

    // Validate target path
    if (!this.targetPath || this.targetPath.trim() === '') {
      errors.push('Target path is required');
    }

    // Validate risk level
    if (!['low', 'medium', 'high'].includes(this.riskLevel)) {
      errors.push('Invalid risk level');
    }

    // Validate warning message
    if (!this.warningMessage || this.warningMessage.trim() === '') {
      errors.push('Warning message is required');
    }

    // Validate backup path if provided
    if (this.backupPath && this.backupPath.trim() === '') {
      errors.push('Backup path cannot be empty if provided');
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Create a user confirmation prompt
   */
  createConfirmationPrompt(): string {
    const message = this.getFormattedMessage();
    return `${message}\n\nDo you want to proceed? (yes/no): `;
  }

  /**
   * Process user confirmation
   */
  processConfirmation(userInput: string): { confirmed: boolean; message: string } {
    const normalizedInput = userInput.toLowerCase().trim();

    if (normalizedInput === 'yes' || normalizedInput === 'y') {
      return { confirmed: true, message: 'Operation confirmed.' };
    } else if (normalizedInput === 'no' || normalizedInput === 'n') {
      return { confirmed: false, message: 'Operation cancelled.' };
    } else {
      return { confirmed: false, message: 'Invalid input. Please enter "yes" or "no".' };
    }
  }

  /**
   * Get warning summary
   */
  getSummary(): {
    operationId: string;
    operationType: string;
    targetPath: string;
    riskLevel: string;
    requiresConfirmation: boolean;
    hasBackup: boolean;
    age: number;
  } {
    return {
      operationId: this.operationId,
      operationType: this.operationType,
      targetPath: this.targetPath,
      riskLevel: this.riskLevel,
      requiresConfirmation: this.confirmationRequired,
      hasBackup: this.hasBackup(),
      age: this.getAge(),
    };
  }

  /**
   * Clone the warning
   */
  clone(): DestructiveOperationWarningModel {
    return new DestructiveOperationWarningModel({
      operationId: this.operationId,
      operationType: this.operationType,
      targetPath: this.targetPath,
      riskLevel: this.riskLevel,
      warningMessage: this.warningMessage,
      confirmationRequired: this.confirmationRequired,
      backupPath: this.backupPath,
      timestamp: new Date(this.timestamp),
    });
  }

  /**
   * Convert to plain object
   */
  toObject(): DestructiveOperationWarningType {
    return {
      operationId: this.operationId,
      operationType: this.operationType,
      targetPath: this.targetPath,
      riskLevel: this.riskLevel,
      warningMessage: this.warningMessage,
      confirmationRequired: this.confirmationRequired,
      backupPath: this.backupPath,
      timestamp: this.timestamp,
    };
  }

  /**
   * Create a DestructiveOperationWarningModel from a plain object
   */
  static fromObject(data: any): DestructiveOperationWarningModel {
    return new DestructiveOperationWarningModel(data);
  }

  /**
   * Create a new destructive operation warning
   */
  static create(
    operationType: 'page-overwrite' | 'component-replace' | 'file-delete',
    targetPath: string,
    riskLevel: 'low' | 'medium' | 'high',
    warningMessage: string,
    confirmationRequired: boolean = true,
    backupPath?: string
  ): DestructiveOperationWarningModel {
    return new DestructiveOperationWarningModel({
      operationId: this.generateOperationId(),
      operationType,
      targetPath,
      riskLevel,
      warningMessage,
      confirmationRequired,
      backupPath,
      timestamp: new Date(),
    });
  }

  /**
   * Generate a unique operation ID
   */
  private static generateOperationId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `op-${timestamp}-${random}`;
  }

  /**
   * Assess risk level based on operation type and target
   */
  static assessRiskLevel(
    operationType: 'page-overwrite' | 'component-replace' | 'file-delete',
    targetPath: string,
    additionalFactors: {
      fileSize?: number;
      complexity?: 'low' | 'medium' | 'high';
      hasCustomCode?: boolean;
      isSystemFile?: boolean;
    } = {}
  ): 'low' | 'medium' | 'high' {
    let riskScore = 0;

    // Base risk by operation type
    switch (operationType) {
      case 'file-delete':
        riskScore += 3;
        break;
      case 'page-overwrite':
        riskScore += 2;
        break;
      case 'component-replace':
        riskScore += 1;
        break;
    }

    // Risk factors
    if (additionalFactors.isSystemFile) riskScore += 3;
    if (additionalFactors.hasCustomCode) riskScore += 2;
    if (additionalFactors.complexity === 'high') riskScore += 2;
    if (additionalFactors.complexity === 'medium') riskScore += 1;
    if (additionalFactors.fileSize && additionalFactors.fileSize > 1024 * 1024) riskScore += 1; // > 1MB

    // Determine risk level
    if (riskScore >= 5) return 'high';
    if (riskScore >= 3) return 'medium';
    return 'low';
  }

  /**
   * Generate appropriate warning message
   */
  static generateWarningMessage(
    operationType: 'page-overwrite' | 'component-replace' | 'file-delete',
    targetPath: string,
    riskLevel: 'low' | 'medium' | 'high'
  ): string {
    const fileName = targetPath.split('/').pop() || 'file';

    switch (operationType) {
      case 'page-overwrite':
        return `This operation will overwrite the existing page "${fileName}". All current content will be replaced with new components.`;
      case 'component-replace':
        return `This operation will replace the component "${fileName}". Any custom modifications will be lost.`;
      case 'file-delete':
        return `This operation will permanently delete the file "${fileName}". This action cannot be undone.`;
      default:
        return `This operation will modify "${fileName}".`;
    }
  }
}