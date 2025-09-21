import {
  CLICommandResult,
  CommandParameter as CommandParameterType,
  PageBuilderOptions,
  ComponentOrder as ComponentOrderType,
  DestructiveOperationWarning as DestructiveOperationWarningType,
  Constraint,
  NonInteractiveCommand as NonInteractiveCommandType,
  ComponentConfig,
  OperationConfirmation
} from './enhanced-cli-types.js';
import { EnhancedParameterCommand } from './parameter-command.js';
import { EnhancedNonInteractiveCommand } from './non-interactive-command.js';
import { EnhancedPageBuilderCommand } from './page-builder-command.js';
import { EnhancedComponentOrderingCommand } from './component-ordering-command.js';
import { EnhancedDestructiveOperationCommand } from './destructive-operation-command.js';

export interface EnhancedCLIOptions {
  command: 'parameter' | 'non-interactive' | 'page-builder' | 'component-ordering' | 'destructive-operation';
  action?: string;
  parameter?: CommandParameterType;
  value?: any;
  schema?: CommandParameterType[];
  input?: Record<string, any>;
  commandLine?: string;
  pageName?: string;
  components?: string[];
  title?: string;
  description?: string;
  force?: boolean;
  sessionId?: string;
  componentId?: string;
  order?: number;
  configuration?: ComponentConfig;
  operationType?: 'page-overwrite' | 'component-replace' | 'file-delete';
  targetPath?: string;
  warningMessage?: string;
  riskLevel?: 'low' | 'medium' | 'high';
  confirmationRequired?: boolean;
  createBackup?: boolean;
  operationId?: string;
  newPosition?: number;
  constraint?: Constraint;
  groupId?: string;
  groupComponents?: string[];
  pageType?: string;
  skipConfirmation?: boolean;
  userInput?: string;
  additionalFactors?: {
    fileSize?: number;
    complexity?: 'low' | 'medium' | 'high';
    hasCustomCode?: boolean;
    isSystemFile?: boolean;
  };
  environment?: Record<string, string>;
  configFile?: Record<string, any>;
  format?: 'json' | 'text' | 'table';
  executionMode?: 'strict' | 'fallback';
}

export interface EnhancedCLIResult extends CLICommandResult {
  command?: string;
  action?: string;
  parameters?: any;
  warnings?: string[];
  operationId?: string;
  page?: any;
  filePath?: string;
  backupPath?: string;
  session?: any;
  components?: any[];
  orderedComponents?: any[];
  suggestions?: string[];
  optimalOrder?: string[];
  operations?: any[];
  confirmationResult?: OperationConfirmation;
  operationCompleted?: boolean;
  stats?: any;
}

export class EnhancedCLIEntryPoint {
  private parameterCommand: EnhancedParameterCommand;
  private nonInteractiveCommand: EnhancedNonInteractiveCommand;
  private pageBuilderCommand: EnhancedPageBuilderCommand;
  private componentOrderingCommand: EnhancedComponentOrderingCommand;
  private destructiveOperationCommand: EnhancedDestructiveOperationCommand;

  constructor() {
    this.parameterCommand = new EnhancedParameterCommand();
    this.nonInteractiveCommand = new EnhancedNonInteractiveCommand();
    this.pageBuilderCommand = new EnhancedPageBuilderCommand();
    this.componentOrderingCommand = new EnhancedComponentOrderingCommand();
    this.destructiveOperationCommand = new EnhancedDestructiveOperationCommand();
  }

  /**
   * Execute enhanced CLI command
   */
  async execute(options: EnhancedCLIOptions): Promise<EnhancedCLIResult> {
    try {
      const startTime = Date.now();

      let result: EnhancedCLIResult;

      switch (options.command) {
        case 'parameter':
          result = await this.executeParameterCommand(options);
          break;
        case 'non-interactive':
          result = await this.executeNonInteractiveCommand(options);
          break;
        case 'page-builder':
          result = await this.executePageBuilderCommand(options);
          break;
        case 'component-ordering':
          result = await this.executeComponentOrderingCommand(options);
          break;
        case 'destructive-operation':
          result = await this.executeDestructiveOperationCommand(options);
          break;
        default:
          result = {
            success: false,
            error: `Unknown command: ${options.command}`,
          };
      }

      const executionTime = Date.now() - startTime;

      return {
        ...result,
        command: options.command,
        action: options.action,
        executionTime,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'CLI execution failed',
        command: options.command,
        action: options.action,
      };
    }
  }

