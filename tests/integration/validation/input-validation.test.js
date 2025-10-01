/**
 * Input Validation Tests
 * Tests comprehensive input validation for all CLI commands and parameters
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Input Validation', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define input validation workflow
    workflowEngine.defineWorkflow('input-validation', {
      name: 'Input Validation Workflow',
      description: 'Comprehensive input validation for all CLI commands',
      timeout: 600000,
      stopOnFailure: false,
      tags: ['validation', 'input', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-help-command-inputs',
            name: 'Validate Help Command Inputs',
            command: 'webkit help --invalid-flag',
            expectedOutput: ['Unknown option', '--invalid-flag'],
            validation: {
              contains: ['Unknown option'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-inputs',
            name: 'Validate Template List Inputs',
            command: 'webkit template list --invalid-option',
            expectedOutput: ['Unknown option', '--invalid-option'],
            validation: {
              contains: ['Unknown option'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-init-command-project-name',
            name: 'Validate Init Command Project Name',
            command: 'webkit init "" --template base',
            expectedOutput: ['Project name required'],
            validation: {
              contains: ['Project name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-init-command-template-name',
            name: 'Validate Init Command Template Name',
            command: 'webkit init test-project --template ""',
            expectedOutput: ['Template name required'],
            validation: {
              contains: ['Template name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-command-module-name',
            name: 'Validate Module Command Module Name',
            command: 'webkit module add "" --project test-project',
            expectedOutput: ['Module name required'],
            validation: {
              contains: ['Module name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-command-page-name',
            name: 'Validate Page Command Page Name',
            command: 'webkit page create "" --project test-project',
            expectedOutput: ['Page name required'],
            validation: {
              contains: ['Page name required'],
              exitCode: 1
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

  it('should validate all input scenarios successfully', async () => {
    const context = {
      validationType: 'input',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('input-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should test project name validation patterns', async () => {
    const projectNameWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    projectNameWorkflowEngine.defineWorkflow('project-name-validation', {
      name: 'Project Name Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-empty-project-name',
            name: 'Test Empty Project Name',
            command: 'webkit init "" --template base',
            expectedOutput: ['Project name required'],
            validation: {
              contains: ['Project name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-chars-project-name',
            name: 'Test Invalid Chars Project Name',
            command: 'webkit init "project@name" --template base',
            expectedOutput: ['Invalid project name'],
            validation: {
              contains: ['Invalid project name'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-reserved-project-name',
            name: 'Test Reserved Project Name',
            command: 'webkit init "node_modules" --template base',
            expectedOutput: ['Reserved project name'],
            validation: {
              contains: ['Reserved project name'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-too-long-project-name',
            name: 'Test Too Long Project Name',
            command: 'webkit init "this-is-a-very-long-project-name-that-exceeds-the-maximum-allowed-length-for-project-names" --template base',
            expectedOutput: ['Project name too long'],
            validation: {
              contains: ['Project name too long'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-valid-project-name',
            name: 'Test Valid Project Name',
            command: 'webkit init "valid-project-name" --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'valid-project-name'
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'project-name'
    };

    const result = await projectNameWorkflowEngine.executeWorkflow('project-name-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template name validation', async () => {
    const templateNameWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    templateNameWorkflowEngine.defineWorkflow('template-name-validation', {
      name: 'Template Name Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-empty-template-name',
            name: 'Test Empty Template Name',
            command: 'webkit init test-project --template ""',
            expectedOutput: ['Template name required'],
            validation: {
              contains: ['Template name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-nonexistent-template-name',
            name: 'Test Nonexistent Template Name',
            command: 'webkit init test-project --template nonexistent-template',
            expectedOutput: ['Template not found'],
            validation: {
              contains: ['Template not found'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-valid-template-name',
            name: 'Test Valid Template Name',
            command: 'webkit init template-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'template-test-project'
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'template-name'
    };

    const result = await templateNameWorkflowEngine.executeWorkflow('template-name-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test module name validation', async () => {
    const moduleNameWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    moduleNameWorkflowEngine.defineWorkflow('module-name-validation', {
      name: 'Module Name Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-module-test-project',
            name: 'Create Module Test Project',
            command: 'webkit init module-validation-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'module-validation-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-empty-module-name',
            name: 'Test Empty Module Name',
            command: 'webkit module add "" --project module-validation-project',
            expectedOutput: ['Module name required'],
            validation: {
              contains: ['Module name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-nonexistent-module-name',
            name: 'Test Nonexistent Module Name',
            command: 'webkit module add nonexistent-module --project module-validation-project',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-valid-module-name',
            name: 'Test Valid Module Name',
            command: 'webkit module add blog --project module-validation-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'module-name'
    };

    const result = await moduleNameWorkflowEngine.executeWorkflow('module-name-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page name validation', async () => {
    const pageNameWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    pageNameWorkflowEngine.defineWorkflow('page-name-validation', {
      name: 'Page Name Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-page-test-project',
            name: 'Create Page Test Project',
            command: 'webkit init page-validation-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'page-validation-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-empty-page-name',
            name: 'Test Empty Page Name',
            command: 'webkit page create "" --project page-validation-project',
            expectedOutput: ['Page name required'],
            validation: {
              contains: ['Page name required'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-chars-page-name',
            name: 'Test Invalid Chars Page Name',
            command: 'webkit page create "page@name" --project page-validation-project',
            expectedOutput: ['Invalid page name'],
            validation: {
              contains: ['Invalid page name'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-reserved-page-name',
            name: 'Test Reserved Page Name',
            command: 'webkit page create "layout" --project page-validation-project',
            expectedOutput: ['Reserved page name'],
            validation: {
              contains: ['Reserved page name'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-valid-page-name',
            name: 'Test Valid Page Name',
            command: 'webkit page create test-page --project page-validation-project',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'page-name'
    };

    const result = await pageNameWorkflowEngine.executeWorkflow('page-name-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test flag validation', async () => {
    const flagWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    flagWorkflowEngine.defineWorkflow('flag-validation', {
      name: 'Flag Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-help-flag',
            name: 'Test Invalid Help Flag',
            command: 'webkit help --invalid-flag',
            expectedOutput: ['Unknown option'],
            validation: {
              contains: ['Unknown option'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-template-flag',
            name: 'Test Invalid Template Flag',
            command: 'webkit template list --invalid-flag',
            expectedOutput: ['Unknown option'],
            validation: {
              contains: ['Unknown option'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-init-flag',
            name: 'Test Invalid Init Flag',
            command: 'webkit init test-project --template base --invalid-flag',
            expectedOutput: ['Unknown option'],
            validation: {
              contains: ['Unknown option'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-valid-help-flag',
            name: 'Test Valid Help Flag',
            command: 'webkit help --verbose',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'flags'
    };

    const result = await flagWorkflowEngine.executeWorkflow('flag-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test path validation', async () => {
    const pathWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    pathWorkflowEngine.defineWorkflow('path-validation', {
      name: 'Path Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-project-path',
            name: 'Test Invalid Project Path',
            command: 'webkit init "/invalid/path/test-project" --template base',
            expectedOutput: ['Invalid path'],
            validation: {
              contains: ['Invalid path'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-relative-path-validation',
            name: 'Test Relative Path Validation',
            command: 'webkit init "../test-project" --template base',
            expectedOutput: ['Relative paths not allowed'],
            validation: {
              contains: ['Relative paths not allowed'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-system-path-validation',
            name: 'Test System Path Validation',
            command: 'webkit init "/etc/test-project" --template base',
            expectedOutput: ['System path not allowed'],
            validation: {
              contains: ['System path not allowed'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'paths'
    };

    const result = await pathWorkflowEngine.executeWorkflow('path-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test configuration validation', async () => {
    const configWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    configWorkflowEngine.defineWorkflow('configuration-validation', {
      name: 'Configuration Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-empty-config-value',
            name: 'Test Empty Config Value',
            command: 'webkit init test-project --template base --config name=""',
            expectedOutput: ['Configuration value cannot be empty'],
            validation: {
              contains: ['Configuration value cannot be empty'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-config-format',
            name: 'Test Invalid Config Format',
            command: 'webkit init test-project --template base --config invalid-format',
            expectedOutput: ['Invalid configuration format'],
            validation: {
              contains: ['Invalid configuration format'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-valid-config',
            name: 'Test Valid Config',
            command: 'webkit init config-test-project --template base --config name="Test Project"',
            validation: {
              exitCode: 0,
              directoryCreated: 'config-test-project'
            }
          }
        }
      ]
    });

    const context = {
      validationType: 'configuration'
    };

    const result = await configWorkflowEngine.executeWorkflow('configuration-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });
});