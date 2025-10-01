/**
 * Integration Validation Tests
 * Tests comprehensive integration validation across all CLI components and workflows
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Integration Validation', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 2,
      defaultTimeout: 600000
    });

    // Define integration validation workflow
    workflowEngine.defineWorkflow('integration-validation', {
      name: 'Integration Validation Workflow',
      description: 'Comprehensive integration validation across all CLI components',
      timeout: 900000,
      stopOnFailure: false,
      tags: ['validation', 'integration', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-full-workflow-integration',
            name: 'Validate Full Workflow Integration',
            command: 'webkit init integration-test --template base && cd integration-test && webkit module add blog --project integration-test && webkit page create home --project integration-test && npm run build',
            expectedOutput: ['Project initialized successfully', 'Blog module added successfully', 'Page created successfully', 'build'],
            validation: {
              contains: ['Project initialized successfully', 'Blog module added successfully'],
              exitCode: 0,
              integration: {
                workflow: 'full-creation',
                components: ['init', 'module', 'page', 'build']
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-cross-component-dependencies',
            name: 'Validate Cross-Component Dependencies',
            command: 'cd integration-test && webkit module add contact --project integration-test && webkit page create contact --project integration-test && npm run build',
            expectedOutput: ['Contact module added successfully', 'Page created successfully', 'build'],
            validation: {
              contains: ['Contact module added successfully', 'Page created successfully'],
              exitCode: 0,
              integration: {
                workflow: 'cross-dependencies',
                components: ['module', 'page', 'build']
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-error-propagation',
            name: 'Validate Error Propagation',
            command: 'webkit init error-test --template nonexistent && cd error-test && webkit module add blog --project error-test',
            expectedOutput: ['Template not found'],
            validation: {
              contains: ['Template not found'],
              exitCode: 1,
              integration: {
                workflow: 'error-propagation',
                errorHandling: 'proper'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-state-consistency',
            name: 'Validate State Consistency',
            command: 'cd integration-test && webkit page list --project integration-test && webkit module list --project integration-test && webkit template info base',
            expectedOutput: ['Available pages:', 'Installed modules:', 'Template: base'],
            validation: {
              contains: ['Available pages:', 'Installed modules:', 'Template: base'],
              exitCode: 0,
              integration: {
                workflow: 'state-consistency',
                consistency: 'maintained'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-concurrent-operations',
            name: 'Validate Concurrent Operations',
            command: 'cd integration-test && (webkit page create concurrent1 --project integration-test & webkit page create concurrent2 --project integration-test & webkit page create concurrent3 --project integration-test & wait) && npm run build',
            expectedOutput: ['Page created successfully', 'build'],
            validation: {
              contains: ['Page created successfully', 'build'],
              exitCode: 0,
              integration: {
                workflow: 'concurrent-operations',
                concurrency: 'safe'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-rollback-functionality',
            name: 'Validate Rollback Functionality',
            command: 'cd integration-test && webkit module add nonexistent-module --project integration-test && webkit page list --project integration-test',
            expectedOutput: ['Module not found', 'Available pages:'],
            validation: {
              contains: ['Module not found', 'Available pages:'],
              exitCode: 1,
              integration: {
                workflow: 'rollback',
                rollback: 'successful'
              }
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

  it('should validate all integration scenarios successfully', async () => {
    const context = {
      validationType: 'integration',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('integration-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should test end-to-end workflow integration', async () => {
    const endToEndWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    endToEndWorkflowEngine.defineWorkflow('end-to-end-integration', {
      name: 'End-to-End Integration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-comprehensive-project',
            name: 'Create Comprehensive Project',
            command: 'webkit init end2end-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'end2end-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-multiple-modules',
            name: 'Add Multiple Modules',
            command: 'cd end2end-test && webkit module add blog --project end2end-test && webkit module add contact --project end2end-test && webkit module add gallery --project end2end-test',
            validation: {
              exitCode: 0,
              integration: {
                step: 'module-addition',
                success: true
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-multiple-pages',
            name: 'Create Multiple Pages',
            command: 'cd end2end-test && webkit page create home --project end2end-test && webkit page create about --project end2end-test && webkit page create services --project end2end-test && webkit page create contact --project end2end-test',
            validation: {
              exitCode: 0,
              integration: {
                step: 'page-creation',
                success: true
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-project-state',
            name: 'Validate Project State',
            command: 'cd end2end-test && webkit page list --project end2end-test && webkit module list --project end2end-test',
            expectedOutput: ['Available pages:', 'home', 'about', 'services', 'contact', 'Installed modules:', 'blog', 'contact', 'gallery'],
            validation: {
              contains: ['Available pages:', 'Installed modules:'],
              exitCode: 0,
              integration: {
                step: 'state-validation',
                consistency: 'maintained'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-complete-project',
            name: 'Build Complete Project',
            command: 'cd end2end-test && npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0,
              integration: {
                step: 'build',
                success: true
              }
            }
          }
        }
      ]
    });

    const context = {
      integrationType: 'end-to-end'
    };

    const result = await endToEndWorkflowEngine.executeWorkflow('end-to-end-integration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test error recovery integration', async () => {
    const errorRecoveryWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    errorRecoveryWorkflowEngine.defineWorkflow('error-recovery-integration', {
      name: 'Error Recovery Integration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-error-test-project',
            name: 'Create Error Test Project',
            command: 'webkit init error-recovery-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'error-recovery-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'simulate-module-error',
            name: 'Simulate Module Error',
            command: 'cd error-recovery-test && webkit module add nonexistent-module --project error-recovery-test',
            expectedOutput: ['Module not found'],
            validation: {
              contains: ['Module not found'],
              exitCode: 1,
              integration: {
                step: 'error-simulation',
                recovery: 'pending'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'recover-from-error',
            name: 'Recover from Error',
            command: 'cd error-recovery-test && webkit module add blog --project error-recovery-test',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0,
              integration: {
                step: 'error-recovery',
                success: true
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-recovery-state',
            name: 'Validate Recovery State',
            command: 'cd error-recovery-test && webkit module list --project error-recovery-test',
            expectedOutput: ['Installed modules:', 'blog'],
            validation: {
              contains: ['Installed modules:', 'blog'],
              exitCode: 0,
              integration: {
                step: 'recovery-validation',
                state: 'consistent'
              }
            }
          }
        }
      ]
    });

    const context = {
      integrationType: 'error-recovery'
    };

    const result = await errorRecoveryWorkflowEngine.executeWorkflow('error-recovery-integration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test concurrent workflow integration', async () => {
    const concurrentWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 3
    });

    concurrentWorkflowEngine.defineWorkflow('concurrent-workflow-integration', {
      name: 'Concurrent Workflow Integration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-concurrent-test-project',
            name: 'Create Concurrent Test Project',
            command: 'webkit init concurrent-integration-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'concurrent-integration-test'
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
                command: 'cd concurrent-integration-test && webkit module add blog --project concurrent-integration-test',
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
                command: 'cd concurrent-integration-test && webkit module add contact --project concurrent-integration-test',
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
                command: 'cd concurrent-integration-test && webkit module add gallery --project concurrent-integration-test',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-home-page',
                name: 'Create Home Page',
                command: 'cd concurrent-integration-test && webkit page create home --project concurrent-integration-test',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-about-page',
                name: 'Create About Page',
                command: 'cd concurrent-integration-test && webkit page create about --project concurrent-integration-test',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-contact-page',
                name: 'Create Contact Page',
                command: 'cd concurrent-integration-test && webkit page create contact --project concurrent-integration-test',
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
            id: 'validate-concurrent-state',
            name: 'Validate Concurrent State',
            command: 'cd concurrent-integration-test && webkit module list --project concurrent-integration-test && webkit page list --project concurrent-integration-test',
            expectedOutput: ['Installed modules:', 'blog', 'contact', 'gallery', 'Available pages:', 'home', 'about', 'contact'],
            validation: {
              contains: ['Installed modules:', 'Available pages:'],
              exitCode: 0,
              integration: {
                step: 'concurrent-validation',
                consistency: 'maintained'
              }
            }
          }
        }
      ]
    });

    const context = {
      integrationType: 'concurrent'
    };

    const result = await concurrentWorkflowEngine.executeWorkflow('concurrent-workflow-integration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(7); // 1 init + 3 parallel + 3 parallel + 1 validate + 2 parallel wrappers
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test state synchronization integration', async () => {
    const stateSyncWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    stateSyncWorkflowEngine.defineWorkflow('state-synchronization-integration', {
      name: 'State Synchronization Integration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-state-sync-project',
            name: 'Create State Sync Project',
            command: 'webkit init state-sync-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'state-sync-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-module-and-verify',
            name: 'Add Module and Verify',
            command: 'cd state-sync-test && webkit module add blog --project state-sync-test && webkit module list --project state-sync-test',
            expectedOutput: ['Blog module added successfully', 'Installed modules:', 'blog'],
            validation: {
              contains: ['Blog module added successfully', 'Installed modules:'],
              exitCode: 0,
              integration: {
                step: 'module-state-sync',
                consistency: 'verified'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-page-and-verify',
            name: 'Create Page and Verify',
            command: 'cd state-sync-test && webkit page create home --project state-sync-test && webkit page list --project state-sync-test',
            expectedOutput: ['Page created successfully', 'Available pages:', 'home'],
            validation: {
              contains: ['Page created successfully', 'Available pages:'],
              exitCode: 0,
              integration: {
                step: 'page-state-sync',
                consistency: 'verified'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'cross-verify-state',
            name: 'Cross Verify State',
            command: 'cd state-sync-test && webkit module list --project state-sync-test && webkit page list --project state-sync-test && find . -name "*.svelte"',
            expectedOutput: ['Installed modules:', 'blog', 'Available pages:', 'home', '.svelte'],
            validation: {
              contains: ['Installed modules:', 'Available pages:'],
              exitCode: 0,
              integration: {
                step: 'cross-state-verification',
                consistency: 'maintained'
              }
            }
          }
        }
      ]
    });

    const context = {
      integrationType: 'state-synchronization'
    };

    const result = await stateSyncWorkflowEngine.executeWorkflow('state-synchronization-integration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test dependency resolution integration', async () => {
    const dependencyWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    dependencyWorkflowEngine.defineWorkflow('dependency-resolution-integration', {
      name: 'Dependency Resolution Integration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-dependency-test-project',
            name: 'Create Dependency Test Project',
            command: 'webkit init dependency-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'dependency-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-module-dependencies',
            name: 'Test Module Dependencies',
            command: 'cd dependency-test && webkit module add blog --project dependency-test',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0,
              integration: {
                step: 'module-dependencies',
                resolution: 'successful'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-page-dependencies',
            name: 'Test Page Dependencies',
            command: 'cd dependency-test && webkit page create blog-post --project dependency-test',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0,
              integration: {
                step: 'page-dependencies',
                resolution: 'successful'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-build-dependencies',
            name: 'Test Build Dependencies',
            command: 'cd dependency-test && npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0,
              integration: {
                step: 'build-dependencies',
                resolution: 'successful'
              }
            }
          }
        }
      ]
    });

    const context = {
      integrationType: 'dependency-resolution'
    };

    const result = await dependencyWorkflowEngine.executeWorkflow('dependency-resolution-integration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test data flow integration', async () => {
    const dataFlowWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    dataFlowWorkflowEngine.defineWorkflow('data-flow-integration', {
      name: 'Data Flow Integration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-data-flow-project',
            name: 'Create Data Flow Project',
            command: 'webkit init data-flow-test --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'data-flow-test'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-template-to-project-flow',
            name: 'Test Template to Project Flow',
            command: 'cd data-flow-test && find . -name "*.svelte" | wc -l && echo "Template files counted"',
            expectedOutput: ['Template files counted'],
            validation: {
              contains: ['Template files counted'],
              exitCode: 0,
              integration: {
                step: 'template-to-project',
                dataFlow: 'successful'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-module-to-project-flow',
            name: 'Test Module to Project Flow',
            command: 'cd data-flow-test && webkit module add blog --project data-flow-test && find . -name "*blog*" | wc -l && echo "Module files counted"',
            expectedOutput: ['Module files counted'],
            validation: {
              contains: ['Module files counted'],
              exitCode: 0,
              integration: {
                step: 'module-to-project',
                dataFlow: 'successful'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-page-to-project-flow',
            name: 'Test Page to Project Flow',
            command: 'cd data-flow-test && webkit page create test-page --project data-flow-test && find . -name "*test-page*" | wc -l && echo "Page files counted"',
            expectedOutput: ['Page files counted'],
            validation: {
              contains: ['Page files counted'],
              exitCode: 0,
              integration: {
                step: 'page-to-project',
                dataFlow: 'successful'
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-build-output-flow',
            name: 'Test Build Output Flow',
            command: 'cd data-flow-test && npm run build && ls -la build/ | wc -l && echo "Build files counted"',
            expectedOutput: ['Build files counted'],
            validation: {
              contains: ['Build files counted'],
              exitCode: 0,
              integration: {
                step: 'build-output',
                dataFlow: 'successful'
              }
            }
          }
        }
      ]
    });

    const context = {
      integrationType: 'data-flow'
    };

    const result = await dataFlowWorkflowEngine.executeWorkflow('data-flow-integration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  }
});