  /**
   * Execute parameter command
   */
  private async executeParameterCommand(options: EnhancedCLIOptions): Promise<EnhancedCLIResult> {
    const parameterOptions = {
      parameter: options.parameter,
      value: options.value,
      schema: options.schema,
      input: options.input,
      commandLine: options.commandLine,
      format: options.format,
    };

    switch (options.action) {
      case 'validate':
        if (!options.parameter || options.value === undefined) {
          return {
            success: false,
            error: 'Parameter and value are required for validate action',
          };
        }
        return this.parameterCommand.validateParameter(options.parameter, options.value, parameterOptions);

      case 'validate-schema':
        if (!options.schema || !options.input) {
          return {
            success: false,
            error: 'Schema and input are required for validate-schema action',
          };
        }
        return this.parameterCommand.validateSchema(options.schema, options.input, parameterOptions);

      case 'parse':
        if (!options.commandLine) {
          return {
            success: false,
            error: 'Command line is required for parse action',
          };
        }
        return this.parameterCommand.parseCommandLine(options.commandLine, parameterOptions);

      case 'info':
        if (!options.parameter?.id) {
          return {
            success: false,
            error: 'Parameter ID is required for info action',
          };
        }
        return this.parameterCommand.getParameterInfo(options.parameter.id);

      case 'list':
        return this.parameterCommand.listParameters(parameterOptions);

      case 'help':
        return this.parameterCommand.getHelpText(options.parameter?.id);

      case 'validate-realtime':
        if (!options.parameter?.id || options.value === undefined) {
          return {
            success: false,
            error: 'Parameter ID and value are required for validate-realtime action',
          };
        }
        return this.parameterCommand.validateRealTime(options.parameter.id, options.value);

      default:
        return {
          success: false,
          error: `Unknown parameter action: ${options.action}`,
        };
    }
  }

  /**
   * Execute non-interactive command
   */
  private async executeNonInteractiveCommand(options: EnhancedCLIOptions): Promise<EnhancedCLIResult> {
    const nonInteractiveOptions = {
      command: options.action || '',
      args: this.parseArgs(options.commandLine),
      executionMode: options.executionMode,
      environment: options.environment,
      configFile: options.configFile,
      format: options.format,
    };

    switch (options.action) {
      case 'parse':
        if (!options.commandLine) {
          return {
            success: false,
            error: 'Command line is required for parse action',
          };
        }
        return this.nonInteractiveCommand.parseCommandString(options.commandLine, nonInteractiveOptions);

      case 'get-parameter':
        if (!options.parameter?.id) {
          return {
            success: false,
            error: 'Parameter ID is required for get-parameter action',
          };
        }
        return this.nonInteractiveCommand.getParameterValue(
          options.parameter.id,
          this.parseArgs(options.commandLine),
          nonInteractiveOptions
        );

      case 'generate-command':
        // This would require a non-interactive command object
        return {
          success: false,
          error: 'generate-command action not yet implemented',
        };

      default:
        // Execute as general command
        return this.nonInteractiveCommand.execute(nonInteractiveOptions);
    }
  }

  /**
   * Execute page builder command
   */
  private async executePageBuilderCommand(options: EnhancedCLIOptions): Promise<EnhancedCLIResult> {
    const pageBuilderOptions = {
      action: options.action!,
      pageName: options.pageName,
      components: options.components,
      title: options.title,
      description: options.description,
      force: options.force,
      sessionId: options.sessionId,
      componentId: options.componentId,
      order: options.order,
      configuration: options.configuration,
      format: options.format,
    };

    return this.pageBuilderCommand.execute(pageBuilderOptions);
  }

  /**
   * Execute component ordering command
   */
  private async executeComponentOrderingCommand(options: EnhancedCLIOptions): Promise<EnhancedCLIResult> {
    let components: ComponentOrderType[] | undefined;

    if (options.commandLine) {
      try {
        components = JSON.parse(options.commandLine);
      } catch {
        return {
          success: false,
          error: 'Invalid components JSON in command-line option',
        };
      }
    }

    const componentOrderingOptions = {
      action: options.action!,
      components,
      componentId: options.componentId,
      newPosition: options.newPosition,
      constraint: options.constraint,
      groupId: options.groupId,
      groupComponents: options.groupComponents,
      pageType: options.pageType,
      format: options.format,
    };

    return this.componentOrderingCommand.execute(componentOrderingOptions);
  }

