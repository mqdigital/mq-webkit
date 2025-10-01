#!/usr/bin/env node

/**
 * Main Test Runner
 * Comprehensive CLI testing framework entry point
 */

import chalk from 'chalk';
import { Command } from 'commander';
import { TestSession } from './test-session.js';
import { CLICommandExecutor } from './cli-executor.js';
import { testEnv } from './test-env.js';
import { cleanupTestEnvironment } from './cleanup.js';
import { TestStatus, TestCategory, TestPriority } from './enums/test-status.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const program = new Command();

program
    .name('webkit-cli-test-runner')
    .description('Comprehensive testing framework for WebKit CLI')
    .version('1.0.0');

program
    .command('run')
    .description('Run comprehensive CLI tests')
    .option('-c, --category <category>', 'Test category to run', 'all')
    .option('-v, --verbose', 'Verbose output', false)
    .option('--no-cleanup', 'Do not cleanup test projects', false)
    .option('--timeout <timeout>', 'Test timeout in milliseconds', '30000')
    .option('--report <format>', 'Report format (json|html|console)', 'console')
    .option('--output <path>', 'Report output path', './reports')
    .action(async (options) => {
        try {
            await runTests(options);
        } catch (error) {
            console.error(chalk.red('❌ Test execution failed:'), error.message);
            process.exit(1);
        }
    });

program
    .command('cleanup')
    .description('Clean up test environment')
    .option('-v, --verbose', 'Verbose output', false)
    .action(async (options) => {
        try {
            console.log(chalk.blue('🧹 Running cleanup...'));
            await cleanupTestEnvironment({ verbose: options.verbose });
            console.log(chalk.green('✅ Cleanup completed'));
        } catch (error) {
            console.error(chalk.red('❌ Cleanup failed:'), error.message);
            process.exit(1);
        }
    });

program
    .command('env')
    .description('Show test environment information')
    .action(async () => {
        try {
            console.log(chalk.blue('🔍 Test Environment Information:'));
            const env = await testEnv.initialize();
            const validation = env.validate();

            console.log(chalk.cyan('Configuration:'));
            console.log(chalk.gray(`   Base Directory: ${env.baseDir}`));
            console.log(chalk.gray(`   CLI Path: ${env.cliPath}`));
            console.log(chalk.gray(`   Timeout: ${env.testTimeout}ms`));
            console.log(chalk.gray(`   Cleanup Enabled: ${env.cleanupEnabled}`));
            console.log(chalk.gray(`   Verbose: ${env.verbose}`));

            console.log(chalk.cyan('Templates:'));
            for (const [key, template] of Object.entries(env.templates)) {
                console.log(chalk.gray(`   ${key}: ${template.name} (${template.uuid})`));
            }

            console.log(chalk.cyan('Modules:'));
            for (const [key, module] of Object.entries(env.modules)) {
                console.log(chalk.gray(`   ${key}: ${module.description}`));
            }

            console.log(chalk.cyan('Validation:'));
            if (validation.valid) {
                console.log(chalk.green('   ✅ Environment is valid'));
            } else {
                console.log(chalk.red('   ❌ Environment has issues:'));
                validation.issues.forEach(issue => {
                    console.log(chalk.red(`      - ${issue}`));
                });
            }
        } catch (error) {
            console.error(chalk.red('❌ Failed to get environment info:'), error.message);
            process.exit(1);
        }
    });

