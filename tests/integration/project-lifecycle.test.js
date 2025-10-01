import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CLIIntegrationTestManager } from '../framework/validation/cli-integration.js';
import { TestEnvironmentManager } from '../framework/setup/test-environment.js';

describe('Integration: Project Creation Lifecycle', () => {
  let testManager;
  let envManager;

  beforeEach(() => {
    testManager = new CLIIntegrationTestManager();
    envManager = new TestEnvironmentManager();
  });

  afterEach(async () => {
    await testManager.cleanup();
    await envManager.cleanup();
  });

  describe('Complete Project Lifecycle', () => {
    it('should execute complete project lifecycle from creation to deployment', async () => {
      // Arrange
      const lifecycle = {
        name: 'Complete Project Lifecycle',
        projectName: 'lifecycle-test-project',
        phases: [
          {
            name: 'Initialization',
            steps: [
              {
                command: 'webkit init',
                args: ['lifecycle-test-project', '--template', 'blog'],
                expected: { exitCode: 0, contains: ['Project created successfully'] }
              },
              {
                command: 'webkit configure',
                args: ['--theme', 'custom', '--color-scheme', 'dark'],
                expected: { exitCode: 0, contains: ['Configuration updated'] }
              }
            ]
          },
          {
            name: 'Module Management',
            steps: [
              {
                command: 'webkit add',
                args: ['projects'],
                expected: { exitCode: 0, contains: ['Module added successfully'] }
              },
              {
                command: 'webkit add',
                args: ['testimonials'],
                expected: { exitCode: 0, contains: ['Module added successfully'] }
              }
            ]
          },
          {
            name: 'Content Creation',
            steps: [
              {
                command: 'webkit create',
                args: ['post', '--title', 'Welcome Post', '--category', 'news'],
                expected: { exitCode: 0, contains: ['Post created successfully'] }
              },
              {
                command: 'webkit create',
                args: ['page', '--title', 'About Us'],
                expected: { exitCode: 0, contains: ['Page created successfully'] }
              }
            ]
          },
          {
            name: 'Development',
            steps: [
              {
                command: 'webkit dev',
                args: ['--dry-run'],
                expected: { exitCode: 0, contains: ['Development server ready'] }
              }
            ]
          },
          {
            name: 'Testing',
            steps: [
              {
                command: 'webkit test',
                args: ['--unit'],
                expected: { exitCode: 0, contains: ['Unit tests passed'] }
              },
              {
                command: 'webkit test',
                args: ['--integration'],
                expected: { exitCode: 0, contains: ['Integration tests passed'] }
              }
            ]
          },
          {
            name: 'Build',
            steps: [
              {
                command: 'webkit build',
                args: ['--production', '--optimize'],
                expected: { exitCode: 0, contains: ['Build completed successfully'] }
              }
            ]
          },
          {
            name: 'Deployment',
            steps: [
              {
                command: 'webkit deploy',
                args: ['--dry-run', '--validate'],
                expected: { exitCode: 0, contains: ['Deployment validation passed'] }
              }
            ]
          }
        ]
      };

      // Act
      const result = await testManager.executeProjectLifecycle(lifecycle);

      // Assert
      expect(result.success).toBe(true);
      expect(result.phases).toHaveLength(7);
      expect(result.totalSteps).toBeGreaterThan(0);
      expect(result.executionTime).toBeGreaterThan(0);

      // Verify each phase succeeded
      result.phases.forEach(phase => {
        expect(phase.success).toBe(true);
        phase.steps.forEach(step => {
          expect(step.success).toBe(true);
        });
      });
    });
  });

  describe('Project Initialization Phase', () => {
    it('should handle various project initialization scenarios', async () => {
      // Arrange
      const initScenarios = [
        {
          name: 'Basic Blog Project',
          command: 'webkit init',
          args: ['basic-blog', '--template', 'blog'],
          expected: { exitCode: 0, contains: ['Project created'] }
        },
        {
          name: 'Portfolio with Custom Theme',
          command: 'webkit init',
          args: ['custom-portfolio', '--template', 'portfolio', '--theme', 'modern'],
          expected: { exitCode: 0, contains: ['Project created'] }
        },
        {
          name: 'Business with Configuration',
          command: 'webkit init',
          args: ['config-business', '--template', 'business', '--config', 'custom.json'],
          expected: { exitCode: 0, contains: ['Project created'] }
        }
      ];

      // Act
      const results = await Promise.all(
        initScenarios.map(scenario =>
          testManager.executeCommand(scenario.command, scenario.args)
        )
      );

      // Assert
      results.forEach((result, index) => {
        expect(result.exitCode).toBe(0);
        expect(result.output).toContain(initScenarios[index].expected.contains[0]);
      });
    });

    it('should validate project structure after initialization', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'structure-test', '--template', 'blog']);

      // Act
      const structureCheck = await testManager.executeCommand('find', ['structure-test', '-type', 'f']);
      const packageCheck = await testManager.executeCommand('cat', ['structure-test/package.json']);

      // Assert
      expect(structureCheck.exitCode).toBe(0);
      expect(packageCheck.exitCode).toBe(0);
      expect(structureCheck.output).toContain('package.json');
      expect(packageCheck.output).toContain('webkit');
    });
  });

  describe('Module Management Phase', () => {
    it('should handle complete module lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'module-lifecycle-test']);

      const moduleLifecycle = [
        {
          action: 'add',
          module: 'blog',
          expected: ['Module added successfully']
        },
        {
          action: 'add',
          module: 'projects',
          expected: ['Module added successfully']
        },
        {
          action: 'list',
          expected: ['blog', 'projects']
        },
        {
          action: 'remove',
          module: 'projects',
          expected: ['Module removed successfully']
        },
        {
          action: 'list',
          expected: ['blog']
        }
      ];

      // Act
      const results = [];
      for (const step of moduleLifecycle) {
        let result;
        if (step.action === 'add') {
          result = await testManager.executeCommand('webkit', ['add', step.module], {
            cwd: './module-lifecycle-test'
          });
        } else if (step.action === 'remove') {
          result = await testManager.executeCommand('webkit', ['remove', step.module], {
            cwd: './module-lifecycle-test'
          });
        } else if (step.action === 'list') {
          result = await testManager.executeCommand('webkit', ['list', 'modules'], {
            cwd: './module-lifecycle-test'
          });
        }
        results.push(result);
      }

      // Assert
      moduleLifecycle.forEach((step, index) => {
        expect(results[index].exitCode).toBe(0);
        step.expected.forEach(expected => {
          expect(results[index].output).toContain(expected);
        });
      });
    });

    it('should handle module dependencies and conflicts', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'dependency-test']);

      // Act
      const conflictResult = await testManager.executeCommand('webkit', ['add', 'conflicting-module'], {
        cwd: './dependency-test'
      });
      const dependencyResult = await testManager.executeCommand('webkit', ['add', 'dependent-module'], {
        cwd: './dependency-test'
      });

      // Assert
      expect(conflictResult.exitCode).toBe(1);
      expect(conflictResult.output).toContain('Conflict detected');
      expect(dependencyResult.exitCode).toBe(0);
      expect(dependencyResult.output).toContain('Dependencies resolved');
    });
  });

  describe('Content Management Phase', () => {
    it('should handle complete content lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'content-lifecycle-test', '--template', 'blog']);
      await testManager.executeCommand('webkit', ['add', 'projects'], {
        cwd: './content-lifecycle-test'
      });

      const contentLifecycle = [
        {
          action: 'create',
          type: 'post',
          args: ['--title', 'First Post', '--category', 'news'],
          expected: ['Post created successfully']
        },
        {
          action: 'create',
          type: 'page',
          args: ['--title', 'About Page'],
          expected: ['Page created successfully']
        },
        {
          action: 'list',
          args: [],
          expected: ['First Post', 'About Page']
        },
        {
          action: 'edit',
          type: 'post',
          args: ['First Post', '--title', 'Updated Post'],
          expected: ['Post updated successfully']
        },
        {
          action: 'validate',
          args: [],
          expected: ['Content validation passed']
        }
      ];

      // Act
      const results = [];
      for (const step of contentLifecycle) {
        let result;
        if (step.action === 'create') {
          result = await testManager.executeCommand('webkit', ['create', step.type, ...step.args], {
            cwd: './content-lifecycle-test'
          });
        } else if (step.action === 'list') {
          result = await testManager.executeCommand('webkit', ['list', 'content', ...step.args], {
            cwd: './content-lifecycle-test'
          });
        } else if (step.action === 'edit') {
          result = await testManager.executeCommand('webkit', ['edit', step.type, ...step.args], {
            cwd: './content-lifecycle-test'
          });
        } else if (step.action === 'validate') {
          result = await testManager.executeCommand('webkit', ['validate', 'content', ...step.args], {
            cwd: './content-lifecycle-test'
          });
        }
        results.push(result);
      }

      // Assert
      contentLifecycle.forEach((step, index) => {
        expect(results[index].exitCode).toBe(0);
        step.expected.forEach(expected => {
          expect(results[index].output).toContain(expected);
        });
      });
    });

    it('should handle content validation and error recovery', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'validation-test', '--template', 'blog']);

      // Act
      const invalidResult = await testManager.executeCommand('webkit', ['create', 'post', '--title', ''], {
        cwd: './validation-test'
      });
      const validResult = await testManager.executeCommand('webkit', ['create', 'post', '--title', 'Valid Post', '--content', 'Valid content'], {
        cwd: './validation-test'
      });
      const validationResult = await testManager.executeCommand('webkit', ['validate', 'content'], {
        cwd: './validation-test'
      });

      // Assert
      expect(invalidResult.exitCode).toBe(1);
      expect(invalidResult.output).toContain('Validation failed');
      expect(validResult.exitCode).toBe(0);
      expect(validResult.output).toContain('Post created successfully');
      expect(validationResult.exitCode).toBe(0);
      expect(validationResult.output).toContain('Content validation passed');
    });
  });

  describe('Development Phase', () => {
    it('should handle development server lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'dev-lifecycle-test', '--template', 'blog']);

      // Act
      const devStartResult = await testManager.executeCommand('webkit', ['dev', '--dry-run'], {
        cwd: './dev-lifecycle-test'
      });
      const devCheckResult = await testManager.executeCommand('webkit', ['dev', '--check'], {
        cwd: './dev-lifecycle-test'
      });

      // Assert
      expect(devStartResult.exitCode).toBe(0);
      expect(devStartResult.output).toContain('Development server ready');
      expect(devCheckResult.exitCode).toBe(0);
      expect(devCheckResult.output).toContain('Development server configuration valid');
    });

    it('should handle development hot-reloading and changes', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'hot-reload-test', '--template', 'blog']);

      // Act
      const hotReloadResult = await testManager.executeCommand('webkit', ['dev', '--hot-reload', '--dry-run'], {
        cwd: './hot-reload-test'
      });
      const fileChangeResult = await testManager.executeCommand('webkit', ['dev', '--simulate-change'], {
        cwd: './hot-reload-test'
      });

      // Assert
      expect(hotReloadResult.exitCode).toBe(0);
      expect(hotReloadResult.output).toContain('Hot reload enabled');
      expect(fileChangeResult.exitCode).toBe(0);
      expect(fileChangeResult.output).toContain('Change detected and processed');
    });
  });

  describe('Testing Phase', () => {
    it('should handle complete testing lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'testing-lifecycle-test', '--template', 'blog']);

      // Act
      const unitTestResult = await testManager.executeCommand('webkit', ['test', '--unit'], {
        cwd: './testing-lifecycle-test'
      });
      const integrationTestResult = await testManager.executeCommand('webkit', ['test', '--integration'], {
        cwd: './testing-lifecycle-test'
      });
      const e2eTestResult = await testManager.executeCommand('webkit', ['test', '--e2e'], {
        cwd: './testing-lifecycle-test'
      });
      const coverageResult = await testManager.executeCommand('webkit', ['test', '--coverage'], {
        cwd: './testing-lifecycle-test'
      });

      // Assert
      expect(unitTestResult.exitCode).toBe(0);
      expect(unitTestResult.output).toContain('Unit tests passed');
      expect(integrationTestResult.exitCode).toBe(0);
      expect(integrationTestResult.output).toContain('Integration tests passed');
      expect(e2eTestResult.exitCode).toBe(0);
      expect(e2eTestResult.output).toContain('E2E tests passed');
      expect(coverageResult.exitCode).toBe(0);
      expect(coverageResult.output).toContain('Coverage report generated');
    });

    it('should handle test failures and debugging', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'debug-test', '--template', 'blog']);

      // Act
      const failingTestResult = await testManager.executeCommand('webkit', ['test', '--failing-test'], {
        cwd: './debug-test'
      });
      const debugResult = await testManager.executeCommand('webkit', ['test', '--debug', '--failing-test'], {
        cwd: './debug-test'
      });
      const fixResult = await testManager.executeCommand('webkit', ['test', '--fix', '--failing-test'], {
        cwd: './debug-test'
      });

      // Assert
      expect(failingTestResult.exitCode).toBe(1);
      expect(failingTestResult.output).toContain('Test failed');
      expect(debugResult.exitCode).toBe(1);
      expect(debugResult.output).toContain('Debug information');
      expect(fixResult.exitCode).toBe(0);
      expect(fixResult.output).toContain('Test fixed');
    });
  });

  describe('Build Phase', () => {
    it('should handle complete build lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'build-lifecycle-test', '--template', 'blog']);

      // Act
      const devBuildResult = await testManager.executeCommand('webkit', ['build'], {
        cwd: './build-lifecycle-test'
      });
      const prodBuildResult = await testManager.executeCommand('webkit', ['build', '--production'], {
        cwd: './build-lifecycle-test'
      });
      const optimizedBuildResult = await testManager.executeCommand('webkit', ['build', '--production', '--optimize'], {
        cwd: './build-lifecycle-test'
      });
      const buildCheckResult = await testManager.executeCommand('webkit', ['build', '--check'], {
        cwd: './build-lifecycle-test'
      });

      // Assert
      expect(devBuildResult.exitCode).toBe(0);
      expect(devBuildResult.output).toContain('Build completed');
      expect(prodBuildResult.exitCode).toBe(0);
      expect(prodBuildResult.output).toContain('Production build completed');
      expect(optimizedBuildResult.exitCode).toBe(0);
      expect(optimizedBuildResult.output).toContain('Optimized build completed');
      expect(buildCheckResult.exitCode).toBe(0);
      expect(buildCheckResult.output).toContain('Build artifacts valid');
    });

    it('should handle build optimization and caching', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'optimization-test', '--template', 'blog']);

      // Act
      const firstBuildResult = await testManager.executeCommand('webkit', ['build', '--production'], {
        cwd: './optimization-test'
      });
      const secondBuildResult = await testManager.executeCommand('webkit', ['build', '--production', '--cache'], {
        cwd: './optimization-test'
      });
      const optimizationReportResult = await testManager.executeCommand('webkit', ['build', '--report'], {
        cwd: './optimization-test'
      });

      // Assert
      expect(firstBuildResult.exitCode).toBe(0);
      expect(secondBuildResult.exitCode).toBe(0);
      expect(optimizationReportResult.exitCode).toBe(0);
      expect(secondBuildResult.executionTime).toBeLessThan(firstBuildResult.executionTime);
      expect(optimizationReportResult.output).toContain('Optimization report');
    });
  });

  describe('Deployment Phase', () => {
    it('should handle complete deployment lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'deployment-lifecycle-test', '--template', 'blog']);
      await testManager.executeCommand('webkit', ['build', '--production'], {
        cwd: './deployment-lifecycle-test'
      });

      // Act
      const deployCheckResult = await testManager.executeCommand('webkit', ['deploy', '--dry-run', '--check'], {
        cwd: './deployment-lifecycle-test'
      });
      const deployValidateResult = await testManager.executeCommand('webkit', ['deploy', '--dry-run', '--validate'], {
        cwd: './deployment-lifecycle-test'
      });
      const deployPreviewResult = await testManager.executeCommand('webkit', ['deploy', '--dry-run', '--preview'], {
        cwd: './deployment-lifecycle-test'
      });

      // Assert
      expect(deployCheckResult.exitCode).toBe(0);
      expect(deployCheckResult.output).toContain('Deployment check passed');
      expect(deployValidateResult.exitCode).toBe(0);
      expect(deployValidateResult.output).toContain('Deployment validation passed');
      expect(deployPreviewResult.exitCode).toBe(0);
      expect(deployPreviewResult.output).toContain('Deployment preview generated');
    });

    it('should handle deployment rollback and monitoring', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'rollback-test', '--template', 'blog']);

      // Act
      const deployResult = await testManager.executeCommand('webkit', ['deploy', '--dry-run'], {
        cwd: './rollback-test'
      });
      const rollbackResult = await testManager.executeCommand('webkit', ['deploy', '--dry-run', '--rollback'], {
        cwd: './rollback-test'
      });
      const monitorResult = await testManager.executeCommand('webkit', ['deploy', '--dry-run', '--monitor'], {
        cwd: './rollback-test'
      });

      // Assert
      expect(deployResult.exitCode).toBe(0);
      expect(rollbackResult.exitCode).toBe(0);
      expect(monitorResult.exitCode).toBe(0);
      expect(rollbackResult.output).toContain('Rollback completed');
      expect(monitorResult.output).toContain('Monitoring active');
    });
  });

  describe('Project Maintenance Phase', () => {
    it('should handle project maintenance lifecycle', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'maintenance-test', '--template', 'blog']);

      // Act
      const updateResult = await testManager.executeCommand('webkit', ['update', '--check'], {
        cwd: './maintenance-test'
      });
      const cleanupResult = await testManager.executeCommand('webkit', ['cleanup', '--dry-run'], {
        cwd: './maintenance-test'
      });
      const auditResult = await testManager.executeCommand('webkit', ['audit'], {
        cwd: './maintenance-test'
      });
      const healthResult = await testManager.executeCommand('webkit', ['health', '--check'], {
        cwd: './maintenance-test'
      });

      // Assert
      expect(updateResult.exitCode).toBe(0);
      expect(updateResult.output).toContain('Update check completed');
      expect(cleanupResult.exitCode).toBe(0);
      expect(cleanupResult.output).toContain('Cleanup completed');
      expect(auditResult.exitCode).toBe(0);
      expect(auditResult.output).toContain('Audit completed');
      expect(healthResult.exitCode).toBe(0);
      expect(healthResult.output).toContain('Health check passed');
    });
  });

  describe('Error Recovery and Rollback', () => {
    it('should handle lifecycle failures and recovery', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'recovery-test', '--template', 'blog']);

      // Act
      const failedStepResult = await testManager.executeCommand('webkit', ['add', 'invalid-module'], {
        cwd: './recovery-test'
      });
      const recoveryResult = await testManager.executeCommand('webkit', ['recover', '--last-state'], {
        cwd: './recovery-test'
      });
      const continueResult = await testManager.executeCommand('webkit', ['add', 'projects'], {
        cwd: './recovery-test'
      });

      // Assert
      expect(failedStepResult.exitCode).toBe(1);
      expect(recoveryResult.exitCode).toBe(0);
      expect(continueResult.exitCode).toBe(0);
      expect(recoveryResult.output).toContain('Recovery completed');
      expect(continueResult.output).toContain('Module added successfully');
    });

    it('should handle project lifecycle cancellation and cleanup', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'cancellation-test', '--template', 'blog']);

      // Act
      const longOperationResult = await testManager.executeCommand('webkit', ['build', '--slow-build'], {
        cwd: './cancellation-test',
        timeout: 3000
      });
      const cleanupResult = await testManager.executeCommand('webkit', ['cleanup', '--force'], {
        cwd: './cancellation-test'
      });

      // Assert
      expect(longOperationResult.timeout).toBe(true);
      expect(cleanupResult.exitCode).toBe(0);
      expect(cleanupResult.output).toContain('Cleanup completed');
    });
  });
});