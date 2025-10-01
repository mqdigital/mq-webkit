/**
 * Output Validation Tests
 * Tests comprehensive output validation for all CLI commands and responses
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Output Validation', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define output validation workflow
    workflowEngine.defineWorkflow('output-validation', {
      name: 'Output Validation Workflow',
      description: 'Comprehensive output validation for all CLI commands',
      timeout: 600000,
      stopOnFailure: false,
      tags: ['validation', 'output', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-help-command-output',
            name: 'Validate Help Command Output',
            command: 'webkit help',
            expectedOutput: ['Usage:', 'Commands:', 'Options:'],
            validation: {
              contains: ['Usage:', 'Commands:'],
              exitCode: 0,
              outputFormat: 'text'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-version-command-output',
            name: 'Validate Version Command Output',
            command: 'webkit version',
            expectedOutput: ['webkit', 'version'],
            validation: {
              contains: ['webkit'],
              exitCode: 0,
              outputFormat: 'text'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-output',
            name: 'Validate Template List Output',
            command: 'webkit template list',
            expectedOutput: ['Available templates:'],
            validation: {
              contains: ['Available templates:'],
              exitCode: 0,
              outputFormat: 'table'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-info-output',
            name: 'Validate Template Info Output',
            command: 'webkit template info base',
            expectedOutput: ['Template: base'],
            validation: {
              contains: ['Template: base'],
              exitCode: 0,
              outputFormat: 'structured'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-json-output-format',
            name: 'Validate JSON Output Format',
            command: 'webkit template list --json',
            expectedOutput: ['{', '}', 'templates'],
            validation: {
              contains: ['templates'],
              exitCode: 0,
              outputFormat: 'json'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-verbose-output-format',
            name: 'Validate Verbose Output Format',
            command: 'webkit template list --verbose',
            expectedOutput: ['Available templates:', 'Description:', 'Version:'],
            validation: {
              contains: ['Description:'],
              exitCode: 0,
              outputFormat: 'verbose'
            }
          }
        }
      ]
    });
  });

  afterEach(async () => {
    await cleanupTestProjects();
    await workflowEngine.cleanup();
    await testEnv.cleanup();
  });

  it('should validate all output scenarios successfully', async () => {
    const context = {
      validationType: 'output',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should test help command output validation', async () => {
    const helpOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    helpOutputWorkflowEngine.defineWorkflow('help-output-validation', {
      name: 'Help Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-main-help-structure',
            name: 'Validate Main Help Structure',
            command: 'webkit help',
            expectedOutput: ['Usage:', 'Commands:', 'Options:'],
            validation: {
              contains: ['Usage:', 'Commands:', 'Options:'],
              exitCode: 0,
              outputStructure: 'main-help'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-command-specific-help',
            name: 'Validate Command Specific Help',
            command: 'webkit help init',
            expectedOutput: ['webkit init', 'Options:'],
            validation: {
              contains: ['webkit init'],
              exitCode: 0,
              outputStructure: 'command-help'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-help-verbosity-levels',
            name: 'Validate Help Verbosity Levels',
            command: 'webkit help --verbose',
            expectedOutput: ['Usage:', 'Commands:', 'Options:', 'Examples:'],
            validation: {
              contains: ['Examples:'],
              exitCode: 0,
              outputStructure: 'verbose-help'
            }
          }
        }
      ]
    });

    const context = {
      commandType: 'help'
    };

    const result = await helpOutputWorkflowEngine.executeWorkflow('help-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template command output validation', async () => {
    const templateOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    templateOutputWorkflowEngine.defineWorkflow('template-output-validation', {
      name: 'Template Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-default-output',
            name: 'Validate Template List Default Output',
            command: 'webkit template list',
            expectedOutput: ['Available templates:'],
            validation: {
              contains: ['Available templates:'],
              exitCode: 0,
              outputFormat: 'table',
              outputStructure: 'template-list'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-json-output',
            name: 'Validate Template List JSON Output',
            command: 'webkit template list --json',
            expectedOutput: ['{', '}'],
            validation: {
              contains: ['{', '}'],
              exitCode: 0,
              outputFormat: 'json',
              outputStructure: 'template-list-json'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-info-structured-output',
            name: 'Validate Template Info Structured Output',
            command: 'webkit template info base',
            expectedOutput: ['Template:', 'Description:', 'Version:'],
            validation: {
              contains: ['Template:', 'Description:'],
              exitCode: 0,
              outputFormat: 'structured',
              outputStructure: 'template-info'
            }
          }
        }
      ]
    });

    const context = {
      commandType: 'template'
    };

    const result = await templateOutputWorkflowEngine.executeWorkflow('template-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test init command output validation', async () => {
    const initOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    initOutputWorkflowEngine.defineWorkflow('init-output-validation', {
      name: 'Init Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-init-success-output',
            name: 'Validate Init Success Output',
            command: 'webkit init init-output-test --template base',
            expectedOutput: ['Project initialized successfully'],
            validation: {
              contains: ['Project initialized successfully'],
              exitCode: 0,
              outputFormat: 'success',
              outputStructure: 'init-success'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-init-error-output',
            name: 'Validate Init Error Output',
            command: 'webkit init "" --template base',
            expectedOutput: ['Project name required'],
            validation: {
              contains: ['Project name required'],
              exitCode: 1,
              outputFormat: 'error',
              outputStructure: 'init-error'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-init-force-output',
            name: 'Validate Init Force Output',
            command: 'mkdir force-test && webkit init force-test --template base --force',
            expectedOutput: ['Project initialized successfully'],
            validation: {
              contains: ['Project initialized successfully'],
              exitCode: 0,
              outputFormat: 'success',
              outputStructure: 'init-force'
            }
          }
        }
      ]
    });

    const context = {
      commandType: 'init'
    };

    const result = await initOutputWorkflowEngine.executeWorkflow('init-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test module command output validation', async () => {
    const moduleOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    moduleOutputWorkflowEngine.defineWorkflow('module-output-validation', {
      name: 'Module Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-module-test-project',
            name: 'Create Module Test Project',
            command: 'webkit init module-output-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'module-output-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-add-success-output',
            name: 'Validate Module Add Success Output',
            command: 'webkit module add blog --project module-output-test',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0,
              outputFormat: 'success',
              outputStructure: 'module-add-success'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-list-output',
            name: 'Validate Module List Output',
            command: 'webkit module list --project module-output-test',
            expectedOutput: ['Installed modules:'],
            validation: {
              contains: ['Installed modules:'],
              exitCode: 0,
              outputFormat: 'list',
              outputStructure: 'module-list'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-error-output',
            name: 'Validate Module Error Output',
            command: 'webkit module add nonexistent --project module-output-test',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 1,
              outputFormat: 'error',
              outputStructure: 'module-error'
            }
          }
        }
      ]
    });

    const context = {
      commandType: 'module'
    };

    const result = await moduleOutputWorkflowEngine.executeWorkflow('module-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page command output validation', async () => {
    const pageOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    pageOutputWorkflowEngine.defineWorkflow('page-output-validation', {
      name: 'Page Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-page-test-project',
            name: 'Create Page Test Project',
            command: 'webkit init page-output-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'page-output-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-create-success-output',
            name: 'Validate Page Create Success Output',
            command: 'webkit page create test-page --project page-output-test',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0,
              outputFormat: 'success',
              outputStructure: 'page-create-success'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-list-output',
            name: 'Validate Page List Output',
            command: 'webkit page list --project page-output-test',
            expectedOutput: ['Available pages:'],
            validation: {
              contains: ['Available pages:'],
              exitCode: 0,
              outputFormat: 'list',
              outputStructure: 'page-list'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-error-output',
            name: 'Validate Page Error Output',
            command: 'webkit page create "" --project page-output-test',
            expectedOutput: ['Page name required'],
            validation: {
              contains: ['Page name required'],
              exitCode: 1,
              outputFormat: 'error',
              outputStructure: 'page-error'
            }
          }
        }
      ]
    });

    const context = {
      commandType: 'page'
    };

    const result = await pageOutputWorkflowEngine.executeWorkflow('page-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test JSON output format validation', async () => {
    const jsonOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    jsonOutputWorkflowEngine.defineWorkflow('json-output-validation', {
      name: 'JSON Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-json',
            name: 'Validate Template List JSON',
            command: 'webkit template list --json',
            expectedOutput: ['{', '}', 'templates'],
            validation: {
              contains: ['{', '}'],
              exitCode: 0,
              outputFormat: 'json',
              outputStructure: 'template-list-json'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-info-json',
            name: 'Validate Template Info JSON',
            command: 'webkit template info base --json',
            expectedOutput: ['{', '}', 'name', 'version'],
            validation: {
              contains: ['name', 'version'],
              exitCode: 0,
              outputFormat: 'json',
              outputStructure: 'template-info-json'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-version-json',
            name: 'Validate Version JSON',
            command: 'webkit version --json',
            expectedOutput: ['{', '}', 'version'],
            validation: {
              contains: ['version'],
              exitCode: 0,
              outputFormat: 'json',
              outputStructure: 'version-json'
            }
          }
        }
      ]
    });

    const context = {
      outputFormat: 'json'
    };

    const result = await jsonOutputWorkflowEngine.executeWorkflow('json-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test verbose output format validation', async () => {
    const verboseOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    verboseOutputWorkflowEngine.defineWorkflow('verbose-output-validation', {
      name: 'Verbose Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-verbose',
            name: 'Validate Template List Verbose',
            command: 'webkit template list --verbose',
            expectedOutput: ['Available templates:', 'Description:', 'Version:'],
            validation: {
              contains: ['Description:', 'Version:'],
              exitCode: 0,
              outputFormat: 'verbose',
              outputStructure: 'template-list-verbose'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-info-verbose',
            name: 'Validate Template Info Verbose',
            command: 'webkit template info base --verbose',
            expectedOutput: ['Template:', 'Description:', 'Version:', 'Dependencies:'],
            validation: {
              contains: ['Dependencies:'],
              exitCode: 0,
              outputFormat: 'verbose',
              outputStructure: 'template-info-verbose'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-help-verbose',
            name: 'Validate Help Verbose',
            command: 'webkit help --verbose',
            expectedOutput: ['Usage:', 'Commands:', 'Options:', 'Examples:'],
            validation: {
              contains: ['Examples:'],
              exitCode: 0,
              outputFormat: 'verbose',
              outputStructure: 'help-verbose'
            }
          }
        }
      ]
    });

    const context = {
      outputFormat: 'verbose'
    };

    const result = await verboseOutputWorkflowEngine.executeWorkflow('verbose-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test error output format validation', async () => {
    const errorOutputWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    errorOutputWorkflowEngine.defineWorkflow('error-output-validation', {
      name: 'Error Output Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-init-error-output',
            name: 'Validate Init Error Output',
            command: 'webkit init "" --template base',
            expectedOutput: ['Project name required'],
            validation: {
              contains: ['Project name required'],
              exitCode: 1,
              outputFormat: 'error',
              outputStructure: 'init-error'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-error-output',
            name: 'Validate Template Error Output',
            command: 'webkit init test-project --template nonexistent',
            expectedOutput: ['Template not found'],
            validation: {
              contains: ['Template not found'],
              exitCode: 1,
              outputFormat: 'error',
              outputStructure: 'template-error'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-error-output',
            name: 'Validate Module Error Output',
            command: 'webkit module add nonexistent --project nonexistent-project',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 1,
              outputFormat: 'error',
              outputStructure: 'module-error'
            }
          }
        }
      ]
    });

    const context = {
      outputFormat: 'error'
    };

    const result = await errorOutputWorkflowEngine.executeWorkflow('error-output-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });
});