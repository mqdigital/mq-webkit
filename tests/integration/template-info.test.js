/**
 * Integration Test: CLI Template Info Workflow
 * Tests the template info command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Template Info Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;

    beforeEach(() => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-template-info',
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
                name: 'CLI Template Info Integration Test',
                description: 'Testing template info command workflow end-to-end',
                tasks: ['T014']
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

    it('should display information for a valid template', async () => {
        // This is an integration test - it should test the actual CLI template info functionality
        // We expect this to work if the CLI is properly implemented

        try {
            // Test with a common template name
            const result = await cliExecutor.templateInfo('base');

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Template info command should exit with code 0');
            assert.ok(result.stdout, 'Template info command should produce output');
            assert.ok(result.stdout.length > 0, 'Template info output should not be empty');

            // Verify output contains template information
            assert.ok(result.stdout.toLowerCase().includes('base'), 'Output should reference the base template');
            assert.ok(result.stdout.length > 50, 'Output should contain detailed information');

            // Test session tracking
            testSession.addTest({
                id: 'T014',
                name: 'CLI Template Info Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T014');
            testSession.finishTest('T014', new TestResult({
                testId: 'T014',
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
                id: 'T014',
                name: 'CLI Template Info Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T014');
            testSession.finishTest('T014', new TestResult({
                testId: 'T014',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should handle template info for non-existent template gracefully', async () => {
        try {
            const result = await cliExecutor.templateInfo('non-existent-template');

            // Should fail gracefully for non-existent template
            assert.notStrictEqual(result.exitCode, 0, 'Template info for non-existent template should fail');
            assert.ok(result.stderr, 'Should show error message');
            assert.ok(result.stderr.includes('not found') ||
                     result.stderr.includes('unknown') ||
                     result.stderr.includes('invalid') ||
                     result.stderr.includes('does not exist'),
                     'Should indicate template not found');

        } catch (error) {
            // Expected behavior for non-existent templates
            assert.ok(error.message.includes('not found') ||
                     error.message.includes('unknown') ||
                     error.message.includes('does not exist'),
                     'Should handle non-existent template gracefully');
        }
    });

    it('should display detailed template information including description', async () => {
        try {
            const result = await cliExecutor.templateInfo('base');

            // Verify detailed information is present
            assert.ok(result.stdout.length > 100, 'Template info should be detailed');

            // Look for common template information fields
            const hasDescription = result.stdout.toLowerCase().includes('description') ||
                                 result.stdout.toLowerCase().includes('desc');
            const hasFeatures = result.stdout.toLowerCase().includes('feature') ||
                               result.stdout.toLowerCase().includes('capability');
            const hasDependencies = result.stdout.toLowerCase().includes('depend') ||
                                   result.stdout.toLowerCase().includes('require');
            const hasUsage = result.stdout.toLowerCase().includes('usage') ||
                             result.stdout.toLowerCase().includes('install') ||
                             result.stdout.toLowerCase().includes('init');

            // Should have some detailed information
            const detailCount = [hasDescription, hasFeatures, hasDependencies, hasUsage]
                .filter(Boolean).length;

            assert.ok(detailCount >= 2,
                     `Template info should include detailed information. Found: ${detailCount} types`);

        } catch (error) {
            throw new Error(`Failed to verify template info details: ${error.message}`);
        }
    });

    it('should handle template info command with --verbose flag', async () => {
        try {
            const result = await cliExecutor.executeCommand('template', ['info', 'base', '--verbose']);

            // Verify verbose flag works
            assert.strictEqual(result.exitCode, 0, 'Template info with verbose should exit with code 0');
            assert.ok(result.stdout, 'Template info with verbose should produce output');

            // Verbose output should be more detailed
            assert.ok(result.stdout.length > 150, 'Verbose output should be more detailed');

        } catch (error) {
            // If verbose flag is not supported, try without it
            try {
                const result = await cliExecutor.templateInfo('base');
                assert.strictEqual(result.exitCode, 0, 'Template info should work without verbose');
            } catch (fallbackError) {
                throw new Error(`Template info command failed with and without verbose: ${fallbackError.message}`);
            }
        }
    });

    it('should handle template info help command', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['template', 'info']);

            // Verify help for template info works
            assert.strictEqual(result.exitCode, 0, 'Help for template info should exit with code 0');
            assert.ok(result.stdout, 'Help for template info should produce output');
            assert.ok(result.stdout.includes('template'), 'Help should mention template');
            assert.ok(result.stdout.includes('info'), 'Help should mention info');

        } catch (error) {
            throw new Error(`Failed to get help for template info: ${error.message}`);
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
                const result = await cliExecutor.templateInfo('base');

                assert.strictEqual(result.exitCode, 0, `Template info should work from ${dir}`);
                assert.ok(result.stdout, `Template info should produce output from ${dir}`);

            } catch (error) {
                throw new Error(`Failed to execute template info from ${dir}: ${error.message}`);
            }
        }
    });

    it('should handle template info command execution with timeout', async () => {
        try {
            cliExecutor.setTimeout(10000); // 10 second timeout
            const result = await cliExecutor.templateInfo('base');

            assert.strictEqual(result.exitCode, 0, 'Template info should complete within timeout');
            assert.ok(result.duration < 10000, 'Template info should complete within 10 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Template info command timed out');
            }
            throw new Error(`Template info command failed: ${error.message}`);
        }
    });

    it('should validate template info output consistency across multiple calls', async () => {
        try {
            const results = await Promise.all([
                cliExecutor.templateInfo('base'),
                cliExecutor.templateInfo('base'),
                cliExecutor.templateInfo('base')
            ]);

            // All calls should succeed
            results.forEach((result, index) => {
                assert.strictEqual(result.exitCode, 0, `Template info call ${index + 1} should exit with code 0`);
                assert.ok(result.stdout, `Template info call ${index + 1} should produce output`);
            });

            // Output should be consistent
            const firstOutput = results[0].stdout;
            results.slice(1).forEach((result, index) => {
                assert.strictEqual(result.stdout, firstOutput, `Template info call ${index + 2} should match first call`);
            });

        } catch (error) {
            throw new Error(`Failed to validate template info consistency: ${error.message}`);
        }
    });

    it('should handle template info command with JSON output if supported', async () => {
        try {
            const result = await cliExecutor.executeCommand('template', ['info', 'base', '--json']);

            if (result.exitCode === 0) {
                // If JSON output is supported, validate it
                assert.ok(result.stdout, 'JSON output should not be empty');

                try {
                    const jsonData = JSON.parse(result.stdout);
                    assert.ok(typeof jsonData === 'object', 'JSON output should be an object');
                    assert.ok(jsonData.name || jsonData.id, 'Template should have name or id');
                    assert.ok(jsonData.description || jsonData.desc, 'Template should have description');
                } catch (parseError) {
                    assert.fail(`JSON output should be valid JSON: ${parseError.message}`);
                }
            } else {
                // If JSON is not supported, that's okay
                assert.ok(result.stderr.includes('unknown') ||
                         result.stderr.includes('not found') ||
                         result.stderr.includes('invalid'),
                         'Should handle JSON flag appropriately if not supported');
            }

        } catch (error) {
            throw new Error(`Failed to test JSON output: ${error.message}`);
        }
    });

    it('should display template info with proper error handling for invalid template names', async () => {
        const invalidTemplateNames = [
            '',
            'invalid-template-name-with-special-chars!@#',
            'a'.repeat(100), // Very long name
            'template/with/slashes',
            'template\\with\\backslashes'
        ];

        for (const invalidName of invalidTemplateNames) {
            try {
                const result = await cliExecutor.templateInfo(invalidName);

                // Should fail gracefully for invalid names
                if (result.exitCode === 0) {
                    // Some invalid names might be valid, but output should be reasonable
                    assert.ok(result.stdout.length > 0, 'Should produce some output even for unusual names');
                } else {
                    assert.ok(result.stderr, 'Should show error message for invalid template name');
                    assert.ok(result.stderr.includes('invalid') ||
                             result.stderr.includes('not found') ||
                             result.stderr.includes('error'),
                             `Should handle invalid template name: ${invalidName}`);
                }

            } catch (error) {
                // Expected behavior for invalid names
                assert.ok(error.message.includes('invalid') ||
                         error.message.includes('not found') ||
                         error.message.includes('error'),
                         `Should handle invalid template name gracefully: ${invalidName}`);
            }
        }
    });

    it('should validate template info includes template technical details', async () => {
        try {
            const result = await cliExecutor.templateInfo('base');

            // Look for technical details in the output
            const hasTechInfo = result.stdout.toLowerCase().includes('svelte') ||
                               result.stdout.toLowerCase().includes('tailwind') ||
                               result.stdout.toLowerCase().includes('daisyui') ||
                               result.stdout.toLowerCase().includes('kit') ||
                               result.stdout.toLowerCase().includes('javascript') ||
                               result.stdout.toLowerCase().includes('css');

            assert.ok(hasTechInfo, 'Template info should include technical details about the template stack');

        } catch (error) {
            throw new Error(`Failed to validate template technical details: ${error.message}`);
        }
    });

    it('should handle template info command for multiple different templates', async () => {
        const templateNames = ['base', 'portfolio', 'blog']; // Common template names

        for (const templateName of templateNames) {
            try {
                const result = await cliExecutor.templateInfo(templateName);

                if (result.exitCode === 0) {
                    // Template exists and info was retrieved
                    assert.ok(result.stdout, `Template info for ${templateName} should produce output`);
                    assert.ok(result.stdout.length > 50, `Template info for ${templateName} should be detailed`);
                    assert.ok(result.stdout.toLowerCase().includes(templateName.toLowerCase()),
                             `Output for ${templateName} should reference the template`);
                } else {
                    // Template might not exist, should fail gracefully
                    assert.ok(result.stderr, `Should show error for non-existent template: ${templateName}`);
                }

            } catch (error) {
                // Expected if template doesn't exist
                assert.ok(error.message.includes('not found') ||
                         error.message.includes('unknown') ||
                         error.message.includes('does not exist'),
                         `Should handle non-existent template: ${templateName}`);
            }
        }
    });
});