  /**
   * Execute destructive operation command
   */
  private async executeDestructiveOperationCommand(options: EnhancedCLIOptions): Promise<EnhancedCLIResult> {
    const destructiveOperationOptions = {
      action: options.action!,
      operationType: options.operationType,
      targetPath: options.targetPath,
      warningMessage: options.warningMessage,
      riskLevel: options.riskLevel,
      confirmationRequired: options.confirmationRequired,
      createBackup: options.createBackup,
      operationId: options.operationId,
      force: options.force,
      skipConfirmation: options.skipConfirmation,
      userInput: options.userInput,
      additionalFactors: options.additionalFactors,
      format: options.format,
    };

    return this.destructiveOperationCommand.execute(destructiveOperationOptions);
  }

  /**
   * Parse command line arguments
   */
  private parseArgs(commandLine?: string): string[] {
    if (!commandLine) return [];

    const args: string[] = [];
    let current = '';
    let inQuotes = false;
    let escapeNext = false;

    for (let i = 0; i < commandLine.length; i++) {
      const char = commandLine[i];

      if (escapeNext) {
        current += char;
        escapeNext = false;
        continue;
      }

      switch (char) {
        case '\\\\':
          escapeNext = true;
          break;
        case '\"':
          inQuotes = !inQuotes;
          break;
        case ' ':
          if (!inQuotes) {
            if (current) {
              args.push(current);
              current = '';
            }
          } else {
            current += char;
          }
          break;
        default:
          current += char;
          break;
      }
    }

    if (current) {
      args.push(current);
    }

    return args;
  }

  /**
   * Generate help text
   */
  generateHelpText(): string {
    return `Enhanced CLI - Advanced Command Line Interface

Commands:
  parameter              Parameter validation and management
  non-interactive       Non-interactive command execution
  page-builder           Interactive page building
  component-ordering    Component ordering and constraints
  destructive-operation  Destructive operation management

Parameter Command:
  Actions: validate, validate-schema, parse, info, list, help, validate-realtime
  Examples:
    enhanced-cli parameter validate --parameter '{"id":"name","type":"string","required":true}' --value "John"
    enhanced-cli parameter parse --command-line "--name John --age 25"
    enhanced-cli parameter list --format table

Non-Interactive Command:
  Actions: parse, get-parameter, execute
  Examples:
    enhanced-cli non-interactive parse --command-line "my-command --flag value"
    enhanced-cli non-interactive execute --command my-command --args "--flag value"

Page Builder Command:
  Actions: create, start-session, add-component, complete-session, cancel-session, list-components, list-sessions
  Examples:
    enhanced-cli page-builder create --page-name home --components header,hero,footer
    enhanced-cli page-builder start-session --page-name about
    enhanced-cli page-builder list-components --format table

Component Ordering Command:
  Actions: order, move, add-constraint, add-group, get-constraints, clear-constraints, suggest, optimal
  Examples:
    enhanced-cli component-ordering order --command-line '[{"id":"header","type":"header"}]'
    enhanced-cli component-ordering optimal --page-type home

Destructive Operation Command:
  Actions: create, execute, cancel, list, assess-risk, history, stats, validate, confirm
  Examples:
    enhanced-cli destructive-operation create --operation-type page-overwrite --target-path /path/to/page
    enhanced-cli destructive-operation execute --operation-id abc123
    enhanced-cli destructive-operation list --format table

Global Options:
  --format <format>     Output format (json, text, table)
  --help               Show help text
  --version            Show version information`;
  }

  /**
   * Show version information
   */
  showVersion(): string {
    return `Enhanced CLI v1.0.0
Built with TypeScript
Part of the WebKit project`;
  }

  /**
   * Validate command options
   */
  validateOptions(options: EnhancedCLIOptions): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate command
    if (!['parameter', 'non-interactive', 'page-builder', 'component-ordering', 'destructive-operation'].includes(options.command)) {
      errors.push(`Invalid command: ${options.command}`);
    }

    // Validate format
    if (options.format && !['json', 'text', 'table'].includes(options.format)) {
      errors.push(`Invalid format: ${options.format}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Set default execution mode for non-interactive commands
   */
  setDefaultExecutionMode(mode: 'strict' | 'fallback'): void {
    this.nonInteractiveCommand.setDefaultExecutionMode(mode);
  }
}