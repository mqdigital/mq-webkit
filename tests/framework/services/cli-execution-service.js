import { spawn, exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = promisify(exec);

/**
 * CLI Command Execution Service
 *
 * Manages execution of CLI commands for testing:
 * - Command execution and management
 * - Process spawning and monitoring
 * - Command output capture and parsing
 * - Command timeout handling
 * - Command retry logic
 * - Command validation and verification
 * - Environment variable management
 * - Command dependency management
 */
export class CLIExecutionService {
  constructor({
    workingDirectory = '/tmp/webkit-cli-test',
    commandTimeout = 30000,
    maxRetries = 3,
    retryDelay = 1000,
    environment = {},
    logger = console,
    validationService = null
  } = {}) {
    this.workingDirectory = workingDirectory;
    this.commandTimeout = commandTimeout;
    this.maxRetries = maxRetries;
    this.retryDelay = retryDelay;
    this.environment = { ...process.env, ...environment };
    this.logger = logger;
    this.validationService = validationService;

    // Runtime properties
    this.activeProcesses = new Map();
    this.commandHistory = [];
    this.commandMetrics = {
      totalCommands: 0,
      successfulCommands: 0,
      failedCommands: 0,
      averageDuration: 0,
      totalDuration: 0
    };
  }

  /**
   * Execute a CLI command
   */
  async executeCommand(command, options = {}) {
    const executionId = this.generateExecutionId();
    const startTime = Date.now();

    const execution = {
      id: executionId,
      command,
      options,
      startTime,
      status: 'running',
      retries: 0
    };

    try {
      this.commandHistory.push(execution);
      this.commandMetrics.totalCommands++;

      const result = await this.executeWithRetry(command, options, execution);

      execution.endTime = Date.now();
      execution.duration = execution.endTime - execution.startTime;
      execution.status = 'completed';
      execution.result = result;

      this.commandMetrics.successfulCommands++;
      this.commandMetrics.totalDuration += execution.duration;
      this.commandMetrics.averageDuration = this.commandMetrics.totalDuration / this.commandMetrics.totalCommands;

      return result;
    } catch (error) {
      execution.endTime = Date.now();
      execution.duration = execution.endTime - execution.startTime;
      execution.status = 'failed';
      execution.error = error.message;

      this.commandMetrics.failedCommands++;

      throw error;
    }
  }

  /**
   * Execute command with retry logic
   */
  async executeWithRetry(command, options, execution) {
    let lastError;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const result = await this.executeSingleCommand(command, options);
        return result;
      } catch (error) {
        lastError = error;
        execution.retries++;

        if (attempt < this.maxRetries) {
          this.logger.warn(`Command failed, retrying (${attempt}/${this.maxRetries}): ${command}`);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }

    throw new Error(`Command failed after ${this.maxRetries} retries: ${lastError.message}`);
  }

  /**
   * Execute a single command
   */
  async executeSingleCommand(command, options = {}) {
    const {
      cwd = this.workingDirectory,
      timeout = this.commandTimeout,
      env = this.environment,
      captureOutput = true,
      expectSuccess = true,
      validation = null
    } = options;

    return new Promise((resolve, reject) => {
      const process = spawn(command, {
        cwd,
        shell: true,
        timeout,
        env: { ...this.environment, ...env },
        stdio: captureOutput ? ['pipe', 'pipe', 'pipe'] : 'inherit'
      });

      const processInfo = {
        pid: process.pid,
        command,
        startTime: Date.now(),
        status: 'running'
      };

      this.activeProcesses.set(process.pid, processInfo);

      let stdout = '';
      let stderr = '';

      if (captureOutput) {
        process.stdout?.on('data', (data) => {
          stdout += data.toString();
        });

        process.stderr?.on('data', (data) => {
          stderr += data.toString();
        });
      }

      process.on('close', async (code, signal) => {
        this.activeProcesses.delete(process.pid);
        processInfo.endTime = Date.now();
        processInfo.duration = processInfo.endTime - processInfo.startTime;
        processInfo.exitCode = code;
        processInfo.signal = signal;

        if (code === 0 || !expectSuccess) {
          const result = {
            success: true,
            exitCode: code,
            signal,
            stdout: stdout.trim(),
            stderr: stderr.trim(),
            duration: processInfo.duration
          };

          // Validate result if validation rules provided
          if (validation) {
            try {
              await this.validateResult(result, validation);
            } catch (validationError) {
              reject(validationError);
              return;
            }
          }

          resolve(result);
        } else {
          const error = new Error(`Command failed with exit code ${code}: ${command}`);
          error.exitCode = code;
          error.stdout = stdout;
          error.stderr = stderr;
          error.signal = signal;
          reject(error);
        }
      });

      process.on('error', (error) => {
        this.activeProcesses.delete(process.pid);
        processInfo.endTime = Date.now();
        processInfo.duration = processInfo.endTime - processInfo.startTime;
        processInfo.error = error.message;

        reject(new Error(`Command execution error: ${error.message}`));
      });
    });
  }

  /**
   * Execute commands in parallel
   */
  async executeCommandsParallel(commands, options = {}) {
    const promises = commands.map(cmd => this.executeCommand(cmd, options));
    return Promise.all(promises);
  }

  /**
   * Execute commands sequentially
   */
  async executeCommandsSequential(commands, options = {}) {
    const results = [];

    for (const command of commands) {
      try {
        const result = await this.executeCommand(command, options);
        results.push(result);
      } catch (error) {
        if (options.stopOnError !== false) {
          throw error;
        }
        results.push({
          success: false,
          error: error.message,
          command
        });
      }
    }

    return results;
  }

  /**
   * Execute command with live output
   */
  async executeCommandWithLiveOutput(command, options = {}) {
    const {
      cwd = this.workingDirectory,
      timeout = this.commandTimeout,
      env = this.environment,
      onStdout,
      onStderr,
      onProgress
    } = options;

    return new Promise((resolve, reject) => {
      const process = spawn(command, {
        cwd,
        shell: true,
        timeout,
        env: { ...this.environment, ...env },
        stdio: ['pipe', 'pipe', 'pipe']
      });

      const processInfo = {
        pid: process.pid,
        command,
        startTime: Date.now(),
        status: 'running'
      };

      this.activeProcesses.set(process.pid, processInfo);

      let stdout = '';
      let stderr = '';

      process.stdout?.on('data', (data) => {
        const chunk = data.toString();
        stdout += chunk;
        if (onStdout) {
          onStdout(chunk);
        }
      });

      process.stderr?.on('data', (data) => {
        const chunk = data.toString();
        stderr += chunk;
        if (onStderr) {
          onStderr(chunk);
        }
      });

      // Progress reporting
      if (onProgress) {
        const progressInterval = setInterval(() => {
          const elapsed = Date.now() - processInfo.startTime;
          onProgress({
            elapsed,
            pid: process.pid,
            command
          });
        }, 1000);

        process.on('close', () => {
          clearInterval(progressInterval);
        });
      }

      process.on('close', (code, signal) => {
        this.activeProcesses.delete(process.pid);
        processInfo.endTime = Date.now();
        processInfo.duration = processInfo.endTime - processInfo.startTime;
        processInfo.exitCode = code;
        processInfo.signal = signal;

        if (code === 0) {
          resolve({
            success: true,
            exitCode: code,
            signal,
            stdout: stdout.trim(),
            stderr: stderr.trim(),
            duration: processInfo.duration
          });
        } else {
          const error = new Error(`Command failed with exit code ${code}: ${command}`);
          error.exitCode = code;
          error.stdout = stdout;
          error.stderr = stderr;
          error.signal = signal;
          reject(error);
        }
      });

      process.on('error', (error) => {
        this.activeProcesses.delete(process.pid);
        processInfo.endTime = Date.now();
        processInfo.duration = processInfo.endTime - processInfo.startTime;
        processInfo.error = error.message;

        reject(new Error(`Command execution error: ${error.message}`));
      });
    });
  }

  /**
   * Validate command result
   */
  async validateResult(result, validation) {
    if (this.validationService) {
      return this.validationService.validate(result, validation);
    }

    // Built-in validation
    if (validation.expectedExitCode !== undefined && result.exitCode !== validation.expectedExitCode) {
      throw new Error(`Expected exit code ${validation.expectedExitCode}, got ${result.exitCode}`);
    }

    if (validation.expectedOutput && !result.stdout.includes(validation.expectedOutput)) {
      throw new Error(`Expected output "${validation.expectedOutput}" not found`);
    }

    if (validation.expectedError && !result.stderr.includes(validation.expectedError)) {
      throw new Error(`Expected error "${validation.expectedError}" not found`);
    }

    if (validation.outputPattern) {
      const regex = new RegExp(validation.outputPattern);
      if (!regex.test(result.stdout)) {
        throw new Error(`Output does not match pattern: ${validation.outputPattern}`);
      }
    }

    return true;
  }

  /**
   * Kill running process
   */
  async killProcess(pid) {
    const process = this.activeProcesses.get(pid);
    if (!process) {
      throw new Error(`Process not found: ${pid}`);
    }

    return new Promise((resolve) => {
      try {
        process.kill('SIGTERM');

        // Wait for graceful shutdown
        setTimeout(() => {
          if (this.activeProcesses.has(pid)) {
            process.kill('SIGKILL');
          }
          resolve();
        }, 5000);
      } catch (error) {
        resolve(); // Process might already be dead
      }
    });
  }

  /**
   * Kill all running processes
   */
  async killAllProcesses() {
    const killPromises = Array.from(this.activeProcesses.keys()).map(pid =>
      this.killProcess(pid).catch(() => {})
    );

    await Promise.all(killPromises);
  }

  /**
   * Get active processes
   */
  getActiveProcesses() {
    return Array.from(this.activeProcesses.values());
  }

  /**
   * Get command history
   */
  getCommandHistory(filters = {}) {
    let history = [...this.commandHistory];

    if (filters.status) {
      history = history.filter(exec => exec.status === filters.status);
    }

    if (filters.command) {
      history = history.filter(exec => exec.command.includes(filters.command));
    }

    if (filters.since) {
      history = history.filter(exec => new Date(exec.startTime) >= filters.since);
    }

    return history.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
  }

  /**
   * Get command metrics
   */
  getCommandMetrics() {
    return {
      ...this.commandMetrics,
      activeProcesses: this.activeProcesses.size,
      successRate: this.commandMetrics.totalCommands > 0
        ? (this.commandMetrics.successfulCommands / this.commandMetrics.totalCommands) * 100
        : 0
    };
  }

  /**
   * Execute WebKit CLI specific commands
   */
  async executeWebKitCommand(command, args = [], options = {}) {
    const fullCommand = `webkit ${command} ${args.join(' ')}`;
    return this.executeCommand(fullCommand, {
      ...options,
      validation: {
        ...options.validation,
        // Add WebKit-specific validation
        expectedExitCode: options.validation?.expectedExitCode ?? 0
      }
    });
  }

  /**
   * Execute help command
   */
  async executeHelpCommand(command = '', options = {}) {
    return this.executeWebKitCommand('help', [command], {
      ...options,
      validation: {
        expectedExitCode: 0,
        expectedOutput: 'Usage:'
      }
    });
  }

  /**
   * Execute version command
   */
  async executeVersionCommand(options = {}) {
    return this.executeWebKitCommand('version', [], {
      ...options,
      validation: {
        expectedExitCode: 0
      }
    });
  }

  /**
   * Execute template commands
   */
  async executeTemplateCommand(action, templateName, options = {}) {
    const args = [action];
    if (templateName) {
      args.push(templateName);
    }

    return this.executeWebKitCommand('template', args, options);
  }

  /**
   * Execute init command
   */
  async executeInitCommand(projectName, templateName, options = {}) {
    const args = [projectName];
    if (templateName) {
      args.push('--template', templateName);
    }

    if (options.force) {
      args.push('--force');
    }

    return this.executeWebKitCommand('init', args, options);
  }

  /**
   * Execute module command
   */
  async executeModuleCommand(action, moduleName, options = {}) {
    const args = [action, moduleName];

    if (options.projectDir) {
      args.push('--project-dir', options.projectDir);
    }

    return this.executeWebKitCommand('module', args, options);
  }

  /**
   * Execute page command
   */
  async executePageCommand(action, pageName, options = {}) {
    const args = [action, pageName];

    if (options.projectDir) {
      args.push('--project-dir', options.projectDir);
    }

    if (options.template) {
      args.push('--template', options.template);
    }

    return this.executeWebKitCommand('page', args, options);
  }

  /**
   * Execute build command
   */
  async executeBuildCommand(options = {}) {
    const args = [];

    if (options.projectDir) {
      args.push('--project-dir', options.projectDir);
    }

    if (options.output) {
      args.push('--output', options.output);
    }

    return this.executeWebKitCommand('build', args, options);
  }

  /**
   * Check if command exists
   */
  async commandExists(command) {
    try {
      await execAsync(`command -v ${command}`);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get command help text
   */
  async getCommandHelp(command) {
    try {
      const result = await this.executeCommand(`${command} --help`, {
        expectSuccess: false
      });
      return result.stdout;
    } catch (error) {
      return error.stdout || error.stderr;
    }
  }

  /**
   * Clean up resources
   */
  async cleanup() {
    await this.killAllProcesses();
    this.activeProcesses.clear();
  }

  // Private helper methods

  /**
   * Generate execution ID
   */
  generateExecutionId() {
    return `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Delay execution
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}