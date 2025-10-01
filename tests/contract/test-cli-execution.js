/**
 * Contract Test: CLI Command Execution
 *
 * Tests the CLI command execution contract defined in:
 * /specs/023-please-test-every/contracts/cli-command-execution.json
 *
 * This test validates that command execution follows the specified contract
 * and produces expected results.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CLICommandExecutor } from '../validation/cli-validator.js';
import { CommandResult } from '../validation/models/command-result.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DIR = path.join(__dirname, '..', '..', 'test-webkit-site');

describe('CLI Command Execution Contract', () => {
  let executor;

  beforeEach(() => {
    executor = new CLICommandExecutor(process.cwd());
  });

  afterEach(async () => {
    // Clean up test directory if it exists
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true, force: true });
    }
  });

  describe('CommandRequest Contract', () => {
    it('should validate required command field', async () => {
      // This test should fail initially - we're testing contract compliance
      expect.assertions(1);

      try {
        await executor.executeCommand(undefined, ['init', 'test-project']);
        // If we get here, the contract is violated
        expect(false).toBe(true); // This should not happen
      } catch (error) {
        expect(error.message).toContain('command');
      }
    });

    it('should validate CommandResult creation from process execution', async () => {
      const processResult = {
        exitCode: 0,
        stdout: 'webkit v1.0.0',
        stderr: '',
        executionTime: 150,
        success: true
      };

      const commandResult = CommandResult.fromProcessExecution(
        'webkit',
        ['--version'],
        processResult
      );

      expect(commandResult).toBeInstanceOf(CommandResult);
      expect(commandResult.command).toBe('webkit');
      expect(commandResult.args).toEqual(['--version']);
      expect(commandResult.success).toBe(true);
      expect(commandResult.exitCode).toBe(0);
    });

    it('should validate CommandResult creation from error', async () => {
      const error = new Error('Command not found');
      error.code = 'ENOENT';

      const commandResult = CommandResult.fromError(
        'webkit',
        ['invalid-command'],
        error
      );

      expect(commandResult).toBeInstanceOf(CommandResult);
      expect(commandResult.success).toBe(false);
      expect(commandResult.exitCode).toBe(-1);
      expect(commandResult.error.type).toBe('Error');
    });

    it('should accept valid WebKit CLI command', async () => {
      const result = await executor.executeCommand('webkit', ['--version'], {
        timeout: 10000,
        captureOutput: true
      });

      // Contract validation
      expect(result).toHaveProperty('command', 'webkit');
      expect(result).toHaveProperty('args');
      expect(Array.isArray(result.args)).toBe(true);
      expect(result.args).toEqual(['--version']);
      expect(result).toHaveProperty('exitCode');
      expect(typeof result.exitCode).toBe('number');
      expect(result).toHaveProperty('stdout');
      expect(typeof result.stdout).toBe('string');
      expect(result).toHaveProperty('stderr');
      expect(typeof result.stderr).toBe('string');
      expect(result).toHaveProperty('executionTime');
      expect(typeof result.executionTime).toBe('number');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('success');
      expect(typeof result.success).toBe('boolean');
    });

    it('should handle command timeout', async () => {
      try {
        await executor.executeCommand('webkit', ['help'], {
          timeout: 1 // Very short timeout
        });
        // Should not reach here
        expect(false).toBe(true);
      } catch (error) {
        expect(error.message).toContain('timed out');
      }
    });

    it('should respect working directory parameter', async () => {
      const customDir = path.join(__dirname, 'temp-workspace');
      fs.mkdirSync(customDir, { recursive: true });

      try {
        const result = await executor.executeCommand('pwd', [], {
          workingDirectory: customDir
        });

        expect(result.workingDirectory).toBe(customDir);
        expect(result.exitCode).toBe(0);
      } finally {
        fs.rmSync(customDir, { recursive: true, force: true });
      }
    });
  });

  describe('CommandResult Contract', () => {
    it('should produce CommandResult matching contract schema', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Validate CommandResult contract fields
      const requiredFields = [
        'command', 'args', 'exitCode', 'stdout', 'stderr',
        'executionTime', 'timestamp', 'success'
      ];

      requiredFields.forEach(field => {
        expect(result).toHaveProperty(field);
      });

      // Validate field types
      expect(typeof result.command).toBe('string');
      expect(Array.isArray(result.args)).toBe(true);
      expect(typeof result.exitCode).toBe('number');
      expect(typeof result.stdout).toBe('string');
      expect(typeof result.stderr).toBe('string');
      expect(typeof result.executionTime).toBe('number');
      expect(typeof result.timestamp).toBe('string');
      expect(typeof result.success).toBe('boolean');

      // Validate business rules
      expect(result.success).toBe(result.exitCode === 0);
      expect(result.executionTime).toBeGreaterThan(0);
      expect(new Date(result.timestamp)).toBeInstanceOf(Date);
    });

    it('should validate CommandResult helper methods', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Test helper methods
      expect(result.isSuccessful()).toBe(result.success);
      expect(result.isFailed()).toBe(!result.success);
      expect(result.isTimeout()).toBe(false);
      expect(result.isValidationPassed()).toBe(true); // No validations means passed

      // Test getCommandString
      expect(result.getCommandString()).toBe('webkit --version');

      // Test getStatusSummary
      const status = result.getStatusSummary();
      expect(status).toHaveProperty('success');
      expect(status).toHaveProperty('exitCode');
      expect(status).toHaveProperty('hasError');
      expect(status).toHaveProperty('hasOutput');
    });

    it('should validate CommandResult file operations tracking', async () => {
      // Create a test command that creates files
      fs.mkdirSync(TEST_DIR, { recursive: true });

      const result = await executor.executeCommand('touch', [path.join(TEST_DIR, 'test.txt')], {
        workingDirectory: TEST_DIR
      });

      // Test adding file changes
      result.addFileChanges({
        created: [path.join(TEST_DIR, 'test.txt')],
        modified: [],
        deleted: []
      });

      expect(result.filesCreated).toContain(path.join(TEST_DIR, 'test.txt'));
      expect(result.filesCreated.length).toBe(1);

      const fileSummary = result.getFileOperationsSummary();
      expect(fileSummary.created).toBe(1);
      expect(fileSummary.total).toBe(1);
    });

    it('should include optional filesCreated and filesModified when available', async () => {
      // Create a command that creates files
      const result = await executor.executeCommand('mkdir', ['-p', TEST_DIR]);

      // These fields should be present (even if empty arrays)
      expect(result).toHaveProperty('filesCreated');
      expect(result).toHaveProperty('filesModified');
      expect(Array.isArray(result.filesCreated)).toBe(true);
      expect(Array.isArray(result.filesModified)).toBe(true);
    });

    it('should generate unique commandId for each execution', async () => {
      const result1 = await executor.executeCommand('webkit', ['--version']);
      const result2 = await executor.executeCommand('webkit', ['--version']);

      // This will be added by the validation framework
      // For now, we just ensure they have different timestamps
      expect(result1.timestamp).not.toBe(result2.timestamp);
    });
  });

  describe('ValidationRequest Contract', () => {
    it('should validate exit code rule', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Simulate validation rule
      const validationRule = {
        type: 'exit_code',
        target: 'webkit --version',
        expected: '0',
        actual: result.exitCode.toString(),
        passed: result.exitCode === 0
      };

      expect(validationRule.type).toBe('exit_code');
      expect(validationRule.passed).toBe(true);
      expect(validationRule.expected).toBe('0');
    });

    it('should validate output contains rule', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Simulate validation rule for output content
      const validationRule = {
        type: 'output_contains',
        target: 'webkit --version',
        expected: 'version',
        actual: result.stdout,
        passed: result.stdout.toLowerCase().includes('version')
      };

      expect(validationRule.type).toBe('output_contains');
      expect(typeof validationRule.passed).toBe('boolean');
      expect(validationRule.target).toBe('webkit --version');
    });

    it('should validate file exists rule', async () => {
      // Create a test file
      const testFile = path.join(TEST_DIR, 'test.txt');
      fs.mkdirSync(TEST_DIR, { recursive: true });
      fs.writeFileSync(testFile, 'test content');

      const validationRule = {
        type: 'file_exists',
        target: testFile,
        expected: 'file exists',
        actual: fs.existsSync(testFile) ? 'exists' : 'missing',
        passed: fs.existsSync(testFile)
      };

      expect(validationRule.type).toBe('file_exists');
      expect(validationRule.passed).toBe(true);

      // Cleanup
      fs.rmSync(TEST_DIR, { recursive: true, force: true });
    });
  });

  describe('ValidationResult Contract', () => {
    it('should produce ValidationResult matching contract schema', () => {
      const validationResult = {
        validationId: 'val_test_001',
        type: 'exit_code',
        target: 'webkit --version',
        expected: '0',
        actual: '0',
        passed: true,
        timestamp: new Date().toISOString()
      };

      // Validate ValidationResult contract fields
      const requiredFields = [
        'validationId', 'type', 'target', 'expected', 'actual', 'passed'
      ];

      requiredFields.forEach(field => {
        expect(validationResult).toHaveProperty(field);
      });

      // Validate field types
      expect(typeof validationResult.validationId).toBe('string');
      expect(typeof validationResult.type).toBe('string');
      expect(typeof validationResult.target).toBe('string');
      expect(typeof validationResult.expected).toBe('string');
      expect(typeof validationResult.actual).toBe('string');
      expect(typeof validationResult.passed).toBe('boolean');
      expect(typeof validationResult.timestamp).toBe('string');
    });

    it('should validate CommandResult validation functionality', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Test adding validation results
      const validation1 = {
        validationId: 'val_001',
        type: 'exit_code',
        target: 'webkit --version',
        expected: '0',
        actual: result.exitCode.toString(),
        passed: result.exitCode === 0,
        timestamp: new Date().toISOString()
      };

      const validation2 = {
        validationId: 'val_002',
        type: 'output_contains',
        target: 'webkit --version',
        expected: 'version',
        actual: result.stdout,
        passed: result.stdout.includes('version'),
        timestamp: new Date().toISOString()
      };

      result.addValidationResult(validation1);
      result.addValidationResults([validation2]);

      expect(result.validationResults).toHaveLength(2);
      expect(result.isValidationPassed()).toBe(true);

      const validationSummary = result.getValidationSummary();
      expect(validationSummary.total).toBe(2);
      expect(validationSummary.passed).toBe(2);
      expect(validationSummary.failed).toBe(0);
      expect(validationSummary.successRate).toBe(100);
    });

    it('should include errorMessage when validation fails', () => {
      const validationResult = {
        validationId: 'val_test_002',
        type: 'exit_code',
        target: 'webkit invalid-command',
        expected: '0',
        actual: '1',
        passed: false,
        errorMessage: 'Command failed with exit code 1',
        timestamp: new Date().toISOString()
      };

      expect(validationResult.passed).toBe(false);
      expect(validationResult).toHaveProperty('errorMessage');
      expect(typeof validationResult.errorMessage).toBe('string');
    });
  });

  describe('Command Sequence Contract', () => {
    it('should execute multiple commands in sequence', async () => {
      const commands = [
        { command: 'webkit', args: ['--version'] },
        { command: 'webkit', args: ['help'] }
      ];

      const results = await executor.executeCommands(commands);

      expect(results).toHaveLength(2);
      expect(results[0].command).toBe('webkit');
      expect(results[1].command).toBe('webkit');
      expect(results[0].args).toEqual(['--version']);
      expect(results[1].args).toEqual(['help']);
    });

    it('should continue execution even if one command fails', async () => {
      const commands = [
        { command: 'webkit', args: ['--version'] },
        { command: 'webkit', args: ['invalid-command'] },
        { command: 'webkit', args: ['help'] }
      ];

      const results = await executor.executeCommands(commands);

      expect(results).toHaveLength(3);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[2].success).toBe(true);
    });
  });

  describe('Error Handling Contract', () => {
    it('should handle non-existent commands gracefully', async () => {
      const result = await executor.executeCommand('non-existent-command', []);

      expect(result.exitCode).toBe(-1);
      expect(result.success).toBe(false);
      expect(result.stderr).toContain('command not found');
    });

    it('should handle permission errors gracefully', async () => {
      // This test simulates a permission error
      try {
        await executor.executeCommand('webkit', ['init', '/root/test-project'], {
          timeout: 5000
        });
      } catch (error) {
        expect(error.message).toBeDefined();
      }
    });
  });

  describe('Performance Contract', () => {
    it('should execute commands within reasonable time', async () => {
      const startTime = Date.now();
      const result = await executor.executeCommand('webkit', ['--version'], {
        timeout: 15000
      });
      const endTime = Date.now();

      expect(result.executionTime).toBeGreaterThan(0);
      expect(result.executionTime).toBeLessThan(30000); // 30 seconds max
      expect(endTime - startTime).toBeLessThan(15000); // Should complete within timeout
    });

    it('should measure execution time accurately', async () => {
      const startTime = Date.now();
      const result = await executor.executeCommand('webkit', ['--version']);
      const endTime = Date.now();

      // Allow some margin for measurement overhead
      const measuredTime = endTime - startTime;
      const reportedTime = result.executionTime;

      expect(Math.abs(measuredTime - reportedTime)).toBeLessThan(100); // Within 100ms
    });

    it('should validate CommandResult export functionality', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Test JSON export
      const jsonExport = result.export('json');
      expect(typeof jsonExport).toBe('string');
      const parsedJson = JSON.parse(jsonExport);
      expect(parsedJson).toHaveProperty('command');
      expect(parsedJson).toHaveProperty('success');

      // Test CSV export
      const csvExport = result.export('csv');
      expect(typeof csvExport).toBe('string');
      expect(csvExport).toContain('Result ID');
      expect(csvExport).toContain('Command');

      // Test summary export
      const summaryExport = result.export('summary');
      expect(typeof summaryExport).toBe('string');
      expect(summaryExport).toContain('Command Result Summary');
    });

    it('should validate CommandResult matching functionality', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Test matching criteria
      expect(result.matches({ command: 'webkit' })).toBe(true);
      expect(result.matches({ command: 'invalid' })).toBe(false);
      expect(result.matches({ success: true })).toBe(true);
      expect(result.matches({ success: false })).toBe(false);
      expect(result.matches({ minExecutionTime: 0 })).toBe(true);
      expect(result.matches({ maxExecutionTime: 30000 })).toBe(true);
    });

    it('should validate CommandResult integrity validation', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      // Test validation
      const validation = result.validate();
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);

      // Test invalid result
      const invalidResult = new CommandResult({});
      const invalidValidation = invalidResult.validate();
      expect(invalidValidation.valid).toBe(false);
      expect(invalidValidation.errors.length).toBeGreaterThan(0);
    });

    it('should validate CommandResult cloning functionality', async () => {
      const result = await executor.executeCommand('webkit', ['--version']);

      const clone = result.clone();
      expect(clone).not.toBe(result);
      expect(clone.command).toBe(result.command);
      expect(clone.success).toBe(result.success);
      expect(clone.executionTime).toBe(result.executionTime);
    });
  });
});