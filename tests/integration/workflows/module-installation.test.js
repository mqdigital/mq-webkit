/**
 * Module Installation Workflow Tests
 * Tests multi-command workflows for module installation and management
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Module Installation Workflow', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define module installation workflow
    workflowEngine.defineWorkflow('module-installation', {
      name: 'Module Installation Workflow',
      description: 'Complete module installation from listing to verification',
      timeout: 600000,
      stopOnFailure: true,
      tags: ['module-installation', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-base-project',
            name: 'Create Base Project',
            command: 'webkit init module-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'module-test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'list-available-modules',
            name: 'List Available Modules',
            command: 'webkit module list',
            expectedOutput: ['Available modules:', 'blog'],
            validation: {
              contains: ['Available modules:', 'blog'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module',
            name: 'Add Blog Module',
            command: 'webkit module add blog --project module-test-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Module Dependencies',
            command: 'cd module-test-project && npm install',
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
            id: 'validate-module-structure',
            name: 'Validate Module Structure',
            command: 'cd module-test-project && find src -name "*.svelte" | grep blog',
            expectedOutput: ['blog'],
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-with-module',
            name: 'Build Project with Module',
            command: 'cd module-test-project && npm run build',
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

  it('should install blog module successfully with all steps', async () => {
    const context = {
      projectName: 'module-test-project',
      module: 'blog',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('module-installation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should handle invalid module names gracefully', async () => {
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('invalid-module-installation', {
      name: 'Invalid Module Installation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-project-for-invalid-module',
            name: 'Create Project for Invalid Module Test',
            command: 'webkit init invalid-module-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'invalid-module-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-invalid-module',
            name: 'Add Invalid Module',
            command: 'webkit module add nonexistent-module --project invalid-module-project',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'invalid-module-project',
      module: 'nonexistent-module'
    };

    const result = await workflowEngineCustom.executeWorkflow('invalid-module-installation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(2);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should handle module conflicts', async () => {
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('module-conflict-handling', {
      name: 'Module Conflict Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-conflict-project',
            name: 'Create Conflict Test Project',
            command: 'webkit init conflict-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'conflict-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module-first',
            name: 'Add Blog Module First Time',
            command: 'webkit module add blog --project conflict-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module-second',
            name: 'Add Blog Module Second Time',
            command: 'webkit module add blog --project conflict-project',
            expectedOutput: ['Module already installed'],
            validation: {
              contains: ['Module already installed'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'conflict-project',
      module: 'blog',
      duplicateInstall: true
    };

    const result = await workflowEngineCustom.executeWorkflow('module-conflict-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test multiple module installation', async () => {
    const multiModuleWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    multiModuleWorkflowEngine.defineWorkflow('multiple-module-installation', {
      name: 'Multiple Module Installation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-multi-module-project',
            name: 'Create Multi-Module Project',
            command: 'webkit init multi-module-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'multi-module-project'
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'add-blog-module',
                name: 'Add Blog Module',
                command: 'webkit module add blog --project multi-module-project',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'add-contact-module',
                name: 'Add Contact Module',
                command: 'webkit module add contact --project multi-module-project',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'add-gallery-module',
                name: 'Add Gallery Module',
                command: 'webkit module add gallery --project multi-module-project',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-multi-dependencies',
            name: 'Install Multiple Module Dependencies',
            command: 'cd multi-module-project && npm install',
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
            id: 'validate-multi-modules',
            name: 'Validate Multiple Modules',
            command: 'cd multi-module-project && find src -name "*.svelte" | grep -E "(blog|contact|gallery)"',
            expectedOutput: ['blog', 'contact', 'gallery'],
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'multi-module-project',
      modules: ['blog', 'contact', 'gallery']
    };

    const result = await multiModuleWorkflowEngine.executeWorkflow('multiple-module-installation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6); // 1 init + 3 parallel + 1 install + 1 validate + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should handle module dependency conflicts', async () => {
    const conflictWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    conflictWorkflowEngine.defineWorkflow('module-dependency-conflict', {
      name: 'Module Dependency Conflict',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-dependency-project',
            name: 'Create Dependency Test Project',
            command: 'webkit init dependency-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'dependency-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'manually-conflict-dependencies',
            name: 'Manually Create Conflicting Dependencies',
            command: 'cd dependency-project && npm install --save-dev svelte@^3.0.0',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'attempt-module-add-with-conflict',
            name: 'Attempt Module Add with Conflict',
            command: 'webkit module add blog --project dependency-project',
            expectedOutput: ['Dependency conflict', 'svelte'],
            validation: {
              contains: ['conflict'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'dependency-project',
      simulateConflict: true
    };

    const result = await conflictWorkflowEngine.executeWorkflow('module-dependency-conflict', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test module removal workflow', async () => {
    const removalWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    removalWorkflowEngine.defineWorkflow('module-removal', {
      name: 'Module Removal Workflow',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-removal-project',
            name: 'Create Module Removal Test Project',
            command: 'webkit init removal-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'removal-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module',
            name: 'Add Blog Module',
            command: 'webkit module add blog --project removal-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-added',
            name: 'Validate Module Added',
            command: 'cd removal-project && find src -name "*.svelte" | grep blog',
            expectedOutput: ['blog'],
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'remove-blog-module',
            name: 'Remove Blog Module',
            command: 'webkit module remove blog --project removal-project',
            expectedOutput: ['Blog module removed successfully'],
            validation: {
              contains: ['Blog module removed successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-removed',
            name: 'Validate Module Removed',
            command: 'cd removal-project && find src -name "*.svelte" | grep blog || echo "Module not found"',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'removal-project',
      module: 'blog',
      testRemoval: true
    };

    const result = await removalWorkflowEngine.executeWorkflow('module-removal', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test module update workflow', async () => {
    const updateWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    updateWorkflowEngine.defineWorkflow('module-update', {
      name: 'Module Update Workflow',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-update-project',
            name: 'Create Module Update Test Project',
            command: 'webkit init update-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'update-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module',
            name: 'Add Blog Module',
            command: 'webkit module add blog --project update-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'update-blog-module',
            name: 'Update Blog Module',
            command: 'webkit module update blog --project update-project',
            expectedOutput: ['Blog module updated successfully'],
            validation: {
              contains: ['Blog module updated successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-update-worked',
            name: 'Validate Update Worked',
            command: 'cd update-project && npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'update-project',
      module: 'blog',
      testUpdate: true
    };

    const result = await updateWorkflowEngine.executeWorkflow('module-update', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should handle network failures during module installation', async () => {
    const networkWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    networkWorkflowEngine.defineWorkflow('module-network-failure', {
      name: 'Module Network Failure',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-network-project',
            name: 'Create Network Test Project',
            command: 'webkit init network-module-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'network-module-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'simulate-network-failure',
            name: 'Simulate Network Failure',
            command: 'cd network-module-project && npm config set registry https://nonexistent-registry.com',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'attempt-module-add-with-network-failure',
            name: 'Attempt Module Add with Network Failure',
            command: 'webkit module add blog --project network-module-project',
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
            command: 'cd network-module-project && npm config set registry https://registry.npmjs.org',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'network-module-project',
      simulateFailure: true
    };

    const result = await networkWorkflowEngine.executeWorkflow('module-network-failure', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });
});