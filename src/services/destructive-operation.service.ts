import {
  DestructiveOperationWarning as DestructiveOperationWarningType,
  CLICommandResult,
  OperationConfirmation
} from '../cli/enhanced/enhanced-cli-types.js';
import { DestructiveOperationWarningModel } from '../models/destructive-operation-warning.js';

export interface OperationOptions {
  operationType: 'page-overwrite' | 'component-replace' | 'file-delete';
  targetPath: string;
  warningMessage?: string;
  riskLevel?: 'low' | 'medium' | 'high';
  confirmationRequired?: boolean;
  createBackup?: boolean;
  additionalFactors?: {
    fileSize?: number;
    complexity?: 'low' | 'medium' | 'high';
    hasCustomCode?: boolean;
    isSystemFile?: boolean;
  };
}

export interface OperationResult extends CLICommandResult {
  operationId?: string;
  backupPath?: string;
  confirmationResult?: OperationConfirmation;
  operationCompleted?: boolean;
}

export interface BackupResult {
  success: boolean;
  backupPath?: string;
  error?: string;
  originalSize?: number;
  backupSize?: number;
}

export class DestructiveOperationService {
  private pendingOperations: Map<string, DestructiveOperationWarningModel> = new Map();
  private operationHistory: DestructiveOperationWarningModel[] = [];

  /**
   * Create a new destructive operation warning
   */
  createOperationWarning(options: OperationOptions): DestructiveOperationWarningModel {
    const riskLevel = options.riskLevel ||
      DestructiveOperationWarningModel.assessRiskLevel(
        options.operationType,
        options.targetPath,
        options.additionalFactors
      );

    const warningMessage = options.warningMessage ||
      DestructiveOperationWarningModel.generateWarningMessage(
        options.operationType,
        options.targetPath,
        riskLevel
      );

    const warning = DestructiveOperationWarningModel.create(
      options.operationType,
      options.targetPath,
      riskLevel,
      warningMessage,
      options.confirmationRequired !== false,
      options.createBackup ? this.generateBackupPath(options.targetPath) : undefined
    );

    this.pendingOperations.set(warning.operationId, warning);
    return warning;
  }

  /**
   * Execute a destructive operation with confirmation
   */
  async executeOperation(
    operationId: string,
    force: boolean = false,
    skipConfirmation: boolean = false
  ): Promise<OperationResult> {
    const warning = this.pendingOperations.get(operationId);
    if (!warning) {
      return {
        success: false,
        error: `Operation "${operationId}" not found`,
      };
    }

    try {
      let confirmationResult: OperationConfirmation | undefined;

      // Check if confirmation is required
      if (warning.requiresConfirmation() && !force && !skipConfirmation) {
        return {
          success: false,
          error: 'Confirmation required for this operation',
          operationId: warning.operationId,
        };
      }

      // Create backup if required
      let backupPath: string | undefined;
      if (warning.hasBackup()) {
        const backupResult = await this.createBackup(warning.targetPath, warning.backupPath!);
        if (!backupResult.success) {
          return {
            success: false,
            error: `Failed to create backup: ${backupResult.error}`,
            operationId: warning.operationId,
          };
        }
        backupPath = backupResult.backupPath;
      }

      // Execute the operation
      const executeResult = await this.performDestructiveOperation(warning);
      if (!executeResult.success) {
        return {
          success: false,
          error: executeResult.error,
          operationId: warning.operationId,
          backupPath,
        };
      }

      // Record successful operation
      this.operationHistory.push(warning);
      this.pendingOperations.delete(operationId);

      return {
        success: true,
        message: `Operation completed successfully`,
        operationId: warning.operationId,
        backupPath,
        operationCompleted: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to execute operation',
        operationId: warning.operationId,
      };
    }
  }

  /**
   * Cancel a pending operation
   */
  cancelOperation(operationId: string): CLICommandResult {
    const warning = this.pendingOperations.get(operationId);
    if (!warning) {
      return {
        success: false,
        error: `Operation "${operationId}" not found`,
      };
    }

    this.pendingOperations.delete(operationId);
    return {
      success: true,
      message: `Operation "${operationId}" cancelled`,
    };
  }

  /**
   * Get all pending operations
   */
  getPendingOperations(): DestructiveOperationWarningModel[] {
    return Array.from(this.pendingOperations.values());
  }

  /**
   * Get operation by ID
   */
  getOperation(operationId: string): DestructiveOperationWarningModel | undefined {
    return this.pendingOperations.get(operationId);
  }

