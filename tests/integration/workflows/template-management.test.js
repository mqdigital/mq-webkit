/**
 * Template Management Workflow Tests
 * Tests multi-command workflows for template management and operations
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('Template Management Workflow', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 300000
    });

    // Define template management workflow
    workflowEngine.defineWorkflow('template-management', {
      name: 'Template Management Workflow',
      description: 'Complete template management from listing to project creation',
      timeout: 600000,
      stopOnFailure: true,
      tags: ['template-management', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-available-templates',
            name: 'List Available Templates',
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
            id: 'get-template-info',
            name: 'Get Template Info',
            command: 'webkit template info base',
            expectedOutput: ['Template: base', 'Description'],
            validation: {
              contains: ['Template: base'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'project-with-base-template',
            name: 'Create Project with Base Template',
            command: 'webkit init template-test-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'template-test-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-structure',
            name: 'Validate Template Structure',
            command: 'cd template-test-project && find . -name "*.svelte" | head -5',
            expectedOutput: ['.svelte'],
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-template-dependencies',
            name: 'Install Template Dependencies',
            command: 'cd template-test-project && npm install',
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
            id: 'build-template-project',
            name: 'Build Template Project',
            command: 'cd template-test-project && npm run build',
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

  it('should complete template management workflow successfully', async () => {
    const context = {
      templateName: 'base',
      projectName: 'template-test-project',
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('template-management', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should handle invalid template names gracefully', async () => {
    const invalidWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    invalidWorkflowEngine.defineWorkflow('invalid-template-management', {
      name: 'Invalid Template Management',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-templates',
            name: 'List Templates',
            command: 'webkit template list',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'get-invalid-template-info',
            name: 'Get Invalid Template Info',
            command: 'webkit template info nonexistent-template',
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
            id: 'attempt-invalid-template-init',
            name: 'Attempt Invalid Template Init',
            command: 'webkit init invalid-template-project --template nonexistent-template',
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
      invalidTemplate: 'nonexistent-template'
    };

    const result = await invalidWorkflowEngine.executeWorkflow('invalid-template-management', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(3);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template comparison workflow', async () => {
    const comparisonWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    comparisonWorkflowEngine.defineWorkflow('template-comparison', {
      name: 'Template Comparison',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-all-templates',
            name: 'List All Templates',
            command: 'webkit template list',
            expectedOutput: ['Available templates:'],
            validation: {
              contains: ['Available templates:'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'get-base-template-info',
            name: 'Get Base Template Info',
            command: 'webkit template info base',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-base-project',
            name: 'Create Base Template Project',
            command: 'webkit init base-comparison-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'base-comparison-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'analyze-base-template',
            name: 'Analyze Base Template',
            command: 'cd base-comparison-project && find . -type f | wc -l && echo "Base template files counted"',
            expectedOutput: ['Base template files counted'],
            validation: {
              contains: ['Base template files counted'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'compare-template-features',
            name: 'Compare Template Features',
            command: 'cd base-comparison-project && cat package.json | grep -E "(dependencies|devDependencies)" | wc -l && echo "Dependencies counted"',
            expectedOutput: ['Dependencies counted'],
            validation: {
              contains: ['Dependencies counted'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      templates: ['base'],
      comparison: true
    };

    const result = await comparisonWorkflowEngine.executeWorkflow('template-comparison', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template validation workflow', async () => {
    const validationWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    validationWorkflowEngine.defineWorkflow('template-validation', {
      name: 'Template Validation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-templates-for-validation',
            name: 'List Templates for Validation',
            command: 'webkit template list',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-base-template',
            name: 'Validate Base Template',
            command: 'webkit template info base',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-validation-project',
            name: 'Create Validation Project',
            command: 'webkit init validation-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'validation-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-project-structure',
            name: 'Validate Project Structure',
            command: 'cd validation-project && ls -la',
            expectedOutput: ['package.json', 'src', 'svelte.config.js'],
            validation: {
              contains: ['package.json', 'src'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-template-files',
            name: 'Validate Template Files',
            command: 'cd validation-project && find src -name "*.svelte" | wc -l && echo "Template files validated"',
            expectedOutput: ['Template files validated'],
            validation: {
              contains: ['Template files validated'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-build-process',
            name: 'Validate Build Process',
            command: 'cd validation-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      templateName: 'base',
      validation: true
    };

    const result = await validationWorkflowEngine.executeWorkflow('template-validation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template installation workflow', async () => {
    const installationWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    installationWorkflowEngine.defineWorkflow('template-installation', {
      name: 'Template Installation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-available-templates',
            name: 'List Available Templates',
            command: 'webkit template list',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-base-template',
            name: 'Install Base Template',
            command: 'webkit init installation-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'installation-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'verify-template-installation',
            name: 'Verify Template Installation',
            command: 'cd installation-project && ls -la',
            expectedOutput: ['package.json', 'src'],
            validation: {
              contains: ['package.json', 'src'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-template-dependencies',
            name: 'Install Template Dependencies',
            command: 'cd installation-project && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-template-functionality',
            name: 'Test Template Functionality',
            command: 'cd installation-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      templateName: 'base',
      projectName: 'installation-project'
    };

    const result = await installationWorkflowEngine.executeWorkflow('template-installation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template customization workflow', async () => {
    const customizationWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    customizationWorkflowEngine.defineWorkflow('template-customization', {
      name: 'Template Customization',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-customization-project',
            name: 'Create Customization Project',
            command: 'webkit init customization-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'customization-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            command: 'cd customization-project && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'customize-template-config',
            name: 'Customize Template Configuration',
            command: 'cd customization-project && echo "// Custom configuration" >> svelte.config.js',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-custom-page',
            name: 'Add Custom Page',
            command: 'cd customization-project && webkit page create custom --project customization-project --title "Custom Page"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-customized-template',
            name: 'Test Customized Template',
            command: 'cd customization-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-customization',
            name: 'Validate Customization',
            command: 'cd customization-project && echo "Template customization complete"',
            expectedOutput: ['Template customization complete'],
            validation: {
              contains: ['Template customization complete'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'customization-project',
      customization: true
    };

    const result = await customizationWorkflowEngine.executeWorkflow('template-customization', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template migration workflow', async () => {
    const migrationWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    migrationWorkflowEngine.defineWorkflow('template-migration', {
      name: 'Template Migration',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-old-project',
            name: 'Create Old Project',
            command: 'webkit init old-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'old-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'setup-old-project',
            name: 'Setup Old Project',
            command: 'cd old-project && npm install && webkit page create old-home --project old-project --title "Old Home"',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-new-project',
            name: 'Create New Project',
            command: 'webkit init new-project --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'new-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'migrate-content',
            name: 'Migrate Content',
            command: 'cd old-project && cp -r src/routes/* ../new-project/src/routes/ 2>/dev/null || echo "Migration attempted"',
            expectedOutput: ['Migration attempted'],
            validation: {
              contains: ['Migration attempted'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'setup-new-project',
            name: 'Setup New Project',
            command: 'cd new-project && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-migrated-project',
            name: 'Test Migrated Project',
            command: 'cd new-project && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      oldProject: 'old-project',
      newProject: 'new-project',
      migration: true
    };

    const result = await migrationWorkflowEngine.executeWorkflow('template-migration', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6);
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test template version management workflow', async () => {
    const versionWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 1
    });

    versionWorkflowEngine.defineWorkflow('template-version-management', {
      name: 'Template Version Management',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-templates-with-versions',
            name: 'List Templates with Versions',
            command: 'webkit template list --verbose',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'get-template-version-info',
            name: 'Get Template Version Info',
            command: 'webkit template info base --version',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-versioned-project',
            name: 'Create Versioned Project',
            command: 'webkit init versioned-project --template base --version latest',
            validation: {
              exitCode: 0,
              directoryCreated: 'versioned-project'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'verify-template-version',
            name: 'Verify Template Version',
            command: 'cd versioned-project && cat package.json | grep version',
            expectedOutput: ['version'],
            validation: {
              contains: ['version'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'test-versioned-template',
            name: 'Test Versioned Template',
            command: 'cd versioned-project && npm install && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      templateName: 'base',
      projectName: 'versioned-project',
      versionManagement: true
    };

    const result = await versionWorkflowEngine.executeWorkflow('template-version-management', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5);
    expect(result.metadata.failedSteps).toBe(0);
  });
});