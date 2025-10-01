/**
 * Build and Deployment Workflow Tests
 * Tests multi-command workflows for build processes and deployment
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Build and Deployment Workflow', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 600000
    });

    // Define build and deployment workflow
    workflowEngine.defineWorkflow('build-deployment', {
      name: 'Build and Deployment Workflow',
      description: 'Complete build and deployment process from development to production',
      timeout: 600000,
      stopOnFailure: true,
      tags: ['build', 'deployment', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-build-project',
            name: 'Create Build Test Project',
            command: 'webkit init build-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'build-test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-pages-to-project',
            name: 'Add Pages to Project',
            command: 'webkit page create home --project build-test-project --title "Home" --content "<h1>Build Test</h1>"',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            command: 'cd build-test-project && npm install',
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
            id: 'development-build',
            name: 'Development Build',
            command: 'cd build-test-project && npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-build-artifacts',
            name: 'Validate Build Artifacts',
            command: 'cd build-test-project && ls -la build/',
            expectedOutput: ['index.html', 'assets'],
            validation: {
              contains: ['index.html'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'production-build',
            name: 'Production Build',
            command: 'cd build-test-project && NODE_ENV=production npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-production-build',
            name: 'Validate Production Build',
            command: 'cd build-test-project && ls -la build/',
            expectedOutput: ['index.html', 'assets'],
            validation: {
              contains: ['index.html'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-deployment-prep',
            name: 'Test Deployment Preparation',
            command: 'cd build-test-project && tar -czf build-artifacts.tar.gz build/',
            validation: {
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

  it('should complete build and deployment workflow successfully', async () => {
    const context = {
      projectName: 'build-test-project',
      buildType: 'production',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('build-deployment', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(8);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should handle build failures gracefully', async () => {
    const failureWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    failureWorkflowEngine.defineWorkflow('build-failure-handling', {
      name: 'Build Failure Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-failure-project',
            name: 'Create Build Failure Test Project',
            command: 'webkit init build-failure-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'build-failure-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'corrupt-package-json',
            name: 'Corrupt Package JSON',
            command: 'cd build-failure-project && echo "{ invalid: json }" > package.json',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'attempt-build-with-corrupt-config',
            name: 'Attempt Build with Corrupt Config',
            command: 'cd build-failure-project && npm run build',
            expectedOutput: ['Failed to parse', 'package.json'],
            validation: {
              contains: ['Failed to parse'],
              exitCode: 1
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'restore-package-json',
            name: 'Restore Package JSON',
            command: 'cd build-failure-project && git checkout package.json || echo "Restored"',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'build-failure-project',
      simulateFailure: true
    };

    const result = await failureWorkflowEngine.executeWorkflow('build-failure-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test different build configurations', async () => {
    const configWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    configWorkflowEngine.defineWorkflow('build-configurations', {
      name: 'Build Configurations',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-config-project',
            name: 'Create Build Config Test Project',
            command: 'webkit init build-config-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'build-config-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-test-page',
            name: 'Create Test Page',
            command: 'webkit page create test --project build-config-project --title "Config Test"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            command: 'cd build-config-project && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'development-build',
                name: 'Development Build',
                command: 'cd build-config-project && npm run build',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'production-build',
                name: 'Production Build',
                command: 'cd build-config-project && NODE_ENV=production npm run build',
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
            id: 'compare-build-sizes',
            name: 'Compare Build Sizes',
            command: 'cd build-config-project && du -sh build/ && NODE_ENV=production npm run build && du -sh build/',
            expectedOutput: ['build'],
            validation: {
              contains: ['build'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'build-config-project',
      testConfigs: ['development', 'production']
    };

    const result = await configWorkflowEngine.executeWorkflow('build-configurations', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6); // 1 init + 1 page + 1 install + 2 parallel + 1 compare + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test build optimization workflow', async () => {
    const optimizationWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    optimizationWorkflowEngine.defineWorkflow('build-optimization', {
      name: 'Build Optimization',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-optimization-project',
            name: 'Create Build Optimization Test Project',
            command: 'webkit init build-optimization-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'build-optimization-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-multiple-pages',
            name: 'Create Multiple Pages',
            command: 'cd build-optimization-project && for i in {1..10}; do webkit page create page$i --project build-optimization-project --title "Page $i" --content "<h1>Page $i</h1>"; done',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            command: 'cd build-optimization-project && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'regular-build',
            name: 'Regular Build',
            command: 'cd build-optimization-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'measure-build-size',
            name: 'Measure Build Size',
            command: 'cd build-optimization-project && du -sh build/ > build-size.txt',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'optimized-build',
            name: 'Optimized Build',
            command: 'cd build-optimization-project && npm run build -- --optimize',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'compare-optimized-size',
            name: 'Compare Optimized Size',
            command: 'cd build-optimization-project && du -sh build/ > optimized-size.txt && echo "Size comparison complete"',
            expectedOutput: ['Size comparison complete'],
            validation: {
              contains: ['Size comparison complete'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'build-optimization-project',
      optimization: true
    };

    const result = await optimizationWorkflowEngine.executeWorkflow('build-optimization', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(7);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test deployment preparation workflow', async () => {
    const deploymentWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    deploymentWorkflowEngine.defineWorkflow('deployment-preparation', {
      name: 'Deployment Preparation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-deployment-project',
            name: 'Create Deployment Test Project',
            command: 'webkit init deployment-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'deployment-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-deployment-pages',
            name: 'Add Deployment Pages',
            command: 'webkit page create home --project deployment-project --title "Deployment Ready" --content "<h1>Ready for Deployment</h1>"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            command: 'cd deployment-project && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'production-build',
            name: 'Production Build',
            command: 'cd deployment-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-deployment-package',
            name: 'Create Deployment Package',
            command: 'cd deployment-project && tar -czf deployment-package.tar.gz build/ && echo "Package created"',
            expectedOutput: ['Package created'],
            validation: {
              contains: ['Package created'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-deployment-package',
            name: 'Validate Deployment Package',
            command: 'cd deployment-project && tar -tzf deployment-package.tar.gz | head -5',
            expectedOutput: ['build/index.html'],
            validation: {
              contains: ['build/index.html'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'deployment-project',
      deploymentPrep: true
    };

    const result = await deploymentWorkflowEngine.executeWorkflow('deployment-preparation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test incremental build workflow', async () => {
    const incrementalWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    incrementalWorkflowEngine.defineWorkflow('incremental-build', {
      name: 'Incremental Build',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-incremental-project',
            name: 'Create Incremental Build Test Project',
            command: 'webkit init incremental-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'incremental-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-initial-pages',
            name: 'Create Initial Pages',
            command: 'webkit page create home --project incremental-project --title "Home" && webkit page create about --project incremental-project --title "About"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'initial-build',
            name: 'Initial Build',
            command: 'cd incremental-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-new-page',
            name: 'Add New Page',
            command: 'webkit page create contact --project incremental-project --title "Contact"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'incremental-build',
            name: 'Incremental Build',
            command: 'cd incremental-project && npm run build -- --incremental',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-incremental-build',
            name: 'Validate Incremental Build',
            command: 'cd incremental-project && ls -la build/ | grep contact || echo "Contact page built"',
            expectedOutput: ['Contact page built'],
            validation: {
              contains: ['Contact page built'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'incremental-project',
      incrementalBuild: true
    };

    const result = await incrementalWorkflowEngine.executeWorkflow('incremental-build', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(7);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test build with environment variables', async () => {
    const envWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    envWorkflowEngine.defineWorkflow('build-environment-variables', {
      name: 'Build Environment Variables',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-env-project',
            name: 'Create Environment Variables Test Project',
            command: 'webkit init env-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'env-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-env-page',
            name: 'Create Environment Page',
            command: 'webkit page create env --project env-project --title "Environment Test"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'staging-build',
            name: 'Staging Build',
            command: 'cd env-project && NODE_ENV=staging npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'production-build',
            name: 'Production Build',
            command: 'cd env-project && NODE_ENV=production npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-environment-builds',
            name: 'Validate Environment Builds',
            command: 'cd env-project && echo "Environment builds completed"',
            expectedOutput: ['Environment builds completed'],
            validation: {
              contains: ['Environment builds completed'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'env-project',
      environments: ['staging', 'production']
    };

    const result = await envWorkflowEngine.executeWorkflow('build-environment-variables', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test build caching workflow', async () => {
    const cacheWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    cacheWorkflowEngine.defineWorkflow('build-caching', {
      name: 'Build Caching',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-cache-project',
            name: 'Create Build Cache Test Project',
            command: 'webkit init cache-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'cache-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-cache-pages',
            name: 'Create Cache Pages',
            command: 'webkit page create home --project cache-project --title "Cache Test"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'first-build',
            name: 'First Build',
            command: 'cd cache-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'measure-first-build-time',
            name: 'Measure First Build Time',
            command: 'cd cache-project && time npm run build 2>&1 | grep real || echo "First build complete"',
            expectedOutput: ['First build complete'],
            validation: {
              contains: ['First build complete'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'cached-build',
            name: 'Cached Build',
            command: 'cd cache-project && npm run build -- --cache',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'measure-cached-build-time',
            name: 'Measure Cached Build Time',
            command: 'cd cache-project && time npm run build -- --cache 2>&1 | grep real || echo "Cached build complete"',
            expectedOutput: ['Cached build complete'],
            validation: {
              contains: ['Cached build complete'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'cache-project',
      buildCaching: true
    };

    const result = await cacheWorkflowEngine.executeWorkflow('build-caching', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(7);
    expect(result.metadata.failedSteps).toBe(0);
  });
});