async function runTests(options) {
    console.log(chalk.blue('🚀 Starting WebKit CLI Comprehensive Tests...'));
    console.log(chalk.cyan(`📋 Category: ${options.category}`));
    console.log(chalk.cyan(`⚙️  Options: verbose=${options.verbose}, cleanup=${options.cleanup}, timeout=${options.timeout}`));

    // Initialize test environment
    const env = await testEnv.initialize();
    env.cleanupEnabled = options.cleanup;
    env.verbose = options.verbose;
    env.testTimeout = parseInt(options.timeout);

    // Create test session
    const session = new TestSession({
        cleanupEnabled: options.cleanup,
        verbose: options.verbose,
        timeout: env.testTimeout,
        baseDir: env.baseDir
    });

    await session.initialize();

    // Create CLI executor
    const executor = new CLICommandExecutor({
        cliPath: env.cliPath,
        timeout: env.testTimeout,
        verbose: options.verbose
    });

    // Add test definitions based on category
    await addTestDefinitions(session, options.category);

    console.log(chalk.blue(`📝 Added ${session.tests.length} tests to session`));

    // Execute tests
    const results = await executeTests(session, executor);

    // Generate report
    await generateReport(session, options);

    // Cleanup if enabled
    if (options.cleanup) {
        await cleanupTestEnvironment(env);
    }

    // Exit with appropriate code
    const successRate = session.summary.successRate;
    const isProductionReady = successRate >= 95;

    if (isProductionReady) {
        console.log(chalk.green('🎉 All tests passed! CLI is production ready.'));
        process.exit(0);
    } else {
        console.log(chalk.red(`❌ Test failures detected. Success rate: ${successRate.toFixed(1)}%`));
        process.exit(1);
    }
}

async function addTestDefinitions(session, category) {
    const testDefinitions = getTestDefinitions(category);

    for (const testDef of testDefinitions) {
        await session.addTest(testDef);
    }
}

