import {
  CLICommandResult,
  CommandParameter as CommandParameterType,
  EnhancedCLIOptions,
  EnhancedCLIResult
} from './enhanced-cli-types.js';
import { EnhancedCLIEntryPoint } from './enhanced-cli-entrypoint.js';
import { IntegrationService } from '../../services/integration.service.js';

export interface CLIAdapterOptions {
  command: string;
  subcommand?: string;
  args: string[];
  flags: Record<string, any>;
  environment?: Record<string, string>;
  configFile?: Record<string, any>;
  format?: 'json' | 'text' | 'table';
}

export interface CLIAdapterResult extends CLICommandResult {
  command: string;
  subcommand?: string;
  args: string[];
  flags: Record<string, any>;
  enhancedResult?: EnhancedCLIResult;
  integrationResult?: any;
  warnings?: string[];
  suggestions?: string[];
}

export class CLIAdapter {
  private enhancedCLI: EnhancedCLIEntryPoint;
  private integrationService: IntegrationService;

  constructor() {
    this.enhancedCLI = new EnhancedCLIEntryPoint();
    this.integrationService = new IntegrationService();
  }

  /**
   * Execute CLI command with enhanced functionality
   */
  async execute(options: CLIAdapterOptions): Promise<CLIAdapterResult> {
    try {
      const startTime = Date.now();

      // Parse and validate command
      const parsedCommand = this.parseCommand(options);
      if (!parsedCommand.success) {
        return {
          success: false,
          error: parsedCommand.error,
          command: options.command,
          subcommand: options.subcommand,
          args: options.args,
          flags: options.flags,
        };
      }

      // Determine if this is an enhanced command or integration workflow
      const executionResult = await this.executeCommand(parsedCommand.parsedOptions, options);

      const executionTime = Date.now() - startTime;

      return {
        ...executionResult,
        command: options.command,
        subcommand: options.subcommand,
        args: options.args,
        flags: options.flags,
        executionTime,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'CLI execution failed',
        command: options.command,
        subcommand: options.subcommand,
        args: options.args,
        flags: options.flags,
      };
    }
  }

  /**
   * Parse command line input into enhanced CLI options
   */
  private parseCommand(options: CLIAdapterOptions): { success: boolean; parsedOptions?: EnhancedCLIOptions; error?: string } {
    try {
      const parsedOptions: EnhancedCLIOptions = {
        format: options.format || 'text',
        environment: options.environment,
        configFile: options.configFile,
      };

      // Map command to enhanced CLI command
      switch (options.command) {
        case 'parameter':
        case 'param':
          parsedOptions.command = 'parameter';
          parsedOptions.action = options.subcommand || 'validate';
          this.parseParameterOptions(parsedOptions, options);
          break;

        case 'non-interactive':
        case 'non':
          parsedOptions.command = 'non-interactive';
          parsedOptions.action = options.subcommand || 'execute';
          this.parseNonInteractiveOptions(parsedOptions, options);
          break;

        case 'page-builder':
        case 'page':
          parsedOptions.command = 'page-builder';
          parsedOptions.action = options.subcommand || 'create';
          this.parsePageBuilderOptions(parsedOptions, options);
          break;

        case 'component-ordering':
        case 'ordering':
          parsedOptions.command = 'component-ordering';
          parsedOptions.action = options.subcommand || 'order';
          this.parseComponentOrderingOptions(parsedOptions, options);
          break;

        case 'destructive-operation':
        case 'destructive':
          parsedOptions.command = 'destructive-operation';
          parsedOptions.action = options.subcommand || 'create';
          this.parseDestructiveOperationOptions(parsedOptions, options);
          break;

        case 'workflow':
        case 'integrate':
          return this.parseWorkflowOptions(options);

        default:
          return {
            success: false,
            error: `Unknown command: ${options.command}`,
          };
      }

      return {
        success: true,
        parsedOptions,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Command parsing failed',
      };
    }
  }

  /**
   * Parse parameter command options
   */
  private parseParameterOptions(parsedOptions: EnhancedCLIOptions, options: CLIAdapterOptions): void {
    if (options.flags.parameter) {
      try {
        parsedOptions.parameter = JSON.parse(options.flags.parameter);
      } catch {
        parsedOptions.parameter = {
          id: options.flags.parameter,
          name: options.flags.parameter,
          type: 'string',
          required: true,
        };
      }
    }

    if (options.flags.value !== undefined) {
      parsedOptions.value = this.parseValue(options.flags.value);
    }

    if (options.flags.schema) {
      try {
        parsedOptions.schema = JSON.parse(options.flags.schema);
      } catch {
        // Handle schema parsing error
      }
    }

    if (options.flags.input) {
      try {
        parsedOptions.input = JSON.parse(options.flags.input);
      } catch {
        // Handle input parsing error
      }
    }

    if (options.flags['command-line']) {
      parsedOptions.commandLine = options.flags['command-line'];
    }
  }

