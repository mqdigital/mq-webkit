/**
 * Test Workflow Engine
 * Manages complex test workflows with dependencies, conditions, and orchestration
 */

import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';
import { TestExecutionEngine } from './execution-engine.js';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

export class TestWorkflowEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.id = options.id || uuidv4();
    this.name = options.name || 'Test Workflow Engine';
    this.executionEngine = options.executionEngine || new TestExecutionEngine(options);
    this.workflows = new Map();
    this.activeWorkflows = new Map();
    this.workflowHistory = [];
    this.maxConcurrentWorkflows = options.maxConcurrentWorkflows || 3;
    this.defaultTimeout = options.defaultTimeout || 300000; // 5 minutes
    this.hooks = {
      beforeWorkflow: [],
      afterWorkflow: [],
      onWorkflowStep: [],
      onWorkflowError: []
    };
    this.configuration = options.configuration || {};
    this.plugins = new Map();
    this.resourceManager = options.resourceManager || null;
  }

  // Workflow Definition
  defineWorkflow(id, definition) {
    const workflow = new TestWorkflow({
      id,
      ...definition,
      engine: this
    });

    this.workflows.set(id, workflow);
    this.emit('workflowDefined', { id, definition });

    return workflow;
  }

  getWorkflow(id) {
    return this.workflows.get(id);
  }

  getAllWorkflows() {
    return Array.from(this.workflows.values());
  }

  // Workflow Execution
  async executeWorkflow(workflowId, context = {}, options = {}) {
    const workflow = this.getWorkflow(workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }

    const execution = new TestWorkflowExecution({
      workflowId,
      workflow,
      context,
      options
    });

    this.activeWorkflows.set(execution.id, execution);
    this.emit('workflowStarted', { executionId: execution.id, workflowId });

    try {
      // Execute before hooks
      await this.executeHooks('beforeWorkflow', { execution, context });

      // Execute workflow
      const result = await this.executeWorkflowInternal(execution);

      // Execute after hooks
      await this.executeHooks('afterWorkflow', { execution, result, context });

      this.emit('workflowCompleted', { executionId: execution.id, result });

      return result;

    } catch (error) {
      // Execute error hooks
      await this.executeHooks('onWorkflowError', { execution, error, context });

      this.emit('workflowFailed', { executionId: execution.id, error });

      throw error;
    } finally {
      this.activeWorkflows.delete(execution.id);
      this.addToHistory(execution);
    }
  }

  async executeWorkflowInternal(execution) {
    const { workflow, context } = execution;
    const startTime = Date.now();

    try {
      // Execute workflow setup
      if (workflow.setup) {
        await this.executeStep(workflow.setup, execution, 'setup');
      }

      // Execute workflow steps
      let stepResults = [];
      for (let i = 0; i < workflow.steps.length; i++) {
        const step = workflow.steps[i];
        const stepContext = {
          ...context,
          stepIndex: i,
          stepResults,
          executionId: execution.id
        };

        const stepResult = await this.executeStep(step, execution, `step-${i}`, stepContext);
        stepResults.push(stepResult);

        // Check if workflow should continue
        if (stepResult.status === 'failed' && workflow.stopOnFailure) {
          throw new Error(`Workflow stopped at step ${i} due to failure`);
        }

        // Execute step hooks
        await this.executeHooks('onWorkflowStep', {
          execution,
          step,
          stepResult,
          stepIndex: i
        });
      }

      // Execute workflow cleanup
      if (workflow.cleanup) {
        await this.executeStep(workflow.cleanup, execution, 'cleanup');
      }

      const success = stepResults.every(r => r.status === 'success');

      return {
        id: execution.id,
        workflowId: workflow.id,
        status: success ? 'completed' : 'failed',
        duration: Date.now() - startTime,
        steps: stepResults,
        context,
        metadata: {
          totalSteps: workflow.steps.length,
          successfulSteps: stepResults.filter(r => r.status === 'success').length,
          failedSteps: stepResults.filter(r => r.status === 'failed').length
        }
      };

    } catch (error) {
      return {
        id: execution.id,
        workflowId: workflow.id,
        status: 'failed',
        duration: Date.now() - startTime,
        error: error.message,
        context,
        metadata: {
          failedAt: error.message
        }
      };
    }
  }

  async executeStep(step, execution, stepName, context = {}) {
    const stepContext = {
      ...execution.context,
      ...context,
      workflowExecutionId: execution.id
    };

    this.emit('stepStarted', { executionId: execution.id, stepName });

    try {
      let result;

      if (step.type === 'test') {
        result = await this.executeTestStep(step, stepContext);
      } else if (step.type === 'parallel') {
        result = await this.executeParallelStep(step, stepContext);
      } else if (step.type === 'conditional') {
        result = await this.executeConditionalStep(step, stepContext);
      } else if (step.type === 'loop') {
        result = await this.executeLoopStep(step, stepContext);
      } else if (step.type === 'delay') {
        result = await this.executeDelayStep(step, stepContext);
      } else if (step.type === 'script') {
        result = await this.executeScriptStep(step, stepContext);
      } else {
        throw new Error(`Unknown step type: ${step.type}`);
      }

      this.emit('stepCompleted', { executionId: execution.id, stepName, result });

      return result;

    } catch (error) {
      this.emit('stepFailed', { executionId: execution.id, stepName, error });

      return {
        status: 'failed',
        error: error.message,
        step: stepName,
        duration: 0
      };
    }
  }

  async executeTestStep(step, context) {
    const startTime = Date.now();

    try {
      const result = await this.executionEngine.execute(step.testEntity, context);

      return {
        type: 'test',
        status: result.passed ? 'success' : 'failed',
        result,
        duration: Date.now() - startTime
      };

    } catch (error) {
      return {
        type: 'test',
        status: 'failed',
        error: error.message,
        duration: Date.now() - startTime
      };
    }
  }

  async executeParallelStep(step, context) {
    const startTime = Date.now();

    try {
      const promises = step.steps.map(subStep =>
        this.executeStep(subStep, { ...context, parentStep: step })
      );

      const results = await Promise.all(promises);

      return {
        type: 'parallel',
        status: results.every(r => r.status === 'success') ? 'success' : 'failed',
        results,
        duration: Date.now() - startTime
      };

    } catch (error) {
      return {
        type: 'parallel',
        status: 'failed',
        error: error.message,
        duration: Date.now() - startTime
      };
    }
  }

  async executeConditionalStep(step, context) {
    const startTime = Date.now();

    try {
      const conditionResult = await this.evaluateCondition(step.condition, context);

      if (conditionResult) {
        const result = await this.executeStep(step.thenStep, context);
        return {
          type: 'conditional',
          status: result.status,
          result,
          condition: step.condition,
          branch: 'then',
          duration: Date.now() - startTime
        };
      } else if (step.elseStep) {
        const result = await this.executeStep(step.elseStep, context);
        return {
          type: 'conditional',
          status: result.status,
          result,
          condition: step.condition,
          branch: 'else',
          duration: Date.now() - startTime
        };
      } else {
        return {
          type: 'conditional',
          status: 'success',
          condition: step.condition,
          branch: 'none',
          duration: Date.now() - startTime
        };
      }

    } catch (error) {
      return {
        type: 'conditional',
        status: 'failed',
        error: error.message,
        duration: Date.now() - startTime
      };
    }
  }

  async executeLoopStep(step, context) {
    const startTime = Date.now();
    const results = [];

    try {
      let iterations = 0;
      let shouldContinue = true;

      while (shouldContinue && iterations < (step.maxIterations || 100)) {
        const loopContext = {
          ...context,
          iteration: iterations,
          previousResults: results
        };

        const result = await this.executeStep(step.step, loopContext);
        results.push(result);

        // Check continuation condition
        if (step.condition) {
          shouldContinue = await this.evaluateCondition(step.condition, loopContext);
        } else if (step.until) {
          shouldContinue = !(await this.evaluateCondition(step.until, loopContext));
        } else {
          shouldContinue = iterations < (step.iterations || 1) - 1;
        }

        iterations++;
      }

      const success = results.every(r => r.status === 'success');

      return {
        type: 'loop',
        status: success ? 'success' : 'failed',
        results,
        iterations,
        duration: Date.now() - startTime
      };

    } catch (error) {
      return {
        type: 'loop',
        status: 'failed',
        error: error.message,
        iterations: results.length,
        duration: Date.now() - startTime
      };
    }
  }

  async executeDelayStep(step, context) {
    const startTime = Date.now();

    try {
      const delay = typeof step.delay === 'function'
        ? await step.delay(context)
        : step.delay;

      await this.sleep(delay);

      return {
        type: 'delay',
        status: 'success',
        delay,
        duration: Date.now() - startTime
      };

    } catch (error) {
      return {
        type: 'delay',
        status: 'failed',
        error: error.message,
        duration: Date.now() - startTime
      };
    }
  }

  async executeScriptStep(step, context) {
    const startTime = Date.now();

    try {
      let result;

      if (typeof step.script === 'function') {
        result = await step.script(context);
      } else if (typeof step.script === 'string') {
        result = await this.evaluateScript(step.script, context);
      } else {
        throw new Error('Script must be a function or string');
      }

      return {
        type: 'script',
        status: 'success',
        result,
        duration: Date.now() - startTime
      };

    } catch (error) {
      return {
        type: 'script',
        status: 'failed',
        error: error.message,
        duration: Date.now() - startTime
      };
    }
  }

  // Condition Evaluation
  async evaluateCondition(condition, context) {
    if (typeof condition === 'function') {
      return await condition(context);
    } else if (typeof condition === 'string') {
      return await this.evaluateScript(condition, context);
    } else if (typeof condition === 'boolean') {
      return condition;
    } else {
      throw new Error('Condition must be a function, string, or boolean');
    }
  }

  async evaluateScript(script, context) {
    // Create a safe evaluation context
    const evalContext = {
      context,
      console,
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
      Promise,
      JSON,
      Math,
      Date,
      RegExp,
      Error
    };

    // Warning: eval can be dangerous. In production, use a proper script execution environment.
    const func = new Function('context', `with(context) { return ${script} }`);
    return func(evalContext);
  }

  // Hook Management
  addHook(event, hook) {
    if (this.hooks[event]) {
      this.hooks[event].push(hook);
    }
    return this;
  }

  removeHook(event, hook) {
    if (this.hooks[event]) {
      const index = this.hooks[event].indexOf(hook);
      if (index !== -1) {
        this.hooks[event].splice(index, 1);
      }
    }
    return this;
  }

  async executeHooks(event, context) {
    if (this.hooks[event]) {
      for (const hook of this.hooks[event]) {
        try {
          await hook(context);
        } catch (error) {
          console.warn(`Hook execution failed for ${event}:`, error);
        }
      }
    }
  }

  // History Management
  addToHistory(execution) {
    const historyEntry = {
      id: execution.id,
      workflowId: execution.workflow.id,
      startTime: execution.startTime,
      endTime: new Date(),
      status: execution.status,
      context: execution.context,
      steps: execution.stepResults,
      duration: execution.duration,
      error: execution.error
    };

    this.workflowHistory.push(historyEntry);

    // Keep only last 1000 entries
    if (this.workflowHistory.length > 1000) {
      this.workflowHistory = this.workflowHistory.slice(-1000);
    }
  }

  getWorkflowHistory(workflowId, limit = 50) {
    const history = this.workflowHistory
      .filter(entry => !workflowId || entry.workflowId === workflowId)
      .sort((a, b) => new Date(b.endTime) - new Date(a.endTime))
      .slice(0, limit);

    return history;
  }

  // Utility Methods
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Plugin Management
  registerPlugin(name, plugin) {
    if (typeof plugin.initialize === 'function') {
      plugin.initialize(this);
    }
    this.plugins.set(name, plugin);
    return this;
  }

  unregisterPlugin(name) {
    const plugin = this.plugins.get(name);
    if (plugin && typeof plugin.cleanup === 'function') {
      plugin.cleanup();
    }
    this.plugins.delete(name);
    return this;
  }

  getPlugin(name) {
    return this.plugins.get(name);
  }

  // Control Methods
  async start() {
    await this.executionEngine.start();
    this.emit('started');
  }

  async stop() {
    await this.executionEngine.stop();
    this.emit('stopped');
  }

  getStatistics() {
    return {
      totalWorkflows: this.workflowHistory.length,
      activeWorkflows: this.activeWorkflows.size,
      definedWorkflows: this.workflows.size,
      executionEngineStats: this.executionEngine.getStatistics()
    };
  }

  // Cleanup
  async cleanup() {
    await this.stop();

    // Cleanup plugins
    for (const [name, plugin] of this.plugins) {
      if (typeof plugin.cleanup === 'function') {
        try {
          plugin.cleanup();
        } catch (error) {
          console.warn(`Error cleaning up plugin ${name}:`, error);
        }
      }
    }

    this.plugins.clear();
    this.removeAllListeners();
  }
}

