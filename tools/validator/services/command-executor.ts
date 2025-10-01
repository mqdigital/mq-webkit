import { spawn, ChildProcess } from 'child_process';
import { CLICommand } from '../models/cli-command';
import { promisify } from 'util';
import { exec as execCallback } from 'child_process';

const exec = promisify(execCallback);

/**
 * Service for executing CLI commands and capturing results.
 * Handles process spawning, output capture, and timeout management.
 */
export class CommandExecutor {
  private readonly timeout: number;
  private readonly maxOutputSize: number;

  constructor(timeout: number = 300000, maxOutputSize: number = 1024 * 1024) {
    this.timeout = timeout; // 5 minutes default timeout
    this.maxOutputSize = maxOutputSize; // 1MB max output size
  }

  /**
   * Execute a CLI command and capture the result
   */
  async executeCommand(command: string, args: string[], options: {
    cwd?: string;
    env?: Record<string, string>;
    timeout?: number;
  } = {}): Promise<CLICommand> {
    const startTime = Date.now();
    const executionTimeout = options.timeout || this.timeout;

    try {
      const result = await exec(`${command} ${args.join(' ')}`, {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        timeout: executionTimeout,
        maxBuffer: this.maxOutputSize
      });

      const executionTime = Date.now() - startTime;

      return CLICommand.fromChildProcess(
        command as any,
        args,
        {
          exitCode: 0,
          stdout: result.stdout,
          stderr: result.stderr,
          executionTime
        }
      );

    } catch (error: any) {
      const executionTime = Date.now() - startTime;

      if (error.code === 'ETIMEDOUT') {
        try {
          return CLICommand.failed(
            command as any,
            args,
            124, // Timeout exit code
            `Command timed out after ${executionTimeout}ms`,
            executionTime
          );
        } catch (validationError) {
          // If CLICommand validation fails, create a minimal result
          return {
            command: command as any,
            args,
            executionTimestamp: new Date(),
            exitCode: 124,
            stderr: `Command timed out after ${executionTimeout}ms`,
            executionTime,
            success: false
          } as any;
        }
      }

      try {
        return CLICommand.failed(
          command as any,
          args,
          error.code || 1,
          error.stderr || error.message || 'Unknown error',
          executionTime
        );
      } catch (validationError) {
        // If CLICommand validation fails, create a minimal result
        return {
          command: command as any,
          args,
          executionTimestamp: new Date(),
          exitCode: error.code || 1,
          stderr: error.stderr || error.message || 'Unknown error',
          executionTime,
          success: false
        } as any;
      }
    }
  }

  /**
   * Execute a command with streaming output
   */
  async executeCommandWithStream(
    command: string,
    args: string[],
    options: {
      cwd?: string;
      env?: Record<string, string>;
      timeout?: number;
      onOutput?: (data: { type: 'stdout' | 'stderr'; data: string }) => void;
    } = {}
  ): Promise<CLICommand> {
    const startTime = Date.now();
    const executionTimeout = options.timeout || this.timeout;
    const stdoutChunks: string[] = [];
    const stderrChunks: string[] = [];

    return new Promise((resolve) => {
      const child = spawn(command, args, {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        stdio: ['pipe', 'pipe', 'pipe']
      });

      const timeoutId = setTimeout(() => {
        child.kill('SIGTERM');
        resolve(CLICommand.failed(
          command as any,
          args,
          124,
          `Command timed out after ${executionTimeout}ms`,
          Date.now() - startTime
        ));
      }, executionTimeout);

      child.stdout?.on('data', (data: Buffer) => {
        const chunk = data.toString();
        stdoutChunks.push(chunk);
        options.onOutput?.({ type: 'stdout', data: chunk });
      });

      child.stderr?.on('data', (data: Buffer) => {
        const chunk = data.toString();
        stderrChunks.push(chunk);
        options.onOutput?.({ type: 'stderr', data: chunk });
      });

      child.on('close', (exitCode: number | null) => {
        clearTimeout(timeoutId);
        const executionTime = Date.now() - startTime;

        resolve(CLICommand.fromChildProcess(
          command as any,
          args,
          {
            exitCode: exitCode || 1,
            stdout: stdoutChunks.join(''),
            stderr: stderrChunks.join(''),
            executionTime
          }
        ));
      });

      child.on('error', (error: Error) => {
        clearTimeout(timeoutId);
        const executionTime = Date.now() - startTime;

        resolve(CLICommand.failed(
          command as any,
          args,
          1,
          error.message,
          executionTime
        ));
      });
    });
  }

