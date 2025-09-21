import chalk from 'chalk';
import { LoggingService, LogCategory } from '../services/logging.service.js';

export interface ErrorContext {
  operation: string;
  component?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  userAction?: string;
  recoverySteps?: string[];
  metadata?: Record<string, any>;
}

export interface ErrorDetails {
  message: string;
  code: string;
  category: string;
  suggestions: string[];
  context: ErrorContext;
  timestamp: string;
  stack?: string;
  previousErrors?: ErrorDetails[];
}

export interface UserFeedbackOptions {
  showDetails?: boolean;
  showSuggestions?: boolean;
  showProgress?: boolean;
  interactive?: boolean;
  exitOnError?: boolean;
  logToFile?: boolean;
}

/**
 * Enhanced Error Handler with improved user feedback and recovery options
 */
export class EnhancedErrorHandler {
  private loggingService: LoggingService;
  private errorHistory: ErrorDetails[] = [];
  private feedbackOptions: UserFeedbackOptions;
  private recoveryStrategies: Map<string, (error: Error) => Promise<boolean>> = new Map();

  constructor(loggingService: LoggingService, options?: UserFeedbackOptions) {
    this.loggingService = loggingService;
    this.feedbackOptions = {
      showDetails: true,
      showSuggestions: true,
      showProgress: true,
      interactive: true,
      exitOnError: true,
      logToFile: true,
      ...options
    };

    this.initializeRecoveryStrategies();
  }

  /**
   * Handle error with enhanced user feedback
   */
  async handleError(error: Error, context: ErrorContext): Promise<boolean> {
    const errorDetails = this.createErrorDetails(error, context);
    this.errorHistory.push(errorDetails);

    // Log the error
    this.logError(errorDetails);

    // Show user feedback
    await this.showUserFeedback(errorDetails);

    // Attempt recovery if possible
    const recovered = await this.attemptRecovery(error, errorDetails);

    // Follow up with user
    await this.showFollowUp(errorDetails, recovered);

    return recovered;
  }

  /**
   * Create detailed error information
   */
  private createErrorDetails(error: Error, context: ErrorContext): ErrorDetails {
    return {
      message: error.message,
      code: this.generateErrorCode(context.operation, context.severity),
      category: this.categorizeError(error),
      suggestions: this.generateSuggestions(error, context),
      context,
      timestamp: new Date().toISOString(),
      stack: error.stack,
      previousErrors: this.getRelatedErrors(error)
    };
  }

  /**
   * Show user-friendly error feedback
   */
  private async showUserFeedback(errorDetails: ErrorDetails): Promise<void> {
    const { context, message, code, suggestions } = errorDetails;

    // Show error header
    console.log('\n' + chalk.red('❌ Error occurred!'));
    console.log(chalk.gray('╭' + '─'.repeat(50) + '╮'));

    // Show error details based on severity
    const severityColors = {
      low: chalk.blue,
      medium: chalk.yellow,
      high: chalk.red,
      critical: chalk.red.bold
    };

    const severityColor = severityColors[context.severity];
    console.log(severityColor(`│ Operation: ${context.operation}`));
    console.log(severityColor(`│ Code: ${code}`));
    console.log(severityColor(`│ Message: ${message}`));

    if (this.feedbackOptions.showDetails && context.metadata) {
      console.log(chalk.gray('│ Metadata:'));
      Object.entries(context.metadata).forEach(([key, value]) => {
        console.log(chalk.gray(`│   ${key}: ${JSON.stringify(value)}`));
      });
    }

    console.log(chalk.gray('╰' + '─'.repeat(50) + '╯'));

    // Show suggestions if enabled
    if (this.feedbackOptions.showSuggestions && suggestions.length > 0) {
      console.log(chalk.blue('\n💡 Suggestions:'));
      suggestions.forEach((suggestion, index) => {
        console.log(chalk.gray(`  ${index + 1}. ${suggestion}`));
      });
    }

    // Show recovery steps if available
    if (context.recoverySteps && context.recoverySteps.length > 0) {
      console.log(chalk.yellow('\n🔧 Recovery Steps:'));
      context.recoverySteps.forEach((step, index) => {
        console.log(chalk.gray(`  ${index + 1}. ${step}`));
      });
    }

    // Show user action prompt if interactive
    if (this.feedbackOptions.interactive) {
      await this.showUserActionPrompt(errorDetails);
    }
  }