  /**
   * Parse non-interactive command options
   */
  private parseNonInteractiveOptions(parsedOptions: EnhancedCLIOptions, options: CLIAdapterOptions): void {
    if (options.subcommand) {
      parsedOptions.action = options.subcommand;
    }

    if (options.flags['command-line']) {
      parsedOptions.commandLine = options.flags['command-line'];
    }

    if (options.flags.args) {
      parsedOptions.args = Array.isArray(options.flags.args) ? options.flags.args : options.flags.args.split(',');
    } else {
      parsedOptions.args = options.args;
    }

    if (options.flags['execution-mode']) {
      parsedOptions.executionMode = options.flags['execution-mode'];
    }
  }

  /**
   * Parse page builder command options
   */
  private parsePageBuilderOptions(parsedOptions: EnhancedCLIOptions, options: CLIAdapterOptions): void {
    if (options.flags['page-name']) {
      parsedOptions.pageName = options.flags['page-name'];
    }

    if (options.flags.components) {
      parsedOptions.components = Array.isArray(options.flags.components)
        ? options.flags.components
        : options.flags.components.split(',').map((c: string) => c.trim());
    }

    if (options.flags.title) {
      parsedOptions.title = options.flags.title;
    }

    if (options.flags.description) {
      parsedOptions.description = options.flags.description;
    }

    if (options.flags.force) {
      parsedOptions.force = true;
    }

    if (options.flags['session-id']) {
      parsedOptions.sessionId = options.flags['session-id'];
    }

    if (options.flags['component-id']) {
      parsedOptions.componentId = options.flags['component-id'];
    }

    if (options.flags.order) {
      parsedOptions.order = parseInt(options.flags.order);
    }

    if (options.flags.config) {
      try {
        parsedOptions.configuration = JSON.parse(options.flags.config);
      } catch {
        // Handle config parsing error
      }
    }
  }

  /**
   * Parse component ordering command options
   */
  private parseComponentOrderingOptions(parsedOptions: EnhancedCLIOptions, options: CLIAdapterOptions): void {
    if (options.flags.components) {
      try {
        parsedOptions.components = JSON.parse(options.flags.components);
      } catch {
        // Handle components parsing error
      }
    }

    if (options.flags['component-id']) {
      parsedOptions.componentId = options.flags['component-id'];
    }

    if (options.flags['new-position']) {
      parsedOptions.newPosition = parseInt(options.flags['new-position']);
    }

    if (options.flags.constraint) {
      try {
        parsedOptions.constraint = JSON.parse(options.flags.constraint);
      } catch {
        // Handle constraint parsing error
      }
    }

    if (options.flags['group-id']) {
      parsedOptions.groupId = options.flags['group-id'];
    }

    if (options.flags['group-components']) {
      parsedOptions.groupComponents = Array.isArray(options.flags['group-components'])
        ? options.flags['group-components']
        : options.flags['group-components'].split(',').map((c: string) => c.trim());
    }

    if (options.flags['page-type']) {
      parsedOptions.pageType = options.flags['page-type'];
    }
  }

  /**
   * Parse destructive operation command options
   */
  private parseDestructiveOperationOptions(parsedOptions: EnhancedCLIOptions, options: CLIAdapterOptions): void {
    if (options.flags['operation-type']) {
      parsedOptions.operationType = options.flags['operation-type'];
    }

    if (options.flags['target-path']) {
      parsedOptions.targetPath = options.flags['target-path'];
    }

    if (options.flags['warning-message']) {
      parsedOptions.warningMessage = options.flags['warning-message'];
    }

    if (options.flags['risk-level']) {
      parsedOptions.riskLevel = options.flags['risk-level'];
    }

    if (options.flags['confirmation-required']) {
      parsedOptions.confirmationRequired = true;
    }

    if (options.flags['create-backup']) {
      parsedOptions.createBackup = true;
    }

    if (options.flags['operation-id']) {
      parsedOptions.operationId = options.flags['operation-id'];
    }

    if (options.flags.force) {
      parsedOptions.force = true;
    }

    if (options.flags['skip-confirmation']) {
      parsedOptions.skipConfirmation = true;
    }

    if (options.flags['user-input']) {
      parsedOptions.userInput = options.flags['user-input'];
    }
  }

  /**
   * Parse workflow command options
   */
  private parseWorkflowOptions(options: CLIAdapterOptions): { success: boolean; parsedOptions?: EnhancedCLIOptions; error?: string } {
    const workflowOptions: any = {
      format: options.format || 'text',
    };

    if (options.flags['page-name']) {
      workflowOptions.pageName = options.flags['page-name'];
    }

    if (options.flags.components) {
      workflowOptions.components = Array.isArray(options.flags.components)
        ? options.flags.components
        : options.flags.components.split(',').map((c: string) => c.trim());
    }

    if (options.flags.title) {
      workflowOptions.title = options.flags.title;
    }

    if (options.flags.description) {
      workflowOptions.description = options.flags.description;
    }

    if (options.flags.force) {
      workflowOptions.force = true;
    }

    return {
      success: true,
      parsedOptions: workflowOptions,
    };
  }

