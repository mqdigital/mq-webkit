/**
 * Test Environment Configuration
 * Centralized configuration for all testing tools and utilities
 */

import chalk from 'chalk';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execSync } from 'node:child_process';
import { homedir } from 'node:os';

export class TestEnvironment {
    constructor() {
        this.baseDir = '/tmp/webkit-cli-test';
        this.cliPath = 'webkit';
        this.testTimeout = 30000; // 30 seconds
        this.cleanupEnabled = true;
        this.verbose = false;
        this.reportsDir = join(this.baseDir, 'reports');
        this.tempDir = join(this.baseDir, 'temp');
        this.logsDir = join(this.baseDir, 'logs');

        // Template UUIDs (from existing configuration)
        this.templates = {
            base: {
                uuid: '6a3b9c8d-7e4f-1a2b-3c4d-5e6f7a8b9c0d',
                name: 'base',
                description: 'Base SvelteKit template with minimal setup'
            },
            modern: {
                uuid: '9e8f7a6b-5c4d-3e2f-1a0b-9c8d7e6f5a4b',
                name: 'modern',
                description: 'Modern SvelteKit template with advanced features'
            },
            minimal: {
                uuid: '2b1c4d3e-5f6a-7b8c-9d0e-1f2a3b4c5d6e',
                name: 'minimal',
                description: 'Minimal SvelteKit template for quick starts'
            }
        };

        this.modules = {
            blog: {
                name: 'blog',
                description: 'Blog module with posts and categories',
                dependencies: ['daisyui', 'tailwindcss', '@tailwindcss/typography']
            },
            contact: {
                name: 'contact',
                description: 'Contact form module with validation',
                dependencies: ['daisyui', 'tailwindcss']
            },
            portfolio: {
                name: 'portfolio',
                description: 'Portfolio module with projects showcase',
                dependencies: ['daisyui', 'tailwindcss', 'lucide-svelte']
            }
        };
    }

    async initialize() {
        console.log(chalk.blue('🔧 Initializing test environment...'));

        // Create required directories
        const directories = [this.baseDir, this.reportsDir, this.tempDir, this.logsDir];
        for (const dir of directories) {
            if (!existsSync(dir)) {
                mkdirSync(dir, { recursive: true });
                console.log(chalk.green(`✅ Created directory: ${dir}`));
            }
        }

        // Set environment variables
        process.env.WEBKIT_TEST_MODE = 'true';
        process.env.WEBKIT_TEST_BASE_DIR = this.baseDir;

        // Verify CLI availability
        try {
            execSync(`${this.cliPath} --version`, { stdio: 'pipe', encoding: 'utf8' });
            console.log(chalk.green('✅ WebKit CLI is available'));
        } catch (error) {
            console.log(chalk.yellow('⚠️  WebKit CLI not found in PATH, using relative path'));
            // Try relative path from current directory
            this.cliPath = join(process.cwd(), 'src', 'cli', 'index.ts');
        }

        console.log(chalk.blue('🔧 Test environment initialized successfully'));
        return this;
    }

    getProjectPath(projectName) {
        return join(this.tempDir, projectName);
    }

    async cleanup() {
        if (!this.cleanupEnabled) {
            console.log(chalk.yellow('⚠️  Cleanup disabled, keeping test projects'));
            return;
        }

        console.log(chalk.blue('🧹 Cleaning up test environment...'));

        try {
            // Remove temporary test projects
            if (existsSync(this.tempDir)) {
                execSync(`rm -rf ${this.tempDir}/*`, { stdio: 'pipe' });
                console.log(chalk.green('✅ Cleaned temporary projects'));
            }

            // Keep reports and logs for analysis

            console.log(chalk.blue('🧹 Test environment cleaned successfully'));
        } catch (error) {
            console.log(chalk.red('❌ Error during cleanup:'), error.message);
        }
    }

    getReportPath(type = 'comprehensive') {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        return join(this.reportsDir, `${type}-report-${timestamp}.json`);
    }

    getLogPath(sessionId) {
        return join(this.logsDir, `session-${sessionId}.log`);
    }

    validate() {
        const issues = [];

        if (!existsSync(this.baseDir)) {
            issues.push(`Base directory does not exist: ${this.baseDir}`);
        }

        // Check if CLI is accessible
        try {
            execSync(`${this.cliPath} --version`, { stdio: 'pipe', timeout: 5000 });
        } catch (error) {
            issues.push(`CLI not accessible: ${this.cliPath}`);
        }

        return {
            valid: issues.length === 0,
            issues
        };
    }
}

// Export singleton instance
export const testEnv = new TestEnvironment();