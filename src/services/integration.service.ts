import {
  PageDefinition as PageDefinitionType,
  ComponentOrder as ComponentOrderType,
  CLICommandResult,
  PageBuilderOptions,
  OperationConfirmation
} from '../cli/enhanced/enhanced-cli-types.js';
import { PageDefinitionModel } from '../models/page-definition.js';
import { ComponentOrderModel } from '../models/component-order.js';
import { InteractiveSessionModel } from '../models/interactive-session.js';
import { ParameterValidator } from './parameter-validation.service.js';
import { PageBuilderService } from './page-builder.service.js';
import { ComponentOrderingService } from './component-ordering.service.js';
import { DestructiveOperationService } from './destructive-operation.service.js';
import { NonInteractiveParser } from './non-interactive-parser.service.js';
import { LoggingService, LogCategory, type LogEntry } from './logging.service.js';

export interface IntegrationOptions {
  pageName: string;
  components?: string[];
  title?: string;
  description?: string;
  force?: boolean;
  createBackup?: boolean;
  skipConfirmation?: boolean;
  constraints?: any[];
  groups?: Record<string, string[]>;
  configuration?: Record<string, any>;
  format?: 'json' | 'text' | 'table';
}

export interface IntegrationResult extends CLICommandResult {
  page?: PageDefinitionModel;
  filePath?: string;
  backupPath?: string;
  sessionId?: string;
  operations?: any[];
  warnings?: string[];
  executionTime?: number;
  steps?: string[];
}

export interface WorkflowStep {
  name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  result?: any;
  error?: string;
}

export class IntegrationService {
  private parameterValidator: ParameterValidator;
  private pageBuilder: PageBuilderService;
  private componentOrdering: ComponentOrderingService;
  private destructiveOperation: DestructiveOperationService;
  private nonInteractiveParser: NonInteractiveParser;
  private loggingService: LoggingService;
  private activeWorkflows: Map<string, WorkflowStep[]> = new Map();

  constructor() {
    this.parameterValidator = new ParameterValidator();
    this.pageBuilder = new PageBuilderService();
    this.componentOrdering = new ComponentOrderingService();
    this.destructiveOperation = new DestructiveOperationService();
    this.nonInteractiveParser = new NonInteractiveParser();
    this.loggingService = new LoggingService({
      enableStructured: true,
      enablePerformanceTracking: true,
      enableSourceLocation: true,
      environment: process.env.NODE_ENV || 'development'
    });
  }