// Workflow Classes
export class TestWorkflow {
  constructor({
    id,
    name,
    description = '',
    steps = [],
    setup = null,
    cleanup = null,
    stopOnFailure = false,
    timeout = 300000,
    tags = [],
    metadata = {},
    dependencies = [],
    engine = null
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.steps = steps;
    this.setup = setup;
    this.cleanup = cleanup;
    this.stopOnFailure = stopOnFailure;
    this.timeout = timeout;
    this.tags = tags;
    this.metadata = metadata;
    this.dependencies = dependencies;
    this.engine = engine;
  }

  // Step Builder Methods
  addTestStep(testEntity, options = {}) {
    this.steps.push({
      type: 'test',
      testEntity,
      ...options
    });
    return this;
  }

  addParallelStep(steps, options = {}) {
    this.steps.push({
      type: 'parallel',
      steps,
      ...options
    });
    return this;
  }

  addConditionalStep(condition, thenStep, elseStep = null, options = {}) {
    this.steps.push({
      type: 'conditional',
      condition,
      thenStep,
      elseStep,
      ...options
    });
    return this;
  }

  addLoopStep(step, options = {}) {
    this.steps.push({
      type: 'loop',
      step,
      ...options
    });
    return this;
  }

  addDelayStep(delay, options = {}) {
    this.steps.push({
      type: 'delay',
      delay,
      ...options
    });
    return this;
  }

  addScriptStep(script, options = {}) {
    this.steps.push({
      type: 'script',
      script,
      ...options
    });
    return this;
  }

  // Execute workflow
  async execute(context = {}, options = {}) {
    if (!this.engine) {
      throw new Error('Workflow engine not available');
    }

    return await this.engine.executeWorkflow(this.id, context, options);
  }
}

export class TestWorkflowExecution {
  constructor({
    id = uuidv4(),
    workflowId,
    workflow,
    context = {},
    options = {}
  }) {
    this.id = id;
    this.workflowId = workflowId;
    this.workflow = workflow;
    this.context = context;
    this.options = options;
    this.startTime = new Date();
    this.endTime = null;
    this.status = 'running';
    this.stepResults = [];
    this.error = null;
    this.duration = 0;
  }
}

export default TestWorkflowEngine;