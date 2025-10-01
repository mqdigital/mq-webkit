/**
 * Integration Test: CLI Version Command Workflow
 * Tests the version command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Version Command Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;

    beforeEach(() => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-cli-version',
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            tempDir: '/tmp/webkit-cli-test',
            verbose: false,
            timeout: 30000
        });

        cliExecutor = new CLICommandExecutor({
            cliPath: 'webkit',
            timeout: 30000,
            verbose: false,
            workingDir: '/tmp/webkit-cli-test'
        });

        testSession = new TestSession({
            environment: testEnv.getEnvironmentInfo(),
            testPlan: {
                name: 'CLI Version Command Integration Test',
                description: 'Testing version command workflow end-to-end',
                tasks: ['T012']
            },
            config: {
                parallel: false,
                verbose: false,
                cleanupEnabled: true
            }
        });
    });

    afterEach(async () => {
        // Cleanup any created files or processes
        if (testEnv.cleanupEnabled) {
            // Clean up temporary files if needed
        }
    });

    it('should display version information with --version flag', async () => {
        // This is an integration test - it should test the actual CLI version functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.executeCommand('--version');

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Version command should exit with code 0');
            assert.ok(result.stdout, 'Version command should produce output');
            assert.ok(result.stdout.length > 0, 'Version output should not be empty');
            assert.ok(!result.stderr, 'Version command should not produce stderr output');

            // Verify version format (semantic versioning)
            const versionMatch = result.stdout.match(/(\d+)\.(\d+)\.(\d+)/);
            assert.ok(versionMatch, 'Version should be in semantic version format (x.y.z)');

            // Verify version components are valid numbers
            const [_, major, minor, patch] = versionMatch;
            assert.ok(parseInt(major) >= 0, 'Major version should be >= 0');
            assert.ok(parseInt(minor) >= 0, 'Minor version should be >= 0');
            assert.ok(parseInt(patch) >= 0, 'Patch version should be >= 0');

            // Test session tracking
            testSession.addTest({
                id: 'T012',
                name: 'CLI Version Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T012');
            testSession.finishTest('T012', new TestResult({
                testId: 'T012',
                status: 'PASSED',
                duration: result.duration,
                output: result.stdout,
                command: result.command
            }));

        } catch (error) {
            // If the CLI is not properly implemented, this is expected to fail
            // In a real integration test, we'd want this to pass

            // Record the failure for test session tracking
            testSession.addTest({
                id: 'T012',
                name: 'CLI Version Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T012');
            testSession.finishTest('T012', new TestResult({
                testId: 'T012',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should display version information with -v short flag', async () => {
        try {
            const result = await cliExecutor.executeCommand('-v');

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, '-v flag should exit with code 0');
            assert.ok(result.stdout, '-v flag should produce output');
            assert.ok(result.stdout.length > 0, '-v output should not be empty');

            // Verify version format
            const versionMatch = result.stdout.match(/(\d+)\.(\d+)\.(\d+)/);
            assert.ok(versionMatch, '-v output should be in semantic version format');

        } catch (error) {
            throw new Error(`Failed to execute -v: ${error.message}`);
        }
    });

    it('should display consistent version across different version flags', async () => {
        try {
            const result1 = await cliExecutor.executeCommand('--version');
            const result2 = await cliExecutor.executeCommand('-v');
            const result3 = await cliExecutor.version(); // Using helper method

            // All should succeed
            assert.strictEqual(result1.exitCode, 0, '--version should exit with code 0');
            assert.strictEqual(result2.exitCode, 0, '-v should exit with code 0');
            assert.strictEqual(result3.exitCode, 0, 'version() should exit with code 0');

            // All should produce the same version string
            assert.strictEqual(result1.stdout.trim(), result2.stdout.trim(), '--version and -v should match');
            assert.strictEqual(result1.stdout.trim(), result3.stdout.trim(), '--version and version() should match');

        } catch (error) {
            throw new Error(`Failed to validate version consistency: ${error.message}`);
        }
    });

    it('should handle version command execution quickly', async () => {
        try {
            const result = await cliExecutor.version();

            // Version command should be fast
            assert.ok(result.duration < 1000, 'Version command should complete in less than 1 second');
            assert.strictEqual(result.exitCode, 0, 'Version command should exit with code 0');

        } catch (error) {
            throw new Error(`Version command was too slow or failed: ${error.message}`);
        }
    });

    it('should work from different working directories', async () => {
        const differentDirs = [
            '/tmp',
            '/tmp/webkit-cli-test',
            process.cwd()
        ];

        for (const dir of differentDirs) {
            try {
                cliExecutor.setWorkingDir(dir);
                const result = await cliExecutor.version();

                assert.strictEqual(result.exitCode, 0, `Version should work from ${dir}`);
                assert.ok(result.stdout, `Version should produce output from ${dir}`);

                // Verify version format from each directory
                const versionMatch = result.stdout.match(/(\d+)\.(\d+)\.(\d+)/);
                assert.ok(versionMatch, `Version from ${dir} should be in semantic version format`);

            } catch (error) {
                throw new Error(`Failed to execute version from ${dir}: ${error.message}`);
            }
        }
    });

    it('should handle version command with custom timeout', async () => {
        try {
            cliExecutor.setTimeout(2000); // 2 second timeout
            const result = await cliExecutor.version();

            assert.strictEqual(result.exitCode, 0, 'Version should complete within timeout');
            assert.ok(result.duration < 2000, 'Version should complete within 2 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Version command timed out');
            }
            throw new Error(`Version command failed: ${error.message}`);
        }
    });

    it('should not produce stderr output for version command', async () => {
        try {
            const result = await cliExecutor.version();

            assert.strictEqual(result.exitCode, 0, 'Version should exit with code 0');
            assert.ok(!result.stderr || result.stderr.trim() === '', 'Version should not produce stderr output');
            assert.ok(result.stdout, 'Version should produce stdout output');

        } catch (error) {
            throw new Error(`Version command produced unexpected stderr: ${error.message}`);
        }
    });

    it('should validate version output format consistency across multiple calls', async () => {
        try {
            const results = await Promise.all([
                cliExecutor.version(),
                cliExecutor.version(),
                cliExecutor.version(),
                cliExecutor.version(),
                cliExecutor.version()
            ]);

            // All calls should succeed
            results.forEach((result, index) => {
                assert.strictEqual(result.exitCode, 0, `Version call ${index + 1} should exit with code 0`);
                assert.ok(result.stdout, `Version call ${index + 1} should produce output`);
            });

            // Output should be consistent
            const firstOutput = results[0].stdout.trim();
            results.slice(1).forEach((result, index) => {
                assert.strictEqual(result.stdout.trim(), firstOutput, `Version call ${index + 2} should match first call`);
            });

            // Verify version format consistency
            results.forEach((result, index) => {
                const versionMatch = result.stdout.match(/(\d+)\.(\d+)\.(\d+)/);
                assert.ok(versionMatch, `Version call ${index + 1} should be in semantic version format`);
            });

        } catch (error) {
            throw new Error(`Failed to validate version consistency: ${error.message}`);
        }
    });

    it('should handle version command in parallel execution', async () => {
        try {
            const parallelResults = await Promise.all([
                cliExecutor.version(),
                cliExecutor.version(),
                cliExecutor.version()
            ]);

            // All parallel calls should succeed
            parallelResults.forEach((result, index) => {
                assert.strictEqual(result.exitCode, 0, `Parallel version call ${index + 1} should exit with code 0`);
                assert.ok(result.stdout, `Parallel version call ${index + 1} should produce output`);
            });

            // All should produce the same version
            const versionStrings = parallelResults.map(r => r.stdout.trim());
            const uniqueVersions = new Set(versionStrings);
            assert.strictEqual(uniqueVersions.size, 1, 'All parallel calls should return the same version');

        } catch (error) {
            throw new Error(`Failed to execute version in parallel: ${error.message}`);
        }
    });

    it('should validate version information includes build metadata if present', async () => {
        try {
            const result = await cliExecutor.version();

            // Basic semantic version check
            const versionMatch = result.stdout.match(/(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?/);
            assert.ok(versionMatch, 'Version should follow semantic versioning specification');

            const [_, major, minor, patch, prerelease, build] = versionMatch;

            // If build metadata is present, validate it
            if (build) {
                assert.ok(build.length > 0, 'Build metadata should not be empty');
                assert.ok(/^[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*$/.test(build), 'Build metadata should be valid');
            }

            // If prerelease is present, validate it
            if (prerelease) {
                assert.ok(prerelease.length > 0, 'Prerelease should not be empty');
                assert.ok(/^[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*$/.test(prerelease), 'Prerelease should be valid');
            }

        } catch (error) {
            throw new Error(`Failed to validate version metadata: ${error.message}`);
        }
    });

    it('should handle version command without additional arguments', async () => {
        try {
            const result = await cliExecutor.executeCommand('version');

            // Some CLIs support 'version' as a subcommand
            if (result.exitCode === 0) {
                // If it works, validate the output
                assert.ok(result.stdout, 'Version subcommand should produce output');
                const versionMatch = result.stdout.match(/(\d+)\.(\d+)\.(\d+)/);
                assert.ok(versionMatch, 'Version subcommand should be in semantic version format');
            } else {
                // If it fails, that's expected for some CLI designs
                assert.ok(result.stderr.includes('unknown') ||
                         result.stderr.includes('not found') ||
                         result.stderr.includes('invalid'),
                         'Version subcommand should fail gracefully if not supported');
            }

        } catch (error) {
            // Expected if 'version' subcommand is not supported
            assert.ok(error.message.includes('failed') ||
                     error.message.includes('exit code'),
                     'Should handle version subcommand appropriately');
        }
    });

    it('should validate version command output is not verbose', async () => {
        try {
            const result = await cliExecutor.version();

            // Version output should be concise
            const lines = result.stdout.trim().split('\n');
            assert.ok(lines.length <= 2, 'Version output should be concise (1-2 lines maximum)');

            // Should not contain help text or usage information
            assert.ok(!result.stdout.includes('Usage:'), 'Version output should not contain usage information');
            assert.ok(!result.stdout.includes('Commands:'), 'Version output should not contain commands list');
            assert.ok(!result.stdout.includes('Options:'), 'Version output should not contain options');

        } catch (error) {
            throw new Error(`Failed to validate version output conciseness: ${error.message}`);
        }
    });
});