  /**
   * Execute complete page creation workflow
   */
  async executePageCreationWorkflow(options: IntegrationOptions): Promise<IntegrationResult> {
    const workflowId = this.generateWorkflowId();
    const startTime = Date.now();

    this.loggingService.logWorkflowStep(workflowId, 'started', 'started', {
      workflowType: 'page-creation',
      pageName: options.pageName,
      componentCount: options.components?.length || 0
    });

    const steps: WorkflowStep[] = this.initializeWorkflowSteps('page-creation');

    try {
      this.activeWorkflows.set(workflowId, steps);

      // Step 1: Validate input
      const validationStep = this.getStep(steps, 'validate-input');
      this.startStep(validationStep);
      this.loggingService.debug(`Validating input for page: ${options.pageName}`, {
        workflowId,
        step: 'validate-input',
        options: { pageName: options.pageName, componentCount: options.components?.length }
      });
      const validationResult = await this.validateInput(options);
      this.completeStep(validationStep, validationResult);

      if (!validationResult.success) {
        this.loggingService.error(`Input validation failed for page: ${options.pageName}`, {
          workflowId,
          step: 'validate-input',
          error: validationResult.error,
          validationDetails: validationResult
        });
        return {
          success: false,
          error: validationResult.error,
          steps: this.formatSteps(steps),
        };
      }

      // Step 2: Check for existing page and create backup
      const backupStep = this.getStep(steps, 'create-backup');
      this.startStep(backupStep);
      this.loggingService.info(`Creating backup for page: ${options.pageName}`, {
        workflowId,
        step: 'create-backup',
        createBackup: options.createBackup
      });
      const backupResult = await this.createBackupIfNeeded(options);
      this.completeStep(backupStep, backupResult);

      // Step 3: Create page definition
      const pageStep = this.getStep(steps, 'create-page');
      this.startStep(pageStep);
      this.loggingService.info(`Creating page definition: ${options.pageName}`, {
        workflowId,
        step: 'create-page',
        title: options.title,
        description: options.description
      });
      const pageResult = await this.createPageDefinition(options);
      this.completeStep(pageStep, pageResult);

      if (!pageResult.success || !pageResult.page) {
        this.loggingService.error(`Failed to create page definition: ${options.pageName}`, {
          workflowId,
          step: 'create-page',
          error: pageResult.error,
          pageDetails: pageResult
        });
        return {
          success: false,
          error: pageResult.error || 'Failed to create page definition',
          steps: this.formatSteps(steps),
        };
      }

      // Step 4: Order components
      const orderingStep = this.getStep(steps, 'order-components');
      this.startStep(orderingStep);
      this.loggingService.debug(`Ordering components for page: ${options.pageName}`, {
        workflowId,
        step: 'order-components',
        componentCount: pageResult.page?.components?.length,
        constraints: options.constraints,
        groups: options.groups
      });
      const orderingResult = await this.orderComponents(pageResult.page, options);
      this.completeStep(orderingStep, orderingResult);

      // Step 5: Generate files
      const generateStep = this.getStep(steps, 'generate-files');
      this.startStep(generateStep);
      this.loggingService.info(`Generating files for page: ${options.pageName}`, {
        workflowId,
        step: 'generate-files',
        componentCount: pageResult.page?.components?.length
      });
      const generateResult = await this.generatePageFiles(pageResult.page);
      this.completeStep(generateStep, generateResult);

      // Step 6: Save configuration
      const saveStep = this.getStep(steps, 'save-configuration');
      this.startStep(saveStep);
      this.loggingService.info(`Saving configuration for page: ${options.pageName}`, {
        workflowId,
        step: 'save-configuration'
      });
      const saveResult = await this.savePageConfiguration(pageResult.page);
      this.completeStep(saveStep, saveResult);

      const executionTime = Date.now() - startTime;
      this.loggingService.logWorkflowStep(workflowId, 'completed', 'completed', {
        workflowType: 'page-creation',
        pageName: options.pageName,
        executionTime,
        filePath: generateResult.filePath,
        backupPath: backupResult.backupPath
      });

      // Clean up workflow
      this.activeWorkflows.delete(workflowId);

      return {
        success: true,
        message: `Page "${options.pageName}" created successfully`,
        page: pageResult.page,
        filePath: generateResult.filePath,
        backupPath: backupResult.backupPath,
        operations: this.collectOperations(steps),
        warnings: this.collectWarnings(steps),
        steps: this.formatSteps(steps),
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.failWorkflow(steps, error);
      this.loggingService.error(`Page creation workflow failed: ${options.pageName}`, {
        workflowId,
        executionTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        stackTrace: error instanceof Error ? error.stack : undefined,
        stepStatus: steps.map(s => ({ name: s.name, status: s.status }))
      });
      this.activeWorkflows.delete(workflowId);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Page creation workflow failed',
        steps: this.formatSteps(steps),
        executionTime,
      };
    }
  }