  /**
   * Show interactive user action prompt
   */
  private async showUserActionPrompt(errorDetails: ErrorDetails): Promise<void> {
    const inquirer = await import('inquirer');
    const { context } = errorDetails;

    console.log(chalk.cyan('\n🤔 What would you like to do?'));

    const choices = [
      { name: 'Try again', value: 'retry' },
      { name: 'Skip this operation', value: 'skip' },
      { name: 'Show more details', value: 'details' },
      { name: 'Open documentation', value: 'docs' },
      { name: 'Report issue', value: 'report' },
      { name: 'Exit', value: 'exit' }
    ];

    // Add recovery-specific choices
    if (context.recoverySteps && context.recoverySteps.length > 0) {
      choices.unshift({ name: 'Attempt recovery', value: 'recover' });
    }

    try {
      const { action } = await inquirer.default.prompt([
        {
          type: 'list',
          name: 'action',
          message: 'Choose an action:',
          choices
        }
      ]);

      await this.handleUserAction(action, errorDetails);
    } catch (error) {
      console.log(chalk.yellow('⚠️ Could not show action prompt'));
    }
  }

  /**
   * Handle user action selection
   */
  private async handleUserAction(action: string, errorDetails: ErrorDetails): Promise<void> {
    switch (action) {
      case 'retry':
        console.log(chalk.blue('🔄 Retrying operation...'));
        break;

      case 'recover':
        console.log(chalk.blue('🔧 Attempting recovery...'));
        break;

      case 'skip':
        console.log(chalk.yellow('⏭️ Skipping operation...'));
        break;

      case 'details':
        this.showDetailedError(errorDetails);
        break;

      case 'docs':
        await this.openDocumentation(errorDetails);
        break;

      case 'report':
        await this.reportIssue(errorDetails);
        break;

      case 'exit':
        if (this.feedbackOptions.exitOnError) {
          process.exit(1);
        }
        break;
    }
  }

  /**
   * Show detailed error information
   */
  private showDetailedError(errorDetails: ErrorDetails): void {
    console.log(chalk.blue('\n📋 Detailed Error Information:'));
    console.log(chalk.gray('╭' + '─'.repeat(60) + '╮'));

    Object.entries(errorDetails).forEach(([key, value]) => {
      if (key !== 'previousErrors' && value !== undefined) {
        const formattedValue = typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
        console.log(chalk.gray(`│ ${key}: ${formattedValue}`));
      }
    });

    if (errorDetails.stack) {
      console.log(chalk.gray('│ Stack Trace:'));
      console.log(chalk.gray(`│ ${errorDetails.stack.replace(/\n/g, '\n│ ')}`));
    }

    console.log(chalk.gray('╰' + '─'.repeat(60) + '╯'));
  }

  /**
   * Attempt error recovery
   */
  private async attemptRecovery(error: Error, errorDetails: ErrorDetails): Promise<boolean> {
    const recoveryKey = `${errorDetails.context.operation}:${errorDetails.code}`;
    const recoveryStrategy = this.recoveryStrategies.get(recoveryKey);

    if (!recoveryStrategy) {
      return false;
    }

    try {
      console.log(chalk.blue('🔧 Attempting automatic recovery...'));
      const recovered = await recoveryStrategy(error);

      if (recovered) {
        console.log(chalk.green('✅ Recovery successful!'));
        return true;
      } else {
        console.log(chalk.yellow('⚠️ Recovery attempt failed'));
        return false;
      }
    } catch (recoveryError) {
      console.log(chalk.red('❌ Recovery failed with error:'));
      console.log(chalk.gray(recoveryError.message));
      return false;
    }
  }

  /**
   * Show follow-up feedback
   */
  private async showFollowUp(errorDetails: ErrorDetails, recovered: boolean): Promise<void> {
    if (recovered) {
      console.log(chalk.green('\n✅ Issue resolved successfully!'));
      console.log(chalk.gray('You can continue with your work.'));
    } else {
      console.log(chalk.yellow('\n⚠️ Issue could not be resolved automatically'));

      if (this.feedbackOptions.interactive) {
        const inquirer = await import('inquirer');
        const { getHelp } = await inquirer.default.prompt([
          {
            type: 'confirm',
            name: 'getHelp',
            message: 'Would you like help resolving this issue?',
            default: true
          }
        ]);

        if (getHelp) {
          await this.showHelpOptions(errorDetails);
        }
      }
    }
  }

