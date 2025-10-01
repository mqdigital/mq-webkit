/**
 * Performance Validation Tests
 * Tests comprehensive performance validation for all CLI commands and operations
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Performance Validation', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 2,
      defaultTimeout: 600000
    });

    // Define performance validation workflow
    workflowEngine.defineWorkflow('performance-validation', {
      name: 'Performance Validation Workflow',
      description: 'Comprehensive performance validation for all CLI commands',
      timeout: 900000,
      stopOnFailure: false,
      tags: ['validation', 'performance', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'validate-command-response-time',
            name: 'Validate Command Response Time',
            command: 'time webkit help',
            expectedOutput: ['Usage:', 'Commands:'],
            validation: {
              contains: ['Usage:'],
              exitCode: 0,
              performance: {
                maxResponseTime: 2000 // 2 seconds max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-list-performance',
            name: 'Validate Template List Performance',
            command: 'time webkit template list',
            expectedOutput: ['Available templates:'],
            validation: {
              contains: ['Available templates:'],
              exitCode: 0,
              performance: {
                maxResponseTime: 1000 // 1 second max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-project-init-performance',
            name: 'Validate Project Init Performance',
            command: 'time webkit init perf-test-project --template base',
            expectedOutput: ['Project initialized successfully'],
            validation: {
              contains: ['Project initialized successfully'],
              exitCode: 0,
              performance: {
                maxResponseTime: 10000 // 10 seconds max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-module-add-performance',
            name: 'Validate Module Add Performance',
            command: 'cd perf-test-project && time webkit module add blog --project perf-test-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0,
              performance: {
                maxResponseTime: 5000 // 5 seconds max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-create-performance',
            name: 'Validate Page Create Performance',
            command: 'cd perf-test-project && time webkit page create performance-test --project perf-test-project',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0,
              performance: {
                maxResponseTime: 3000 // 3 seconds max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-build-performance',
            name: 'Validate Build Performance',
            command: 'cd perf-test-project && time npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0,
              performance: {
                maxResponseTime: 30000 // 30 seconds max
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

  it('should validate all performance scenarios successfully', async () => {
    const context = {
      validationType: 'performance',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('performance-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should test command startup performance', async () => {
    const startupWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    startupWorkflowEngine.defineWorkflow('command-startup-performance', {
      name: 'Command Startup Performance',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'test-help-command-startup',
            name: 'Test Help Command Startup',
            command: 'time webkit help',
            expectedOutput: ['Usage:'],
            validation: {
              contains: ['Usage:'],
              exitCode: 0,
              performance: {
                maxStartupTime: 500, // 0.5 seconds max
                maxMemoryUsage: 50 * 1024 * 1024 // 50MB max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-version-command-startup',
            name: 'Test Version Command Startup',
            command: 'time webkit version',
            expectedOutput: ['webkit'],
            validation: {
              contains: ['webkit'],
              exitCode: 0,
              performance: {
                maxStartupTime: 300, // 0.3 seconds max
                maxMemoryUsage: 30 * 1024 * 1024 // 30MB max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-template-list-startup',
            name: 'Test Template List Startup',
            command: 'time webkit template list',
            expectedOutput: ['Available templates:'],
            validation: {
              contains: ['Available templates:'],
              exitCode: 0,
              performance: {
                maxStartupTime: 800, // 0.8 seconds max
                maxMemoryUsage: 60 * 1024 * 1024 // 60MB max
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'startup'
    };

    const result = await startupWorkflowEngine.executeWorkflow('command-startup-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test memory usage performance', async () => {
    const memoryWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    memoryWorkflowEngine.defineWorkflow('memory-usage-performance', {
      name: 'Memory Usage Performance',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-memory-test-project',
            name: 'Create Memory Test Project',
            command: 'webkit init memory-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'memory-test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-cli-memory-usage',
            name: 'Test CLI Memory Usage',
            command: 'cd memory-test-project && /usr/bin/time -v webkit help 2>&1 | grep "Maximum resident set size"',
            expectedOutput: ['Maximum resident set size'],
            validation: {
              contains: ['Maximum resident set size'],
              exitCode: 0,
              performance: {
                maxMemoryUsage: 100 * 1024 * 1024 // 100MB max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-build-memory-usage',
            name: 'Test Build Memory Usage',
            command: 'cd memory-test-project && /usr/bin/time -v npm run build 2>&1 | grep "Maximum resident set size"',
            expectedOutput: ['Maximum resident set size'],
            validation: {
              contains: ['Maximum resident set size'],
              exitCode: 0,
              performance: {
                maxMemoryUsage: 1024 * 1024 * 1024 // 1GB max
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'memory'
    };

    const result = await memoryWorkflowEngine.executeWorkflow('memory-usage-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test concurrent operations performance', async () => {
    const concurrentWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 3
    });

    concurrentWorkflowEngine.defineWorkflow('concurrent-operations-performance', {
      name: 'Concurrent Operations Performance',
      steps: [
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-concurrent-project-1',
                name: 'Create Concurrent Project 1',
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
                id: 'create-concurrent-project-2',
                name: 'Create Concurrent Project 2',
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
                id: 'create-concurrent-project-3',
                name: 'Create Concurrent Project 3',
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
            id: 'measure-concurrent-performance',
            name: 'Measure Concurrent Performance',
            command: 'ls -la | grep concurrent-project | wc -l && echo "Concurrent projects created"',
            expectedOutput: ['Concurrent projects created'],
            validation: {
              contains: ['Concurrent projects created'],
              exitCode: 0,
              performance: {
                maxConcurrentTime: 15000 // 15 seconds max for all 3 projects
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'concurrent'
    };

    const result = await concurrentWorkflowEngine.executeWorkflow('concurrent-operations-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5); // 3 parallel + 1 measure + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test large project performance', async () => {
    const largeProjectWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    largeProjectWorkflowEngine.defineWorkflow('large-project-performance', {
      name: 'Large Project Performance',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-large-project',
            name: 'Create Large Project',
            command: 'webkit init large-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'large-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-multiple-pages',
            name: 'Create Multiple Pages',
            command: 'cd large-project && for i in {1..20}; do webkit page create page$i --project large-project --title "Page $i" --content "<h1>Page $i</h1>"; done',
            validation: {
              exitCode: 0,
              performance: {
                maxBatchTime: 30000 // 30 seconds max for all pages
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-multiple-modules',
            name: 'Add Multiple Modules',
            command: 'cd large-project && webkit module add blog --project large-project && webkit module add contact --project large-project && webkit module add gallery --project large-project',
            validation: {
              exitCode: 0,
              performance: {
                maxModuleInstallTime: 15000 // 15 seconds max for all modules
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-large-project',
            name: 'Build Large Project',
            command: 'cd large-project && time npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0,
              performance: {
                maxBuildTime: 60000 // 60 seconds max for large project
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'large-project'
    };

    const result = await largeProjectWorkflowEngine.executeWorkflow('large-project-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test disk I/O performance', async () => {
    const diskIOWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    diskIOWorkflowEngine.defineWorkflow('disk-io-performance', {
      name: 'Disk I/O Performance',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-disk-io-project',
            name: 'Create Disk I/O Project',
            command: 'webkit init disk-io-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'disk-io-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-file-creation-performance',
            name: 'Test File Creation Performance',
            command: 'cd disk-io-project && time webkit page create disk-test --project disk-io-project',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0,
              performance: {
                maxFileCreationTime: 2000 // 2 seconds max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-file-read-performance',
            name: 'Test File Read Performance',
            command: 'cd disk-io-project && time webkit page list --project disk-io-project',
            expectedOutput: ['Available pages:'],
            validation: {
              contains: ['Available pages:'],
              exitCode: 0,
              performance: {
                maxFileReadTime: 1000 // 1 second max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-directory-operations-performance',
            name: 'Test Directory Operations Performance',
            command: 'cd disk-io-project && time find . -name "*.svelte" | wc -l',
            expectedOutput: ['svelte'],
            validation: {
              exitCode: 0,
              performance: {
                maxDirectoryScanTime: 5000 // 5 seconds max
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'disk-io'
    };

    const result = await diskIOWorkflowEngine.executeWorkflow('disk-io-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test network I/O performance', async () => {
    const networkIOWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    networkIOWorkflowEngine.defineWorkflow('network-io-performance', {
      name: 'Network I/O Performance',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-network-io-project',
            name: 'Create Network I/O Project',
            command: 'webkit init network-io-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'network-io-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-dependency-download-performance',
            name: 'Test Dependency Download Performance',
            command: 'cd network-io-project && time npm install',
            expectedOutput: ['added', 'packages'],
            validation: {
              contains: ['added'],
              exitCode: 0,
              performance: {
                maxDownloadTime: 30000 // 30 seconds max
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-module-download-performance',
            name: 'Test Module Download Performance',
            command: 'cd network-io-project && time webkit module add blog --project network-io-project',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0,
              performance: {
                maxModuleDownloadTime: 10000 // 10 seconds max
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'network-io'
    };

    const result = await networkIOWorkflowEngine.executeWorkflow('network-io-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test cpu performance under load', async () => {
    const cpuWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentConcurrentWorkflows: 1
    });

    cpuWorkflowEngine.defineWorkflow('cpu-performance', {
      name: 'CPU Performance Under Load',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-cpu-test-project',
            name: 'Create CPU Test Project',
            command: 'webkit init cpu-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'cpu-test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-heavy-workload',
            name: 'Create Heavy Workload',
            command: 'cd cpu-test-project && for i in {1..50}; do webkit page create heavy-page$i --project cpu-test-project --title "Heavy Page $i" --content "<h1>Heavy Content $i</h1><div>\$(seq 1 1000 | sed \'s/^/Line /\')</div>"; done',
            validation: {
              exitCode: 0,
              performance: {
                maxCpuTime: 60000 // 60 seconds max for heavy workload
              }
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-under-cpu-load',
            name: 'Build Under CPU Load',
            command: 'cd cpu-test-project && time npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0,
              performance: {
                maxCpuBuildTime: 120000 // 2 minutes max under load
              }
            }
          }
        }
      ]
    });

    const context = {
      performanceType: 'cpu'
    };

    const result = await cpuWorkflowEngine.executeWorkflow('cpu-performance', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  }
});