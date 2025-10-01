/**
 * Page Creation Workflow Tests
 * Tests multi-command workflows for page creation and management
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Page Creation Workflow', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define page creation workflow
    workflowEngine.defineWorkflow('page-creation', {
      name: 'Page Creation Workflow',
      description: 'Complete page creation from project setup to routing',
      timeout: 600000,
      stopOnFailure: true,
      tags: ['page-creation', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-page-project',
            name: 'Create Page Test Project',
            command: 'webkit init page-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'page-test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Project Dependencies',
            command: 'cd page-test-project && npm install',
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
            id: 'create-home-page',
            name: 'Create Home Page',
            command: 'webkit page create home --project page-test-project --title "Home Page" --content "<h1>Welcome to Home</h1>"',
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
            id: 'create-about-page',
            name: 'Create About Page',
            command: 'webkit page create about --project page-test-project --title "About Us" --content "<h2>About Our Company</h2>"',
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
            id: 'create-contact-page',
            name: 'Create Contact Page',
            command: 'webkit page create contact --project page-test-project --title "Contact" --content "<h3>Get in Touch</h3><form><input type=\'text\' placeholder=\'Name\'/></form>"',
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
            id: 'validate-page-files',
            name: 'Validate Page Files Created',
            command: 'cd page-test-project && find src/routes -name "*.svelte"',
            expectedOutput: ['home.svelte', 'about.svelte', 'contact.svelte'],
            validation: {
              contains: ['home.svelte', 'about.svelte', 'contact.svelte'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-content',
            name: 'Validate Page Content',
            command: 'cd page-test-project && grep -r "Welcome to Home" src/routes/',
            expectedOutput: ['Welcome to Home'],
            validation: {
              contains: ['Welcome to Home'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-project',
            name: 'Build Project with Pages',
            command: 'cd page-test-project && npm run build',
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

  it('should create multiple pages successfully with all steps', async () => {
    const context = {
      projectName: 'page-test-project',
      pages: ['home', 'about', 'contact'],
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('page-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(8);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should handle invalid page names gracefully', async () => {
    const workflowEngineCustom = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    workflowEngineCustom.defineWorkflow('invalid-page-creation', {
      name: 'Invalid Page Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-invalid-page-project',
            name: 'Create Invalid Page Test Project',
            command: 'webkit init invalid-page-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'invalid-page-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-page-with-invalid-name',
            name: 'Create Page with Invalid Name',
            command: 'webkit page create invalid/name --project invalid-page-project',
            expectedOutput: ['Invalid page name'],
            validation: {
              contains: ['Invalid page name'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'invalid-page-project',
      invalidPageName: 'invalid/name'
    };

    const result = await workflowEngineCustom.executeWorkflow('invalid-page-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(2);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should handle page name conflicts', async () => {
    const conflictWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    conflictWorkflowEngine.defineWorkflow('page-conflict-handling', {
      name: 'Page Conflict Handling',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-conflict-project',
            name: 'Create Page Conflict Test Project',
            command: 'webkit init page-conflict-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'page-conflict-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-duplicate-page-first',
            name: 'Create Duplicate Page First Time',
            command: 'webkit page create duplicate --project page-conflict-project',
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
            id: 'create-duplicate-page-second',
            name: 'Create Duplicate Page Second Time',
            command: 'webkit page create duplicate --project page-conflict-project',
            expectedOutput: ['Page already exists'],
            validation: {
              contains: ['Page already exists'],
              exitCode: 1
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'page-conflict-project',
      duplicatePage: 'duplicate'
    };

    const result = await conflictWorkflowEngine.executeWorkflow('page-conflict-handling', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test batch page creation', async () => {
    const batchWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    batchWorkflowEngine.defineWorkflow('batch-page-creation', {
      name: 'Batch Page Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-batch-project',
            name: 'Create Batch Test Project',
            command: 'webkit init batch-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'batch-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-batch-dependencies',
            name: 'Install Batch Dependencies',
            command: 'cd batch-project && npm install',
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
                id: 'create-services-page',
                name: 'Create Services Page',
                command: 'webkit page create services --project batch-project --title "Services" --content "<h1>Our Services</h1>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-portfolio-page',
                name: 'Create Portfolio Page',
                command: 'webkit page create portfolio --project batch-project --title "Portfolio" --content "<h1>Our Work</h1>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-team-page',
                name: 'Create Team Page',
                command: 'webkit page create team --project batch-project --title "Team" --content "<h1>Our Team</h1>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-testimonials-page',
                name: 'Create Testimonials Page',
                command: 'webkit page create testimonials --project batch-project --title "Testimonials" --content "<h1>What People Say</h1>"',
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
            id: 'validate-batch-pages',
            name: 'Validate Batch Pages',
            command: 'cd batch-project && find src/routes -name "*.svelte" | grep -E "(services|portfolio|team|testimonials)"',
            expectedOutput: ['services.svelte', 'portfolio.svelte', 'team.svelte', 'testimonials.svelte'],
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-batch-project',
            name: 'Build Batch Project',
            command: 'cd batch-project && npm run build',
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
      projectName: 'batch-project',
      pages: ['services', 'portfolio', 'team', 'testimonials'],
      batchCreation: true
    };

    const result = await batchWorkflowEngine.executeWorkflow('batch-page-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(7); // 1 init + 1 install + 4 parallel + 1 validate + 1 build + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page update workflow', async () => {
    const updateWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    updateWorkflowEngine.defineWorkflow('page-update', {
      name: 'Page Update Workflow',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-update-page-project',
            name: 'Create Page Update Test Project',
            command: 'webkit init update-page-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'update-page-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-test-page',
            name: 'Create Test Page',
            command: 'webkit page create test --project update-page-project --title "Test Page" --content "<h1>Original Content</h1>"',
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
            id: 'update-test-page',
            name: 'Update Test Page',
            command: 'webkit page update test --project update-page-project --title "Updated Test Page" --content "<h1>Updated Content</h1>"',
            expectedOutput: ['Page updated successfully'],
            validation: {
              contains: ['Page updated successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-update',
            name: 'Validate Page Update',
            command: 'cd update-page-project && grep -r "Updated Content" src/routes/',
            expectedOutput: ['Updated Content'],
            validation: {
              contains: ['Updated Content'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'update-page-project',
      pageName: 'test',
      testUpdate: true
    };

    const result = await updateWorkflowEngine.executeWorkflow('page-update', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page deletion workflow', async () => {
    const deleteWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    deleteWorkflowEngine.defineWorkflow('page-deletion', {
      name: 'Page Deletion Workflow',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-delete-page-project',
            name: 'Create Page Deletion Test Project',
            command: 'webkit init delete-page-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'delete-page-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-page-to-delete',
            name: 'Create Page to Delete',
            command: 'webkit page create temporary --project delete-page-project --title "Temporary Page" --content "<h1>Will be deleted</h1>"',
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
            id: 'validate-page-exists',
            name: 'Validate Page Exists',
            command: 'cd delete-page-project && find src/routes -name "temporary.svelte"',
            expectedOutput: ['temporary.svelte'],
            validation: {
              contains: ['temporary.svelte'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'delete-page',
            name: 'Delete Page',
            command: 'webkit page delete temporary --project delete-page-project',
            expectedOutput: ['Page deleted successfully'],
            validation: {
              contains: ['Page deleted successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-page-deleted',
            name: 'Validate Page Deleted',
            command: 'cd delete-page-project && find src/routes -name "temporary.svelte" || echo "Page not found"',
            expectedOutput: ['Page not found'],
            validation: {
              contains: ['Page not found'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'delete-page-project',
      pageName: 'temporary',
      testDeletion: true
    };

    const result = await deleteWorkflowEngine.executeWorkflow('page-deletion', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page with custom layout', async () => {
    const layoutWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    layoutWorkflowEngine.defineWorkflow('page-custom-layout', {
      name: 'Page Custom Layout',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-layout-project',
            name: 'Create Layout Test Project',
            command: 'webkit init layout-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'layout-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-custom-layout',
            name: 'Create Custom Layout',
            command: 'webkit page create special --project layout-project --title "Special Page" --content "<h1>Special Content</h1>" --layout custom',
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
            id: 'validate-custom-layout',
            name: 'Validate Custom Layout',
            command: 'cd layout-project && find src -name "*.svelte" | grep -E "(special|custom)"',
            expectedOutput: ['special.svelte'],
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-layout-project',
            name: 'Build Layout Project',
            command: 'cd layout-project && npm run build',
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
      projectName: 'layout-project',
      pageName: 'special',
      customLayout: true
    };

    const result = await layoutWorkflowEngine.executeWorkflow('page-custom-layout', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test page with metadata', async () => {
    const metadataWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    metadataWorkflowEngine.defineWorkflow('page-metadata', {
      name: 'Page Metadata',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-metadata-project',
            name: 'Create Metadata Test Project',
            command: 'webkit init metadata-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'metadata-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-page-with-metadata',
            name: 'Create Page with Metadata',
            command: 'webkit page create seo --project metadata-project --title "SEO Page" --content "<h1>SEO Optimized</h1>" --meta-description="This is an SEO optimized page" --meta-keywords="seo, optimization, web"',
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
            id: 'validate-metadata',
            name: 'Validate Metadata',
            command: 'cd metadata-project && grep -r "seo, optimization, web" src/routes/',
            expectedOutput: ['seo, optimization, web'],
            validation: {
              contains: ['seo, optimization, web'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-metadata-project',
            name: 'Build Metadata Project',
            command: 'cd metadata-project && npm run build',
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
      projectName: 'metadata-project',
      pageName: 'seo',
      metadata: {
        description: 'This is an SEO optimized page',
        keywords: 'seo, optimization, web'
      }
    };

    const result = await metadataWorkflowEngine.executeWorkflow('page-metadata', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(4);
    expect(result.metadata.failedSteps).toBe(0);
  });
});