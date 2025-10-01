/**
 * Integration Test: CLI Page Create Workflow
 * Tests the page create command functionality end-to-end
 */

import { describe, it, expect, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { join } from 'node:path';
import { existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { CLICommandExecutor } from '../framework/cli-executor.js';
import { TestEnvironmentModel } from '../framework/models/test-environment.js';
import { TestSession } from '../framework/test-session.js';
import { TestResult } from '../framework/test-result.js';

describe('Integration Test: CLI Page Create Workflow', () => {
    let cliExecutor;
    let testEnv;
    let testSession;
    let testProjectDir;

    beforeEach(async () => {
        testEnv = new TestEnvironmentModel({
            id: 'integration-test-env-page-create',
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
                name: 'CLI Page Create Integration Test',
                description: 'Testing page create command workflow end-to-end',
                tasks: ['T017']
            },
            config: {
                parallel: false,
                verbose: false,
                cleanupEnabled: true
            }
        });

        // Create a test project first
        testProjectDir = join('/tmp/webkit-cli-test', `page-test-project-${Date.now()}`);

        try {
            // Initialize a test project
            const initResult = await cliExecutor.initProject('base', 'page-test-project', {
                cwd: '/tmp/webkit-cli-test',
                force: true
            });

            if (initResult.exitCode !== 0) {
                console.warn('Failed to initialize test project for page testing');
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
        const mainProjectDir = join('/tmp/webkit-cli-test', 'page-test-project');
        if (existsSync(mainProjectDir)) {
            try {
                rmSync(mainProjectDir, { recursive: true, force: true });
            } catch (error) {
                console.warn(`Failed to cleanup main test project directory: ${error.message}`);
            }
        }
    });

    it('should create a new page with basic options', async () => {
        // This is an integration test - it should test the actual CLI page create functionality
        // We expect this to work if the CLI is properly implemented

        try {
            const result = await cliExecutor.pageCreate('about', {
                title: 'About Us',
                description: 'Learn more about our company',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            // Verify command executed successfully
            assert.strictEqual(result.exitCode, 0, 'Page create command should exit with code 0');
            assert.ok(result.stdout, 'Page create command should produce output');
            assert.ok(result.stdout.length > 0, 'Page create output should not be empty');

            // Verify page was created in the project
            const projectPath = join('/tmp/webkit-cli-test', 'page-test-project');

            // Look for page files
            const projectFiles = readdirSync(projectPath, { recursive: true });

            // Check for page-related files
            const hasPageFiles = projectFiles.some(file =>
                typeof file === 'string' && (
                    file.includes('about') ||
                    file.includes('About') ||
                    file.toLowerCase().includes('page')
                )
            );

            // Should have page files
            assert.ok(hasPageFiles, 'Page files should be created in the project');

            // Test session tracking
            testSession.addTest({
                id: 'T017',
                name: 'CLI Page Create Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T017');
            testSession.finishTest('T017', new TestResult({
                testId: 'T017',
                status: 'PASSED',
                duration: result.duration,
                output: result.stdout,
                command: result.command,
                details: {
                    pageName: 'about',
                    projectPath: projectPath,
                    filesFound: hasPageFiles
                }
            }));

        } catch (error) {
            // If the CLI is not properly implemented, this is expected to fail
            // In a real integration test, we'd want this to pass

            // Record the failure for test session tracking
            testSession.addTest({
                id: 'T017',
                name: 'CLI Page Create Command',
                category: 'INTEGRATION',
                priority: 'HIGH'
            });

            testSession.startTest('T017');
            testSession.finishTest('T017', new TestResult({
                testId: 'T017',
                status: 'FAILED',
                duration: 0,
                output: error.message,
                error: error.message
            }));

            // Re-throw the error to make the test fail
            throw error;
        }
    });

    it('should handle page create in non-project directory gracefully', async () => {
        try {
            const result = await cliExecutor.pageCreate('test-page', {
                cwd: '/tmp' // Not a project directory
            });

            // Should fail gracefully for non-project directory
            assert.notStrictEqual(result.exitCode, 0, 'Page create in non-project directory should fail');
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

    it('should handle page create with force flag', async () => {
        try {
            const result = await cliExecutor.pageCreate('contact', {
                title: 'Contact Us',
                description: 'Get in touch with us',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            // Should succeed with force flag
            assert.strictEqual(result.exitCode, 0, 'Page create with force should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Verify project still exists
            const projectPath = join('/tmp/webkit-cli-test', 'page-test-project');
            assert.ok(existsSync(join(projectPath, 'package.json')), 'Project should still exist after force create');

        } catch (error) {
            throw new Error(`Failed to create page with force flag: ${error.message}`);
        }
    });

    it('should validate page structure after creation', async () => {
        try {
            const result = await cliExecutor.pageCreate('services', {
                title: 'Our Services',
                description: 'What we offer',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Page create should succeed');

            const projectPath = join('/tmp/webkit-cli-test', 'page-test-project');

            // Check for page files
            const projectFiles = readdirSync(projectPath, { recursive: true });

            // Look for common page file patterns
            const hasPageRoute = projectFiles.some(file =>
                typeof file === 'string' && (
                    file.includes('services') ||
                    file.includes('Services')
                )
            );

            const hasSvelteFile = projectFiles.some(file =>
                typeof file === 'string' && file.endsWith('.svelte')
            );

            const hasPageInRoutes = projectFiles.some(file =>
                typeof file === 'string' && file.includes('routes') && (
                    file.includes('services') ||
                    file.includes('Services')
                )
            );

            // Should have page structure evidence
            const structureEvidence = [hasPageRoute, hasSvelteFile, hasPageInRoutes].filter(Boolean).length;
            assert.ok(structureEvidence > 0,
                     `Page should have proper structure. Evidence found: ${structureEvidence}`);

        } catch (error) {
            throw new Error(`Failed to validate page structure: ${error.message}`);
        }
    });

    it('should handle page create with minimal options', async () => {
        try {
            const result = await cliExecutor.pageCreate('minimal-page', {
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            // Should succeed with minimal options
            assert.strictEqual(result.exitCode, 0, 'Page create with minimal options should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Verify page was created
            const projectPath = join('/tmp/webkit-cli-test', 'page-test-project');
            const projectFiles = readdirSync(projectPath, { recursive: true });

            const hasMinimalPage = projectFiles.some(file =>
                typeof file === 'string' && file.includes('minimal-page')
            );

            assert.ok(hasMinimalPage, 'Minimal page should be created');

        } catch (error) {
            throw new Error(`Failed to create page with minimal options: ${error.message}`);
        }
    });

    it('should handle page create with verbose flag', async () => {
        try {
            const result = await cliExecutor.pageCreate('verbose-page', {
                title: 'Verbose Test Page',
                description: 'Testing verbose output',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true,
                verbose: true
            });

            // Verify verbose flag works
            assert.strictEqual(result.exitCode, 0, 'Page create with verbose should succeed');
            assert.ok(result.stdout, 'Should produce output');
            assert.ok(result.stdout.length > 100, 'Verbose output should be detailed');

        } catch (error) {
            throw new Error(`Failed to create page with verbose flag: ${error.message}`);
        }
    });

    it('should handle page create help command', async () => {
        try {
            const result = await cliExecutor.executeCommand('help', ['page', 'create']);

            // Verify help for page create works
            assert.strictEqual(result.exitCode, 0, 'Help for page create should exit with code 0');
            assert.ok(result.stdout, 'Help for page create should produce output');
            assert.ok(result.stdout.includes('page'), 'Help should mention page');
            assert.ok(result.stdout.includes('create'), 'Help should mention create');

        } catch (error) {
            throw new Error(`Failed to get help for page create: ${error.message}`);
        }
    });

    it('should handle creating multiple pages sequentially', async () => {
        const pagesToCreate = [
            { name: 'home', title: 'Home Page', description: 'Welcome to our site' },
            { name: 'blog', title: 'Blog', description: 'Latest news and updates' }
        ];

        for (const pageInfo of pagesToCreate) {
            try {
                const result = await cliExecutor.pageCreate(pageInfo.name, {
                    title: pageInfo.title,
                    description: pageInfo.description,
                    cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                    force: true
                });

                if (result.exitCode === 0) {
                    // Page created successfully
                    assert.ok(result.stdout, `Should produce output for page: ${pageInfo.name}`);
                } else {
                    // Page failed to create
                    assert.ok(result.stderr, `Should show error for page: ${pageInfo.name}`);
                }

            } catch (error) {
                // Expected for some pages
                assert.ok(error.message.includes('failed') ||
                         error.message.includes('error'),
                         `Should handle page creation: ${pageInfo.name}`);
            }
        }
    });

    it('should handle page create with special characters in page name', async () => {
        const specialPageNames = [
            'test-page-123',
            'my-page',
            'page_name'
        ];

        for (const pageName of specialPageNames) {
            try {
                const result = await cliExecutor.pageCreate(pageName, {
                    title: `Test ${pageName}`,
                    description: `Testing page: ${pageName}`,
                    cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                    force: true
                });

                if (result.exitCode === 0) {
                    // Page created successfully
                    const projectPath = join('/tmp/webkit-cli-test', 'page-test-project');
                    const projectFiles = readdirSync(projectPath, { recursive: true });

                    const hasPage = projectFiles.some(file =>
                        typeof file === 'string' && file.includes(pageName)
                    );

                    assert.ok(hasPage, `Page should be created for name: ${pageName}`);
                } else {
                    // Failed gracefully
                    assert.ok(result.stderr, `Should show error for page name: ${pageName}`);
                }

            } catch (error) {
                // Expected for some special characters
                assert.ok(error.message.includes('invalid') ||
                         error.message.includes('format') ||
                         error.message.includes('error'),
                         `Should handle special page name: ${pageName}`);
            }
        }
    });

    it('should handle page create with custom timeout', async () => {
        try {
            cliExecutor.setTimeout(30000); // 30 second timeout
            const result = await cliExecutor.pageCreate('timeout-page', {
                title: 'Timeout Test Page',
                description: 'Testing timeout functionality',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Page create should complete within timeout');
            assert.ok(result.duration < 30000, 'Page create should complete within 30 seconds');

        } catch (error) {
            if (error.message.includes('timeout')) {
                throw new Error('Page create command timed out');
            }
            throw new Error(`Page create command failed: ${error.message}`);
        }
    });

    it('should display progress information during page creation', async () => {
        try {
            const result = await cliExecutor.pageCreate('progress-page', {
                title: 'Progress Test Page',
                description: 'Testing progress information',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Page create should succeed');
            assert.ok(result.stdout, 'Should produce output');

            // Look for progress indicators
            const hasProgressIndicators = result.stdout.includes('Creating') ||
                                        result.stdout.includes('Page') ||
                                        result.stdout.includes('✓') ||
                                        result.stdout.includes('✔') ||
                                        result.stdout.includes('Done') ||
                                        result.stdout.includes('created');

            assert.ok(hasProgressIndicators, 'Should show some progress information');

        } catch (error) {
            throw new Error(`Failed to verify progress information: ${error.message}`);
        }
    });

    it('should handle page create when page already exists', async () => {
        try {
            // Create the page first time
            const firstResult = await cliExecutor.pageCreate('duplicate-page', {
                title: 'Duplicate Test Page',
                description: 'First creation',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            // Try to create the same page again
            const secondResult = await cliExecutor.pageCreate('duplicate-page', {
                title: 'Duplicate Test Page 2',
                description: 'Second creation',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: false // Don't use force to test conflict handling
            });

            // Second attempt should either succeed (idempotent) or fail gracefully
            if (secondResult.exitCode !== 0) {
                assert.ok(secondResult.stderr, 'Should show error message for duplicate page');
                assert.ok(secondResult.stderr.includes('exists') ||
                         secondResult.stderr.includes('already') ||
                         secondResult.stderr.includes('duplicate'),
                         'Should indicate page already exists');
            } else {
                // If it succeeds, that's also acceptable behavior
                assert.ok(secondResult.stdout, 'Should produce output for duplicate page create');
            }

        } catch (error) {
            throw new Error(`Failed to test duplicate page creation: ${error.message}`);
        }
    });

    it('should validate page content after creation', async () => {
        try {
            const result = await cliExecutor.pageCreate('content-test', {
                title: 'Content Test Page',
                description: 'Testing page content validation',
                cwd: join('/tmp/webkit-cli-test', 'page-test-project'),
                force: true
            });

            assert.strictEqual(result.exitCode, 0, 'Page create should succeed');

            const projectPath = join('/tmp/webkit-cli-test', 'page-test-project');
            const projectFiles = readdirSync(projectPath, { recursive: true });

            // Look for page files and check content
            const pageFiles = projectFiles.filter(file =>
                typeof file === 'string' && (
                    file.includes('content-test') ||
                    file.includes('content-test')
                )
            );

            // Check if any page files contain the expected content
            let hasExpectedContent = false;
            for (const file of pageFiles) {
                const filePath = join(projectPath, file);
                if (existsSync(filePath) && !filePath.endsWith('/')) {
                    try {
                        const content = readFileSync(filePath, 'utf8');
                        if (content.includes('Content Test Page') ||
                            content.includes('Testing page content') ||
                            content.toLowerCase().includes('content-test')) {
                            hasExpectedContent = true;
                            break;
                        }
                    } catch (readError) {
                        // Skip files that can't be read
                    }
                }
            }

            assert.ok(hasExpectedContent, 'Page should contain expected content');

        } catch (error) {
            throw new Error(`Failed to validate page content: ${error.message}`);
        }
    });
});