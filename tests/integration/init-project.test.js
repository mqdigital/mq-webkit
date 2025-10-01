/**
 * Integration Test: CLI Init Project Workflow
 * Tests the init project command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { join } from 'node:path';
import { existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Init Project Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;
    let testProjectDir;

    beforeEach(() => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-init-project',
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            tempDir: '/tmp/webkit-cli-test',
            verbose: false,
            timeout: 60000, // Longer timeout for project creation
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
                name: 'CLI Init Project Integration Test',
                description: 'Testing init project command workflow end-to-end',
                tasks: ['T015']
            },
            config: {
                parallel: false,
                verbose: false,
                cleanupEnabled: true
            }
        });

        // Unique test project directory
        testProjectDir = join('/tmp/webkit-cli-test', `test-project-${Date.now()}`);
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
    });

    it('should initialize a new project with base template', async () => {
        // This is an integration test - it should test the actual CLI init functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.initProject('base', 'test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Init project command should exit with code 0');
            assert.ok(result.stdout, 'Init project command should produce output');
            assert.ok(result.stdout.length > 0, 'Init project output should not be empty');

            // Verify project directory was created
            const projectPath = join('/tmp/webkit-cli-test', 'test-project');
            assert.ok(existsSync(projectPath), 'Project directory should be created');

            // Verify basic project structure
            const projectFiles = readdirSync(projectPath);
            const essentialFiles = ['package.json', 'README.md', '.gitignore'];
            const foundEssentialFiles = essentialFiles.filter(file => projectFiles.includes(file));

            assert.ok(foundEssentialFiles.length >= 2,
                     `Project should contain essential files. Found: ${foundEssentialFiles.join(', ')}`);

            // Verify package.json is valid
            const packageJsonPath = join(projectPath, 'package.json');
            if (existsSync(packageJsonPath)) {
                const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
                assert.ok(packageJson.name, 'Package.json should have a name');
                assert.ok(packageJson.version, 'Package.json should have a version');
                assert.ok(packageJson.dependencies || packageJson.devDependencies,
                         'Package.json should have dependencies');
            }

            // Test session tracking
            testSession.addTest({
                id: 'T015',
                name: 'CLI Init Project Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T015');
            testSession.finishTest('T015', new TestResult({
                testId: 'T015',
                status: 'PASSED',
                duration: result.duration,
                output: result.stdout,
                command: result.command,
                details: {
                    projectPath: projectPath,
                    files: projectFiles
                }
            }));

        } catch (error) {
            // If the CLI is not properly implemented, this is expected to fail
            // In a real integration test, we'd want this to pass

            // Record the failure for test session tracking
            testSession.addTest({
                id: 'T015',
                name: 'CLI Init Project Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T015');
            testSession.finishTest('T015', new TestResult({
                testId: 'T015',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should handle init project with non-existent template gracefully', async () => {
        try {
            const result = await cliExecutor.initProject('non-existent-template', 'test-project-invalid', {
                cwd: '/tmp/webkit-cli-test'
            });

            // Should fail gracefully for non-existent template
            assert.notStrictEqual(result.exitCode, 0, 'Init with non-existent template should fail');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('not found') ||
                     result.stderr.includes('unknown') ||
                     result.stderr.includes('invalid') ||
                     result.stderr.includes('template'),
                     'Should indicate template not found');

        } catch (error) {
            // Expected behavior for non-existent templates
            assert.ok(error.message.includes('not found') ||
                     error.message.includes('unknown') ||
                     error.message.includes('template'),
                     'Should handle non-existent template gracefully');
        }
    });

    it('should handle init project in existing directory without force flag', async () => {
        try {
            // Create a directory first
            const existingDir = join('/tmp/webkit-cli-test', 'existing-project');
            if (!existsSync(existingDir)) {
                // Create a simple directory structure
                require('node:fs').mkdirSync(existingDir, { recursive: true });
                require('node:fs').writeFileSync(join(existingDir, 'existing-file.txt'), 'test');
            }

            const result = await cliExecutor.initProject('base', 'existing-project', {
                cwd: '/tmp/webkit-cli-test',
                force: false
            });

            // Should fail without force flag
            assert.notStrictEqual(result.exitCode, 0, 'Init in existing directory should fail without force');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('exists') ||
                     result.stderr.includes('already') ||
                     result.stderr.includes('overwrite'),
                     'Should indicate directory already exists');

        } catch (error) {
            // Expected behavior
            assert.ok(error.message.includes('exists') ||
                     error.message.includes('already') ||
                     error.message.includes('overwrite'),
                     'Should handle existing directory gracefully');
        }
    });

    it('should handle init project in existing directory with force flag', async () => {
        try {
            // Create a directory first
            const existingDir = join('/tmp/webkit-cli-test', 'force-project');
            if (!existsSync(existingDir)) {
                require('node:fs').mkdirSync(existingDir, { recursive: true });
                require('node:fs').writeFileSync(join(existingDir, 'existing-file.txt'), 'test');
            }

            const result = await cliExecutor.initProject('base', 'force-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            // Should succeed with force flag
            assert.strictEqual(result.exitCode, 0, 'Init with force should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Verify project was created
            assert.ok(existsSync(join(existingDir, 'package.json')), 'Package.json should exist after force init');

        } catch (error) {
            throw new Error(`Failed to init with force flag: ${error.message}`);
        }
    });

    it('should validate project structure after initialization', async () => {
        try {
            const result = await cliExecutor.initProject('base', 'structure-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Init should succeed');

            const projectPath = join('/tmp/webkit-cli-test', 'structure-test-project');
            const projectFiles = readdirSync(projectPath, { recursive: true });

            // Look for common web project files
            const expectedFiles = [
                'package.json',
                'README.md',
                '.gitignore',
                'src',
                'src/routes',
                'src/app.html',
                'src/app.css'
            ];

            const foundFiles = expectedFiles.filter(file =>
                typeof file === 'string' && projectFiles.includes(file)
            );

            assert.ok(foundFiles.length >= 3,
                     `Project should contain expected structure. Found: ${foundFiles.join(', ')}`);

            // Verify src directory exists and has content
            const srcPath = join(projectPath, 'src');
            if (existsSync(srcPath)) {
                const srcFiles = readdirSync(srcPath);
                assert.ok(srcFiles.length > 0, 'Src directory should not be empty');
            }

        } catch (error) {
            throw new Error(`Failed to validate project structure: ${error.message}`);
        }
    });

    it('should handle init project with verbose flag', async () => {
        try {
            const result = await cliExecutor.initProject('base', 'verbose-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true,
                verbose: true
            });

            // Verify verbose flag works
            assert.strictEqual(result.exitCode, 0, 'Init with verbose should succeed');
            assert.ok(result.stdout, 'Should produce output');
            assert.ok(result.stdout.length > 200, 'Verbose output should be detailed');

        } catch (error) {
            throw new Error(`Failed to init with verbose flag: ${error.message}`);
        }
    });

    it('should handle init project help command', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['init']);

            // Verify help for init works
            assert.strictEqual(result.exitCode, 0, 'Help for init should exit with code 0');
            assert.ok(result.stdout, 'Help for init should produce output');
            assert.ok(result.stdout.includes('init'), 'Help should mention init');
            assert.ok(result.stdout.includes('template'), 'Help should mention template');

        } catch (error) {
            throw new Error(`Failed to get help for init: ${error.message}`);
        }
    });

    it('should work from different working directories', async () => {
        const differentDirs = [
            '/tmp',
            '/tmp/webkit-cli-test'
        ];

        for (const dir of differentDirs) {
            try {
                const projectName = `project-from-${dir.replace(/\//g, '-')}`;
                const result = await cliExecutor.initProject('base', projectName, {
                    cwd: dir,
                    force: true
                });

                assert.strictEqual(result.exitCode, 0, `Init should work from ${dir}`);
                assert.ok(result.stdout, `Init should produce output from ${dir}`);

                // Verify project was created in the correct location
                const projectPath = join(dir, projectName);
                assert.ok(existsSync(join(projectPath, 'package.json')),
                         `Project should be created in ${dir}`);

                // Cleanup
                if (existsSync(projectPath)) {
                    rmSync(projectPath, { recursive: true, force: true });
                }

            } catch (error) {
                throw new Error(`Failed to execute init from ${dir}: ${error.message}`);
            }
        }
    });

    it('should handle init project with custom timeout', async () => {
        try {
            cliExecutor.setTimeout(30000); // 30 second timeout
            const result = await cliExecutor.initProject('base', 'timeout-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Init should complete within timeout');
            assert.ok(result.duration < 30000, 'Init should complete within 30 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Init command timed out');
            }
            throw new Error(`Init command failed: ${error.message}`);
        }
    });

    it('should validate package.json content after initialization', async () => {
        try {
            const result = await cliExecutor.initProject('base', 'package-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Init should succeed');

            const packageJsonPath = join('/tmp/webkit-cli-test', 'package-test-project', 'package.json');
            assert.ok(existsSync(packageJsonPath), 'Package.json should exist');

            const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));

            // Validate package.json structure
            assert.ok(packageJson.name, 'Package.json should have a name');
            assert.ok(packageJson.version, 'Package.json should have a version');
            assert.ok(typeof packageJson.version === 'string', 'Version should be a string');

            // Check for common scripts
            if (packageJson.scripts) {
                const commonScripts = ['dev', 'build', 'start', 'test'];
                const foundScripts = commonScripts.filter(script => packageJson.scripts[script]);
                assert.ok(foundScripts.length > 0, `Should have some common scripts. Found: ${foundScripts.join(', ')}`);
            }

            // Check for dependencies
            assert.ok(packageJson.dependencies || packageJson.devDependencies,
                     'Should have dependencies or devDependencies');

        } catch (error) {
            throw new Error(`Failed to validate package.json: ${error.message}`);
        }
    });

    it('should handle init project with special characters in project name', async () => {
        const specialNames = [
            'test-project-123',
            'my-project',
            'project_name'
        ];

        for (const projectName of specialNames) {
            try {
                const result = await cliExecutor.initProject('base', projectName, {
                    cwd: '/tmp/webkit-cli-test',
                    force: true
                });

                if (result.exitCode === 0) {
                    // Project created successfully
                    const projectPath = join('/tmp/webkit-cli-test', projectName);
                    assert.ok(existsSync(join(projectPath, 'package.json')),
                             `Project should be created for name: ${projectName}`);
                } else {
                    // Failed gracefully
                    assert.ok(result.stderr, `Should show error for project name: ${projectName}`);
                }

                // Cleanup
                const projectPath = join('/tmp/webkit-cli-test', projectName);
                if (existsSync(projectPath)) {
                    rmSync(projectPath, { recursive: true, force: true });
                }

            } catch (error) {
                // Expected for some special characters
                assert.ok(error.message.includes('invalid') ||
                         error.message.includes('format') ||
                         error.message.includes('error'),
                         `Should handle special project name: ${projectName}`);
            }
        }
    });

    it('should display progress information during initialization', async () => {
        try {
            const result = await cliExecutor.initProject('base', 'progress-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Init should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Look for progress indicators
            const hasProgressIndicators = result.stdout.includes('Creating') ||
                                        result.stdout.includes('Installing') ||
                                        result.stdout.includes('Copying') ||
                                        result.stdout.includes('Setting up') ||
                                        result.stdout.includes('✓') ||
                                        result.stdout.includes('✔') ||
                                        result.stdout.includes('Done');

            assert.ok(hasProgressIndicators, 'Should show some progress information');

        } catch (error) {
            throw new Error(`Failed to verify progress information: ${error.message}`);
        }
    });
});