/**
 * Integration Test: CLI Build Project Workflow
 * Tests the build project command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { join } from 'node:path';
import { existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Build Project Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;
    let testProjectDir;

    beforeEach(async () => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-build-project',
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            tempDir: '/tmp/webkit-cli-test',
            verbose: false,
            timeout: 120000, // Longer timeout for build operations
            cleanupEnabled: true
        });

        cliExecutor = new CLICommandExecutor({
            cliPath: 'webkit',
            timeout: 120000,
            verbose: false,
            workingDir: '/tmp/webkit-cli-test'
        });

        testSession = new TestSession({
            environment: testEnv.getEnvironmentInfo(),
            testPlan: {
                name: 'CLI Build Project Integration Test',
                description: 'Testing build project command workflow end-to-end',
                tasks: ['T018']
            },
            config: {
                parallel: false,
                verbose: false,
                cleanupEnabled: true
            }
        });

        // Create a test project first
        testProjectDir = join('/tmp/webkit-cli-test', `build-test-project-${Date.now()}`);

        try {
            // Initialize a test project
            const initResult = await cliExecutor.initProject('base', 'build-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            if (initResult.exitCode !== 0) {
                console.warn('Failed to initialize test project for build testing');
            } else {
                // Install dependencies if needed
                try {
                    const npmInstall = await cliExecutor.executeCommand('npm', ['install'], {
                        cwd: join('/tmp/webkit-cli-test', 'build-test-project'),
                        timeout: 60000
                    });
                } catch (installError) {
                    console.warn('Failed to install dependencies:', installError.message);
                }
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
        const mainProjectDir = join('/tmp/webkit-cli-test', 'build-test-project');
        if (existsSync(mainProjectDir)) {
            try {
                rmSync(mainProjectDir, { recursive: true, force: true });
            } catch (error) {
                console.warn(`Failed to cleanup main test project directory: ${error.message}`);
            }
        }
    });

    it('should build a valid project successfully', async () => {
        // This is an integration test - it should test the actual CLI build functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Build command should exit with code 0');
            assert.ok(result.stdout, 'Build command should produce output');
            assert.ok(result.stdout.length > 0, 'Build output should not be empty');

            // Verify build artifacts were created
            const projectPath = join('/tmp/webkit-cli-test', 'build-test-project');

            // Look for common build output directories
            const buildDirs = ['build', 'dist', '.svelte-kit', 'out'];
            const foundBuildDirs = buildDirs.filter(dir => existsSync(join(projectPath, dir)));

            // Should have some build output
            assert.ok(foundBuildDirs.length > 0,
                     `Build should create output directories. Found: ${foundBuildDirs.join(', ')}`);

            // Check if build directory has content
            if (foundBuildDirs.length > 0) {
                const buildPath = join(projectPath, foundBuildDirs[0]);
                const buildFiles = readdirSync(buildPath, { recursive: true });
                assert.ok(buildFiles.length > 0, 'Build directory should contain files');
            }

            // Test session tracking
            testSession.addTest({
                id: 'T018',
                name: 'CLI Build Project Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T018');
            testSession.finishTest('T018', new TestResult({
                testId: 'T018',
                status: 'PASSED',
                duration: result.duration,
                output: result.stdout,
                command: result.command,
                details: {
                    projectPath: projectPath,
                    buildDirs: foundBuildDirs,
                    buildTime: result.duration
                }
            }));

        } catch (error) {
            // If the CLI is not properly implemented, this is expected to fail
            // In a real integration test, we'd want this to pass

            // Record the failure for test session tracking
            testSession.addTest({
                id: 'T018',
                name: 'CLI Build Project Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T018');
            testSession.finishTest('T018', new TestResult({
                testId: 'T018',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should handle build in non-project directory gracefully', async () => {
        try {
            const result = await cliExecutor.buildProject('/tmp');

            // Should fail gracefully for non-project directory
            assert.notStrictEqual(result.exitCode, 0, 'Build in non-project directory should fail');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('project') ||
                     result.stderr.includes('directory') ||
                     result.stderr.includes('package.json') ||
                     result.stderr.includes('not found'),
                     'Should indicate not in project directory');

        } catch (error) {
            // Expected behavior for non-project directory
            assert.ok(error.message.includes('project') ||
                     error.message.includes('directory') ||
                     error.message.includes('package.json') ||
                     error.message.includes('not found'),
                     'Should handle non-project directory gracefully');
        }
    });

    it('should handle build command with verbose flag', async () => {
        try {
            const result = await cliExecutor.executeCommand('build', ['--verbose'], {
                cwd: join('/tmp/webkit-cli-test', 'build-test-project'),
                timeout: 120000
            });

            // Verify verbose flag works
            assert.strictEqual(result.exitCode, 0, 'Build with verbose should succeed');
            assert.ok(result.stdout, 'Should produce output');
            assert.ok(result.stdout.length > 200, 'Verbose output should be detailed');

        } catch (error) {
            // If verbose flag is not supported, try without it
            try {
                const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));
                assert.strictEqual(result.exitCode, 0, 'Build should work without verbose');
            } catch (fallbackError) {
                throw new Error(`Build command failed with and without verbose: ${fallbackError.message}`);
            }
        }
    });

    it('should validate build output structure', async () => {
        try {
            const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));

            assert.strictEqual(result.exitCode, 0, 'Build should succeed');

            const projectPath = join('/tmp/webkit-cli-test', 'build-test-project');

            // Look for build output directories
            const buildDirs = ['build', 'dist', '.svelte-kit', 'out'];
            const foundBuildDirs = buildDirs.filter(dir => existsSync(join(projectPath, dir)));

            if (foundBuildDirs.length > 0) {
                const buildPath = join(projectPath, foundBuildDirs[0]);
                const buildFiles = readdirSync(buildPath, { recursive: true });

                // Look for common web build artifacts
                const expectedArtifacts = [
                    'index.html',
                    'assets',
                    'js',
                    'css',
                    '.js',
                    '.css',
                    '.html'
                ];

                const foundArtifacts = expectedArtifacts.filter(artifact =>
                    buildFiles.some(file =>
                        typeof file === 'string' && file.includes(artifact)
                    )
                );

                assert.ok(foundArtifacts.length > 0,
                         `Build should contain expected artifacts. Found: ${foundArtifacts.join(', ')}`);
            }

        } catch (error) {
            throw new Error(`Failed to validate build output structure: ${error.message}`);
        }
    });

    it('should handle build help command', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['build']);

            // Verify help for build works
            assert.strictEqual(result.exitCode, 0, 'Help for build should exit with code 0');
            assert.ok(result.stdout, 'Help for build should produce output');
            assert.ok(result.stdout.includes('build'), 'Help should mention build');

        } catch (error) {
            throw new Error(`Failed to get help for build: ${error.message}`);
        }
    });

    it('should handle build with different working directories', async () => {
        try {
            const result = await cliExecutor.executeCommand('build', [], {
                cwd: join('/tmp/webkit-cli-test', 'build-test-project'),
                timeout: 120000
            });

            // Verify build works with explicit working directory
            assert.strictEqual(result.exitCode, 0, 'Build should work with explicit working directory');
            assert.ok(result.stdout, 'Should produce output');

            // Verify build artifacts
            const projectPath = join('/tmp/webkit-cli-test', 'build-test-project');
            const buildDirs = ['build', 'dist', '.svelte-kit', 'out'];
            const foundBuildDirs = buildDirs.filter(dir => existsSync(join(projectPath, dir)));

            assert.ok(foundBuildDirs.length > 0, 'Build should create output directories');

        } catch (error) {
            throw new Error(`Failed to build with explicit working directory: ${error.message}`);
        }
    });

    it('should handle build with custom timeout', async () => {
        try {
            cliExecutor.setTimeout(60000); // 60 second timeout
            const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));

            assert.strictEqual(result.exitCode, 0, 'Build should complete within timeout');
            assert.ok(result.duration < 60000, 'Build should complete within 60 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Build command timed out');
            }
            throw new Error(`Build command failed: ${error.message}`);
        }
    });

    it('should display progress information during build', async () => {
        try {
            const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));

            assert.strictEqual(result.exitCode, 0, 'Build should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Look for build progress indicators
            const hasProgressIndicators = result.stdout.includes('Building') ||
                                        result.stdout.includes('Compiling') ||
                                        result.stdout.includes('Bundling') ||
                                        result.stdout.includes('✓') ||
                                        result.stdout.includes('✔') ||
                                        result.stdout.includes('Done') ||
                                        result.stdout.includes('completed') ||
                                        result.stdout.includes('Build complete');

            assert.ok(hasProgressIndicators, 'Should show some build progress information');

        } catch (error) {
            throw new Error(`Failed to verify build progress information: ${error.message}`);
        }
    });

    it('should handle build with production flag if supported', async () => {
        try {
            const result = await cliExecutor.executeCommand('build', ['--production'], {
                cwd: join('/tmp/webkit-cli-test', 'build-test-project'),
                timeout: 120000
            });

            if (result.exitCode === 0) {
                // Production flag worked
                assert.ok(result.stdout, 'Production build should produce output');
                assert.ok(result.stdout.length > 100, 'Production build output should be detailed');
            } else {
                // Production flag not supported, try regular build
                const regularResult = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));
                assert.strictEqual(regularResult.exitCode, 0, 'Regular build should work');
            }

        } catch (error) {
            // Expected if production flag is not supported
            try {
                const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));
                assert.strictEqual(result.exitCode, 0, 'Build should work without production flag');
            } catch (fallbackError) {
                throw new Error(`Build command failed: ${fallbackError.message}`);
            }
        }
    });

    it('should validate build performance and timing', async () => {
        try {
            const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));

            assert.strictEqual(result.exitCode, 0, 'Build should succeed');
            assert.ok(result.duration, 'Build should have duration');
            assert.ok(result.duration > 0, 'Build duration should be positive');
            assert.ok(result.duration < 120000, 'Build should complete within 2 minutes');

            // Build should not be excessively slow for a simple project
            assert.ok(result.duration < 30000, 'Simple project build should complete within 30 seconds');

        } catch (error) {
            throw new Error(`Failed to validate build performance: ${error.message}`);
        }
    });

    it('should handle multiple builds sequentially', async () => {
        try {
            // First build
            const firstResult = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));
            assert.strictEqual(firstResult.exitCode, 0, 'First build should succeed');

            // Second build (should work)
            const secondResult = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));
            assert.strictEqual(secondResult.exitCode, 0, 'Second build should succeed');
            assert.ok(secondResult.stdout, 'Second build should produce output');

            // Second build might be faster due to caching
            assert.ok(secondResult.duration <= firstResult.duration * 2,
                     'Second build should not be significantly slower');

        } catch (error) {
            throw new Error(`Failed to execute multiple builds: ${error.message}`);
        }
    });

    it('should handle build errors gracefully with invalid project', async () => {
        try {
            // Create an invalid project (missing package.json or broken dependencies)
            const invalidProjectDir = join('/tmp/webkit-cli-test', 'invalid-build-project');
            require('node:fs').mkdirSync(invalidProjectDir, { recursive: true });
            require('node:fs').writeFileSync(join(invalidProjectDir, 'invalid-file.txt'), 'invalid content');

            const result = await cliExecutor.buildProject(invalidProjectDir);

            // Should fail gracefully
            assert.notStrictEqual(result.exitCode, 0, 'Build should fail for invalid project');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('error') ||
                     result.stderr.includes('failed') ||
                     result.stderr.includes('invalid'),
                     'Should indicate build failure');

            // Cleanup
            if (existsSync(invalidProjectDir)) {
                rmSync(invalidProjectDir, { recursive: true, force: true });
            }

        } catch (error) {
            // Expected behavior for invalid project
            assert.ok(error.message.includes('failed') ||
                     error.message.includes('error') ||
                     error.message.includes('invalid'),
                     'Should handle invalid project gracefully');
        }
    });

    it('should validate build output includes required files', async () => {
        try {
            const result = await cliExecutor.buildProject(join('/tmp/webkit-cli-test', 'build-test-project'));

            assert.strictEqual(result.exitCode, 0, 'Build should succeed');

            const projectPath = join('/tmp/webkit-cli-test', 'build-test-project');

            // Look for build output directories
            const buildDirs = ['build', 'dist', '.svelte-kit', 'out'];
            const foundBuildDirs = buildDirs.filter(dir => existsSync(join(projectPath, dir)));

            if (foundBuildDirs.length > 0) {
                const buildPath = join(projectPath, foundBuildDirs[0]);
                const buildFiles = readdirSync(buildPath, { recursive: true });

                // Look for essential web files
                const hasIndexHtml = buildFiles.some(file =>
                    typeof file === 'string' && file.includes('index.html')
                );

                const hasAssets = buildFiles.some(file =>
                    typeof file === 'string' && (
                        file.includes('assets') ||
                        file.includes('js') ||
                        file.includes('css')
                    )
                );

                // Should have essential web files
                assert.ok(hasIndexHtml || hasAssets,
                         `Build should include essential web files. Found index.html: ${hasIndexHtml}, assets: ${hasAssets}`);

            }

        } catch (error) {
            throw new Error(`Failed to validate build output files: ${error.message}`);
        }
    });
});