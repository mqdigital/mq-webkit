import {
  CLICommandResult,
  OperationConfirmation,
  DestructiveOperationWarning as DestructiveOperationWarningType
} from './enhanced-cli-types.js';
import { DestructiveOperationService } from '../../services/destructive-operation.service.js';

export interface DestructiveOperationCommandOptions {
  action: 'create' | 'execute' | 'cancel' | 'list' | 'assess-risk' | 'history' | 'stats' | 'validate' | 'confirm';
  operationType?: 'page-overwrite' | 'component-replace' | 'file-delete';
  targetPath?: string;
  warningMessage?: string;
  riskLevel?: 'low' | 'medium' | 'high';
  confirmationRequired?: boolean;
  createBackup?: boolean;
  operationId?: string;
  force?: boolean;
  skipConfirmation?: boolean;
  userInput?: string;
  additionalFactors?: {
    fileSize?: number;
    complexity?: 'low' | 'medium' | 'high';
    hasCustomCode?: boolean;
    isSystemFile?: boolean;
  };
  format?: 'json' | 'text' | 'table';
}

export interface DestructiveOperationCommandResult extends CLICommandResult {
  operationId?: string;
  operation?: DestructiveOperationWarningType;
  operations?: DestructiveOperationWarningType[];
  backupPath?: string;
  confirmationResult?: OperationConfirmation;
  operationCompleted?: boolean;
  riskLevel?: 'low' | 'medium' | 'high';
  stats?: {
    pending: number;
    completed: number;
    byType: Record<string, { pending: number; completed: number }>;
    byRiskLevel: Record<string, { pending: number; completed: number }>;
  };
}

export class EnhancedDestructiveOperationCommand {
  private destructiveService: DestructiveOperationService;

  constructor() {
    this.destructiveService = new DestructiveOperationService();
  }