  /**
   * Execute WebKit CLI command specifically
   */
  async executeWebKitCommand(
    command: string,
    args: string[],
    options: {
      cwd?: string;
      env?: Record<string, string>;
      timeout?: number;
      onOutput?: (data: { type: 'stdout' | 'stderr'; data: string }) => void;
    } = {}
  ): Promise<CLICommand> {
    return this.executeCommand('webkit', [command, ...args], options);
  }

  /**
   * Execute npm/bun/yarn command
   */
  async executePackageManagerCommand(
    command: string,
    args: string[],
    packageManager: 'npm' | 'bun' | 'yarn' = 'npm',
    options: {
      cwd?: string;
      env?: Record<string, string>;
      timeout?: number;
      onOutput?: (data: { type: 'stdout' | 'stderr'; data: string }) => void;
    } = {}
  ): Promise<CLICommand> {
    return this.executeCommand(packageManager, [command, ...args], options);
  }

  /**
   * Check if a command is available
   */
  async isCommandAvailable(command: string): Promise<boolean> {
    try {
      await this.executeCommand('which', [command], { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get available package manager
   */
  async getAvailablePackageManager(): Promise<'npm' | 'bun' | 'yarn' | null> {
    const packageManagers: Array<'npm' | 'bun' | 'yarn'> = ['npm', 'bun', 'yarn'];

    for (const pm of packageManagers) {
      if (await this.isCommandAvailable(pm)) {
        return pm;
      }
    }

    return null;
  }

  /**
   * Execute multiple commands in sequence
   */
  async executeCommands(
    commands: Array<{
      command: string;
      args: string[];
      options?: {
        cwd?: string;
        env?: Record<string, string>;
        timeout?: number;
        onOutput?: (data: { type: 'stdout' | 'stderr'; data: string }) => void;
      };
    }>,
    stopOnError: boolean = true
  ): Promise<{
    results: CLICommand[];
    allSuccessful: boolean;
  }> {
    const results: CLICommand[] = [];

    for (const cmd of commands) {
      try {
        const result = await this.executeWebKitCommand(cmd.command, cmd.args, cmd.options);
        results.push(result);

        if (stopOnError && !result.success) {
          break;
        }
      } catch (error) {
        const failedCmd = CLICommand.failed(
          cmd.command,
          cmd.args,
          1,
          error instanceof Error ? error.message : 'Unknown error'
        );
        results.push(failedCmd);

        if (stopOnError) {
          break;
        }
      }
    }

    return {
      results,
      allSuccessful: results.every(r => r.success)
    };
  }

  /**
   * Execute command with retry logic
   */
  async executeWithRetry(
    command: string,
    args: string[],
    options: {
      maxRetries?: number;
      retryDelay?: number;
      cwd?: string;
      env?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<CLICommand> {
    const maxRetries = options.maxRetries || 3;
    const retryDelay = options.retryDelay || 1000;

    let lastResult: CLICommand;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        lastResult = await this.executeCommand(command, args, options);

        if (lastResult.success) {
          return lastResult;
        }

        if (attempt < maxRetries) {
          console.log(`Command failed, retrying (${attempt}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      } catch (error) {
        if (attempt === maxRetries) {
          lastResult = CLICommand.failed(
            command as any,
            args,
            1,
            error instanceof Error ? error.message : 'Unknown error'
          );
        }
      }
    }

    return lastResult!;
  }

  /**
   * Execute command and validate output against expectations
   */
  async executeWithValidation(
    command: string,
    args: string[],
    options: {
      expectedExitCode?: number;
      expectedOutputContains?: string[];
      expectedOutputNotContains?: string[];
      cwd?: string;
      env?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<{
    command: CLICommand;
    validationPassed: boolean;
    validationErrors: string[];
  }> {
    const result = await this.executeCommand(command, args, options);
    const validationErrors: string[] = [];

    // Validate exit code
    if (options.expectedExitCode !== undefined && result.exitCode !== options.expectedExitCode) {
      validationErrors.push(`Expected exit code ${options.expectedExitCode}, got ${result.exitCode}`);
    }

    const combinedOutput = (result.stdout || '') + (result.stderr || '');

    // Validate expected output
    if (options.expectedOutputContains) {
      for (const expected of options.expectedOutputContains) {
        if (!combinedOutput.includes(expected)) {
          validationErrors.push(`Expected output to contain: ${expected}`);
        }
      }
    }

    // Validate excluded output
    if (options.expectedOutputNotContains) {
      for (const excluded of options.expectedOutputNotContains) {
        if (combinedOutput.includes(excluded)) {
          validationErrors.push(`Output should not contain: ${excluded}`);
        }
      }
    }

    return {
      command: result,
      validationPassed: validationErrors.length === 0,
      validationErrors
    };
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    // Currently no resources to clean up, but can be extended
    // for things like process cleanup, temp file deletion, etc.
  }
}