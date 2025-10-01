/**
 * Project Creation Workflow Tests
 * Tests multi-command workflows for project creation and setup
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Project Creation Workflow', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define project creation workflow
    workflowEngine.defineWorkflow('project-creation', {
      name: 'Project Creation Workflow',
      description: 'Complete project creation from template to build-ready state',
      timeout: 600000,
      stopOnFailure: true,
      tags: ['project-creation', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'template-list-check',
            name: 'Check Available Templates',
            command: 'webkit template list',
            expectedOutput: ['Available templates:', 'base'],
            validation: {
              contains: ['Available templates:', 'base'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'project-init',
            name: 'Initialize Project',
            command: 'webkit init test-project --template base',
            expectedOutput: ['Project initialized successfully'],
            validation: {
              contains: ['Project initialized successfully'],
              exitCode: 0,
              directoryCreated: 'test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'project-structure-validation',
            name: 'Validate Project Structure',
            command: 'ls -la test-project',
            expectedOutput: ['package.json', 'src', 'svelte.config.js'],
            validation: {
              contains: ['package.json', 'src', 'svelte.config.js'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'dependencies-install',
            name: 'Install Dependencies',
            command: 'cd test-project && npm install',
            expectedOutput: ['added', 'packages'],
            validation: {
              contains: ['added'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'initial-build',
            name: 'Initial Build Test',
            command: 'cd test-project && npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0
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

  it('should create project successfully with all steps', async () => {
    const context = {
      projectName: 'test-project',
      template: 'base',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('project-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should handle template selection gracefully', async () => {
    // Test with non-existent template
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('project-creation-invalid-template', {
      name: 'Project Creation with Invalid Template',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'invalid-template-init',
            name: 'Initialize with Invalid Template',
            command: 'webkit init invalid-project --template nonexistent',
            expectedOutput: ['Template not found'],
            validation: {
              contains: ['Template not found'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'invalid-project',
      template: 'nonexistent'
    };

    const result = await workflowEngineCustom.executeWorkflow('project-creation-invalid-template', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(1);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should handle existing directory conflicts', async () => {
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('project-creation-existing-dir', {
      name: 'Project Creation with Existing Directory',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-existing-dir',
            name: 'Create Existing Directory',
            command: 'mkdir existing-project',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'init-existing-dir',
            name: 'Initialize Existing Directory',
            command: 'webkit init existing-project --template base',
            expectedOutput: ['Directory already exists'],
            validation: {
              contains: ['Directory already exists'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'force-init',
            name: 'Force Initialize Existing Directory',
            command: 'webkit init existing-project --template base --force',
            expectedOutput: ['Project initialized successfully'],
            validation: {
              contains: ['Project initialized successfully'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'existing-project',
      force: true
    };

    const result = await workflowEngineCustom.executeWorkflow('project-creation-existing-dir', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should validate project dependencies and configuration', async () => {
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('project-configuration-validation', {
      name: 'Project Configuration Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'init-config-project',
            name: 'Initialize Configuration Test Project',
            command: 'webkit init config-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'config-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-package-json',
            name: 'Validate package.json Configuration',
            command: 'cd config-project && cat package.json',
            expectedOutput: ['name', 'version', 'scripts'],
            validation: {
              contains: ['name', 'version', 'scripts'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-svelte-config',
            name: 'Validate Svelte Configuration',
            command: 'cd config-project && cat svelte.config.js',
            expectedOutput: ['kit', 'adapter'],
            validation: {
              contains: ['kit', 'adapter'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-tailwind-config',
            name: 'Validate Tailwind Configuration',
            command: 'cd config-project && cat tailwind.config.js',
            expectedOutput: ['content', 'theme'],
            validation: {
              contains: ['content', 'theme'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'config-project',
      validateConfig: true
    };

    const result = await workflowEngineCustom.executeWorkflow('project-configuration-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should handle network failures during dependency installation', async () => {
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('project-creation-network-failure', {
      name: 'Project Creation with Network Failure',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'init-network-project',
            name: 'Initialize Network Test Project',
            command: 'webkit init network-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'network-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'simulate-network-failure',
            name: 'Simulate Network Failure',
            command: 'cd network-project && npm config set registry https://nonexistent-registry.com',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'attempt-install-with-failure',
            name: 'Attempt Install with Network Failure',
            command: 'cd network-project && npm install',
            expectedOutput: ['ERR', 'network'],
            validation: {
              contains: ['ERR'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'restore-network-config',
            name: 'Restore Network Configuration',
            command: 'cd network-project && npm config set registry https://registry.npmjs.org',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'network-project',
      simulateFailure: true
    };

    const result = await workflowEngineCustom.executeWorkflow('project-creation-network-failure', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test concurrent project creation', async () => {
    // Create multiple projects concurrently
    const concurrentWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 3
    });

    concurrentWorkflowEngine.defineWorkflow('concurrent-project-creation', {
      name: 'Concurrent Project Creation',
      steps: [
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-project-1',
                name: 'Create Project 1',
                command: 'webkit init concurrent-project-1 --template base',
                validation: {
                  exitCode: 0,
                  directoryCreated: 'concurrent-project-1'
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-project-2',
                name: 'Create Project 2',
                command: 'webkit init concurrent-project-2 --template base',
                validation: {
                  exitCode: 0,
                  directoryCreated: 'concurrent-project-2'
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-project-3',
                name: 'Create Project 3',
                command: 'webkit init concurrent-project-3 --template base',
                validation: {
                  exitCode: 0,
                  directoryCreated: 'concurrent-project-3'
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-projects-created',
            name: 'Validate All Projects Created',
            command: 'ls -la | grep concurrent-project',
            expectedOutput: ['concurrent-project-1', 'concurrent-project-2', 'concurrent-project-3'],
            validation: {
              contains: ['concurrent-project-1', 'concurrent-project-2', 'concurrent-project-3'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectCount: 3,
      concurrent: true
    };

    const result = await concurrentWorkflowEngine.executeWorkflow('concurrent-project-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5); // 3 parallel + 1 validation + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test project creation with custom configuration', async () => {
    const customWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    customWorkflowEngine.defineWorkflow('custom-project-creation', {
      name: 'Custom Project Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-custom-project',
            name: 'Create Custom Project',
            command: 'webkit init custom-project --template base --config name="Custom Project" --config description="A custom test project"',
            validation: {
              exitCode: 0,
              directoryCreated: 'custom-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-custom-config',
            name: 'Validate Custom Configuration',
            command: 'cd custom-project && cat package.json | grep -A 5 -B 5 "Custom Project"',
            expectedOutput: ['Custom Project', 'A custom test project'],
            validation: {
              contains: ['Custom Project'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'custom-project',
      customConfig: {
        name: 'Custom Project',
        description: 'A custom test project'
      }
    };

    const result = await customWorkflowEngine.executeWorkflow('custom-project-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(2);
    expect(result.metadata.failedSteps).toBe(0);
  });
});