  /**
   * Get operation history
   */
  getOperationHistory(): DestructiveOperationWarningModel[] {
    return [...this.operationHistory];
  }

  /**
   * Assess risk level for an operation
   */
  assessRisk(
    operationType: 'page-overwrite' | 'component-replace' | 'file-delete',
    targetPath: string,
    additionalFactors?: {
      fileSize?: number;
      complexity?: 'low' | 'medium' | 'high';
      hasCustomCode?: boolean;
      isSystemFile?: boolean;
    }
  ): 'low' | 'medium' | 'high' {
    return DestructiveOperationWarningModel.assessRiskLevel(
      operationType,
      targetPath,
      additionalFactors
    );
  }

  /**
   * Generate appropriate warning message
   */
  generateWarningMessage(
    operationType: 'page-overwrite' | 'component-replace' | 'file-delete',
    targetPath: string,
    riskLevel: 'low' | 'medium' | 'high'
  ): string {
    return DestructiveOperationWarningModel.generateWarningMessage(
      operationType,
      targetPath,
      riskLevel
    );
  }

  /**
   * Create backup of target file
   */
  private async createBackup(targetPath: string, backupPath: string): Promise<BackupResult> {
    try {
      // This would implement actual file backup logic
      // For now, simulate successful backup
      return {
        success: true,
        backupPath,
        originalSize: 1024, // Mock size
        backupSize: 1024, // Mock size
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create backup',
      };
    }
  }

  /**
   * Perform the actual destructive operation
   */
  private async performDestructiveOperation(
    warning: DestructiveOperationWarningModel
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // This would implement the actual destructive operation
      // For now, simulate successful operation
      console.log(`Executing ${warning.operationType} on ${warning.targetPath}`);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Operation failed',
      };
    }
  }

  /**
   * Generate backup path
   */
  private generateBackupPath(targetPath: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    const fileName = targetPath.split('/').pop() || 'file';
    return `/backup/${fileName}.${timestamp}.${random}.backup`;
  }

  /**
   * Clean up old operations (prevent memory leaks)
   */
  cleanupOldOperations(maxAge: number = 24 * 60 * 60 * 1000): void {
    const now = Date.now();

    // Clean pending operations
    for (const [id, operation] of this.pendingOperations) {
      if (now - operation.timestamp.getTime() > maxAge) {
        this.pendingOperations.delete(id);
      }
    }

    // Clean operation history (keep only recent operations)
    this.operationHistory = this.operationHistory.filter(
      operation => now - operation.timestamp.getTime() <= maxAge
    );
  }

  /**
   * Get operation statistics
   */
  getOperationStats(): {
    pending: number;
    completed: number;
    byType: Record<string, { pending: number; completed: number }>;
    byRiskLevel: Record<string, { pending: number; completed: number }>;
  } {
    const byType: Record<string, { pending: number; completed: number }> = {};
    const byRiskLevel: Record<string, { pending: number; completed: number }> = {};

    // Initialize counters
    ['page-overwrite', 'component-replace', 'file-delete'].forEach(type => {
      byType[type] = { pending: 0, completed: 0 };
    });

    ['low', 'medium', 'high'].forEach(risk => {
      byRiskLevel[risk] = { pending: 0, completed: 0 };
    });

    // Count pending operations
    this.pendingOperations.forEach(operation => {
      byType[operation.operationType].pending++;
      byRiskLevel[operation.riskLevel].pending++;
    });

    // Count completed operations
    this.operationHistory.forEach(operation => {
      byType[operation.operationType].completed++;
      byRiskLevel[operation.riskLevel].completed++;
    });

    return {
      pending: this.pendingOperations.size,
      completed: this.operationHistory.length,
      byType,
      byRiskLevel,
    };
  }

  /**
   * Validate operation before execution
   */
  validateOperation(operationId: string): {
    valid: boolean;
    errors: string[];
    warning?: DestructiveOperationWarningModel;
  } {
    const warning = this.pendingOperations.get(operationId);
    if (!warning) {
      return {
        valid: false,
        errors: ['Operation not found'],
      };
    }

    const validation = warning.validate();
    return {
      valid: validation.valid,
      errors: validation.errors,
      warning,
    };
  }

  /**
   * Process user confirmation
   */
  processConfirmation(
    operationId: string,
    userInput: string
  ): { success: boolean; confirmed: boolean; message: string } {
    const warning = this.pendingOperations.get(operationId);
    if (!warning) {
      return {
        success: false,
        confirmed: false,
        message: 'Operation not found',
      };
    }

    return warning.processConfirmation(userInput);
  }
}