/**
 * Centralized error handling utilities for the WebKit CLI
 */

import chalk from 'chalk';

export interface FormattedError {
  code: string;
  message: string;
  context?: string;
  suggestion?: string;
  recoverySteps?: string[];
  severity: 'error' | 'warning' | 'info';
  timestamp: Date;
}

export interface ErrorTemplate {
  message: string;
  suggestion?: string;
  recoverySteps?: string[];
}

export const ERROR_CODES = {
  // CLI Errors
  CLI_UNKNOWN_COMMAND: 'CLI_001',
  CLI_INVALID_ARGUMENT: 'CLI_002',
  CLI_MISSING_REQUIRED_PARAM: 'CLI_003',
  CLI_VALIDATION_FAILED: 'CLI_004',

  // Service Errors
  SVC_TEMPLATE_NOT_FOUND: 'SVC_001',
  SVC_COMPONENT_NOT_FOUND: 'SVC_002',
  SVC_FILE_NOT_FOUND: 'SVC_003',
  SVC_PERMISSION_DENIED: 'SVC_004',
  SVC_NETWORK_ERROR: 'SVC_005',
  SVC_DISK_FULL: 'SVC_006',

  // System Errors
  SYS_INITIALIZATION_FAILED: 'SYS_001',
  SYS_CONFIGURATION_ERROR: 'SYS_002',
  SYS_PLUGIN_ERROR: 'SYS_003',

  // Workflow Errors
  WFL_INVALID_WORKFLOW: 'WFL_001',
  WFL_STEP_FAILED: 'WFL_002',
  WFL_TIMEOUT: 'WFL_003'
} as const;

export class ErrorHandler {
  private static readonly ERROR_TEMPLATES: Record<string, ErrorTemplate> = {
    [ERROR_CODES.SVC_TEMPLATE_NOT_FOUND]: {
      message: 'Template not found',
      suggestion: "Run 'webkit template list' to see available templates",
      recoverySteps: ['webkit template list', 'webkit init --template <template-name>']
    },
    [ERROR_CODES.SVC_COMPONENT_NOT_FOUND]: {
      message: 'Component not found',
      suggestion: "Check available components with 'webkit component list'",
      recoverySteps: ['webkit component list', 'webkit component info <component>']
    },
    [ERROR_CODES.SVC_COMPONENT_EXISTS]: {
      message: 'Component already exists',
      suggestion: "Use --force to overwrite or 'webkit component update' to upgrade",
      recoverySteps: ['webkit component update', 'webkit component add --force']
    },
    [ERROR_CODES.SVC_FILE_NOT_FOUND]: {
      message: 'File not found',
      suggestion: 'Please ensure the file exists and you have the correct path',
      recoverySteps: ['Check file path', 'Verify file exists', 'Check permissions']
    },
    [ERROR_CODES.SVC_PERMISSION_DENIED]: {
      message: 'Permission denied',
      suggestion: 'Please check file permissions or run with elevated privileges',
      recoverySteps: ['Check file permissions', 'sudo chmod 755 <path>', 'sudo webkit <command>']
    },
    [ERROR_CODES.SVC_NETWORK_ERROR]: {
      message: 'Network request failed',
      suggestion: 'Please check your internet connection and try again',
      recoverySteps: ['Check internet connection', 'Retry the operation', 'Check proxy settings']
    },
    [ERROR_CODES.SVC_DISK_FULL]: {
      message: 'No space left on device',
      suggestion: 'Please free up disk space and try again',
      recoverySteps: ['Check disk space', 'Clean up temporary files', 'Expand storage']
    },
    [ERROR_CODES.SYS_INITIALIZATION_FAILED]: {
      message: 'System initialization failed',
      suggestion: 'Please check the configuration and logs for more details',
      recoverySteps: ['Check configuration files', 'Review logs', 'Reset configuration']
    },
    [ERROR_CODES.WFL_STEP_FAILED]: {
      message: 'Workflow step failed',
      suggestion: 'Please check the error details and try again',
      recoverySteps: ['Review error details', 'Check workflow configuration', 'Retry workflow']
    }
  };

