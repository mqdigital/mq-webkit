import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as childProcess from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import {
  getPlatformInfo,
  commandExists,
  detectPackageManager,
  createSetupConfig,
  validatePrerequisites,
  createDirectories,
  verifyInstallation,
  getShellCompletionCommands,
  detectCurrentShell,
  getInstallationUrl,
  formatOutput,
  cleanupInstallation,
  checkScriptPermissions,
  parseScriptArgs,
  type PlatformInfo,
  type PackageManager,
  type SetupConfig
} from '../../src/utils/setup-utils.js';

// Mock the modules
vi.mock('child_process');
vi.mock('fs');
vi.mock('os');

describe('Setup Utilities Unit Tests', () => {
  let mockExecSync: any;
  let mockExistsSync: any;
  let mockMkdirSync: any;
  let mockPlatform: any;
  let mockHomedir: any;

  beforeEach(() => {
    mockExecSync = childProcess.execSync as any;
    mockExistsSync = fs.existsSync as any;
    mockMkdirSync = fs.mkdirSync as any;
    mockPlatform = os.platform as any;
    mockHomedir = os.homedir as any;

    // Reset all mocks
    vi.clearAllMocks();

    // Setup default mock implementations
    mockExecSync.mockReturnValue('');
    mockExistsSync.mockReturnValue(true);
    mockMkdirSync.mockReturnValue(undefined);
    mockPlatform.mockReturnValue('linux');
    mockHomedir.mockReturnValue('/home/user');
  });

  describe('getPlatformInfo', () => {
    it('should return correct platform information', () => {
      mockPlatform.mockReturnValue('darwin');

      const result = getPlatformInfo();

      expect(result).toEqual({
        os: 'darwin',
        arch: process.arch,
        platform: 'darwin'
      });
    });

    it('should handle different platforms', () => {
      mockPlatform.mockReturnValue('win32');
      expect(getPlatformInfo().os).toBe('win32');

      mockPlatform.mockReturnValue('linux');
      expect(getPlatformInfo().os).toBe('linux');
    });
  });

  describe('commandExists', () => {
    it('should return true when command exists', () => {
      mockExecSync.mockReturnValueOnce('');

      const result = commandExists('node');

      expect(result).toBe(true);
      expect(mockExecSync).toHaveBeenCalledWith('command -v node', { stdio: 'pipe' });
    });

    it('should return false when command does not exist', () => {
      mockExecSync.mockImplementationOnce(() => {
        throw new Error('Command not found');
      });

      const result = commandExists('nonexistent');

      expect(result).toBe(false);
    });

    it('should handle different command checking scenarios', () => {
      // Test various commands
      const commands = ['node', 'npm', 'bun', 'yarn', 'pnpm'];

      commands.forEach(cmd => {
        mockExecSync.mockReturnValueOnce('');
        expect(commandExists(cmd)).toBe(true);
        expect(mockExecSync).toHaveBeenCalledWith(`command -v ${cmd}`, { stdio: 'pipe' });
      });
    });
  });

  describe('detectPackageManager', () => {
    it('should detect bun when available', () => {
      mockExecSync.mockReturnValue('');

      const result = detectPackageManager();

      expect(result).toEqual({
        name: 'bun',
        command: 'bun',
        globalFlag: 'global'
      });
    });

    it('should detect npm when bun is not available', () => {
      // Simulate bun not found, npm found
      mockExecSync.mockImplementation((cmd: string) => {
        if (cmd.includes('bun')) {
          throw new Error('Command not found');
        }
        return '';
      });

      const result = detectPackageManager();

      expect(result).toEqual({
        name: 'npm',
        command: 'npm',
        globalFlag: '--global'
      });
    });

    it('should return null when no package manager is available', () => {
      mockExecSync.mockImplementation(() => {
        throw new Error('Command not found');
      });

      const result = detectPackageManager();

      expect(result).toBeNull();
    });

    it('should detect package managers in priority order', () => {
      const testScenarios = [
        { available: ['bun'], expected: 'bun' },
        { available: ['npm'], expected: 'npm' },
        { available: ['yarn'], expected: 'yarn' },
        { available: ['pnpm'], expected: 'pnpm' },
        { available: ['bun', 'npm'], expected: 'bun' }, // bun has priority
      ];

      testScenarios.forEach(scenario => {
        mockExecSync.mockImplementation((cmd: string) => {
          const cmdName = cmd.split(' ')[2]; // Extract command name from 'command -v <cmd>'
          if (scenario.available.includes(cmdName)) {
            return '';
          }
          throw new Error('Command not found');
        });

        const result = detectPackageManager();
        expect(result?.name).toBe(scenario.expected);
      });
    });
  });

  describe('createSetupConfig', () => {
    it('should create default configuration', () => {
      mockHomedir.mockReturnValue('/home/user');

      const config = createSetupConfig();

      expect(config).toEqual({
        version: 'latest',
        installDir: '/home/user/.webkit',
        binDir: '/home/user/.webkit/bin',
        configDir: '/home/user/.webkit',
        logDir: '/home/user/.webkit/logs'
      });
    });

    it('should allow configuration overrides', () => {
      const overrides = {
        version: '1.0.0',
        installDir: '/custom/path'
      };

      const config = createSetupConfig(overrides);

      expect(config.version).toBe('1.0.0');
      expect(config.installDir).toBe('/custom/path');
      expect(config.binDir).toContain('/custom/path'); // Should still be based on installDir
    });

    it('should handle partial overrides', () => {
      const config = createSetupConfig({ version: '2.0.0' });

      expect(config.version).toBe('2.0.0');
      expect(config.installDir).toContain('.webkit'); // Default should be preserved
    });
  });

  describe('validatePrerequisites', () => {
    it('should pass validation when all prerequisites are met', () => {
      mockExecSync.mockReturnValue('v18.0.0');

      const result = validatePrerequisites();

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.warnings).toHaveLength(0);
    });

    it('should detect missing Node.js', () => {
      mockExecSync.mockImplementation((cmd: string) => {
        if (cmd.includes('node')) {
          throw new Error('Command not found');
        }
        return '';
      });

      const result = validatePrerequisites();

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Node.js is not installed');
    });

    it('should warn about outdated Node.js version', () => {
      mockExecSync.mockImplementation((cmd: string) => {
        if (cmd.includes('node --version')) {
          return 'v16.0.0';
        }
        return '';
      });

      const result = validatePrerequisites();

      expect(result.valid).toBe(true); // Still valid, just warned
      expect(result.warnings).toContain('Node.js version v16.0.0 is outdated. Recommended: 18+');
    });

    it('should detect missing package manager', () => {
      mockExecSync.mockImplementation(() => {
        throw new Error('Command not found');
      });

      const result = validatePrerequisites();

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('No package manager found. Please install npm, yarn, pnpm, or bun');
    });

    it('should handle Node.js version detection errors gracefully', () => {
      mockExecSync.mockImplementation((cmd: string) => {
        if (cmd.includes('node --version')) {
          throw new Error('Failed to get version');
        }
        return '';
      });

      const result = validatePrerequisites();

      expect(result.warnings).toContain('Could not determine Node.js version');
    });
  });

  describe('createDirectories', () => {
    it('should create all required directories successfully', () => {
      mockExistsSync.mockReturnValue(false);
      mockMkdirSync.mockReturnValue(undefined);

      const config = createSetupConfig();
      const result = createDirectories(config);

      expect(result.success).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(mockMkdirSync).toHaveBeenCalledTimes(4); // installDir, binDir, configDir, logDir
    });

    it('should skip creating directories that already exist', () => {
      mockExistsSync.mockReturnValue(true);

      const config = createSetupConfig();
      const result = createDirectories(config);

      expect(result.success).toBe(true);
      expect(mockMkdirSync).not.toHaveBeenCalled();
    });

    it('should handle directory creation errors', () => {
      mockExistsSync.mockReturnValue(false);
      mockMkdirSync.mockImplementationOnce(() => {
        throw new Error('Permission denied');
      });

      const config = createSetupConfig();
      const result = createDirectories(config);

      expect(result.success).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Failed to create directory');
    });

    it('should handle mixed success and failure scenarios', () => {
      mockExistsSync.mockReturnValue(false);
      mockMkdirSync.mockImplementation((dir: string) => {
        if (dir.includes('bin')) {
          throw new Error('Cannot create bin directory');
        }
      });

      const config = createSetupConfig();
      const result = createDirectories(config);

      expect(result.success).toBe(false);
      expect(result.errors).toContain('Cannot create bin directory');
    });
  });

  describe('verifyInstallation', () => {
    it('should verify successful installation', () => {
      mockExecSync.mockReturnValue('1.0.0');

      const result = verifyInstallation();

      expect(result.installed).toBe(true);
      expect(result.version).toBe('1.0.0');
      expect(result.errors).toHaveLength(0);
    });

    it('should detect when CLI is not installed', () => {
      mockExecSync.mockImplementation((cmd: string) => {
        if (cmd.includes('webkit')) {
          throw new Error('Command not found');
        }
        return '';
      });

      const result = verifyInstallation();

      expect(result.installed).toBe(false);
      expect(result.errors).toContain('WebKit CLI is not installed or not in PATH');
    });

    it('should handle version detection errors', () => {
      mockExecSync.mockReturnValue(''); // webkit command exists
      mockExecSync.mockImplementationOnce((cmd: string) => {
        if (cmd.includes('--version')) {
          throw new Error('Failed to get version');
        }
        return '';
      });

      const result = verifyInstallation();

      expect(result.installed).toBe(false);
      expect(result.errors).toContain('Failed to get WebKit CLI version');
    });
  });

  describe('getShellCompletionCommands', () => {
    it('should return completion commands for all supported shells', () => {
      const commands = getShellCompletionCommands();

      expect(commands).toHaveProperty('bash');
      expect(commands).toHaveProperty('zsh');
      expect(commands).toHaveProperty('fish');
      expect(commands).toHaveProperty('powershell');

      expect(commands.bash).toContain('completion bash');
      expect(commands.zsh).toContain('completion zsh');
      expect(commands.fish).toContain('completion fish');
      expect(commands.powershell).toContain('completion powershell');
    });

    it('should have properly formatted commands', () => {
      const commands = getShellCompletionCommands();

      Object.values(commands).forEach(command => {
        expect(command).toContain('webkit completion');
        expect(command.length).toBeGreaterThan(10);
      });
    });
  });

  describe('detectCurrentShell', () => {
    it('should detect bash from SHELL environment variable', () => {
      process.env.SHELL = '/bin/bash';

      const result = detectCurrentShell();

      expect(result).toBe('bash');
    });

    it('should detect zsh from SHELL environment variable', () => {
      process.env.SHELL = '/bin/zsh';

      const result = detectCurrentShell();

      expect(result).toBe('zsh');
    });

    it('should detect powershell from COMSPEC on Windows', () => {
      Object.defineProperty(process, 'platform', { value: 'win32' });
      process.env.COMSPEC = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

      const result = detectCurrentShell();

      expect(result).toBe('powershell');
    });

    it('should default to bash on Unix-like systems', () => {
      delete process.env.SHELL;
      delete process.env.COMSPEC;
      Object.defineProperty(process, 'platform', { value: 'linux' });

      const result = detectCurrentShell();

      expect(result).toBe('bash');
    });

    it('should default to powershell on Windows', () => {
      delete process.env.SHELL;
      delete process.env.COMSPEC;
      Object.defineProperty(process, 'platform', { value: 'win32' });

      const result = detectCurrentShell();

      expect(result).toBe('powershell');
    });
  });

  describe('getInstallationUrl', () => {
    it('should generate correct URL for bun', () => {
      const packageManager: PackageManager = {
        name: 'bun',
        command: 'bun',
        globalFlag: 'global'
      };

      const url = getInstallationUrl(packageManager, '1.0.0');

      expect(url).toBe('bun install -g @webkit/cli@1.0.0');
    });

    it('should generate correct URL for npm', () => {
      const packageManager: PackageManager = {
        name: 'npm',
        command: 'npm',
        globalFlag: '--global'
      };

      const url = getInstallationUrl(packageManager, 'latest');

      expect(url).toBe('npm install --global @webkit/cli@latest');
    });

    it('should use latest version by default', () => {
      const packageManager: PackageManager = {
        name: 'yarn',
        command: 'yarn',
        globalFlag: 'global'
      };

      const url = getInstallationUrl(packageManager);

      expect(url).toBe('yarn install global @webkit/cli@latest');
    });
  });

  describe('formatOutput', () => {
    it('should format info messages correctly', () => {
      const result = formatOutput('info', 'Starting installation');

      expect(result).toBe('➜ Starting installation');
    });

    it('should format success messages correctly', () => {
      const result = formatOutput('success', 'Installation complete');

      expect(result).toBe('✓ Installation complete');
    });

    it('should format warning messages correctly', () => {
      const result = formatOutput('warning', 'Outdated version detected');

      expect(result).toBe('⚠ Outdated version detected');
    });

    it('should format error messages correctly', () => {
      const result = formatOutput('error', 'Installation failed');

      expect(result).toBe('✗ Installation failed');
    });

    it('should handle all message types', () => {
      const types = ['info', 'success', 'warning', 'error'] as const;

      types.forEach(type => {
        const result = formatOutput(type, 'Test message');
        expect(result).toContain('Test message');
        expect(result.length).toBeGreaterThan(5);
      });
    });
  });

  describe('cleanupInstallation', () => {
    it('should clean up installation directory successfully', () => {
      mockExistsSync.mockReturnValue(true);
      mockExecSync.mockReturnValue('');

      const config = createSetupConfig();
      const result = cleanupInstallation(config);

      expect(result.success).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(mockExecSync).toHaveBeenCalledWith(`rm -rf "${config.installDir}"`, { stdio: 'pipe' });
    });

    it('should handle non-existent installation directory', () => {
      mockExistsSync.mockReturnValue(false);

      const config = createSetupConfig();
      const result = cleanupInstallation(config);

      expect(result.success).toBe(true);
      expect(mockExecSync).not.toHaveBeenCalled();
    });

    it('should handle cleanup errors', () => {
      mockExistsSync.mockReturnValue(true);
      mockExecSync.mockImplementationOnce(() => {
        throw new Error('Permission denied');
      });

      const config = createSetupConfig();
      const result = cleanupInstallation(config);

      expect(result.success).toBe(false);
      expect(result.errors).toContain('Failed to remove installation directory');
    });
  });

  describe('checkScriptPermissions', () => {
    it('should return executable when script exists and has permissions', () => {
      mockExistsSync.mockReturnValue(true);

      if (process.platform !== 'win32') {
        mockExecSync.mockReturnValue('');
      }

      const result = checkScriptPermissions('/path/to/script.sh');

      expect(result.executable).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return error when script does not exist', () => {
      mockExistsSync.mockReturnValue(false);

      const result = checkScriptPermissions('/nonexistent/script.sh');

      expect(result.executable).toBe(false);
      expect(result.error).toBe('Script file does not exist');
    });

    it('should handle permission check errors on non-Windows', () => {
      mockExistsSync.mockReturnValue(true);

      if (process.platform !== 'win32') {
        mockExecSync.mockImplementationOnce(() => {
          throw new Error('Permission denied');
        });
      }

      const result = checkScriptPermissions('/path/to/script.sh');

      // On Windows, permission checks are skipped
      if (process.platform === 'win32') {
        expect(result.executable).toBe(true);
      } else {
        expect(result.executable).toBe(false);
        expect(result.error).toBeDefined();
      }
    });
  });

  describe('parseScriptArgs', () => {
    it('should parse key-value arguments', () => {
      const args = ['--version', '1.0.0', '--config', '/path/to/config'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        version: '1.0.0',
        config: '/path/to/config'
      });
    });

    it('should parse flag arguments', () => {
      const args = ['--verbose', '--dry-run', '--help'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        verbose: 'true',
        'dry-run': 'true',
        help: 'true'
      });
    });

    it('should handle mixed arguments', () => {
      const args = ['--version', 'latest', '--verbose', '--config', '/path/to/config.json'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        version: 'latest',
        verbose: 'true',
        config: '/path/to/config.json'
      });
    });

    it('should ignore non-argument values', () => {
      const args = ['script.js', '--version', '1.0.0', 'some-value', '--config', 'test'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        version: '1.0.0',
        config: 'test'
      });
      // Should ignore 'script.js' and 'some-value'
    });

    it('should handle empty arguments array', () => {
      const result = parseScriptArgs([]);

      expect(result).toEqual({});
    });

    it('should handle arguments with equals signs', () => {
      const args = ['--version=1.0.0', '--config=test'];

      const result = parseScriptArgs(args);

      // Currently doesn't handle equals format, but should not crash
      expect(result).toEqual({
        'version=1.0.0': 'true',
        'config=test': 'true'
      });
    });
  });
});