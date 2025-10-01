/**
 * Integration Test: CLI Help Command Workflow
 * Tests the help command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Help Command Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;

    beforeEach(() => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-cli-help',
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
                name: 'CLI Help Command Integration Test',
                description: 'Testing help command workflow end-to-end',
                tasks: ['T011']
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

    it('should display main help command with all available commands', async () => {
        // This is an integration test - it should test the actual CLI help functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.help();

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Help command should exit with code 0');
            assert.ok(result.stdout, 'Help command should produce output');
            assert.ok(result.stdout.length > 0, 'Help output should not be empty');

            // Verify help content contains expected sections
            assert.ok(result.stdout.includes('Usage:'), 'Help should show usage information');
            assert.ok(result.stdout.includes('Commands:'), 'Help should show commands section');
            assert.ok(result.stdout.includes('Options:'), 'Help should show options section');

            // Verify expected commands are listed
            const expectedCommands = [
                'help', 'template', 'init', 'module', 'page', 'build', 'dev'
            ];

            for (const cmd of expectedCommands) {
                assert.ok(result.stdout.includes(cmd), `Help should include ${cmd} command`);
            }

            // Test session tracking
            testSession.addTest({
                id: 'T011',
                name: 'CLI Help Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T011');
            testSession.finishTest('T011', new TestResult({
                testId: 'T011',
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
                id: 'T011',
                name: 'CLI Help Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T011');
            testSession.finishTest('T011', new TestResult({
                testId: 'T011',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should display help for specific commands', async () => {
        const commandsToTest = [
            { command: 'help', args: ['template'], expected: 'template' },
            { command: 'help', args: ['init'], expected: 'init' },
            { command: 'help', args: ['module'], expected: 'module' },
            { command: 'help', args: ['page'], expected: 'page' },
            { command: 'help', args: ['build'], expected: 'build' }
        ];

        for (const { command, args, expected } of commandsToTest) {
            try {
                const result = await cliExecutor.executeCommand(command, args);

                // Verify command executed successfully
                assert.strictEqual(result.exitCode, 0, `${command} ${args.join(' ')} should exit with code 0`);
                assert.ok(result.stdout, `${command} ${args.join(' ')} should produce output`);
                assert.ok(result.stdout.length > 0, `${command} ${args.join(' ')} output should not be empty`);

                // Verify help content contains expected command information
                assert.ok(result.stdout.includes(expected), `Help should include information about ${expected}`);
                assert.ok(result.stdout.includes('Usage:'), `Help for ${expected} should show usage`);
                assert.ok(result.stdout.includes('Options:'), `Help for ${expected} should show options`);

            } catch (error) {
                // If CLI is not implemented, this is expected
                throw new Error(`Failed to get help for ${expected}: ${error.message}`);
            }
        }
    });

    it('should handle help command with --help flag', async () => {
        try {
            const result = await cliExecutor.executeCommand('--help');

            // Verify --help flag works
            assert.strictEqual(result.exitCode, 0, '--help should exit with code 0');
            assert.ok(result.stdout, '--help should produce output');
            assert.ok(result.stdout.length > 0, '--help output should not be empty');

            // Verify --help content is similar to help command
            assert.ok(result.stdout.includes('Usage:'), '--help should show usage');
            assert.ok(result.stdout.includes('Commands:'), '--help should show commands');

        } catch (error) {
            throw new Error(`Failed to execute --help: ${error.message}`);
        }
    });

    it('should handle help command with -h short flag', async () => {
        try {
            const result = await cliExecutor.executeCommand('-h');

            // Verify -h flag works
            assert.strictEqual(result.exitCode, 0, '-h should exit with code 0');
            assert.ok(result.stdout, '-h should produce output');
            assert.ok(result.stdout.length > 0, '-h output should not be empty');

            // Verify -h content is similar to help command
            assert.ok(result.stdout.includes('Usage:'), '-h should show usage');
            assert.ok(result.stdout.includes('Commands:'), '-h should show commands');

        } catch (error) {
            throw new Error(`Failed to execute -h: ${error.message}`);
        }
    });

    it('should display version information when help is requested with version', async () => {
        try {
            const result = await cliExecutor.version();

            // Verify version command works
            assert.strictEqual(result.exitCode, 0, 'version should exit with code 0');
            assert.ok(result.stdout, 'version should produce output');
            assert.ok(result.stdout.length > 0, 'version output should not be empty');

            // Verify version format
            const versionMatch = result.stdout.match(/\d+\.\d+\.\d+/);
            assert.ok(versionMatch, 'version should be in semantic version format');

        } catch (error) {
            throw new Error(`Failed to execute version: ${error.message}`);
        }
    });

    it('should handle help for non-existent commands gracefully', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['non-existent-command']);

            // Should fail gracefully
            assert.notStrictEqual(result.exitCode, 0, 'Help for non-existent command should fail');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('not found') ||
                     result.stderr.includes('unknown') ||
                     result.stderr.includes('invalid'),
                     'Should indicate command not found');

        } catch (error) {
            // Expected behavior for non-existent commands
            assert.ok(error.message.includes('not found') ||
                     error.message.includes('unknown'),
                     'Should handle non-existent command gracefully');
        }
    });

    it('should display help with proper formatting and structure', async () => {
        try {
            const result = await cliExecutor.help();

            // Verify output structure
            const lines = result.stdout.split('\n');
            assert.ok(lines.length > 5, 'Help output should have multiple lines');

            // Check for consistent formatting
            const hasIndentation = lines.some(line => line.startsWith('  '));
            assert.ok(hasIndentation, 'Help output should have proper indentation');

            // Check for command descriptions
            const hasDescriptions = lines.some(line => line.length > 20 && !line.startsWith('Usage:'));
            assert.ok(hasDescriptions, 'Help output should include command descriptions');

        } catch (error) {
            throw new Error(`Failed to verify help formatting: ${error.message}`);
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
                const result = await cliExecutor.help();

                assert.strictEqual(result.exitCode, 0, `Help should work from ${dir}`);
                assert.ok(result.stdout, `Help should produce output from ${dir}`);

            } catch (error) {
                throw new Error(`Failed to execute help from ${dir}: ${error.message}`);
            }
        }
    });

    it('should handle help command execution with timeout', async () => {
        try {
            cliExecutor.setTimeout(5000); // 5 second timeout
            const result = await cliExecutor.help();

            assert.strictEqual(result.exitCode, 0, 'Help should complete within timeout');
            assert.ok(result.duration < 5000, 'Help should complete within 5 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Help command timed out');
            }
            throw new Error(`Help command failed: ${error.message}`);
        }
    });

    it('should validate help command output consistency across multiple calls', async () => {
        try {
            const results = await Promise.all([
                cliExecutor.help(),
                cliExecutor.help(),
                cliExecutor.help()
            ]);

            // All calls should succeed
            results.forEach((result, index) => {
                assert.strictEqual(result.exitCode, 0, `Help call ${index + 1} should exit with code 0`);
                assert.ok(result.stdout, `Help call ${index + 1} should produce output`);
            });

            // Output should be consistent
            const firstOutput = results[0].stdout;
            results.slice(1).forEach((result, index) => {
                assert.strictEqual(result.stdout, firstOutput, `Help call ${index + 2} should match first call`);
            });

        } catch (error) {
            throw new Error(`Failed to validate help consistency: ${error.message}`);
        }
    });
});