  /**
   * Show help options
   */
  private async showHelpOptions(errorDetails: ErrorDetails): Promise<void> {
    const inquirer = await import('inquirer');
    const { helpOption } = await inquirer.default.prompt([
      {
        type: 'list',
        name: 'helpOption',
        message: 'How would you like help?',
        choices: [
          { name: 'Open documentation', value: 'docs' },
          { name: 'Search similar issues', value: 'search' },
          { name: 'Contact support', value: 'support' },
          { name: 'Create bug report', value: 'report' },
          { name: 'Skip for now', value: 'skip' }
        ]
      }
    ]);

    switch (helpOption) {
      case 'docs':
        await this.openDocumentation(errorDetails);
        break;
      case 'search':
        await this.searchSimilarIssues(errorDetails);
        break;
      case 'support':
        await this.contactSupport(errorDetails);
        break;
      case 'report':
        await this.reportIssue(errorDetails);
        break;
    }
  }

  /**
   * Open documentation
   */
  private async openDocumentation(errorDetails: ErrorDetails): Promise<void> {
    const { open } = await import('open');
    const docsUrl = this.getDocumentationUrl(errorDetails);

    console.log(chalk.blue(`📖 Opening documentation: ${docsUrl}`));
    try {
      await open(docsUrl);
    } catch (error) {
      console.log(chalk.yellow('⚠️ Could not open documentation automatically'));
      console.log(chalk.gray(`Please visit: ${docsUrl}`));
    }
  }

  /**
   * Search similar issues
   */
  private async searchSimilarIssues(errorDetails: ErrorDetails): Promise<void> {
    const { open } = await import('open');
    const searchQuery = `${errorDetails.context.operation} ${errorDetails.message}`;
    const searchUrl = `https://github.com/search?q=${encodeURIComponent(searchQuery)}+repo:webkit/mq-webkit&type=issues`;

    console.log(chalk.blue(`🔍 Searching for similar issues...`));
    try {
      await open(searchUrl);
    } catch (error) {
      console.log(chalk.yellow('⚠️ Could not open search automatically'));
      console.log(chalk.gray(`Please search: ${searchUrl}`));
    }
  }

  /**
   * Contact support
   */
  private async contactSupport(errorDetails: ErrorDetails): Promise<void> {
    console.log(chalk.blue('📧 Contact Options:'));
    console.log(chalk.gray('• GitHub Discussions: https://github.com/webkit/mq-webkit/discussions'));
    console.log(chalk.gray('• Email Support: support@webkit.dev'));
    console.log(chalk.gray('• Community Chat: https://discord.gg/webkit'));

    console.log(chalk.yellow('\n📋 When contacting support, please include:'));
    console.log(chalk.gray('• Error code: ' + errorDetails.code));
    console.log(chalk.gray('• Operation: ' + errorDetails.context.operation));
    console.log(chalk.gray('• Error message: ' + errorDetails.message));
  }

  /**
   * Report issue
   */
  private async reportIssue(errorDetails: ErrorDetails): Promise<void> {
    const { open } = await import('open');
    const issueTitle = `Error: ${errorDetails.context.operation} - ${errorDetails.message}`;
    const issueBody = this.generateIssueBody(errorDetails);
    const issueUrl = `https://github.com/webkit/mq-webkit/issues/new?title=${encodeURIComponent(issueTitle)}&body=${encodeURIComponent(issueBody)}`;

    console.log(chalk.blue('🐛 Creating bug report...'));
    try {
      await open(issueUrl);
    } catch (error) {
      console.log(chalk.yellow('⚠️ Could not create issue automatically'));
      console.log(chalk.gray(`Please visit: ${issueUrl}`));
    }
  }

  /**
   * Log error to logging service
   */
  private logError(errorDetails: ErrorDetails): void {
    this.loggingService.error(errorDetails.message, {
      category: LogCategory.ERROR,
      metadata: {
        code: errorDetails.code,
        operation: errorDetails.context.operation,
        severity: errorDetails.context.severity,
        suggestions: errorDetails.suggestions,
        timestamp: errorDetails.timestamp
      }
    });
  }

