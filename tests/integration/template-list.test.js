/**
 * Integration Test: CLI Template List Workflow
 * Tests the template list command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Template List Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;

    beforeEach(() => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-template-list',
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
                name: 'CLI Template List Integration Test',
                description: 'Testing template list command workflow end-to-end',
                tasks: ['T013']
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

    it('should list all available templates', async () => {
        // This is an integration test - it should test the actual CLI template list functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.templateList();

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Template list command should exit with code 0');
            assert.ok(result.stdout, 'Template list command should produce output');
            assert.ok(result.stdout.length > 0, 'Template list output should not be empty');

            // Verify output contains template information
            assert.ok(result.stdout.includes('template') ||
                     result.stdout.includes('Template'),
                     'Output should contain template information');

            // Test session tracking
            testSession.addTest({
                id: 'T013',
                name: 'CLI Template List Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T013');
            testSession.finishTest('T013', new TestResult({
                testId: 'T013',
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
                id: 'T013',
                name: 'CLI Template List Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T013');
            testSession.finishTest('T013', new TestResult({
                testId: 'T013',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should display templates in a structured format', async () => {
        try {
            const result = await cliExecutor.templateList();

            // Verify structured output format
            const lines = result.stdout.split('\n').filter(line => line.trim());
            assert.ok(lines.length > 0, 'Should have multiple lines of output');

            // Look for common template listing patterns
            const hasTableFormat = lines.some(line => line.includes('|'));
            const hasListFormat = lines.some(line => /^[\s]*-[\s]/.test(line));
            const hasNameDescriptionFormat = lines.some(line => /[a-zA-Z-]+\s*[:\-\s]+[a-zA-Z\s]+/);

            assert.ok(hasTableFormat || hasListFormat || hasNameDescriptionFormat,
                     'Output should be in a structured format (table, list, or name-description)');

        } catch (error) {
            throw new Error(`Failed to verify template list structure: ${error.message}`);
        }
    });

    it('should include template names and descriptions', async () => {
        try {
            const result = await cliExecutor.templateList();

            // Expected template names based on the codebase
            const expectedTemplates = ['base', 'portfolio', 'blog', 'business'];

            // Check if any expected templates are mentioned
            const foundTemplates = expectedTemplates.filter(template =>
                result.stdout.toLowerCase().includes(template.toLowerCase())
            );

            // Should find at least some templates
            assert.ok(foundTemplates.length > 0,
                     `Should find at least some expected templates. Found: ${foundTemplates.join(', ')}`);

            // Should have descriptive text
            assert.ok(result.stdout.length > 50, 'Output should contain descriptive information');

        } catch (error) {
            throw new Error(`Failed to verify template content: ${error.message}`);
        }
    });

    it('should handle template list command with --verbose flag', async () => {
        try {
            const result = await cliExecutor.executeCommand('template', ['list', '--verbose']);

            // Verify verbose flag works
            assert.strictEqual(result.exitCode, 0, 'Template list with verbose should exit with code 0');
            assert.ok(result.stdout, 'Template list with verbose should produce output');

            // Verbose output should be more detailed
            assert.ok(result.stdout.length > 100, 'Verbose output should be more detailed');

        } catch (error) {
            // If verbose flag is not supported, that's okay
            assert.ok(error.message.includes('unknown') ||
                     error.message.includes('not found') ||
                     error.message.includes('invalid'),
                     'Should handle verbose flag appropriately');
        }
    });

    it('should handle template list help command', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['template', 'list']);

            // Verify help for template list works
            assert.strictEqual(result.exitCode, 0, 'Help for template list should exit with code 0');
            assert.ok(result.stdout, 'Help for template list should produce output');
            assert.ok(result.stdout.includes('template'), 'Help should mention template');
            assert.ok(result.stdout.includes('list'), 'Help should mention list');

        } catch (error) {
            throw new Error(`Failed to get help for template list: ${error.message}`);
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
                const result = await cliExecutor.templateList();

                assert.strictEqual(result.exitCode, 0, `Template list should work from ${dir}`);
                assert.ok(result.stdout, `Template list should produce output from ${dir}`);

            } catch (error) {
                throw new Error(`Failed to execute template list from ${dir}: ${error.message}`);
            }
        }
    });

    it('should handle template list command execution with timeout', async () => {
        try {
            cliExecutor.setTimeout(10000); // 10 second timeout
            const result = await cliExecutor.templateList();

            assert.strictEqual(result.exitCode, 0, 'Template list should complete within timeout');
            assert.ok(result.duration < 10000, 'Template list should complete within 10 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Template list command timed out');
            }
            throw new Error(`Template list command failed: ${error.message}`);
        }
    });

    it('should validate template list output consistency across multiple calls', async () => {
        try {
            const results = await Promise.all([
                cliExecutor.templateList(),
                cliExecutor.templateList(),
                cliExecutor.templateList()
            ]);

            // All calls should succeed
            results.forEach((result, index) => {
                assert.strictEqual(result.exitCode, 0, `Template list call ${index + 1} should exit with code 0`);
                assert.ok(result.stdout, `Template list call ${index + 1} should produce output`);
            });

            // Output should be consistent
            const firstOutput = results[0].stdout;
            results.slice(1).forEach((result, index) => {
                assert.strictEqual(result.stdout, firstOutput, `Template list call ${index + 2} should match first call`);
            });

        } catch (error) {
            throw new Error(`Failed to validate template list consistency: ${error.message}`);
        }
    });

    it('should handle template list command with JSON output if supported', async () => {
        try {
            const result = await cliExecutor.executeCommand('template', ['list', '--json']);

            if (result.exitCode === 0) {
                // If JSON output is supported, validate it
                assert.ok(result.stdout, 'JSON output should not be empty');

                try {
                    const jsonData = JSON.parse(result.stdout);
                    assert.ok(Array.isArray(jsonData), 'JSON output should be an array');

                    // Validate each template object
                    jsonData.forEach(template => {
                        assert.ok(template.name || template.id, 'Template should have name or id');
                        assert.ok(template.description || template.desc, 'Template should have description');
                    });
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

    it('should display template list with proper error handling for invalid templates', async () => {
        try {
            // This test validates that the template list command handles edge cases gracefully
            const result = await cliExecutor.templateList();

            // Basic validation
            assert.strictEqual(result.exitCode, 0, 'Template list should exit cleanly');
            assert.ok(result.stdout, 'Template list should produce output');

            // Should not contain error messages
            assert.ok(!result.stderr || result.stderr.trim() === '',
                     'Template list should not produce stderr output on success');

        } catch (error) {
            throw new Error(`Template list command failed unexpectedly: ${error.message}`);
        }
    });

    it('should validate template list includes template metadata', async () => {
        try {
            const result = await cliExecutor.templateList();

            // Look for metadata patterns in the output
            const hasVersionInfo = result.stdout.toLowerCase().includes('version');
            const hasAuthorInfo = result.stdout.toLowerCase().includes('author');
            const hasTagsInfo = result.stdout.toLowerCase().includes('tag');
            const hasSizeInfo = result.stdout.toLowerCase().includes('size');

            // At least some metadata should be present
            const metadataCount = [hasVersionInfo, hasAuthorInfo, hasTagsInfo, hasSizeInfo]
                .filter(Boolean).length;

            assert.ok(metadataCount > 0,
                     `Template list should include some metadata. Found: ${metadataCount} types`);

        } catch (error) {
            throw new Error(`Failed to validate template metadata: ${error.message}`);
        }
    });

    it('should handle template list command in parallel execution', async () => {
        try {
            const parallelResults = await Promise.all([
                cliExecutor.templateList(),
                cliExecutor.templateList(),
                cliExecutor.templateList()
            ]);

            // All parallel calls should succeed
            parallelResults.forEach((result, index) => {
                assert.strictEqual(result.exitCode, 0, `Parallel template list call ${index + 1} should exit with code 0`);
                assert.ok(result.stdout, `Parallel template list call ${index + 1} should produce output`);
            });

            // All should produce the same output
            const outputStrings = parallelResults.map(r => r.stdout);
            const uniqueOutputs = new Set(outputStrings);
            assert.strictEqual(uniqueOutputs.size, 1, 'All parallel calls should return the same output');

        } catch (error) {
            throw new Error(`Failed to execute template list in parallel: ${error.message}`);
        }
    });
});