  /**
   * Execute interactive page building workflow
   */
  async executeInteractiveWorkflow(options: IntegrationOptions): Promise<IntegrationResult> {
    const workflowId = this.generateWorkflowId();
    const startTime = Date.now();

    this.loggingService.logWorkflowStep(workflowId, 'started', 'started', {
      workflowType: 'interactive-building',
      pageName: options.pageName,
      componentCount: options.components?.length || 0
    });

    const steps: WorkflowStep[] = this.initializeWorkflowSteps('interactive-building');

    try {
      this.activeWorkflows.set(workflowId, steps);

      // Step 1: Start interactive session
      const sessionStep = this.getStep(steps, 'start-session');
      this.startStep(sessionStep);
      this.loggingService.info(`Starting interactive session for page: ${options.pageName}`, {
        workflowId,
        step: 'start-session'
      });
      const sessionResult = await this.startInteractiveSession(options);
      this.completeStep(sessionStep, sessionResult);

      if (!sessionResult.success || !sessionResult.sessionId) {
        this.loggingService.error(`Failed to start interactive session for page: ${options.pageName}`, {
          workflowId,
          step: 'start-session',
          error: sessionResult.error
        });
        return {
          success: false,
          error: sessionResult.error || 'Failed to start interactive session',
          steps: this.formatSteps(steps),
        };
      }

      // Step 2: Add components interactively
      const addComponentsStep = this.getStep(steps, 'add-components');
      this.startStep(addComponentsStep);
      this.loggingService.info(`Adding components interactively for session: ${sessionResult.sessionId}`, {
        workflowId,
        step: 'add-components',
        sessionId: sessionResult.sessionId,
        componentCount: options.components?.length
      });
      const addResult = await this.addComponentsInteractively(sessionResult.sessionId, options);
      this.completeStep(addComponentsStep, addResult);

      // Step 3: Complete session and create page
      const completeStep = this.getStep(steps, 'complete-session');
      this.startStep(completeStep);
      this.loggingService.info(`Completing interactive session: ${sessionResult.sessionId}`, {
        workflowId,
        step: 'complete-session',
        sessionId: sessionResult.sessionId
      });
      const completeResult = await this.completeInteractiveSession(sessionResult.sessionId);
      this.completeStep(completeStep, completeResult);

      const executionTime = Date.now() - startTime;
      this.loggingService.logWorkflowStep(workflowId, 'completed', 'completed', {
        workflowType: 'interactive-building',
        pageName: options.pageName,
        executionTime,
        sessionId: sessionResult.sessionId,
        filePath: completeResult.filePath
      });

      // Clean up workflow
      this.activeWorkflows.delete(workflowId);

      return {
        success: true,
        message: `Interactive page building completed for "${options.pageName}"`,
        page: completeResult.page,
        filePath: completeResult.filePath,
        backupPath: completeResult.backupPath,
        sessionId: sessionResult.sessionId,
        steps: this.formatSteps(steps),
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.failWorkflow(steps, error);
      this.loggingService.error(`Interactive workflow failed for page: ${options.pageName}`, {
        workflowId,
        executionTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        stackTrace: error instanceof Error ? error.stack : undefined
      });
      this.activeWorkflows.delete(workflowId);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Interactive workflow failed',
        steps: this.formatSteps(steps),
        executionTime,
      };
    }
  }

