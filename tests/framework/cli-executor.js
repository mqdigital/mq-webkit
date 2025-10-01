/**
 * CLI Command Execution Utilities
 * Handles execution of CLI commands for testing
 */

import chalk from 'chalk';
import { spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';

const exec = promisify(require('node:child_process').exec);

export class CLICommandExecutor {
    constructor(config = {}) {
        this.cliPath = config.cliPath || 'webkit';
        this.timeout = config.timeout || 30000;
        this.verbose = config.verbose || false;
        this.workingDir = config.workingDir || process.cwd();
        this.env = {
            ...process.env,
            WEBKIT_TEST_MODE: 'true',
            ...config.env
        };
        this.maxOutputLength = config.maxOutputLength || 10000;
    }

    async executeCommand(command, options = {}) {
        const {
            args = [],
            cwd = this.workingDir,
            timeout = this.timeout,
            captureOutput = true,
            throwOnError = false
        } = options;

        const fullCommand = `${this.cliPath} ${command} ${args.join(' ')}`;

        if (this.verbose) {
            console.log(chalk.blue('🔧 Executing command:'));
            console.log(chalk.gray(`   Command: ${fullCommand}`));
            console.log(chalk.gray(`   Working Dir: ${cwd}`));
            console.log(chalk.gray(`   Timeout: ${timeout}ms`));
        }

        const startTime = Date.now();
        let result = {
            command: fullCommand,
            exitCode: null,
            stdout: '',
            stderr: '',
            error: null,
            duration: null,
            timedOut: false
        };

        try {
            if (captureOutput) {
                result = await this.executeWithCapture(fullCommand, { cwd, timeout });
            } else {
                result = await this.executeWithoutCapture(fullCommand, { cwd, timeout });
            }

            result.duration = Date.now() - startTime;

            if (this.verbose) {
                this.logExecutionResult(result);
            }

            if (throwOnError && result.exitCode !== 0) {
                throw new Error(`Command failed with exit code ${result.exitCode}: ${result.stderr || result.stdout}`);
            }

            return result;
        } catch (error) {
            result.duration = Date.now() - startTime;
            result.error = error.message;
            result.exitCode = error.code || 1;

            if (this.verbose) {
                console.log(chalk.red('❌ Command execution failed:'));
                console.log(chalk.red(`   Error: ${error.message}`));
            }

            if (throwOnError) {
                throw error;
            }

            return result;
        }
    }

    async executeWithCapture(command, options = {}) {
        const { cwd = this.workingDir, timeout = this.timeout } = options;

        return new Promise((resolve, reject) => {
            const child = spawn(command, [], {
                shell: true,
                cwd,
                env: this.env,
                timeout,
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let stdout = '';
            let stderr = '';

            child.stdout.on('data', (data) => {
                stdout += data.toString();
                if (stdout.length > this.maxOutputLength) {
                    stdout = stdout.substring(0, this.maxOutputLength) + '... [truncated]';
                }
            });

            child.stderr.on('data', (data) => {
                stderr += data.toString();
                if (stderr.length > this.maxOutputLength) {
                    stderr = stderr.substring(0, this.maxOutputLength) + '... [truncated]';
                }
            });

            child.on('close', (code) => {
                resolve({
                    command,
                    exitCode: code,
                    stdout: stdout.trim(),
                    stderr: stderr.trim(),
                    error: null,
                    timedOut: false
                });
            });

            child.on('error', (error) => {
                resolve({
                    command,
                    exitCode: 1,
                    stdout: '',
                    stderr: error.message,
                    error: error.message,
                    timedOut: false
                });
            });

            child.on('exit', (code, signal) => {
                if (signal === 'SIGTERM') {
                    resolve({
                        command,
                        exitCode: 1,
                        stdout: '',
                        stderr: 'Command timed out',
                        error: 'Command timed out',
                        timedOut: true
                    });
                }
            });
        });
    }

    async executeWithoutCapture(command, options = {}) {
        const { cwd = this.workingDir, timeout = this.timeout } = options;

        try {
            await exec(command, {
                cwd,
                env: this.env,
                timeout
            });

            return {
                command,
                exitCode: 0,
                stdout: '',
                stderr: '',
                error: null,
                timedOut: false
            };
        } catch (error) {
            return {
                command,
                exitCode: error.code || 1,
                stdout: '',
                stderr: error.message,
                error: error.message,
                timedOut: error.signal === 'SIGTERM'
            };
        }
    }

    logExecutionResult(result) {
        const statusColor = result.exitCode === 0 ? 'green' : 'red';
        const statusSymbol = result.exitCode === 0 ? '✅' : '❌';

        console.log(chalk[statusColor](`${statusSymbol} Command executed:`));
        console.log(chalk.gray(`   Command: ${result.command}`));
        console.log(chalk.gray(`   Duration: ${result.duration}ms`));
        console.log(chalk.gray(`   Exit Code: ${result.exitCode}`));

        if (result.stdout) {
            console.log(chalk.blue(`   Output: ${result.stdout}`));
        }

        if (result.stderr) {
            console.log(chalk.red(`   Error: ${result.stderr}`));
        }

        if (result.timedOut) {
            console.log(chalk.yellow('   ⏱️  Command timed out'));
        }
    }

    // Common CLI command helpers
    async help(command = '') {
        return this.executeCommand('help', [command]);
    }

    async version() {
        return this.executeCommand('--version');
    }

    async templateList() {
        return this.executeCommand('template', ['list']);
    }

    async templateInfo(templateName) {
        return this.executeCommand('template', ['info', templateName]);
    }

    async initProject(templateName, projectName, options = {}) {
        const args = ['init', '--template', templateName, projectName];

        if (options.force) args.push('--force');
        if (options.verbose) args.push('--verbose');

        return this.executeCommand('', args, { cwd: options.cwd });
    }

    async moduleAdd(moduleName, options = {}) {
        const args = ['module', 'add', moduleName];

        if (options.force) args.push('--force');
        if (options.verbose) args.push('--verbose');

        return this.executeCommand('', args, { cwd: options.cwd });
    }

    async pageCreate(pageName, options = {}) {
        const args = ['page', 'create', pageName];

        if (options.title) args.push('--title', options.title);
        if (options.description) args.push('--description', options.description);
        if (options.components) args.push('--components', options.components);
        if (options.force) args.push('--force');

        return this.executeCommand('', args, { cwd: options.cwd });
    }

    async pageList() {
        return this.executeCommand('page', ['list']);
    }

    async pageInfo(pageName) {
        return this.executeCommand('page', ['info', pageName]);
    }

    async buildProject(projectPath) {
        return this.executeCommand('build', [], { cwd: projectPath });
    }

    async devServer(projectPath) {
        return this.executeCommand('dev', [], {
            cwd: projectPath,
            timeout: 10000, // Shorter timeout for dev server
            captureOutput: false
        });
    }

    // Batch execution for multiple commands
    async executeBatch(commands) {
        const results = [];

        for (const command of commands) {
            const result = await this.executeCommand(command.command, command.options);
            results.push({
                ...command,
                result,
                success: result.exitCode === 0
            });
        }

        return {
            results,
            totalCommands: commands.length,
            successful: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length,
            successRate: (results.filter(r => r.success).length / commands.length) * 100
        };
    }

    // Execute command with validation
    async executeWithValidation(command, validationRules = []) {
        const result = await this.executeCommand(command);

        const validationResults = [];
        for (const rule of validationRules) {
            const validation = this.validateResult(result, rule);
            validationResults.push(validation);
        }

        return {
            ...result,
            validations: validationResults,
            isValid: validationResults.every(v => v.valid)
        };
    }

    validateResult(result, rule) {
        const { type, expected, field = 'stdout' } = rule;

        try {
            const value = result[field] || '';

            switch (type) {
                case 'contains':
                    return {
                        valid: value.includes(expected),
                        rule: type,
                        expected,
                        actual: value.substring(0, 100)
                    };

                case 'matches':
                    const regex = new RegExp(expected);
                    return {
                        valid: regex.test(value),
                        rule: type,
                        expected,
                        actual: value.substring(0, 100)
                    };

                case 'exit_code':
                    return {
                        valid: result.exitCode === expected,
                        rule: type,
                        expected,
                        actual: result.exitCode
                    };

                case 'json_contains':
                    try {
                        const json = JSON.parse(value);
                        const contains = JSON.stringify(json).includes(expected);
                        return {
                            valid: contains,
                            rule: type,
                            expected,
                            actual: 'JSON parsed successfully'
                        };
                    } catch (error) {
                        return {
                            valid: false,
                            rule: type,
                            expected,
                            actual: `Invalid JSON: ${error.message}`
                        };
                    }

                default:
                    return {
                        valid: false,
                        rule: type,
                        expected: 'Unknown validation rule',
                        actual: 'Validation not performed'
                    };
            }
        } catch (error) {
            return {
                valid: false,
                rule: type,
                expected,
                actual: `Validation error: ${error.message}`
            };
        }
    }

    setWorkingDir(dir) {
        this.workingDir = dir;
    }

    setTimeout(timeout) {
        this.timeout = timeout;
    }

    setVerbose(verbose) {
        this.verbose = verbose;
    }

    setEnvironment(env) {
        this.env = { ...this.env, ...env };
    }
}