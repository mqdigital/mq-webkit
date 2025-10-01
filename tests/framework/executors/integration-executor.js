/**
 * Integration Executor
 *
 * Executes integration tests for the WebKit CLI testing framework.
 * Manages multi-step workflows, end-to-end testing, and system integration.
 *
 * This executor is part of the test execution engine and provides
 * comprehensive integration testing capabilities.
 */

import { TestStatus } from '../enums/test-status.js';
import { CommandExecutor } from './command-executor.js';

/**
 * IntegrationExecutor class for managing integration test execution
 */
export class IntegrationExecutor {
  /**
   * Create a new IntegrationExecutor instance
   * @param {Object} options - Executor options
   * @param {Object} options.logger - Logger instance
   * @param {Object} options.config - Configuration object
   */
  constructor({ logger = console, config = {} } = {}) {
    this.logger = logger;
    this.config = config;
    this.commandExecutor = new CommandExecutor({ logger, config });
    this.executionHistory = [];
    this.workspace = new Map(); // Track temporary workspaces
  }

  /**
   * Execute an integration test workflow
   * @param {Object} workflow - Integration workflow definition
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Workflow execution result
   */
  async executeWorkflow(workflow, options = {}) {
    const startTime = Date.now();
    const workflowId = `workflow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      // Validate workflow
      const validation = this.validateWorkflow(workflow);
      if (!validation.isValid) {
        throw new Error(`Invalid workflow: ${validation.errors.join(', ')}`);
      }

      this.logger.info(`Starting integration workflow: ${workflow.name}`);

      // Create workspace for workflow
      const workspace = await this.createWorkspace(workflowId, workflow);

      // Execute workflow steps
      const stepResults = [];
      let workflowStatus = TestStatus.RUNNING;

      for (let i = 0; i < workflow.steps.length; i++) {
        const step = workflow.steps[i];

        try {
          this.logger.info(`Executing step ${i + 1}/${workflow.steps.length}: ${step.name}`);

          const stepResult = await this.executeWorkflowStep(step, workspace, {
            ...options,
            workflowId,
            stepIndex: i
          });

          stepResults.push(stepResult);

          // Check if step failed and workflow should stop
          if (stepResult.status === TestStatus.FAILED && step.stopOnFailure !== false) {
            workflowStatus = TestStatus.FAILED;
            this.logger.error(`Workflow stopped at step ${step.name} due to failure`);
            break;
          }

        } catch (error) {
          const errorResult = {
            stepId: step.id,
            stepName: step.name,
            status: TestStatus.FAILED,
            error: error.message,
            executionTime: 0
          };
          stepResults.push(errorResult);

          if (step.stopOnFailure !== false) {
            workflowStatus = TestStatus.FAILED;
            this.logger.error(`Workflow stopped at step ${step.name} due to error: ${error.message}`);
            break;
          }
        }
      }

      // If all steps passed, mark workflow as completed
      if (workflowStatus === TestStatus.RUNNING) {
        workflowStatus = TestStatus.COMPLETED;
      }

      // Execute post-execution validation
      const validationResult = await this.executePostValidation(workflow, workspace, stepResults);

      // Calculate workflow metrics
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      const workflowResult = {
        workflowId,
        workflowName: workflow.name,
        status: workflowStatus,
        startTime,
        endTime,
        executionTime,
        steps: stepResults,
        validation: validationResult,
        workspace: workspace.path,
        metrics: this.calculateWorkflowMetrics(stepResults),
        summary: this.generateWorkflowSummary(stepResults, workflowStatus)
      };

      // Store in history
      this.executionHistory.push(workflowResult);

      // Cleanup workspace if configured
      if (options.cleanup !== false) {
        await this.cleanupWorkspace(workspace);
      }

      this.logger.info(`Completed integration workflow: ${workflow.name} (${executionTime}ms)`);

      return workflowResult;

    } catch (error) {
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      const errorResult = {
        workflowId,
        workflowName: workflow.name,
        status: TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        error: error.message,
        steps: [],
        validation: { isValid: false, errors: [error.message] },
        metrics: {
          totalSteps: 0,
          passedSteps: 0,
          failedSteps: 0,
          skippedSteps: 0
        }
      };

      this.executionHistory.push(errorResult);
      this.logger.error(`Failed integration workflow: ${workflow.name} - ${error.message}`);

      return errorResult;
    }
  }

  /**
   * Validate workflow definition
   * @param {Object} workflow - Workflow definition
   * @returns {Object} Validation result
   */
  validateWorkflow(workflow) {
    const errors = [];

    if (!workflow.name || typeof workflow.name !== 'string') {
      errors.push('Valid workflow name is required');
    }

    if (!workflow.steps || !Array.isArray(workflow.steps)) {
      errors.push('Workflow must have steps array');
    } else if (workflow.steps.length === 0) {
      errors.push('Workflow must have at least one step');
    } else {
      workflow.steps.forEach((step, index) => {
        const stepErrors = this.validateWorkflowStep(step, index);
        errors.push(...stepErrors);
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate workflow step
   * @param {Object} step - Workflow step
   * @param {number} index - Step index
   * @returns {Array<string>} Validation errors
   */
  validateWorkflowStep(step, index) {
    const errors = [];

    if (!step.name || typeof step.name !== 'string') {
      errors.push(`Step ${index + 1}: Valid name is required`);
    }

    if (!step.type || !['command', 'validation', 'wait', 'setup', 'cleanup'].includes(step.type)) {
      errors.push(`Step ${index + 1}: Valid type is required (command, validation, wait, setup, cleanup)`);
    }

    if (step.type === 'command' && !step.command) {
      errors.push(`Step ${index + 1}: Command steps require a command definition`);
    }

    if (step.type === 'validation' && !step.validation) {
      errors.push(`Step ${index + 1}: Validation steps require validation rules`);
    }

    if (step.type === 'wait' && !step.duration) {
      errors.push(`Step ${index + 1}: Wait steps require a duration`);
    }

    return errors;
  }

  /**
   * Create workspace for workflow
   * @param {string} workflowId - Workflow ID
   * @param {Object} workflow - Workflow definition
   * @returns {Promise<Object>} Workspace information
   */
  async createWorkspace(workflowId, workflow) {
    const fs = await import('fs');
    const path = await import('path');
    const os = await import('os');

    const workspacePath = path.join(os.tmpdir(), `webkit-test-${workflowId}`);

    try {
      // Create workspace directory
      await fs.promises.mkdir(workspacePath, { recursive: true });

      const workspace = {
        id: workflowId,
        path: workspacePath,
        created: new Date(),
        files: [],
        cleanup: []
      };

      this.workspace.set(workflowId, workspace);

      // Initialize workspace if needed
      if (workflow.setup) {
        await this.initializeWorkspace(workspace, workflow.setup);
      }

      return workspace;

    } catch (error) {
      throw new Error(`Failed to create workspace: ${error.message}`);
    }
  }

  /**
   * Initialize workspace with setup commands
   * @param {Object} workspace - Workspace object
   * @param {Object} setup - Setup configuration
   */
  async initializeWorkspace(workspace, setup) {
    if (setup.files) {
      const fs = await import('fs');
      const path = await import('path');

      for (const file of setup.files) {
        const filePath = path.join(workspace.path, file.path);
        const dirPath = path.dirname(filePath);

        // Create directory if it doesn't exist
        await fs.promises.mkdir(dirPath, { recursive: true });

        // Write file
        await fs.promises.writeFile(filePath, file.content || '');

        workspace.files.push(filePath);
        workspace.cleanup.push(filePath);
      }
    }

    if (setup.commands) {
      for (const command of setup.commands) {
        await this.executeSetupCommand(command, workspace);
      }
    }
  }

  /**
   * Execute setup command
   * @param {Object} command - Command definition
   * @param {Object} workspace - Workspace object
   */
  async executeSetupCommand(command, workspace) {
    const result = await this.commandExecutor.executeCommand({
      id: 'setup-command',
      name: 'Setup command',
      command: command.command,
      arguments: command.arguments || [],
      options: command.options || {}
    }, {
      workingDirectory: workspace.path
    });

    if (result.status === TestStatus.FAILED) {
      throw new Error(`Setup command failed: ${result.error}`);
    }
  }

  /**
   * Execute workflow step
   * @param {Object} step - Workflow step
   * @param {Object} workspace - Workspace object
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Step execution result
   */
  async executeWorkflowStep(step, workspace, options = {}) {
    const startTime = Date.now();

    try {
      switch (step.type) {
        case 'command':
          return await this.executeCommandStep(step, workspace, options);
        case 'validation':
          return await this.executeValidationStep(step, workspace, options);
        case 'wait':
          return await this.executeWaitStep(step, workspace, options);
        case 'setup':
          return await this.executeSetupStep(step, workspace, options);
        case 'cleanup':
          return await this.executeCleanupStep(step, workspace, options);
        default:
          throw new Error(`Unknown step type: ${step.type}`);
      }
    } catch (error) {
      const endTime = Date.now();
      const executionTime = endTime - startTime;

      return {
        stepId: step.id,
        stepName: step.name,
        type: step.type,
        status: TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        error: error.message
      };
    }
  }

  /**
   * Execute command step
   * @param {Object} step - Command step
   * @param {Object} workspace - Workspace object
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Step result
   */
  async executeCommandStep(step, workspace, options = {}) {
    const result = await this.commandExecutor.executeCommand({
      id: step.id || `step_${options.stepIndex}`,
      name: step.name,
      command: step.command,
      arguments: step.arguments || [],
      options: step.options || {},
      expectations: step.expectations || {},
      validation: step.validation || {}
    }, {
      workingDirectory: workspace.path,
      environment: step.environment
    });

    return {
      stepId: step.id,
      stepName: step.name,
      type: 'command',
      status: result.status,
      startTime: result.startTime,
      endTime: result.endTime,
      executionTime: result.executionTime,
      result: result.result,
      validation: result.validation
    };
  }

  /**
   * Execute validation step
   * @param {Object} step - Validation step
   * @param {Object} workspace - Workspace object
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Step result
   */
  async executeValidationStep(step, workspace, options = {}) {
    const startTime = Date.now();
    const endTime = Date.now();
    const executionTime = endTime - startTime;

    try {
      const validationResult = await this.performValidation(step.validation, workspace);

      return {
        stepId: step.id,
        stepName: step.name,
        type: 'validation',
        status: validationResult.isValid ? TestStatus.PASSED : TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        validation: validationResult
      };
    } catch (error) {
      return {
        stepId: step.id,
        stepName: step.name,
        type: 'validation',
        status: TestStatus.FAILED,
        startTime,
        endTime,
        executionTime,
        error: error.message,
        validation: { isValid: false, errors: [error.message] }
      };
    }
  }

  /**
   * Execute wait step
   * @param {Object} step - Wait step
   * @param {Object} workspace - Workspace object
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Step result
   */
  async executeWaitStep(step, workspace, options = {}) {
    const startTime = Date.now();

    await new Promise(resolve => setTimeout(resolve, step.duration));

    const endTime = Date.now();
    const executionTime = endTime - startTime;

    return {
      stepId: step.id,
      stepName: step.name,
      type: 'wait',
      status: TestStatus.COMPLETED,
      startTime,
      endTime,
      executionTime
    };
  }

  /**
   * Execute setup step
   * @param {Object} step - Setup step
   * @param {Object} workspace - Workspace object
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Step result
   */
  async executeSetupStep(step, workspace, options = {}) {
    const startTime = Date.now();

    await this.initializeWorkspace(workspace, step.setup || {});

    const endTime = Date.now();
    const executionTime = endTime - startTime;

    return {
      stepId: step.id,
      stepName: step.name,
      type: 'setup',
      status: TestStatus.COMPLETED,
      startTime,
      endTime,
      executionTime
    };
  }

  /**
   * Execute cleanup step
   * @param {Object} step - Cleanup step
   * @param {Object} workspace - Workspace object
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Step result
   */
  async executeCleanupStep(step, workspace, options = {}) {
    const startTime = Date.now();

    await this.performCleanup(step.cleanup || {}, workspace);

    const endTime = Date.now();
    const executionTime = endTime - startTime;

    return {
      stepId: step.id,
      stepName: step.name,
      type: 'cleanup',
      status: TestStatus.COMPLETED,
      startTime,
      endTime,
      executionTime
    };
  }

  /**
   * Perform validation
   * @param {Object} validation - Validation rules
   * @param {Object} workspace - Workspace object
   * @returns {Promise<Object>} Validation result
   */
  async performValidation(validation, workspace) {
    const errors = [];
    const warnings = [];

    // File existence validation
    if (validation.files) {
      const fs = await import('fs');
      const path = await import('path');

      for (const fileRule of validation.files) {
        const filePath = path.join(workspace.path, fileRule.path);

        try {
          const exists = await fs.promises.access(filePath).then(() => true).catch(() => false);

          if (fileRule.exists && !exists) {
            errors.push(`Expected file to exist: ${fileRule.path}`);
          } else if (!fileRule.exists && exists) {
            errors.push(`Expected file to not exist: ${fileRule.path}`);
          }

          if (exists && fileRule.content) {
            const content = await fs.promises.readFile(filePath, 'utf8');
            if (typeof fileRule.content === 'string') {
              if (!content.includes(fileRule.content)) {
                errors.push(`File ${fileRule.path} should contain: ${fileRule.content}`);
              }
            } else if (fileRule.content instanceof RegExp) {
              if (!fileRule.content.test(content)) {
                errors.push(`File ${fileRule.path} should match pattern: ${fileRule.content}`);
              }
            }
          }
        } catch (error) {
          errors.push(`Failed to validate file ${fileRule.path}: ${error.message}`);
        }
      }
    }

    // Directory structure validation
    if (validation.directories) {
      const fs = await import('fs');
      const path = await import('path');

      for (const dirRule of validation.directories) {
        const dirPath = path.join(workspace.path, dirRule.path);

        try {
          const exists = await fs.promises.access(dirPath).then(() => true).catch(() => false);

          if (dirRule.exists && !exists) {
            errors.push(`Expected directory to exist: ${dirRule.path}`);
          } else if (!dirRule.exists && exists) {
            errors.push(`Expected directory to not exist: ${dirRule.path}`);
          }
        } catch (error) {
          errors.push(`Failed to validate directory ${dirRule.path}: ${error.message}`);
        }
      }
    }

    // Custom validation functions
    if (validation.custom && typeof validation.custom === 'function') {
      try {
        const customResult = await validation.custom(workspace);
        if (customResult.errors) {
          errors.push(...customResult.errors);
        }
        if (customResult.warnings) {
          warnings.push(...customResult.warnings);
        }
      } catch (error) {
        errors.push(`Custom validation failed: ${error.message}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Execute post-execution validation
   * @param {Object} workflow - Workflow definition
   * @param {Object} workspace - Workspace object
   * @param {Array} stepResults - Step execution results
   * @returns {Promise<Object>} Validation result
   */
  async executePostValidation(workflow, workspace, stepResults) {
    if (workflow.postValidation) {
      return await this.performValidation(workflow.postValidation, workspace);
    }

    return { isValid: true, errors: [], warnings: [] };
  }

  /**
   * Calculate workflow metrics
   * @param {Array} stepResults - Step execution results
   * @returns {Object} Workflow metrics
   */
  calculateWorkflowMetrics(stepResults) {
    const totalSteps = stepResults.length;
    const passedSteps = stepResults.filter(s => s.status === TestStatus.PASSED || s.status === TestStatus.COMPLETED).length;
    const failedSteps = stepResults.filter(s => s.status === TestStatus.FAILED).length;
    const skippedSteps = stepResults.filter(s => s.status === TestStatus.SKIPPED).length;

    const totalExecutionTime = stepResults.reduce((sum, step) => sum + (step.executionTime || 0), 0);

    return {
      totalSteps,
      passedSteps,
      failedSteps,
      skippedSteps,
      successRate: totalSteps > 0 ? (passedSteps / totalSteps) * 100 : 0,
      totalExecutionTime,
      averageStepTime: totalSteps > 0 ? totalExecutionTime / totalSteps : 0
    };
  }

  /**
   * Generate workflow summary
   * @param {Array} stepResults - Step execution results
   * @param {string} workflowStatus - Workflow status
   * @returns {Object} Workflow summary
   */
  generateWorkflowSummary(stepResults, workflowStatus) {
    return {
      totalSteps: stepResults.length,
      successfulSteps: stepResults.filter(s => s.status === TestStatus.PASSED || s.status === TestStatus.COMPLETED).length,
      failedSteps: stepResults.filter(s => s.status === TestStatus.FAILED).length,
      overallStatus: workflowStatus
    };
  }

  /**
   * Perform cleanup operations
   * @param {Object} cleanup - Cleanup configuration
   * @param {Object} workspace - Workspace object
   */
  async performCleanup(cleanup, workspace) {
    const fs = await import('fs');

    if (cleanup.files) {
      for (const file of cleanup.files) {
        try {
          await fs.promises.unlink(file);
        } catch (error) {
          // Ignore file not found errors
        }
      }
    }
  }

  /**
   * Cleanup workspace
   * @param {Object} workspace - Workspace object
   */
  async cleanupWorkspace(workspace) {
    const fs = await import('fs');

    try {
      // Remove all cleanup files
      for (const file of workspace.cleanup) {
        try {
          await fs.promises.unlink(file);
        } catch (error) {
          // Ignore errors
        }
      }

      // Remove workspace directory
      await fs.promises.rm(workspace.path, { recursive: true, force: true });

      this.workspace.delete(workspace.id);

    } catch (error) {
      this.logger.warn(`Failed to cleanup workspace ${workspace.id}: ${error.message}`);
    }
  }

  /**
   * Get execution history
   * @param {number} limit - Maximum number of history items
   * @returns {Array} Execution history
   */
  getExecutionHistory(limit = 50) {
    return this.executionHistory.slice(-limit);
  }

  /**
   * Get execution statistics
   * @returns {Object} Execution statistics
   */
  getStatistics() {
    const totalWorkflows = this.executionHistory.length;
    const successfulWorkflows = this.executionHistory.filter(w => w.status === TestStatus.COMPLETED).length;
    const failedWorkflows = this.executionHistory.filter(w => w.status === TestStatus.FAILED).length;

    const averageExecutionTime = totalWorkflows > 0
      ? this.executionHistory.reduce((sum, w) => sum + w.executionTime, 0) / totalWorkflows
      : 0;

    return {
      totalWorkflows,
      successfulWorkflows,
      failedWorkflows,
      successRate: totalWorkflows > 0 ? (successfulWorkflows / totalWorkflows) * 100 : 0,
      averageExecutionTime,
      activeWorkspaces: this.workspace.size
    };
  }

  /**
   * Clean up all workspaces
   */
  async cleanupAllWorkspaces() {
    const workspaces = Array.from(this.workspace.values());
    for (const workspace of workspaces) {
      await this.cleanupWorkspace(workspace);
    }
  }
}

export default IntegrationExecutor;