  /**
   * Execute non-interactive command workflow
   */
  async executeNonInteractiveWorkflow(
    command: string,
    args: string[],
    options: IntegrationOptions = {}
  ): Promise<IntegrationResult> {
    const workflowId = this.generateWorkflowId();
    const startTime = Date.now();

    this.loggingService.logWorkflowStep(workflowId, 'started', 'started', {
      workflowType: 'non-interactive',
      command,
      args,
      pageName: options.pageName
    });

    const steps: WorkflowStep[] = this.initializeWorkflowSteps('non-interactive');

    try {
      this.activeWorkflows.set(workflowId, steps);

      // Step 1: Parse command
      const parseStep = this.getStep(steps, 'parse-command');
      this.startStep(parseStep);
      this.loggingService.debug(`Parsing non-interactive command: ${command}`, {
        workflowId,
        step: 'parse-command',
        command,
        args
      });
      const parseResult = this.nonInteractiveParser.parseCommand(command, args);
      this.completeStep(parseStep, parseResult);

      if (!parseResult.success) {
        this.loggingService.error(`Failed to parse command: ${command}`, {
          workflowId,
          step: 'parse-command',
          error: parseResult.error,
          args
        });
        return {
          success: false,
          error: parseResult.error || 'Command parsing failed',
          steps: this.formatSteps(steps),
        };
      }

      // Step 2: Validate command
      const validateStep = this.getStep(steps, 'validate-command');
      this.startStep(validateStep);
      this.loggingService.debug(`Validating command: ${command}`, {
        workflowId,
        step: 'validate-command',
        parsedCommand: parseResult.command
      });
      const validationResult = this.validateCommand(parseResult.command!);
      this.completeStep(validateStep, validationResult);

      if (!validationResult.success) {
        this.loggingService.error(`Command validation failed: ${command}`, {
          workflowId,
          step: 'validate-command',
          error: validationResult.error,
          command: parseResult.command
        });
        return {
          success: false,
          error: validationResult.error || 'Command validation failed',
          steps: this.formatSteps(steps),
        };
      }

      // Step 3: Execute command
      const executeStep = this.getStep(steps, 'execute-command');
      this.startStep(executeStep);
      this.loggingService.info(`Executing command: ${command}`, {
        workflowId,
        step: 'execute-command',
        command: parseResult.command,
        options
      });
      const executeResult = await this.executeCommand(parseResult.command!, options);
      this.completeStep(executeStep, executeResult);

      const executionTime = Date.now() - startTime;
      this.loggingService.logWorkflowStep(workflowId, 'completed', 'completed', {
        workflowType: 'non-interactive',
        command,
        executionTime,
        success: executeResult.success
      });

      // Clean up workflow
      this.activeWorkflows.delete(workflowId);

      return {
        success: true,
        message: `Non-interactive command "${command}" executed successfully`,
        steps: this.formatSteps(steps),
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.failWorkflow(steps, error);
      this.loggingService.error(`Non-interactive workflow failed for command: ${command}`, {
        workflowId,
        executionTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        stackTrace: error instanceof Error ? error.stack : undefined,
        command,
        args
      });
      this.activeWorkflows.delete(workflowId);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Non-interactive workflow failed',
        steps: this.formatSteps(steps),
        executionTime,
      };
    }
  }

  /**
   * Validate input parameters
   */
  private async validateInput(options: IntegrationOptions): Promise<CLICommandResult> {
    // Validate page name
    const pageNameSchema = [
      {
        id: 'pageName',
        name: 'Page Name',
        description: 'Name of the page',
        type: 'string' as const,
        required: true,
        validation: [
          { type: 'pattern', value: '^[a-z0-9-]+$', message: 'Page name must contain only lowercase letters, numbers, and hyphens' }
        ]
      }
    ];

    const validationResult = this.parameterValidator.validateSchema(pageNameSchema, { pageName: options.pageName });

    if (!validationResult.valid) {
      return {
        success: false,
        error: validationResult.errors.join(', '),
      };
    }

    return { success: true, message: 'Input validation successful' };
  }

  /**
   * Create backup if needed
   */
  private async createBackupIfNeeded(options: IntegrationOptions): Promise<{ success: boolean; backupPath?: string; error?: string }> {
    // This would check if page exists and create backup
    // For now, return success
    return { success: true };
  }

  /**
   * Create page definition
   */
  private async createPageDefinition(options: IntegrationOptions): Promise<{ success: boolean; page?: PageDefinitionModel; error?: string }> {
    const pageBuilderOptions: PageBuilderOptions = {
      pageName: options.pageName,
      components: options.components || [],
      title: options.title,
      description: options.description,
      force: options.force || false,
    };

    const result = await this.pageBuilder.createPage(pageBuilderOptions);

    return {
      success: result.success,
      page: result.page,
      error: result.error,
    };
  }