  /**
   * Initialize recovery strategies
   */
  private initializeRecoveryStrategies(): void {
    // Configuration-related recovery strategies
    this.recoveryStrategies.set('config:load:medium', async (error) => {
      console.log(chalk.blue('🔧 Attempting to repair configuration...'));
      // Try to recreate default configuration
      return true; // Placeholder for actual recovery logic
    });

    // File system recovery strategies
    this.recoveryStrategies.set('filesystem:write:high', async (error) => {
      console.log(chalk.blue('🔧 Attempting to fix file permissions...'));
      // Try to fix file permissions
      return true; // Placeholder for actual recovery logic
    });

    // Network-related recovery strategies
    this.recoveryStrategies.set('network:request:medium', async (error) => {
      console.log(chalk.blue('🔧 Retrying with different network settings...'));
      // Try with different network configuration
      return true; // Placeholder for actual recovery logic
    });
  }

  /**
   * Generate error code
   */
  private generateErrorCode(operation: string, severity: string): string {
    const operationCode = operation.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase();
    const severityCode = severity.charAt(0).toUpperCase();
    const timestamp = Date.now().toString(36);
    return `${operationCode}_${severityCode}_${timestamp}`;
  }

  /**
   * Categorize error
   */
  private categorizeError(error: Error): string {
    const message = error.message.toLowerCase();

    if (message.includes('permission') || message.includes('access')) {
      return 'filesystem';
    } else if (message.includes('network') || message.includes('connection')) {
      return 'network';
    } else if (message.includes('config') || message.includes('configuration')) {
      return 'configuration';
    } else if (message.includes('validate') || message.includes('invalid')) {
      return 'validation';
    } else {
      return 'general';
    }
  }

  /**
   * Generate suggestions
   */
  private generateSuggestions(error: Error, context: ErrorContext): string[] {
    const suggestions: string[] = [];
    const message = error.message.toLowerCase();

    // Common suggestions based on error type
    if (message.includes('permission')) {
      suggestions.push('Check file permissions');
      suggestions.push('Run as administrator if needed');
    } else if (message.includes('not found')) {
      suggestions.push('Check if the file or directory exists');
      suggestions.push('Verify the path is correct');
    } else if (message.includes('network')) {
      suggestions.push('Check your internet connection');
      suggestions.push('Try again later');
    } else if (message.includes('config')) {
      suggestions.push('Validate your configuration');
      suggestions.push('Reset to default configuration');
    }

    // Context-specific suggestions
    if (context.operation === 'init') {
      suggestions.push('Try: webkit init --help');
      suggestions.push('Check template availability');
    } else if (context.operation === 'config') {
      suggestions.push('Try: webkit config validate');
      suggestions.push('Check configuration syntax');
    }

    return suggestions;
  }

  /**
   * Get related errors
   */
  private getRelatedErrors(error: Error): ErrorDetails[] {
    // Return recent errors that might be related
    return this.errorHistory.slice(-3).filter(e =>
      e.context.operation === error.message.split(':')[0]
    );
  }

  /**
   * Get documentation URL
   */
  private getDocumentationUrl(errorDetails: ErrorDetails): string {
    return `https://webkit.dev/docs/errors/${errorDetails.code.toLowerCase()}`;
  }

  /**
   * Generate issue body
   */
  private generateIssueBody(errorDetails: ErrorDetails): string {
    return `
## Error Description
${errorDetails.message}

## Error Code
${errorDetails.code}

## Operation
${errorDetails.context.operation}

## Steps to Reproduce
1.
2.
3.

## Expected Behavior
<!-- What should have happened? -->

## Actual Behavior
<!-- What actually happened? -->

## Environment
- Node.js: ${process.version}
- OS: ${process.platform}
- WebKit CLI: ${process.env.WEBKIT_VERSION || 'unknown'}

## Additional Context
${JSON.stringify(errorDetails.context.metadata, null, 2)}

## Stack Trace
\`\`\`
${errorDetails.stack || 'No stack trace available'}
\`\`\`
    `.trim();
  }

  /**
   * Get error history
   */
  getErrorHistory(): ErrorDetails[] {
    return [...this.errorHistory];
  }

  /**
   * Clear error history
   */
  clearErrorHistory(): void {
    this.errorHistory = [];
  }

  /**
   * Update feedback options
   */
  updateFeedbackOptions(options: Partial<UserFeedbackOptions>): void {
    this.feedbackOptions = { ...this.feedbackOptions, ...options };
  }

  /**
   * Add custom recovery strategy
   */
  addRecoveryStrategy(errorKey: string, strategy: (error: Error) => Promise<boolean>): void {
    this.recoveryStrategies.set(errorKey, strategy);
  }
}

/**
 * Default enhanced error handler instance
 */
export const enhancedErrorHandler = new EnhancedErrorHandler(
  new LoggingService({ enableStructured: true })
);