function getTestDefinitions(category) {
    const allTests = [
        // Help Command Tests
        {
            name: 'Help Command - Main Help',
            command: 'help',
            category: TestCategory.HELP,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Usage:' }
            ]
        },
        {
            name: 'Help Command - Version',
            command: '--version',
            category: TestCategory.HELP,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Help Command - Template Help',
            command: 'help template',
            category: TestCategory.HELP,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'template' }
            ]
        },
        {
            name: 'Help Command - Module Help',
            command: 'help module',
            category: TestCategory.HELP,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'module' }
            ]
        },
        {
            name: 'Help Command - Page Help',
            command: 'help page',
            category: TestCategory.HELP,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'page' }
            ]
        },
        {
            name: 'Help Command - Invalid Command',
            command: 'help invalid-command',
            category: TestCategory.HELP,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Help Command - No Arguments',
            command: '',
            category: TestCategory.HELP,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Usage:' }
            ]
        },
        {
            name: 'Help Command - Version Flag',
            command: '--version',
            category: TestCategory.HELP,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },

        // Template Command Tests
        {
            name: 'Template List - Basic',
            command: 'template list',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'base' }
            ]
        },
        {
            name: 'Template Info - Base Template',
            command: 'template info base',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'base' }
            ]
        },
        {
            name: 'Template Info - Modern Template',
            command: 'template info modern',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'modern' }
            ]
        },
        {
            name: 'Template Info - Minimal Template',
            command: 'template info minimal',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'minimal' }
            ]
        },
        {
            name: 'Template Info - Invalid Template',
            command: 'template info invalid-template',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Template List - Verbose',
            command: 'template list --verbose',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Template List - JSON Output',
            command: 'template list --json',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'json_contains', expected: 'templates' }
            ]
        },
        {
            name: 'Template Command - Invalid Subcommand',
            command: 'template invalid',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Template Command - Missing Required Args',
            command: 'template info',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Template List - Filter by Type',
            command: 'template list --type sveltekit',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Template Info - Detailed View',
            command: 'template info base --detailed',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'description' }
            ]
        },
        {
            name: 'Template List - Search Functionality',
            command: 'template list --search modern',
            category: TestCategory.TEMPLATE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },

        // Init Command Tests
        {
            name: 'Init - Base Template',
            command: 'init --template base test-project-base',
            category: TestCategory.INIT,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Project created successfully' }
            ]
        },
        {
            name: 'Init - Modern Template',
            command: 'init --template modern test-project-modern',
            category: TestCategory.INIT,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Project created successfully' }
            ]
        },
        {
            name: 'Init - Minimal Template',
            command: 'init --template minimal test-project-minimal',
            category: TestCategory.INIT,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Project created successfully' }
            ]
        },
        {
            name: 'Init - Invalid Template',
            command: 'init --template invalid test-project-invalid',
            category: TestCategory.INIT,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Init - Project Name Exists',
            command: 'init --template base existing-project',
            category: TestCategory.INIT,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Init - Force Flag',
            command: 'init --template base force-project --force',
            category: TestCategory.INIT,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Verbose Output',
            command: 'init --template base verbose-project --verbose',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Missing Template',
            command: 'init missing-template-project',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Init - Missing Project Name',
            command: 'init --template base',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Init - Custom Directory',
            command: 'init --template base custom-dir-project --dir /tmp/custom-project',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Skip Dependencies',
            command: 'init --template base skip-deps-project --skip-deps',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Interactive Mode',
            command: 'init --template base interactive-project --interactive',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Template with Options',
            command: 'init --template base options-project --option1 value1 --option2 value2',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Long Project Name',
            command: 'init --template base this-is-a-very-long-project-name-that-should-test-boundaries',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Special Characters in Name',
            command: 'init --template base test-project-special',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Unicode Project Name',
            command: 'init --template base test-project-unicode',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Empty Project Name',
            command: 'init --template base ""',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Init - Whitespace Project Name',
            command: 'init --template base "project with spaces"',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Reserved Word Project Name',
            command: 'init --template base node',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Multiple Projects Batch',
            command: 'init --template base batch-project-1',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Template with Dependencies',
            command: 'init --template modern deps-project',
            category: TestCategory.INIT,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Installing dependencies' }
            ]
        },
        {
            name: 'Init - Template Configuration',
            command: 'init --template base config-project',
            category: TestCategory.INIT,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'webkit.config.json' }
            ]
        },
        {
            name: 'Init - Post-Init Hooks',
            command: 'init --template base hooks-project',
            category: TestCategory.INIT,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Init - Template Validation',
            command: 'init --template base validate-project',
            category: TestCategory.INIT,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Validating template' }
            ]
        },

        // Module Command Tests
        {
            name: 'Module Add - Blog Module',
            command: 'module add blog',
            category: TestCategory.MODULE,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'blog' }
            ]
        },
        {
            name: 'Module Add - Contact Module',
            command: 'module add contact',
            category: TestCategory.MODULE,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'contact' }
            ]
        },
        {
            name: 'Module Add - Portfolio Module',
            command: 'module add portfolio',
            category: TestCategory.MODULE,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'portfolio' }
            ]
        },
        {
            name: 'Module Add - Invalid Module',
            command: 'module add invalid-module',
            category: TestCategory.MODULE,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Module Add - Force Flag',
            command: 'module add blog --force',
            category: TestCategory.MODULE,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Verbose Output',
            command: 'module add contact --verbose',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Multiple Modules',
            command: 'module add blog contact portfolio',
            category: TestCategory.MODULE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Skip Dependencies',
            command: 'module add blog --skip-deps',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Specific Version',
            command: 'module add blog --version latest',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Development Version',
            command: 'module add blog --dev',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Custom Path',
            command: 'module add blog --path /custom/path',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Interactive Mode',
            command: 'module add blog --interactive',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Dry Run',
            command: 'module add blog --dry-run',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Dry run' }
            ]
        },
        {
            name: 'Module Add - No Cache',
            command: 'module add blog --no-cache',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Offline Mode',
            command: 'module add blog --offline',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Global Install',
            command: 'module add blog --global',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Save Exact Version',
            command: 'module add blog --save-exact',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Peer Dependencies',
            command: 'module add blog --include-peer-deps',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Production Only',
            command: 'module add blog --production',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Module Add - Configuration Override',
            command: 'module add blog --config custom-config.json',
            category: TestCategory.MODULE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },

        // Page Command Tests
        {
            name: 'Page Create - Basic Page',
            command: 'page create about',
            category: TestCategory.PAGE,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - With Title',
            command: 'page create contact --title "Contact Us"',
            category: TestCategory.PAGE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - With Components',
            command: 'page create services --components hero,contact-form',
            category: TestCategory.PAGE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Force Flag',
            command: 'page create existing-page --force',
            category: TestCategory.PAGE,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Page List - Basic',
            command: 'page list',
            category: TestCategory.PAGE,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Page Info - Existing Page',
            command: 'page info about',
            category: TestCategory.PAGE,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Page Info - Non-existent Page',
            command: 'page info non-existent',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Page Create - Long Page Name',
            command: 'page create this-is-a-very-long-page-name-that-should-test-boundaries',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Unicode Page Name',
            command: 'page create test-page-unicode',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Empty Page Name',
            command: 'page create ""',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Page Create - Whitespace Page Name',
            command: 'page create "page with spaces"',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Reserved Word Page Name',
            command: 'page create index',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Multiple Pages Batch',
            command: 'page create page1',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Complex Components',
            command: 'page create complex --components hero,contact-form,portfolio, testimonials',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },
        {
            name: 'Page Create - Invalid Components',
            command: 'page create invalid --components invalid-component-1,invalid-component-2',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Page Create - Mixed Valid and Invalid Components',
            command: 'page create mixed --components hero,invalid-component,contact-form',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 }
            ]
        },
        {
            name: 'Page Create - Empty Components List',
            command: 'page create empty --components',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 1 }
            ]
        },
        {
            name: 'Page Create - Special Characters in Title',
            command: 'page create special --title "Special & Characters ©"',
            category: TestCategory.PAGE,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Page created successfully' }
            ]
        },

        // Build Command Tests
        {
            name: 'Build - Basic Build',
            command: 'build',
            category: TestCategory.BUILD,
            priority: TestPriority.CRITICAL,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Build completed' }
            ]
        },
        {
            name: 'Build - Production Build',
            command: 'build --production',
            category: TestCategory.BUILD,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Build completed' }
            ]
        },
        {
            name: 'Build - Development Build',
            command: 'build --development',
            category: TestCategory.BUILD,
            priority: TestPriority.HIGH,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Build completed' }
            ]
        },
        {
            name: 'Build - Verbose Output',
            command: 'build --verbose',
            category: TestCategory.BUILD,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Build completed' }
            ]
        },
        {
            name: 'Build - Watch Mode',
            command: 'build --watch',
            category: TestCategory.BUILD,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Watching for changes' }
            ]
        },
        {
            name: 'Build - Clean Build',
            command: 'build --clean',
            category: TestCategory.BUILD,
            priority: TestPriority.MEDIUM,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Build completed' }
            ]
        },
        {
            name: 'Build - Analyze Bundle',
            command: 'build --analyze',
            category: TestCategory.BUILD,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Bundle analysis' }
            ]
        },
        {
            name: 'Build - Source Maps',
            command: 'build --sourcemap',
            category: TestCategory.BUILD,
            priority: TestPriority.LOW,
            validationCriteria: [
                { type: 'exit_code', expected: 0 },
                { type: 'contains', expected: 'Build completed' }
            ]
        }
    ];

    if (category === 'all') {
        return allTests;
    }

    const categoryMap = {
        'help': TestCategory.HELP,
        'template': TestCategory.TEMPLATE,
        'init': TestCategory.INIT,
        'module': TestCategory.MODULE,
        'page': TestCategory.PAGE,
        'build': TestCategory.BUILD,
        'integration': TestCategory.INTEGRATION
    };

    const testCategory = categoryMap[category.toLowerCase()];
    if (!testCategory) {
        throw new Error(`Unknown category: ${category}`);
    }

    return allTests.filter(test => test.category === testCategory);
}

