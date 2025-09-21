import { describe, it, expect, afterEach } from 'vitest';
import {
  createSetupConfig,
  getShellCompletionCommands,
  detectCurrentShell,
  getInstallationUrl,
  formatOutput,
  parseScriptArgs,
  type PackageManager,
  type SetupConfig
} from '../../src/utils/setup-utils.js';

describe('Setup Utilities Unit Tests (Simple)', () => {
  describe('createSetupConfig', () => {
    it('should create default configuration', () => {
      const config = createSetupConfig();

      expect(config.version).toBe('latest');
      expect(config.installDir).toContain('.webkit');
      expect(config.binDir).toContain('.webkit/bin');
      expect(config.configDir).toContain('.webkit');
      expect(config.logDir).toContain('.webkit/logs');
    });

    it('should allow configuration overrides', () => {
      const overrides = {
        version: '1.0.0',
        installDir: '/custom/path'
      };

      const config = createSetupConfig(overrides);

      expect(config.version).toBe('1.0.0');
      expect(config.installDir).toBe('/custom/path');
    });

    it('should handle partial overrides', () => {
      const config = createSetupConfig({ version: '2.0.0' });

      expect(config.version).toBe('2.0.0');
      expect(config.installDir).toContain('.webkit'); // Default should be preserved
    });
  });

  describe('getShellCompletionCommands', () => {
    it('should return completion commands for all supported shells', () => {
      const commands = getShellCompletionCommands();

      expect(commands).toHaveProperty('bash');
      expect(commands).toHaveProperty('zsh');
      expect(commands).toHaveProperty('fish');
      expect(commands).toHaveProperty('powershell');
    });

    it('should have properly formatted commands', () => {
      const commands = getShellCompletionCommands();

      expect(commands.bash).toContain('webkit completion bash');
      expect(commands.zsh).toContain('webkit completion zsh');
      expect(commands.fish).toContain('webkit completion fish');
      expect(commands.powershell).toContain('webkit completion powershell');
    });

    it('should have syntactically correct commands', () => {
      const commands = getShellCompletionCommands();

      Object.entries(commands).forEach(([shell, command]) => {
        expect(typeof command).toBe('string');
        expect(command.length).toBeGreaterThan(10);
        expect(command).toContain('webkit');
      });
    });
  });

  describe('detectCurrentShell', () => {
    afterEach(() => {
      // Clean up environment variable changes
      delete process.env.SHELL;
      delete process.env.COMSPEC;
    });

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

    it('should detect fish from SHELL environment variable', () => {
      process.env.SHELL = '/usr/local/bin/fish';

      const result = detectCurrentShell();

      expect(result).toBe('fish');
    });

    it('should detect powershell from COMSPEC on Windows', () => {
      Object.defineProperty(process, 'platform', { value: 'win32' });
      process.env.COMSPEC = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

      const result = detectCurrentShell();

      expect(result).toBe('powershell');
    });

    it('should default to bash on Unix-like systems', () => {
      Object.defineProperty(process, 'platform', { value: 'linux' });

      const result = detectCurrentShell();

      expect(result).toBe('bash');
    });

    it('should default to powershell on Windows', () => {
      Object.defineProperty(process, 'platform', { value: 'win32' });

      const result = detectCurrentShell();

      expect(result).toBe('powershell');
    });

    it('should prioritize SHELL over COMSPEC', () => {
      process.env.SHELL = '/bin/zsh';
      process.env.COMSPEC = 'C:\\Windows\\System32\\cmd.exe';

      const result = detectCurrentShell();

      expect(result).toBe('zsh');
    });
  });

  describe('getInstallationUrl', () => {
    const testPackageManagers: PackageManager[] = [
      { name: 'bun', command: 'bun', globalFlag: 'global' },
      { name: 'npm', command: 'npm', globalFlag: '--global' },
      { name: 'yarn', command: 'yarn', globalFlag: 'global' },
      { name: 'pnpm', command: 'pnpm', globalFlag: 'global' }
    ];

    testPackageManagers.forEach(pm => {
      it(`should generate correct URL for ${pm.name}`, () => {
        const url = getInstallationUrl(pm, '1.0.0');

        if (pm.name === 'bun') {
          expect(url).toBe('bun install -g @webkit/cli@1.0.0');
        } else {
          expect(url).toBe(`${pm.command} install ${pm.globalFlag} @webkit/cli@1.0.0`);
        }
      });
    });

    it('should use latest version by default', () => {
      const packageManager: PackageManager = {
        name: 'npm',
        command: 'npm',
        globalFlag: '--global'
      };

      const url = getInstallationUrl(packageManager);

      expect(url).toBe('npm install --global @webkit/cli@latest');
    });

    it('should handle custom versions correctly', () => {
      const packageManager: PackageManager = {
        name: 'yarn',
        command: 'yarn',
        globalFlag: 'global'
      };

      const versions = ['latest', '1.0.0', '2.0.0-beta.1', '^1.0.0'];

      versions.forEach(version => {
        const url = getInstallationUrl(packageManager, version);
        expect(url).toContain(`@webkit/cli@${version}`);
      });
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

    it('should handle empty messages', () => {
      const result = formatOutput('info', '');

      expect(result).toBe('➜ ');
    });

    it('should handle special characters in messages', () => {
      const result = formatOutput('error', 'Error: Permission denied (code: EACCES)');

      expect(result).toBe('✗ Error: Permission denied (code: EACCES)');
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

    it('should handle duplicate arguments', () => {
      const args = ['--verbose', '--version', '1.0.0', '--verbose', '--config', 'test'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        verbose: 'true', // Last value wins
        version: '1.0.0',
        config: 'test'
      });
    });

    it('should handle arguments with hyphens and underscores', () => {
      const args = ['--dry-run', 'true', '--config_file', '/path/to/config'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        'dry-run': 'true',
        config_file: '/path/to/config'
      });
    });

    it('should handle malformed argument lists gracefully', () => {
      const args = ['--', '--version', '--config', '--'];

      const result = parseScriptArgs(args);

      // The current implementation treats standalone '--' as flags
      expect(result).toEqual({
        '': 'true', // The standalone '--' becomes key ''
        version: 'true',
        config: 'true'
      });
    });

    it('should preserve argument case', () => {
      const args = ['--Version', '1.0.0', '--CONFIG', '/path/to/config'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        Version: '1.0.0',
        CONFIG: '/path/to/config'
      });
    });

    it('should handle numeric argument values', () => {
      const args = ['--port', '3000', '--timeout', '5000'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        port: '3000',
        timeout: '5000'
      });
    });

    it('should handle boolean-like argument values', () => {
      const args = ['--enabled', 'true', '--debug', 'false', '--verbose', 'yes'];

      const result = parseScriptArgs(args);

      expect(result).toEqual({
        enabled: 'true',
        debug: 'false',
        verbose: 'yes'
      });
    });
  });

  describe('Configuration Validation', () => {
    it('should validate configuration structure', () => {
      const config = createSetupConfig();

      // Test that config has all required properties
      expect(config).toHaveProperty('version');
      expect(config).toHaveProperty('installDir');
      expect(config).toHaveProperty('binDir');
      expect(config).toHaveProperty('configDir');
      expect(config).toHaveProperty('logDir');

      // Test that values are strings
      expect(typeof config.version).toBe('string');
      expect(typeof config.installDir).toBe('string');
      expect(typeof config.binDir).toBe('string');
      expect(typeof config.configDir).toBe('string');
      expect(typeof config.logDir).toBe('string');
    });

    it('should generate consistent paths', () => {
      const config = createSetupConfig();

      // All paths should be based on the same root directory
      const baseDir = config.installDir;
      expect(config.binDir).toMatch(new RegExp(`^${baseDir}`));
      expect(config.configDir).toBe(baseDir);
      expect(config.logDir).toMatch(new RegExp(`^${baseDir}`));
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle undefined/null overrides gracefully', () => {
      const config1 = createSetupConfig(undefined);
      const config2 = createSetupConfig(null);

      expect(config1.version).toBe('latest');
      expect(config2.version).toBe('latest');
    });

    it('should handle empty overrides object', () => {
      const config = createSetupConfig({});

      expect(config.version).toBe('latest');
    });

    it('should handle numeric version strings', () => {
      const config = createSetupConfig({ version: '1' });

      expect(config.version).toBe('1');
    });

    it('should handle complex installation paths', () => {
      const complexPaths = [
        '/home/user/my projects/.webkit',
        'C:\\Users\\User\\Documents\\.webkit',
        './relative/path/.webkit',
        '~/webkit'
      ];

      complexPaths.forEach(path => {
        const config = createSetupConfig({ installDir: path });
        expect(config.installDir).toBe(path);
      });
    });
  });
});