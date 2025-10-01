/**
 * Integration Test: CLI Module Add Workflow
 * Tests the module add command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { join } from 'node:path';
import { existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Module Add Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;
    let testProjectDir;

    beforeEach(async () => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-module-add',
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            tempDir: '/tmp/webkit-cli-test',
            verbose: false,
            timeout: 60000, // Longer timeout for project operations
            cleanupEnabled: true
        });

        cliExecutor = new CLICommandExecutor({
            cliPath: 'webkit',
            timeout: 60000,
            verbose: false,
            workingDir: '/tmp/webkit-cli-test'
        });

        testSession = new TestSession({
            environment: testEnv.getEnvironmentInfo(),
            testPlan: {
                name: 'CLI Module Add Integration Test',
                description: 'Testing module add command workflow end-to-end',
                tasks: ['T016']
            },
            config: {
                parallel: false,
                verbose: false,
                cleanupEnabled: true
            }
        });

        // Create a test project first
        testProjectDir = join('/tmp/webkit-cli-test', `module-test-project-${Date.now()}`);

        try {
            // Initialize a test project
            const initResult = await cliExecutor.initProject('base', 'module-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            if (initResult.exitCode !== 0) {
                console.warn('Failed to initialize test project for module testing');
            }
        } catch (error) {
            console.warn('Failed to initialize test project:', error.message);
        }
    });

    afterEach(async () => {
        // Cleanup test project directory
        if (testEnv.cleanupEnabled && existsSync(testProjectDir)) {
            try {
                rmSync(testProjectDir, { recursive: true, force: true });
            } catch (error) {
                console.warn(`Failed to cleanup test project directory: ${error.message}`);
            }
        }

        // Cleanup also the main test project directory
        const mainProjectDir = join('/tmp/webkit-cli-test', 'module-test-project');
        if (existsSync(mainProjectDir)) {
            try {
                rmSync(mainProjectDir, { recursive: true, force: true });
            } catch (error) {
                console.warn(`Failed to cleanup main test project directory: ${error.message}`);
            }
        }
    });

    it('should add a valid module to the project', async () => {
        // This is an integration test - it should test the actual CLI module add functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Module add command should exit with code 0');
            assert.ok(result.stdout, 'Module add command should produce output');
            assert.ok(result.stdout.length > 0, 'Module add output should not be empty');

            // Verify module was added to the project
            const projectPath = join('/tmp/webkit-cli-test', 'module-test-project');

            // Check if module files were added
            const projectFiles = readdirSync(projectPath, { recursive: true });

            // Look for blog module indicators
            const hasBlogFiles = projectFiles.some(file =>
                typeof file === 'string' && (
                    file.includes('blog') ||
                    file.includes('Blog') ||
                    file.toLowerCase().includes('post') ||
                    file.toLowerCase().includes('article')
                )
            );

            // Check package.json for module dependencies
            const packageJsonPath = join(projectPath, 'package.json');
            let packageJson = null;
            if (existsSync(packageJsonPath)) {
                packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
            }

            // Module should be detectable either through files or package.json
            assert.ok(hasBlogFiles || (packageJson && packageJson.dependencies),
                     'Module should be detectable in the project');

            // Test session tracking
            testSession.addTest({
                id: 'T016',
                name: 'CLI Module Add Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T016');
            testSession.finishTest('T016', new TestResult({
                testId: 'T016',
                status: 'PASSED',
                duration: result.duration,
                output: result.stdout,
                command: result.command,
                details: {
                    module: 'blog',
                    projectPath: projectPath,
                    filesFound: hasBlogFiles,
                    hasDependencies: !!(packageJson && packageJson.dependencies)
                }
            }));

        } catch (error) {
            // If the CLI is not properly implemented, this is expected to fail
            // In a real integration test, we'd want this to pass

            // Record the failure for test session tracking
            testSession.addTest({
                id: 'T016',
                name: 'CLI Module Add Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T016');
            testSession.finishTest('T016', new TestResult({
                testId: 'T016',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should handle module add with non-existent module gracefully', async () => {
        try {
            const result = await cliExecutor.moduleAdd('non-existent-module', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project')
            });

            // Should fail gracefully for non-existent module
            assert.notStrictEqual(result.exitCode, 0, 'Module add for non-existent module should fail');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('not found') ||
                     result.stderr.includes('unknown') ||
                     result.stderr.includes('invalid') ||
                     result.stderr.includes('module'),
                     'Should indicate module not found');

        } catch (error) {
            // Expected behavior for non-existent modules
            assert.ok(error.message.includes('not found') ||
                     error.message.includes('unknown') ||
                     error.message.includes('module'),
                     'Should handle non-existent module gracefully');
        }
    });

    it('should handle module add in non-project directory gracefully', async () => {
        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: '/tmp' // Not a project directory
            });

            // Should fail gracefully for non-project directory
            assert.notStrictEqual(result.exitCode, 0, 'Module add in non-project directory should fail');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('project') ||
                     result.stderr.includes('directory') ||
                     result.stderr.includes('package.json'),
                     'Should indicate not in project directory');

        } catch (error) {
            // Expected behavior for non-project directory
            assert.ok(error.message.includes('project') ||
                     error.message.includes('directory') ||
                     error.message.includes('package.json'),
                     'Should handle non-project directory gracefully');
        }
    });

    it('should handle module add with force flag', async () => {
        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            // Should succeed with force flag
            assert.strictEqual(result.exitCode, 0, 'Module add with force should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Verify module was added
            const projectPath = join('/tmp/webkit-cli-test', 'module-test-project');
            assert.ok(existsSync(join(projectPath, 'package.json')), 'Project should still exist after force add');

        } catch (error) {
            throw new Error(`Failed to add module with force flag: ${error.message}`);
        }
    });

    it('should validate module integration with project structure', async () => {
        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Module add should succeed');

            const projectPath = join('/tmp/webkit-cli-test', 'module-test-project');

            // Check for common module integration patterns
            const projectFiles = readdirSync(projectPath, { recursive: true });

            // Look for routes that might have been added
            const hasRoutes = projectFiles.some(file =>
                typeof file === 'string' && file.includes('routes') && file.includes('blog')
            );

            // Look for components that might have been added
            const hasComponents = projectFiles.some(file =>
                typeof file === 'string' && file.includes('components') && file.includes('blog')
            );

            // Look for module-specific files
            const hasModuleFiles = projectFiles.some(file =>
                typeof file === 'string' && (
                    file.toLowerCase().includes('blog') ||
                    file.toLowerCase().includes('post') ||
                    file.toLowerCase().includes('article')
                )
            );

            // Should have some integration evidence
            const integrationEvidence = [hasRoutes, hasComponents, hasModuleFiles].filter(Boolean).length;
            assert.ok(integrationEvidence > 0,
                     `Module should integrate with project. Evidence found: ${integrationEvidence}`);

        } catch (error) {
            throw new Error(`Failed to validate module integration: ${error.message}`);
        }
    });

    it('should handle module add with verbose flag', async () => {
        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true,
                verbose: true
            });

            // Verify verbose flag works
            assert.strictEqual(result.exitCode, 0, 'Module add with verbose should succeed');
            assert.ok(result.stdout, 'Should produce output');
            assert.ok(result.stdout.length > 100, 'Verbose output should be detailed');

        } catch (error) {
            throw new Error(`Failed to add module with verbose flag: ${error.message}`);
        }
    });

    it('should handle module add help command', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['module', 'add']);

            // Verify help for module add works
            assert.strictEqual(result.exitCode, 0, 'Help for module add should exit with code 0');
            assert.ok(result.stdout, 'Help for module add should produce output');
            assert.ok(result.stdout.includes('module'), 'Help should mention module');
            assert.ok(result.stdout.includes('add'), 'Help should mention add');

        } catch (error) {
            throw new Error(`Failed to get help for module add: ${error.message}`);
        }
    });

    it('should handle adding multiple modules sequentially', async () => {
        const modulesToAdd = ['blog']; // Start with one module for testing

        for (const moduleName of modulesToAdd) {
            try {
                const result = await cliExecutor.moduleAdd(moduleName, {
                    cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                    force: true
                });

                if (result.exitCode === 0) {
                    // Module added successfully
                    assert.ok(result.stdout, `Should produce output for module: ${moduleName}`);
                } else {
                    // Module failed to add
                    assert.ok(result.stderr, `Should show error for module: ${moduleName}`);
                }

            } catch (error) {
                // Expected for some modules
                assert.ok(error.message.includes('not found') ||
                         error.message.includes('unknown') ||
                         error.message.includes('error'),
                         `Should handle module addition: ${moduleName}`);
            }
        }
    });

    it('should validate package.json dependencies after module addition', async () => {
        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Module add should succeed');

            const packageJsonPath = join('/tmp/webkit-cli-test', 'module-test-project', 'package.json');
            assert.ok(existsSync(packageJsonPath), 'Package.json should exist');

            const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));

            // Check if dependencies were added
            if (packageJson.dependencies) {
                const dependencyCount = Object.keys(packageJson.dependencies).length;
                assert.ok(dependencyCount > 0, `Should have dependencies. Found: ${dependencyCount}`);
            }

            if (packageJson.devDependencies) {
                const devDependencyCount = Object.keys(packageJson.devDependencies).length;
                assert.ok(devDependencyCount > 0, `Should have dev dependencies. Found: ${devDependencyCount}`);
            }

        } catch (error) {
            throw new Error(`Failed to validate package.json dependencies: ${error.message}`);
        }
    });

    it('should handle module add with custom timeout', async () => {
        try {
            cliExecutor.setTimeout(30000); // 30 second timeout
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Module add should complete within timeout');
            assert.ok(result.duration < 30000, 'Module add should complete within 30 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Module add command timed out');
            }
            throw new Error(`Module add command failed: ${error.message}`);
        }
    });

    it('should display progress information during module addition', async () => {
        try {
            const result = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Module add should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Look for progress indicators
            const hasProgressIndicators = result.stdout.includes('Adding') ||
                                        result.stdout.includes('Installing') ||
                                        result.stdout.includes('Copying') ||
                                        result.stdout.includes('Setting up') ||
                                        result.stdout.includes('✓') ||
                                        result.stdout.includes('✔') ||
                                        result.stdout.includes('Done') ||
                                        result.stdout.includes('Module added');

            assert.ok(hasProgressIndicators, 'Should show some progress information');

        } catch (error) {
            throw new Error(`Failed to verify progress information: ${error.message}`);
        }
    });

    it('should handle module add when module already exists', async () => {
        try {
            // Add the module first time
            const firstResult = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: true
            });

            // Try to add the same module again
            const secondResult = await cliExecutor.moduleAdd('blog', {
                cwd: join('/tmp/webkit-cli-test', 'module-test-project'),
                force: false // Don't use force to test conflict handling
            });

            // Second attempt should either succeed (idempotent) or fail gracefully
            if (secondResult.exitCode !== 0) {
                assert.ok(secondResult.stderr, 'Should show error message for duplicate module');
                assert.ok(secondResult.stderr.includes('exists') ||
                         secondResult.stderr.includes('already') ||
                         secondResult.stderr.includes('duplicate'),
                         'Should indicate module already exists');
            } else {
                // If it succeeds, that's also acceptable behavior
                assert.ok(secondResult.stdout, 'Should produce output for duplicate module add');
            }

        } catch (error) {
            throw new Error(`Failed to test duplicate module addition: ${error.message}`);
        }
    });
});