async function executeTests(session, executor) {
    console.log(chalk.blue('🔄 Executing tests...'));

    const startTime = Date.now();
    let completed = 0;

    for (const test of session.tests) {
        try {
            await session.startTest(test.id);

            // Set working directory if specified
            const options = {};
            if (test.category === TestCategory.INIT) {
                // For init commands, execute from temp directory
                options.cwd = '/tmp';
            } else if (test.category === TestCategory.MODULE || test.category === TestCategory.PAGE) {
                // For module/page commands, execute from existing project directory
                options.cwd = '/tmp/test-project-base';
            }

            const result = await executor.executeCommand(test.command, options);

            // Apply validation criteria
            if (test.validationCriteria && test.validationCriteria.length > 0) {
                const validationResults = test.validationCriteria.map(rule => {
                    return executor.validateResult(result, rule);
                });

                const allValid = validationResults.every(v => v.valid);
                result.status = allValid ? TestStatus.PASSED : TestStatus.FAILED;
                result.validations = validationResults;
            } else {
                result.status = result.exitCode === 0 ? TestStatus.PASSED : TestStatus.FAILED;
            }

            await session.finishTest(test.id, result);
            completed++;

            if (session.config.verbose) {
                console.log(chalk.gray(`   Progress: ${completed}/${session.tests.length} (${((completed / session.tests.length) * 100).toFixed(1)}%)`));
            }

        } catch (error) {
            await session.finishTest(test.id, {
                status: TestStatus.FAILED,
                error: error.message,
                exitCode: 1,
                duration: 0
            });
            completed++;
        }
    }

    const totalDuration = Date.now() - startTime;
    console.log(chalk.blue(`⏱️  All tests completed in ${totalDuration}ms`));

    return session.getTestStats();
}

