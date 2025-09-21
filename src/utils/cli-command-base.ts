import chalk from 'chalk';
import { performance } from 'perf_hooks';
import { getServiceFactory } from './service-factory.js';
import { ErrorHandler } from './error-handler.js';
import { LoggingService, LogCategory } from '../services/logging.service.js';

/**
 * Base class for CLI commands with common functionality
 */
export abstract class BaseCLICommand {
  protected loggingService: LoggingService;
  protected errorHandler: ErrorHandler;
  protected serviceName: string;

  constructor(serviceName: string, options?: { loggingOptions?: any }) {
    this.serviceName = serviceName;
    const { loggingService, errorHandler } = getServiceFactory().createCLIServiceSet({
      loggingOptions: options?.loggingOptions
    });
    this.loggingService = loggingService;
    this.errorHandler = errorHandler;
  }

  /**
   * Execute the command with error handling and logging
   */
  async execute<T = any>(
    operation: () => Promise<T>,
    context: any = {}
  ): Promise<T> {
    const startTime = performance.now();

    try {
      this.loggingService.logCommand(this.serviceName, true, undefined, {
        category: LogCategory.COMMAND,
        metadata: context
      });

      // Execute the operation
      const result = await operation();

      const executionTime = performance.now() - startTime;
      this.loggingService.logCommand(this.serviceName, true, executionTime, {
        category: LogCategory.COMMAND,
        metadata: {
          ...context,
          executionTime,
          success: true
        }
      });

      return result;
    } catch (error) {
      const executionTime = performance.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      this.loggingService.error(`${this.serviceName} command failed`, {
        category: LogCategory.COMMAND,
        metadata: {
          ...context,
          executionTime,
          error: errorMessage
        }
      });

      this.errorHandler.showError({
        message: errorMessage,
        context: this.serviceName,
        code: `${this.serviceName.toUpperCase()}_FAILED`,
        stack: error instanceof Error ? error.stack : undefined
      });

      process.exit(1);
    }
  }

  /**
   * Display success message
   */
  showSuccess(message: string, metadata?: Record<string, any>): void {
    console.log(chalk.green('✅ ' + message));

    if (metadata) {
      Object.entries(metadata).forEach(([key, value]) => {
        console.log(chalk.cyan(`📍 ${key}: ${value}`));
      });
    }
  }

  /**
   * Display warning message
   */
  showWarning(message: string): void {
    console.log(chalk.yellow('⚠️ ' + message));
  }

  /**
   * Display information message
   */
  showInfo(message: string): void {
    console.log(chalk.blue('ℹ️ ' + message));
  }

  /**
   * Display error message
   */
  showError(message: string): void {
    console.log(chalk.red('❌ ' + message));
  }

  /**
   * Display section header
   */
  showSection(title: string): void {
    console.log(chalk.blue(`\n📋 ${title}:`));
  }

  /**
   * Display progress indicator
   */
  showProgress(message: string): void {
    console.log(chalk.gray('🔄 ' + message));
  }

  /**
   * Display list item
   */
  showListItem(item: string, indent = 2): void {
    console.log(chalk.gray(' '.repeat(indent) + '• ' + item));
  }

  /**
   * Display performance metrics
   */
  showPerformanceMetrics(metrics: {
    totalOperations?: number;
    averageDuration?: number;
    successRate?: number;
    memoryUsage?: any;
  }): void {
    console.log(chalk.blue('\n📈 Performance Metrics:'));

    if (metrics.totalOperations !== undefined) {
      console.log(chalk.gray(`  Total operations: ${metrics.totalOperations}`));
    }

    if (metrics.averageDuration !== undefined) {
      console.log(chalk.gray(`  Average duration: ${Math.round(metrics.averageDuration)}ms`));
    }

    if (metrics.successRate !== undefined) {
      console.log(chalk.gray(`  Success rate: ${Math.round(metrics.successRate)}%`));
    }

    if (metrics.memoryUsage) {
      console.log(chalk.gray(`  Memory usage: ${Math.round(metrics.memoryUsage.heapUsed / 1024 / 1024)}MB`));
    }
  }

  /**
   * Display next steps
   */
  showNextSteps(steps: string[]): void {
    this.showSection('Next steps');
    steps.forEach(step => this.showListItem(step));
  }

  /**
   * Display health score
   */
  showHealthScore(score: number): void {
    const percentage = Math.round(score * 100);
    const scoreColor = percentage >= 80 ? chalk.green : percentage >= 60 ? chalk.yellow : chalk.red;
    console.log(scoreColor(`📊 Health Score: ${percentage}%`));
  }

  /**
   * Confirm action with user
   */
  async confirmAction(message: string): Promise<boolean> {
    const inquirer = await import('inquirer');
    const { confirmed } = await inquirer.default.prompt([
      {
        type: 'confirm',
        name: 'confirmed',
        message,
        default: true
      }
    ]);

    return confirmed;
  }

  /**
   * Prompt user for input
   */
  async promptUser<T = any>(questions: any[]): Promise<T> {
    const inquirer = await import('inquirer');
    return inquirer.default.prompt(questions);
  }

  /**
   * Validate required parameters
   */
  validateRequiredParams(params: Record<string, any>, required: string[]): void {
    const missing = required.filter(param => !params[param]);

    if (missing.length > 0) {
      throw new Error(`Missing required parameters: ${missing.join(', ')}`);
    }
  }

  /**
   * Format file path for display
   */
  formatPath(path: string): string {
    return path.replace(process.cwd(), '.');
  }

  /**
   * Display command help
   */
  abstract showHelp(): void;

  /**
   * Abstract method to be implemented by specific commands
   */
  abstract run(args: any): Promise<any>;
}

/**
 * Mixin for adding configuration management to commands
 */
export function WithConfiguration<T extends new (...args: any[]) => BaseCLICommand>(Base: T) {
  return class extends Base {
    private configService = getServiceFactory().getConfigurationService();

    async getConfig(key?: string): Promise<any> {
      if (key) {
        return this.configService.get(key);
      }
      return this.configService.getConfig();
    }

    async setConfig(key: string, value: any): Promise<void> {
      await this.configService.set(key, value);
    }

    async validateConfig(): Promise<{ valid: boolean; errors: string[] }> {
      const result = this.configService.validate();
      return {
        valid: result.valid,
        errors: result.errors || []
      };
    }
  };
}

/**
 * Mixin for adding Daisy UI functionality to commands
 */
export function WithDaisyUI<T extends new (...args: any[]) => BaseCLICommand>(Base: T) {
  return class extends Base {
    private daisyUIService = getServiceFactory().getDaisyUIService();

    async getAvailableThemes(): Promise<string[]> {
      return this.daisyUIService.getAvailableThemes();
    }

    async validateTheme(theme: string): Promise<boolean> {
      return this.daisyUIService.validateTheme(theme);
    }

    async generateDaisyUIConfig(options: any): Promise<any> {
      return this.daisyUIService.generateConfiguration(options);
    }
  };
}

/**
 * Mixin for adding health checking to commands
 */
export function WithHealthCheck<T extends new (...args: any[]) => BaseCLICommand>(Base: T) {
  return class extends Base {
    private healthService = getServiceFactory().getHealthService();

    async checkProjectHealth(config: any): Promise<any> {
      return this.healthService.checkProjectHealth(config);
    }

    async checkConfigurationHealth(): Promise<any> {
      return this.healthService.checkConfigurationHealth();
    }

    async checkDependenciesHealth(): Promise<any> {
      return this.healthService.checkDependenciesHealth();
    }
  };
}