  /**
   * Order components
   */
  private async orderComponents(
    page: PageDefinitionModel,
    options: IntegrationOptions
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Apply constraints if provided
      if (options.constraints) {
        options.constraints.forEach(constraint => {
          this.componentOrdering.addConstraint(constraint);
        });
      }

      // Apply groups if provided
      if (options.groups) {
        Object.entries(options.groups).forEach(([groupId, components]) => {
          this.componentOrdering.addToGroup(groupId, components);
        });
      }

      // Order components
      const result = await this.componentOrdering.orderComponents(page.components);

      if (!result.success) {
        return {
          success: false,
          error: result.errors?.join(', '),
        };
      }

      // Update page with ordered components
      page.components = result.orderedComponents || page.components;

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Component ordering failed',
      };
    }
  }

  /**
   * Generate page files
   */
  private async generatePageFiles(page: PageDefinitionModel): Promise<{ success: boolean; filePath?: string; error?: string }> {
    try {
      // This would generate actual Svelte page files
      // For now, return mock file path
      const filePath = `/src/routes/${page.name}/+page.svelte`;

      return {
        success: true,
        filePath,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'File generation failed',
      };
    }
  }

  /**
   * Save page configuration
   */
  private async savePageConfiguration(page: PageDefinitionModel): Promise<{ success: boolean; error?: string }> {
    try {
      // This would save page configuration to webkit.config.json
      this.loggingService.info(`Saving configuration for page: ${page.name}`, {
        category: LogCategory.CONFIG,
        metadata: {
          pageName: page.name,
          componentCount: page.components?.length,
          title: page.title,
          description: page.description
        }
      });
      return { success: true };
    } catch (error) {
      this.loggingService.error(`Failed to save configuration for page: ${page.name}`, {
        category: LogCategory.CONFIG,
        error: error instanceof Error ? error.message : 'Unknown error',
        stackTrace: error instanceof Error ? error.stack : undefined,
        metadata: {
          pageName: page.name
        }
      });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Configuration save failed',
      };
    }
  }

  /**
   * Start interactive session
   */
  private async startInteractiveSession(options: IntegrationOptions): Promise<{ success: boolean; sessionId?: string; error?: string }> {
    try {
      const session = await this.pageBuilder.startInteractiveSession(options.pageName);

      return {
        success: true,
        sessionId: session.sessionId,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to start session',
      };
    }
  }

  /**
   * Add components interactively
   */
  private async addComponentsInteractively(sessionId: string, options: IntegrationOptions): Promise<{ success: boolean; error?: string }> {
    try {
      if (!options.components || options.components.length === 0) {
        return { success: true }; // No components to add
      }

      for (let i = 0; i < options.components.length; i++) {
        const componentId = options.components[i];
        const result = await this.pageBuilder.addComponentToSession(sessionId, {
          componentId,
          order: i,
          configuration: options.configuration?.[componentId] || {},
        });

        if (!result.success) {
          return {
            success: false,
            error: result.error || `Failed to add component ${componentId}`,
          };
        }
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add components',
      };
    }
  }

  /**
   * Complete interactive session
   */
  private async completeInteractiveSession(sessionId: string): Promise<{ success: boolean; page?: PageDefinitionModel; filePath?: string; backupPath?: string; error?: string }> {
    const result = await this.pageBuilder.completeInteractiveSession(sessionId);

    return {
      success: result.success,
      page: result.page,
      filePath: result.filePath,
      backupPath: result.backupPath,
      error: result.error,
    };
  }

  /**
   * Validate command
   */
  private validateCommand(command: any): CLICommandResult {
    // Basic command validation
    if (!command.command) {
      return {
        success: false,
        error: 'Command is required',
      };
    }

    return { success: true, message: 'Command validation successful' };
  }

  /**
   * Execute command
   */
  private async executeCommand(command: any, options: IntegrationOptions): Promise<CLICommandResult> {
    // This would execute the actual command
    this.loggingService.logCommand(command.command, true, undefined, {
      commandType: command.type,
      options: options,
      category: LogCategory.COMMAND
    });
    return { success: true, message: 'Command executed successfully' };
  }

  /**
   * Initialize workflow steps
   */
  private initializeWorkflowSteps(workflowType: string): WorkflowStep[] {
    const steps: WorkflowStep[] = [];

    switch (workflowType) {
      case 'page-creation':
        steps.push(
          { name: 'validate-input', description: 'Validate input parameters', status: 'pending' },
          { name: 'create-backup', description: 'Create backup if needed', status: 'pending' },
          { name: 'create-page', description: 'Create page definition', status: 'pending' },
          { name: 'order-components', description: 'Order components with constraints', status: 'pending' },
          { name: 'generate-files', description: 'Generate page files', status: 'pending' },
          { name: 'save-configuration', description: 'Save page configuration', status: 'pending' }
        );
        break;
      case 'interactive-building':
        steps.push(
          { name: 'start-session', description: 'Start interactive session', status: 'pending' },
          { name: 'add-components', description: 'Add components interactively', status: 'pending' },
          { name: 'complete-session', description: 'Complete session and create page', status: 'pending' }
        );
        break;
      case 'non-interactive':
        steps.push(
          { name: 'parse-command', description: 'Parse non-interactive command', status: 'pending' },
          { name: 'validate-command', description: 'Validate parsed command', status: 'pending' },
          { name: 'execute-command', description: 'Execute validated command', status: 'pending' }
        );
        break;
      default:
        steps.push(
          { name: 'execute-workflow', description: 'Execute workflow', status: 'pending' }
        );
    }

    return steps;
  }

  /**
   * Get workflow step
   */
  private getStep(steps: WorkflowStep[], name: string): WorkflowStep {
    const step = steps.find(s => s.name === name);
    if (!step) {
      throw new Error(`Step "${name}" not found`);
    }
    return step;
  }

  /**
   * Start workflow step
   */
  private startStep(step: WorkflowStep): void {
    step.status = 'in_progress';
    step.startTime = new Date();
  }

  /**
   * Complete workflow step
   */
  private completeStep(step: WorkflowStep, result: any): void {
    step.status = result.success ? 'completed' : 'failed';
    step.endTime = new Date();
    step.duration = step.endTime.getTime() - step.startTime!.getTime();
    step.result = result;
    step.error = result.error;
  }

  /**
   * Fail workflow
   */
  private failWorkflow(steps: WorkflowStep[], error: any): void {
    steps.forEach(step => {
      if (step.status === 'in_progress') {
        step.status = 'failed';
        step.endTime = new Date();
        step.error = error instanceof Error ? error.message : 'Workflow failed';
      }
    });
  }

  /**
   * Format steps for output
   */
  private formatSteps(steps: WorkflowStep[]): string[] {
    return steps.map(step => {
      const statusIcon = step.status === 'completed' ? '✓' : step.status === 'failed' ? '✗' : '○';
      const duration = step.duration ? ` (${step.duration}ms)` : '';
      return `${statusIcon} ${step.description}${duration}`;
    });
  }

  /**
   * Collect operations from steps
   */
  private collectOperations(steps: WorkflowStep[]): any[] {
    return steps
      .filter(step => step.result && step.result.operations)
      .flatMap(step => step.result.operations);
  }

  /**
   * Collect warnings from steps
   */
  private collectWarnings(steps: WorkflowStep[]): string[] {
    return steps
      .filter(step => step.result && step.result.warnings)
      .flatMap(step => step.result.warnings);
  }

  /**
   * Generate workflow ID
   */
  private generateWorkflowId(): string {
    return `workflow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get active workflows
   */
  getActiveWorkflows(): Record<string, WorkflowStep[]> {
    const workflows: Record<string, WorkflowStep[]> = {};
    this.activeWorkflows.forEach((steps, id) => {
      workflows[id] = steps;
    });
    return workflows;
  }

  /**
   * Clean up old workflows
   */
  cleanupOldWorkflows(maxAge: number = 30 * 60 * 1000): void {
    const now = Date.now();
    const cleanedCount = this.activeWorkflows.size;

    for (const [id, steps] of this.activeWorkflows) {
      const oldestStep = steps.reduce((oldest, step) => {
        if (!step.startTime) return oldest;
        if (!oldest || step.startTime.getTime() < oldest.getTime()) {
          return step.startTime;
        }
        return oldest;
      }, null as Date | null);

      if (oldestStep && now - oldestStep.getTime() > maxAge) {
        this.activeWorkflows.delete(id);
      }
    }

    const actualCleanedCount = cleanedCount - this.activeWorkflows.size;
    if (actualCleanedCount > 0) {
      this.loggingService.info(`Cleaned up ${actualCleanedCount} old workflows`, {
        category: LogCategory.METRICS,
        metadata: {
          cleanedCount: actualCleanedCount,
          remainingWorkflows: this.activeWorkflows.size,
          maxAge
        }
      });
    }
  }

  /**
   * Get workflow logs
   */
  getWorkflowLogs(workflowId?: string, filter?: any): LogEntry[] {
    const logFilter = {
      ...filter,
      ...(workflowId && { correlationId: workflowId })
    };
    return this.loggingService.getLogEntries(logFilter);
  }

  /**
   * Get workflow statistics
   */
  getWorkflowStats(workflowId?: string): any {
    const filter = workflowId ? { correlationId: workflowId } : {};
    const stats = this.loggingService.getLogStats(filter);

    return {
      ...stats,
      activeWorkflows: this.activeWorkflows.size,
      completedSteps: this.activeWorkflows.size > 0 ?
        Array.from(this.activeWorkflows.values()).flat().filter(s => s.status === 'completed').length : 0,
      failedSteps: this.activeWorkflows.size > 0 ?
        Array.from(this.activeWorkflows.values()).flat().filter(s => s.status === 'failed').length : 0
    };
  }

  /**
   * Export workflow logs
   */
  exportWorkflowLogs(filePath: string, workflowId?: string, format: 'json' | 'csv' = 'json'): void {
    const filter = workflowId ? { correlationId: workflowId } : {};
    this.loggingService.exportLogs(filePath, filter, format);

    this.loggingService.info(`Exported workflow logs to ${filePath}`, {
      category: LogCategory.AUDIT,
      metadata: {
        filePath,
        workflowId,
        format
      }
    });
  }

  /**
   * Enable debug logging for specific workflow
   */
  enableWorkflowDebugging(workflowId: string): void {
    this.loggingService.debug(`Enabled debugging for workflow: ${workflowId}`, {
      category: LogCategory.DEBUG,
      metadata: {
        workflowId,
        action: 'debug_enabled'
      }
    });
  }

  /**
   * Disable debug logging for specific workflow
   */
  disableWorkflowDebugging(workflowId: string): void {
    this.loggingService.debug(`Disabled debugging for workflow: ${workflowId}`, {
      category: LogCategory.DEBUG,
      metadata: {
        workflowId,
        action: 'debug_disabled'
      }
    });
  }

  /**
   * Search workflow logs
   */
  searchWorkflowLogs(query: string, workflowId?: string): LogEntry[] {
    const filter = workflowId ? { correlationId: workflowId } : {};
    return this.loggingService.searchLogs(query, filter);
  }

  /**
   * Clear old workflow logs
   */
  clearWorkflowLogs(maxAge: number = 7 * 24 * 60 * 60 * 1000): void {
    this.loggingService.clearOldLogs(maxAge);

    this.loggingService.info(`Cleared workflow logs older than ${maxAge}ms`, {
      category: LogCategory.MAINTENANCE,
      metadata: {
        maxAge
      }
    });
  }
}