  /**
   * Format an error with enhanced information
   */
  static formatError(
    error: Error | string,
    options: {
      code?: keyof typeof ERROR_CODES;
      context?: string;
      severity?: FormattedError['severity'];
      customMessage?: string;
    } = {}
  ): FormattedError {
    const errorMessage = typeof error === 'string' ? error : error.message;
    const errorCode = options.code || 'UNKNOWN_ERROR';
    const template = this.ERROR_TEMPLATES[errorCode];

    return {
      code: errorCode,
      message: options.customMessage || template?.message || errorMessage,
      context: options.context,
      suggestion: template?.suggestion,
      recoverySteps: template?.recoverySteps,
      severity: options.severity || 'error',
      timestamp: new Date()
    };
  }

  /**
   * Create a formatted error from a Node.js system error
   */
  static formatSystemError(error: NodeJS.ErrnoException, context?: string): FormattedError {
    let code: keyof typeof ERROR_CODES = 'SYS_001';
    let customMessage: string | undefined;

    switch (error.code) {
      case 'ENOENT':
        code = ERROR_CODES.SVC_FILE_NOT_FOUND;
        customMessage = `File not found: ${error.path}`;
        break;
      case 'EACCES':
        code = ERROR_CODES.SVC_PERMISSION_DENIED;
        customMessage = `Permission denied: ${error.path}`;
        break;
      case 'ENOSPC':
        code = ERROR_CODES.SVC_DISK_FULL;
        break;
      case 'ENETDOWN':
      case 'ENETUNREACH':
        code = ERROR_CODES.SVC_NETWORK_ERROR;
        break;
      default:
        code = 'SYS_001';
        break;
    }

    return this.formatError(error, {
      code,
      context,
      customMessage
    });
  }

  /**
   * Display a formatted error to the user
   */
  static showError(error: FormattedError): void {
    const icon = error.severity === 'error' ? '❌' : error.severity === 'warning' ? '⚠️' : 'ℹ️';
    const color = error.severity === 'error' ? chalk.red : error.severity === 'warning' ? chalk.yellow : chalk.blue;

    console.error(color(`${icon} ${error.message}`));

    if (error.context) {
      console.error(chalk.gray(`  Context: ${error.context}`));
    }

    if (error.code !== 'UNKNOWN_ERROR') {
      console.error(chalk.gray(`  Code: ${error.code}`));
    }

    if (error.suggestion) {
      console.log(chalk.yellow(`💡 Suggestion: ${error.suggestion}`));
    }

    if (error.recoverySteps && error.recoverySteps.length > 0) {
      console.log(chalk.cyan('🔧 Recovery steps:'));
      error.recoverySteps.forEach(step => {
        console.log(chalk.gray(`   • ${step}`));
      });
    }

    console.log(); // Add spacing for better readability
  }

  /**
   * Create and show an error immediately
   */
  static showErrorAndExit(
    error: Error | string,
    options: {
      code?: keyof typeof ERROR_CODES;
      context?: string;
      exitCode?: number;
    } = {}
  ): never {
    const formattedError = this.formatError(error, options);
    this.showError(formattedError);
    process.exit(options.exitCode || 1);
  }

  /**
   * Handle and display an error with try-catch pattern
   */
  static async handleAsync<T>(
    operation: () => Promise<T>,
    options: {
      context?: string;
      fallback?: () => T;
      onError?: (error: FormattedError) => void;
    } = {}
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      const formattedError = this.formatError(error as Error, {
        context: options.context
      });

      if (options.onError) {
        options.onError(formattedError);
      } else {
        this.showError(formattedError);
      }

      if (options.fallback) {
        return options.fallback();
      }

      throw error;
    }
  }

  /**
   * Validate and show validation errors
   */
  static showValidationError(field: string, value: any, requirements: string): void {
    const error: FormattedError = {
      code: ERROR_CODES.CLI_VALIDATION_FAILED,
      message: `Invalid value for '${field}': ${value}`,
      context: `Requirements: ${requirements}`,
      suggestion: 'Please provide a valid value',
      severity: 'error',
      timestamp: new Date()
    };

    this.showError(error);
  }

  /**
   * Show a warning message
   */
  static showWarning(message: string, context?: string): void {
    const error: FormattedError = {
      code: 'WARNING',
      message,
      context,
      severity: 'warning',
      timestamp: new Date()
    };

    this.showError(error);
  }

  /**
   * Show an info message
   */
  static showInfo(message: string, context?: string): void {
    const error: FormattedError = {
      code: 'INFO',
      message,
      context,
      severity: 'info',
      timestamp: new Date()
    };

    this.showError(error);
  }
}