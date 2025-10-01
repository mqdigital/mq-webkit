import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CLIIntegrationTestManager } from '../framework/validation/cli-integration.js';

describe('Integration: Help Command Validation', () => {
  let testManager;

  beforeEach(() => {
    testManager = new CLIIntegrationTestManager();
  });

  afterEach(async () => {
    await testManager.cleanup();
  });

  describe('Basic Help Command', () => {
    it('should display main help when no arguments provided', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Usage:');
      expect(result.output).toContain('Commands:');
      expect(result.output).toContain('Options:');
      expect(result.output).toContain('init');
      expect(result.output).toContain('add');
      expect(result.output).toContain('build');
    });

    it('should display help with --help flag', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['--help']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Usage:');
      expect(result.output).toContain('Commands:');
      expect(result.output).toContain('Options:');
    });

    it('should display help with -h short flag', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['-h']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Usage:');
      expect(result.output).toContain('Commands:');
      expect(result.output).toContain('Options:');
    });
  });

  describe('Command-Specific Help', () => {
    it('should display help for init command', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'init']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('webkit init');
      expect(result.output).toContain('Initialize a new project');
      expect(result.output).toContain('Arguments:');
      expect(result.output).toContain('Options:');
      expect(result.output).toContain('--template');
      expect(result.output).toContain('--config');
    });

    it('should display help for add command', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'add']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('webkit add');
      expect(result.output).toContain('Add a module to the project');
      expect(result.output).toContain('Arguments:');
      expect(result.output).toContain('<module>');
      expect(result.output).toContain('Available modules:');
    });

    it('should display help for build command', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'build']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('webkit build');
      expect(result.output).toContain('Build the project');
      expect(result.output).toContain('Options:');
      expect(result.output).toContain('--production');
      expect(result.output).toContain('--optimize');
    });

    it('should display help for create command', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'create']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('webkit create');
      expect(result.output).toContain('Create new content');
      expect(result.output).toContain('Arguments:');
      expect(result.output).toContain('<type>');
      expect(result.output).toContain('Available types:');
    });
  });

  describe('Help Content Validation', () => {
    it('should include all available commands in main help', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      const expectedCommands = [
        'init', 'add', 'remove', 'create', 'build', 'dev',
        'test', 'deploy', 'help', 'version', 'list', 'config'
      ];

      expectedCommands.forEach(command => {
        expect(result.output).toContain(command);
      });
    });

    it('should include proper command descriptions', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      expect(result.output).toContain('Initialize a new project');
      expect(result.output).toContain('Add a module to the project');
      expect(result.output).toContain('Build the project');
      expect(result.output).toContain('Create new content');
      expect(result.output).toContain('Start development server');
      expect(result.output).toContain('Run tests');
    });

    it('should include usage examples', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'init']);

      // Assert
      expect(result.output).toContain('Examples:');
      expect(result.output).toContain('webkit init my-project');
      expect(result.output).toContain('webkit init my-project --template blog');
    });

    it('should include available options with descriptions', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'build']);

      // Assert
      expect(result.output).toContain('--production');
      expect(result.output).toContain('--optimize');
      expect(result.output).toContain('--config');
      expect(result.output).toContain('--verbose');
    });
  });

  describe('Help Format Validation', () => {
    it('should maintain consistent formatting across commands', async () => {
      // Act
      const commands = ['init', 'add', 'build', 'create'];
      const results = await Promise.all(
        commands.map(cmd => testManager.executeCommand('webkit', ['help', cmd]))
      );

      // Assert
      results.forEach(result => {
        expect(result.exitCode).toBe(0);
        expect(result.output).toContain('Usage:');
        expect(result.output).toContain('Arguments:');
        expect(result.output).toContain('Options:');
        expect(result.output).toContain('Examples:');
      });
    });

    it('should use proper indentation and spacing', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      const lines = result.output.split('\n');

      // Check for proper indentation
      const optionLines = lines.filter(line => line.trim().startsWith('--'));
      optionLines.forEach(line => {
        expect(line).toMatch(/^\s{2,4}--/); // Options should be indented
      });
    });

    it('should include proper section headers', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      expect(result.output).toMatch(/Commands:\s*$/m);
      expect(result.output).toMatch(/Options:\s*$/m);
      expect(result.output).toMatch(/Examples:\s*$/m);
    });
  });

  describe('Help Error Handling', () => {
    it('should handle help for non-existent commands', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'nonexistent']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Unknown command');
      expect(result.output).toContain('nonexistent');
    });

    it('should suggest similar commands for typos', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'ini']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Did you mean');
      expect(result.output).toContain('init');
    });

    it('should handle invalid help flags', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['--invalid-help']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Unknown option');
    });
  });

  describe('Help Context Awareness', () => {
    it('should show context-aware help when in project directory', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'context-test']);

      // Act
      const result = await testManager.executeCommand('webkit', ['help'], {
        cwd: './context-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Current project: context-test');
      expect(result.output).toContain('Project-specific commands');
    });

    it('should show module-specific help when modules are available', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'module-test']);
      await testManager.executeCommand('webkit', ['add', 'blog'], {
        cwd: './module-test'
      });

      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'create'], {
        cwd: './module-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Available types:');
      expect(result.output).toContain('post');
      expect(result.output).toContain('page');
    });

    it('should show configuration-specific help when config file exists', async () => {
      // Arrange
      await testManager.executeCommand('webkit', ['init', 'config-test']);

      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'build'], {
        cwd: './config-test'
      });

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Current configuration');
      expect(result.output).toContain('Configuration file: webkit.config.json');
    });
  });

  describe('Help Performance and Output', () => {
    it('should display help quickly', async () => {
      // Act
      const startTime = Date.now();
      const result = await testManager.executeCommand('webkit', ['help']);
      const endTime = Date.now();

      // Assert
      expect(result.exitCode).toBe(0);
      expect(endTime - startTime).toBeLessThan(500); // Should respond within 500ms
    });

    it('should handle help output gracefully', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      expect(result.output.length).toBeGreaterThan(100);
      expect(result.output.length).toBeLessThan(10000); // Reasonable length
      expect(result.stderr).toBe('');
    });

    it('should provide help in different formats', async () => {
      // Act
      const jsonResult = await testManager.executeCommand('webkit', ['help', '--format=json']);
      const markdownResult = await testManager.executeCommand('webkit', ['help', '--format=markdown']);

      // Assert
      expect(jsonResult.exitCode).toBe(0);
      expect(markdownResult.exitCode).toBe(0);

      // JSON format should be valid JSON
      expect(() => JSON.parse(jsonResult.output)).not.toThrow();

      // Markdown format should contain markdown elements
      expect(markdownResult.output).toContain('# ');
      expect(markdownResult.output).toContain('## ');
    });
  });

  describe('Help Integration with Other Commands', () => {
    it('should integrate help with command validation', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'add']);

      // Assert
      expect(result.exitCode).toBe(0);
      expect(result.output).toContain('Available modules:');

      // Should show only available modules
      const modules = ['blog', 'projects', 'testimonials', 'case-studies'];
      modules.forEach(module => {
        expect(result.output).toContain(module);
      });
    });

    it('should show help during command execution errors', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['add', 'invalid-module']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Unknown module');
      expect(result.output).toContain('Available modules:');
      expect(result.output).toContain('Use "webkit help add" for more information');
    });

    it('should provide contextual help suggestions', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['invalid-command']);

      // Assert
      expect(result.exitCode).toBe(1);
      expect(result.output).toContain('Unknown command');
      expect(result.output).toContain('Available commands:');
      expect(result.output).toContain('Use "webkit help" for more information');
    });
  });

  describe('Help Documentation Completeness', () => {
    it('should document all command arguments', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'init']);

      // Assert
      expect(result.output).toContain('<project-name>');
      expect(result.output).toContain('[options]');
    });

    it('should document all command options', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'build']);

      // Assert
      expect(result.output).toContain('--production');
      expect(result.output).toContain('--optimize');
      expect(result.output).toContain('--config');
      expect(result.output).toContain('--verbose');
      expect(result.output).toContain('--help');
    });

    it('should provide comprehensive examples', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help', 'create']);

      // Assert
      expect(result.output).toContain('Examples:');
      expect(result.output).toContain('webkit create post --title "My Post"');
      expect(result.output).toContain('webkit create page --title "About"');
    });

    it('should include version and usage information', async () => {
      // Act
      const result = await testManager.executeCommand('webkit', ['help']);

      // Assert
      expect(result.output).toContain('WebKit CLI');
      expect(result.output).toContain('Version:');
      expect(result.output).toContain('Usage:');
    });
  });
});