  /**
   * Execute the parsed command
   */
  private async executeCommand(
    parsedOptions: EnhancedCLIOptions,
    originalOptions: CLIAdapterOptions
  ): Promise<Partial<CLIAdapterResult>> {
    if (originalOptions.command === 'workflow' || originalOptions.command === 'integrate') {
      // Execute integration workflow
      const integrationResult = await this.integrationService.executePageCreationWorkflow(parsedOptions);

      return {
        success: integrationResult.success,
        message: integrationResult.message,
        integrationResult: integrationResult,
        warnings: integrationResult.warnings,
      };
    } else {
      // Execute enhanced CLI command
      const enhancedResult = await this.enhancedCLI.execute(parsedOptions);

      return {
        success: enhancedResult.success,
        message: enhancedResult.message,
        enhancedResult,
        warnings: enhancedResult.warnings,
      };
    }
  }

  /**
   * Parse string value to appropriate type
   */
  private parseValue(value: string): any {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === 'null') return null;
    if (value === 'undefined') return undefined;

    // Try to parse as number
    if (!isNaN(Number(value)) && value.trim() !== '') {
      return Number(value);
    }

    // Try to parse as JSON object/array
    if ((value.startsWith('{') && value.endsWith('}')) || (value.startsWith('[') && value.endsWith(']'))) {
      try {
        return JSON.parse(value);
      } catch {
        // Not valid JSON, return as string
      }
    }

    return value;
  }

  /**
   * Generate command help text
   */
  generateHelpText(): string {
    return `Enhanced CLI Adapter Help

Commands:
  parameter, param          Parameter validation and management
  non-interactive, non     Non-interactive command execution
  page-builder, page       Interactive page building
  component-ordering, ordering  Component ordering and constraints
  destructive-operation, destructive  Destructive operation management
  workflow, integrate      Complete workflow execution

Parameter Command:
  Actions: validate, validate-schema, parse, info, list, help, validate-realtime
  Flags: --parameter, --value, --schema, --input, --command-line

Non-Interactive Command:
  Actions: parse, get-parameter, execute
  Flags: --command-line, --args, --execution-mode

Page Builder Command:
  Actions: create, start-session, add-component, complete-session, cancel-session, list-components, list-sessions
  Flags: --page-name, --components, --title, --description, --force, --session-id, --component-id, --order, --config

Component Ordering Command:
  Actions: order, move, add-constraint, add-group, get-constraints, clear-constraints, suggest, optimal
  Flags: --components, --component-id, --new-position, --constraint, --group-id, --group-components, --page-type

Destructive Operation Command:
  Actions: create, execute, cancel, list, assess-risk, history, stats, validate, confirm
  Flags: --operation-type, --target-path, --warning-message, --risk-level, --confirmation-required, --create-backup

Workflow Command:
  Actions: create-page, interactive-build, non-interactive
  Flags: --page-name, --components, --title, --description, --force

Global Flags:
  --format <format>     Output format (json, text, table)
  --help               Show help text
  --version            Show version information

Examples:
  cli-adapter parameter validate --parameter name --value "John Doe"
  cli-adapter page-builder create --page-name home --components header,hero,footer
  cli-adapter workflow create-page --page-name about --components header,content,footer
  cli-adapter destructive-operation create --operation-type page-overwrite --target-path /path/to/page`;
  }

  /**
   * Show version information
   */
  showVersion(): string {
    return `CLI Adapter v1.0.0
Enhanced CLI: ${this.enhancedCLI.showVersion().split('\n')[1]}
Integration Service: Ready
Built with TypeScript
Part of the WebKit project`;
  }

  /**
   * Validate adapter options
   */
  validateOptions(options: CLIAdapterOptions): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate command
    const validCommands = ['parameter', 'param', 'non-interactive', 'non', 'page-builder', 'page', 'component-ordering', 'ordering', 'destructive-operation', 'destructive', 'workflow', 'integrate'];
    if (!validCommands.includes(options.command)) {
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
   * Get command suggestions
   */
  getCommandSuggestions(partialCommand: string): string[] {
    const commands = [
      'parameter validate',
      'parameter list',
      'page-builder create',
      'page-builder start-session',
      'component-ordering order',
      'destructive-operation create',
      'workflow create-page',
    ];

    return commands.filter(cmd => cmd.toLowerCase().includes(partialCommand.toLowerCase()));
  }

  /**
   * Get flag suggestions for command
   */
  getFlagSuggestions(command: string, partialFlag: string): string[] {
    const flagMap: Record<string, string[]> = {
      'parameter': ['--parameter', '--value', '--schema', '--input', '--command-line'],
      'page-builder': ['--page-name', '--components', '--title', '--description', '--force', '--session-id'],
      'component-ordering': ['--components', '--component-id', '--new-position', '--constraint'],
      'destructive-operation': ['--operation-type', '--target-path', '--risk-level', '--create-backup'],
      'workflow': ['--page-name', '--components', '--title', '--description', '--force'],
    };

    const flags = flagMap[command] || [];
    return flags.filter(flag => flag.toLowerCase().includes(partialFlag.toLowerCase()));
  }
}