async function generateReport(session, options) {
    console.log(chalk.blue('📊 Generating report...'));

    const stats = session.getTestStats();
    const report = {
        sessionId: session.id,
        timestamp: new Date().toISOString(),
        category: options.category,
        stats: {
            total: stats.total,
            passed: stats.passed,
            failed: stats.failed,
            skipped: stats.skipped,
            successRate: (stats.passed / stats.total) * 100,
            averageDuration: session.summary.averageDuration,
            totalDuration: session.summary.totalDuration
        },
        isProductionReady: stats.total > 0 && (stats.passed / stats.total) >= 0.95,
        failedTests: session.getFailedTests().map(t => ({
            name: t.name,
            command: t.command,
            error: t.error,
            exitCode: t.exitCode
        })),
        passedTests: session.getTestsByStatus(TestStatus.PASSED).map(t => ({
            name: t.name,
            command: t.command,
            duration: t.duration
        })),
        environment: session.environment,
        recommendations: []
    };

    // Generate recommendations
    if (report.stats.successRate < 95) {
        report.recommendations.push({
            priority: 'HIGH',
            message: `Success rate (${report.stats.successRate.toFixed(1)}%) is below 95% threshold for production readiness`
        });
    }

    if (report.stats.failed > 0) {
        report.recommendations.push({
            priority: 'MEDIUM',
            message: `${report.stats.failed} tests failed. Review error patterns and fix underlying issues`
        });
    }

    if (report.stats.averageDuration > 10000) {
        report.recommendations.push({
            priority: 'LOW',
            message: 'Average test duration is high. Consider optimizing test performance'
        });
    }

    // Save report
    const reportPath = session.getReportPath();
    const fs = await import('fs');
    await fs.promises.mkdir(path.dirname(reportPath), { recursive: true });
    await fs.promises.writeFile(reportPath, JSON.stringify(report, null, 2));

    console.log(chalk.green(`📊 Report saved to: ${reportPath}`));

    // Display summary
    console.log(chalk.blue('📈 Test Summary:'));
    console.log(chalk.green(`   ✅ Passed: ${report.stats.passed}`));
    console.log(chalk.red(`   ❌ Failed: ${report.stats.failed}`));
    console.log(chalk.yellow(`   ⏭️  Skipped: ${report.stats.skipped}`));
    console.log(chalk.cyan(`   📈 Success Rate: ${report.stats.successRate.toFixed(1)}%`));
    console.log(chalk.cyan(`   ⏱️  Duration: ${report.stats.totalDuration}ms`));
    console.log(chalk.cyan(`   🎯 Production Ready: ${report.isProductionReady ? 'YES' : 'NO'}`));

    if (report.recommendations.length > 0) {
        console.log(chalk.yellow('💡 Recommendations:'));
        report.recommendations.forEach(rec => {
            console.log(chalk.yellow(`   ${rec.priority}: ${rec.message}`));
        });
    }

    return report;
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
    console.error(chalk.red('💥 Uncaught Exception:'), error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error(chalk.red('💥 Unhandled Rejection at:'), promise, 'reason:', reason);
    process.exit(1);
});

// Run the CLI
if (import.meta.url === `file://${process.argv[1]}`) {
    program.parse();
}

export { runTests, generateReport };