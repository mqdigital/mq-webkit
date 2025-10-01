/**
 * Error Handling Validation Tests
 * Tests comprehensive error handling for all CLI commands and edge cases
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Error Handling Validation', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define error handling validation workflow
    workflowEngine.defineWorkflow('error-handling-validation', {
      name: 'Error Handling Validation Workflow',
      description: 'Comprehensive error handling validation for all CLI commands',
      timeout: 600000,
      stopOnFailure: false,
      tags: ['validation', 'error-handling', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-file-not-found-error',
            name: 'Validate File Not Found Error',
            command: 'webkit init non-existent-dir/project --template base',
            expectedOutput: ['Directory not found', 'Parent directory does not exist'],
            validation: {
              contains: ['Directory not found'],
              exitCode: 1,
              errorType: 'file-not-found'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-permission-error',
            name: 'Validate Permission Error',
            command: 'webkit init /root/test-project --template base',
            expectedOutput: ['Permission denied'],
            validation: {
              contains: ['Permission denied'],
              exitCode: 1,
              errorType: 'permission'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-not-found-error',
            name: 'Validate Template Not Found Error',
            command: 'webkit init test-project --template nonexistent-template',
            expectedOutput: ['Template not found'],
            validation: {
              contains: ['Template not found'],
              exitCode: 1,
              errorType: 'template-not-found'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-project-exists-error',
            name: 'Validate Project Exists Error',
            command: 'mkdir existing-project && webkit init existing-project --template base',
            expectedOutput: ['Directory already exists'],
            validation: {
              contains: ['Directory already exists'],
              exitCode: 1,
              errorType: 'project-exists'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-network-error',
            name: 'Validate Network Error',
            command: 'webkit init network-test --template base && cd network-test && npm config set registry https://nonexistent-registry.com && npm install',
            expectedOutput: ['ERR', 'network'],
            validation: {
              contains: ['ERR'],
              exitCode: 1,
              errorType: 'network'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-dependency-conflict-error',
            name: 'Validate Dependency Conflict Error',
            command: 'webkit init conflict-test --template base && cd conflict-test && npm install --save-dev svelte@^3.0.0 && webkit module add blog --project conflict-test',
            expectedOutput: ['Dependency conflict'],
            validation: {
              contains: ['conflict'],
              exitCode: 1,
              errorType: 'dependency-conflict'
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

  it('should validate all error handling scenarios successfully', async () => {
    const context = {
      validationType: 'error-handling',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('error-handling-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should test file system error handling', async () => {
    const fileSystemWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    fileSystemWorkflowEngine.defineWorkflow('file-system-error-handling', {
      name: 'File System Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-nonexistent-directory',
            name: 'Test Nonexistent Directory',
            command: 'webkit init nonexistent/path/project --template base',
            expectedOutput: ['Directory not found'],
            validation: {
              contains: ['Directory not found'],
              exitCode: 1,
              errorType: 'file-not-found'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-readonly-directory',
            name: 'Test Read-only Directory',
            command: 'mkdir readonly-dir && chmod 444 readonly-dir && webkit init readonly-dir/project --template base',
            expectedOutput: ['Permission denied'],
            validation: {
              contains: ['Permission denied'],
              exitCode: 1,
              errorType: 'permission'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-path-characters',
            name: 'Test Invalid Path Characters',
            command: 'webkit init "project*name" --template base',
            expectedOutput: ['Invalid project name'],
            validation: {
              contains: ['Invalid project name'],
              exitCode: 1,
              errorType: 'invalid-input'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'file-system'
    };

    const result = await fileSystemWorkflowEngine.executeWorkflow('file-system-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template error handling', async () => {
    const templateWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    templateWorkflowEngine.defineWorkflow('template-error-handling', {
      name: 'Template Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-nonexistent-template',
            name: 'Test Nonexistent Template',
            command: 'webkit init template-error-test --template nonexistent-template',
            expectedOutput: ['Template not found'],
            validation: {
              contains: ['Template not found'],
              exitCode: 1,
              errorType: 'template-not-found'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-corrupted-template',
            name: 'Test Corrupted Template',
            command: 'webkit init corrupt-template-test --template base && cd corrupt-template-test && rm package.json && webkit init corrupt-template-test --template base --force',
            expectedOutput: ['Template files corrupted'],
            validation: {
              contains: ['corrupted'],
              exitCode: 1,
              errorType: 'template-corrupted'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-template-version-conflict',
            name: 'Test Template Version Conflict',
            command: 'webkit init version-conflict-test --template base --version 999.999.999',
            expectedOutput: ['Template version not found'],
            validation: {
              contains: ['version not found'],
              exitCode: 1,
              errorType: 'version-conflict'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'template'
    };

    const result = await templateWorkflowEngine.executeWorkflow('template-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test module error handling', async () => {
    const moduleWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    moduleWorkflowEngine.defineWorkflow('module-error-handling', {
      name: 'Module Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-module-test-project',
            name: 'Create Module Test Project',
            command: 'webkit init module-error-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'module-error-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-nonexistent-module',
            name: 'Test Nonexistent Module',
            command: 'webkit module add nonexistent-module --project module-error-test',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 1,
              errorType: 'module-not-found'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-module-dependency-conflict',
            name: 'Test Module Dependency Conflict',
            command: 'cd module-error-test && npm install --save-dev svelte@^3.0.0 && webkit module add blog --project module-error-test',
            expectedOutput: ['Dependency conflict'],
            validation: {
              contains: ['conflict'],
              exitCode: 1,
              errorType: 'dependency-conflict'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-module-already-installed',
            name: 'Test Module Already Installed',
            command: 'webkit module add blog --project module-error-test && webkit module add blog --project module-error-test',
            expectedOutput: ['Module already installed'],
            validation: {
              contains: ['already installed'],
              exitCode: 1,
              errorType: 'module-exists'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'module'
    };

    const result = await moduleWorkflowEngine.executeWorkflow('module-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page error handling', async () => {
    const pageWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    pageWorkflowEngine.defineWorkflow('page-error-handling', {
      name: 'Page Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-page-test-project',
            name: 'Create Page Test Project',
            command: 'webkit init page-error-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'page-error-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-empty-page-name',
            name: 'Test Empty Page Name',
            command: 'webkit page create "" --project page-error-test',
            expectedOutput: ['Page name required'],
            validation: {
              contains: ['Page name required'],
              exitCode: 1,
              errorType: 'invalid-input'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-page-already-exists',
            name: 'Test Page Already Exists',
            command: 'webkit page create home --project page-error-test && webkit page create home --project page-error-test',
            expectedOutput: ['Page already exists'],
            validation: {
              contains: ['Page already exists'],
              exitCode: 1,
              errorType: 'page-exists'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-page-name',
            name: 'Test Invalid Page Name',
            command: 'webkit page create "page@name" --project page-error-test',
            expectedOutput: ['Invalid page name'],
            validation: {
              contains: ['Invalid page name'],
              exitCode: 1,
              errorType: 'invalid-input'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'page'
    };

    const result = await pageWorkflowEngine.executeWorkflow('page-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test network error handling', async () => {
    const networkWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    networkWorkflowEngine.defineWorkflow('network-error-handling', {
      name: 'Network Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-network-test-project',
            name: 'Create Network Test Project',
            command: 'webkit init network-error-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'network-error-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'simulate-network-failure',
            name: 'Simulate Network Failure',
            command: 'cd network-error-test && npm config set registry https://nonexistent-registry.com',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-install-network-failure',
            name: 'Test Install Network Failure',
            command: 'cd network-error-test && npm install',
            expectedOutput: ['ERR', 'network'],
            validation: {
              contains: ['ERR'],
              exitCode: 1,
              errorType: 'network'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-module-install-network-failure',
            name: 'Test Module Install Network Failure',
            command: 'webkit module add blog --project network-error-test',
            expectedOutput: ['ERR', 'network'],
            validation: {
              contains: ['ERR'],
              exitCode: 1,
              errorType: 'network'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'network'
    };

    const result = await networkWorkflowEngine.executeWorkflow('network-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test configuration error handling', async () => {
    const configWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    configWorkflowEngine.defineWorkflow('configuration-error-handling', {
      name: 'Configuration Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-invalid-config-format',
            name: 'Test Invalid Config Format',
            command: 'webkit init config-error-test --template base --config invalid-format',
            expectedOutput: ['Invalid configuration format'],
            validation: {
              contains: ['Invalid configuration format'],
              exitCode: 1,
              errorType: 'invalid-config'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-missing-config-value',
            name: 'Test Missing Config Value',
            command: 'webkit init config-error-test --template base --config name=""',
            expectedOutput: ['Configuration value cannot be empty'],
            validation: {
              contains: ['Configuration value cannot be empty'],
              exitCode: 1,
              errorType: 'invalid-config'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-corrupted-config-file',
            name: 'Test Corrupted Config File',
            command: 'webkit init config-error-test --template base && cd config-error-test && echo "{ invalid: json }" > package.json && webkit page create test --project config-error-test',
            expectedOutput: ['Failed to parse'],
            validation: {
              contains: ['Failed to parse'],
              exitCode: 1,
              errorType: 'config-corrupted'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'configuration'
    };

    const result = await configWorkflowEngine.executeWorkflow('configuration-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test resource error handling', async () => {
    const resourceWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    resourceWorkflowEngine.defineWorkflow('resource-error-handling', {
      name: 'Resource Error Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-disk-space-error',
            name: 'Test Disk Space Error',
            command: 'dd if=/dev/zero of=large-file.tmp bs=1M count=1000 && webkit init disk-space-test --template base',
            expectedOutput: ['Insufficient disk space'],
            validation: {
              contains: ['disk space'],
              exitCode: 1,
              errorType: 'resource'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-memory-error',
            name: 'Test Memory Error',
            command: 'webkit init memory-test --template base && cd memory-test && node --max-old-space-size=1 node_modules/.bin/vite build',
            expectedOutput: ['JavaScript heap out of memory'],
            validation: {
              contains: ['heap out of memory'],
              exitCode: 1,
              errorType: 'resource'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-process-limit-error',
            name: 'Test Process Limit Error',
            command: 'ulimit -u 10 && webkit init process-limit-test --template base',
            expectedOutput: ['Process limit reached'],
            validation: {
              contains: ['Process limit'],
              exitCode: 1,
              errorType: 'resource'
            }
          }
        }
      ]
    });

    const context = {
      errorType: 'resource'
    };

    const result = await resourceWorkflowEngine.executeWorkflow('resource-error-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  }
});