  /**
   * Execute destructive operation command
   */
  async execute(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    try {
      switch (options.action) {
        case 'create':
          return await this.createOperation(options);
        case 'execute':
          return await this.executeOperation(options);
        case 'cancel':
          return await this.cancelOperation(options);
        case 'list':
          return await this.listOperations(options);
        case 'assess-risk':
          return await this.assessRisk(options);
        case 'history':
          return await this.getHistory(options);
        case 'stats':
          return await this.getStats(options);
        case 'validate':
          return await this.validateOperation(options);
        case 'confirm':
          return await this.processConfirmation(options);
        default:
          return {
            success: false,
            error: `Unknown action: ${options.action}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Destructive operation command failed',
      };
    }
  }

  /**
   * Create destructive operation warning
   */
  private async createOperation(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    if (!options.operationType) {
      return {
        success: false,
        error: 'Operation type is required for create action',
      };
    }

    if (!options.targetPath) {
      return {
        success: false,
        error: 'Target path is required for create action',
      };
    }

    const warning = this.destructiveService.createOperationWarning({
      operationType: options.operationType,
      targetPath: options.targetPath,
      warningMessage: options.warningMessage,
      riskLevel: options.riskLevel,
      confirmationRequired: options.confirmationRequired,
      createBackup: options.createBackup,
      additionalFactors: options.additionalFactors,
    });

    const message = this.formatOperationWarning(warning, options.format);

    return {
      success: true,
      message,
      operationId: warning.operationId,
      operation: warning,
    };
  }

  /**
   * Execute destructive operation
   */
  private async executeOperation(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    if (!options.operationId) {
      return {
        success: false,
        error: 'Operation ID is required for execute action',
      };
    }

    const result = await this.destructiveService.executeOperation(
      options.operationId,
      options.force || false,
      options.skipConfirmation || false
    );

    return {
      success: result.success,
      message: result.message,
      operationId: options.operationId,
      backupPath: result.backupPath,
      operationCompleted: result.operationCompleted,
      error: result.error,
    };
  }

  /**
   * Cancel destructive operation
   */
  private async cancelOperation(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    if (!options.operationId) {
      return {
        success: false,
        error: 'Operation ID is required for cancel action',
      };
    }

    const result = this.destructiveService.cancelOperation(options.operationId);

    return {
      success: result.success,
      message: result.message,
      operationId: options.operationId,
      error: result.error,
    };
  }

  /**
   * List pending operations
   */
  private async listOperations(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    const operations = this.destructiveService.getPendingOperations();

    if (operations.length === 0) {
      return {
        success: true,
        message: 'No pending operations',
        operations: [],
      };
    }

    const message = this.formatOperationList(operations, options.format);

    return {
      success: true,
      message,
      operations,
    };
  }

  /**
   * Assess risk level
   */
  private async assessRisk(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    if (!options.operationType) {
      return {
        success: false,
        error: 'Operation type is required for assess-risk action',
      };
    }

    if (!options.targetPath) {
      return {
        success: false,
        error: 'Target path is required for assess-risk action',
      };
    }

    const riskLevel = this.destructiveService.assessRisk(
      options.operationType,
      options.targetPath,
      options.additionalFactors
    );

    const warningMessage = this.destructiveService.generateWarningMessage(
      options.operationType,
      options.targetPath,
      riskLevel
    );

    const message = this.formatRiskAssessment(
      options.operationType,
      options.targetPath,
      riskLevel,
      warningMessage,
      options.format
    );

    return {
      success: true,
      message,
      riskLevel,
    };
  }

  /**
   * Get operation history
   */
  private async getHistory(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    const operations = this.destructiveService.getOperationHistory();

    if (operations.length === 0) {
      return {
        success: true,
        message: 'No operation history',
        operations: [],
      };
    }

    const message = this.formatOperationHistory(operations, options.format);

    return {
      success: true,
      message,
      operations,
    };
  }

  /**
   * Get operation statistics
   */
  private async getStats(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    const stats = this.destructiveService.getOperationStats();

    const message = this.formatStats(stats, options.format);

    return {
      success: true,
      message,
      stats,
    };
  }

  /**
   * Validate operation
   */
  private async validateOperation(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    if (!options.operationId) {
      return {
        success: false,
        error: 'Operation ID is required for validate action',
      };
    }

    const validation = this.destructiveService.validateOperation(options.operationId);

    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors.join(', '),
      };
    }

    const message = this.formatOperationWarning(validation.warning!, options.format);

    return {
      success: true,
      message,
      operationId: options.operationId,
      operation: validation.warning,
    };
  }

  /**
   * Process user confirmation
   */
  private async processConfirmation(options: DestructiveOperationCommandOptions): Promise<DestructiveOperationCommandResult> {
    if (!options.operationId) {
      return {
        success: false,
        error: 'Operation ID is required for confirm action',
      };
    }

    if (!options.userInput) {
      return {
        success: false,
        error: 'User input is required for confirm action',
      };
    }

    const result = this.destructiveService.processConfirmation(
      options.operationId,
      options.userInput
    );

    return {
      success: result.success,
      message: result.message,
      operationId: options.operationId,
      confirmationResult: {
        operationId: options.operationId,
        confirmed: result.confirmed,
        timestamp: new Date(),
      },
    };
  }

  /**
   * Format operation warning
   */
  private formatOperationWarning(warning: DestructiveOperationWarningType, format: string = 'text'): string {
    if (format === 'json') {
      return JSON.stringify(warning, null, 2);
    }

    if (format === 'table') {
      const lines = [
        `┌─ Destructive Operation Warning`,
        `│ Operation ID: ${warning.operationId}`,
        `│ Type: ${warning.operationType}`,
        `│ Target: ${warning.targetPath}`,
        `│ Risk Level: ${warning.riskLevel}`,
        `│ Confirmation Required: ${warning.confirmationRequired ? 'Yes' : 'No'}`,
      ];

      if (warning.backupPath) {
        lines.push(`│ Backup: ${warning.backupPath}`);
      }

      lines.push(`│ Created: ${new Date(warning.timestamp).toISOString()}`);
      lines.push('├─ Message:');
      warning.warningMessage.split('\n').forEach(line => {
        lines.push(`│ ${line}`);
      });
      lines.push('└─');

      return lines.join('\n');
    }

    // Default text format
    let output = `Destructive Operation Warning\n\n`;
    output += `Operation ID: ${warning.operationId}\n`;
    output += `Type: ${warning.operationType}\n`;
    output += `Target: ${warning.targetPath}\n`;
    output += `Risk Level: ${warning.riskLevel}\n`;
    output += `Confirmation Required: ${warning.confirmationRequired ? 'Yes' : 'No'}\n`;
    if (warning.backupPath) {
      output += `Backup: ${warning.backupPath}\n`;
    }
    output += `Created: ${new Date(warning.timestamp).toISOString()}\n\n`;
    output += `Message:\n${warning.warningMessage}\n`;

    return output;
  }

  /**
   * Format operation list
   */
  private formatOperationList(operations: DestructiveOperationWarningType[], format: string = 'text'): string {
    if (format === 'table') {
      const lines = ['┌─ Pending Operations'];

      operations.forEach(op => {
        lines.push(`│  • ${op.operationId}`);
        lines.push(`│    Type: ${op.operationType}`);
        lines.push(`│    Target: ${op.targetPath}`);
        lines.push(`│    Risk: ${op.riskLevel}`);
        lines.push(`│    Created: ${new Date(op.timestamp).toISOString()}`);
        lines.push('│');
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Pending Operations:\n\n';
    operations.forEach(op => {
      output += `• ${op.operationId}\n`;
      output += `  Type: ${op.operationType}\n`;
      output += `  Target: ${op.targetPath}\n`;
      output += `  Risk: ${op.riskLevel}\n`;
      output += `  Created: ${new Date(op.timestamp).toISOString()}\n\n`;
    });

    return output;
  }

  /**
   * Format risk assessment
   */
  private formatRiskAssessment(
    operationType: string,
    targetPath: string,
    riskLevel: string,
    warningMessage: string,
    format: string = 'text'
  ): string {
    if (format === 'table') {
      const lines = [
        `┌─ Risk Assessment`,
        `│ Operation Type: ${operationType}`,
        `│ Target Path: ${targetPath}`,
        `│ Risk Level: ${riskLevel}`,
        `├─ Warning:`,
      ];

      warningMessage.split('\n').forEach(line => {
        lines.push(`│ ${line}`);
      });
      lines.push('└─');

      return lines.join('\n');
    }

    // Default text format
    let output = 'Risk Assessment\n\n';
    output += `Operation Type: ${operationType}\n`;
    output += `Target Path: ${targetPath}\n`;
    output += `Risk Level: ${riskLevel}\n\n`;
    output += `Warning:\n${warningMessage}\n`;

    return output;
  }

  /**
   * Format operation history
   */
  private formatOperationHistory(operations: DestructiveOperationWarningType[], format: string = 'text'): string {
    if (format === 'table') {
      const lines = ['┌─ Operation History'];

      operations.forEach(op => {
        lines.push(`│  • ${op.operationId}`);
        lines.push(`│    Type: ${op.operationType}`);
        lines.push(`│    Target: ${op.targetPath}`);
        lines.push(`│    Risk: ${op.riskLevel}`);
        lines.push(`│    Completed: ${new Date(op.timestamp).toISOString()}`);
        lines.push('│');
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Operation History:\n\n';
    operations.forEach(op => {
      output += `• ${op.operationId}\n`;
      output += `  Type: ${op.operationType}\n`;
      output += `  Target: ${op.targetPath}\n`;
      output += `  Risk: ${op.riskLevel}\n`;
      output += `  Completed: ${new Date(op.timestamp).toISOString()}\n\n`;
    });

    return output;
  }

  /**
   * Format statistics
   */
  private formatStats(stats: any, format: string = 'text'): string {
    if (format === 'table') {
      const lines = [
        `┌─ Operation Statistics`,
        `│ Pending: ${stats.pending}`,
        `│ Completed: ${stats.completed}`,
        `├─ By Type:`,
      ];

      Object.entries(stats.byType).forEach(([type, counts]: [string, any]) => {
        lines.push(`│  • ${type}: ${counts.pending} pending, ${counts.completed} completed`);
      });

      lines.push('├─ By Risk Level:');
      Object.entries(stats.byRiskLevel).forEach(([risk, counts]: [string, any]) => {
        lines.push(`│  • ${risk}: ${counts.pending} pending, ${counts.completed} completed`);
      });

      lines.push('└─');
      return lines.join('\n');
    }

    // Default text format
    let output = 'Operation Statistics\n\n';
    output += `Pending: ${stats.pending}\n`;
    output += `Completed: ${stats.completed}\n\n`;

    output += 'By Type:\n';
    Object.entries(stats.byType).forEach(([type, counts]: [string, any]) => {
      output += `  ${type}: ${counts.pending} pending, ${counts.completed} completed\n`;
    });

    output += '\nBy Risk Level:\n';
    Object.entries(stats.byRiskLevel).forEach(([risk, counts]: [string, any]) => {
      output += `  ${risk}: ${counts.pending} pending, ${counts.completed} completed\n`;
    });

    return output;
  }

  /**
   * Generate help text
   */
  generateHelpText(): string {
    return `Destructive Operation Command Help

Actions:
  create         Create destructive operation warning
  execute        Execute destructive operation
  cancel         Cancel pending operation
  list           List pending operations
  assess-risk    Assess risk level for operation
  history        Get operation history
  stats          Get operation statistics
  validate       Validate operation before execution
  confirm        Process user confirmation

Options:
  --operation-type <type>   Operation type (page-overwrite, component-replace, file-delete)
  --target-path <path>     Target file/directory path
  --warning-message <msg>  Custom warning message
  --risk-level <level>     Risk level (low, medium, high)
  --confirmation-required  Whether confirmation is required
  --create-backup         Create backup before operation
  --operation-id <id>     Operation ID (required for most actions)
  --force                 Force execution without confirmation
  --skip-confirmation     Skip confirmation step
  --user-input <input>    User confirmation input
  --format <format>        Output format (json, text, table)

Examples:
  Create operation warning:
    destructive-operation create --operation-type page-overwrite --target-path /path/to/page

  Execute operation:
    destructive-operation execute --operation-id abc123

  Assess risk:
    destructive-operation assess-risk --operation-type file-delete --target-path /path/to/file

  List pending operations:
    destructive-operation list --format table`;
  }
}