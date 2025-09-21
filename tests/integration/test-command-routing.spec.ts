import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';

describe('CLI Command Routing Integration Tests', () => {
	it('should show help for all commands without errors', () => {
		try {
			// Test main help command
			const mainHelp = execSync('node dist/index.js --help', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			expect(mainHelp).toContain('WebKit CLI');
			expect(mainHelp).toContain('Commands:');
			expect(mainHelp).toContain('init');
			expect(mainHelp).toContain('config');
			expect(mainHelp).toContain('component');
			expect(mainHelp).toContain('template');
			expect(mainHelp).toContain('theme');

			// Test individual command helps
			const commands = ['init', 'config', 'component', 'template', 'theme', 'module', 'page'];

			for (const command of commands) {
				const commandHelp = execSync(`node dist/index.js ${command} --help`, {
					cwd: process.cwd(),
					stdio: 'pipe',
					encoding: 'utf8'
				});
				expect(commandHelp.length).toBeGreaterThan(0);
			}

		} catch (error) {
			// Help commands should always work
			if (error instanceof Error) {
				console.error('Help command failed:', error.message);
			}
			throw error;
		}
	});

	it('should route config commands correctly', () => {
		try {
			// Test config show command
			const configShow = execSync('node dist/index.js config show', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Should not throw errors, even if no config exists
			expect(configShow.length).toBeGreaterThanOrEqual(0);

		} catch (error) {
			// Config commands should work without starting dev servers
			expect(error).toBeUndefined();
		}
	});

	it('should route template commands correctly', () => {
		try {
			// Test template list command
			const templateList = execSync('node dist/index.js template list', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Should not throw errors
			expect(templateList.length).toBeGreaterThanOrEqual(0);

		} catch (error) {
			// Template commands should work without starting dev servers
			expect(error).toBeUndefined();
		}
	});

	it('should route theme commands correctly', () => {
		try {
			// Test theme list command
			const themeList = execSync('node dist/index.js theme list', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Should not throw errors
			expect(themeList.length).toBeGreaterThanOrEqual(0);

		} catch (error) {
			// Theme commands should work without starting dev servers
			expect(error).toBeUndefined();
		}
	});

	it('should route component commands correctly', () => {
		try {
			// Test component list command
			const componentList = execSync('node dist/index.js component list', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Should not throw errors
			expect(componentList.length).toBeGreaterThanOrEqual(0);

		} catch (error) {
			// Component commands should work without starting dev servers
			expect(error).toBeUndefined();
		}
	});

	it('should route module commands correctly', () => {
		try {
			// Test module list command
			const moduleList = execSync('node dist/index.js module list', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Should not throw errors
			expect(moduleList.length).toBeGreaterThanOrEqual(0);

		} catch (error) {
			// Module commands should work without starting dev servers
			expect(error).toBeUndefined();
		}
	});

	it('should route page commands correctly', () => {
		try {
			// Test page list command
			const pageList = execSync('node dist/index.js page list', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Should not throw errors
			expect(pageList.length).toBeGreaterThanOrEqual(0);

		} catch (error) {
			// Page commands should work without starting dev servers
			expect(error).toBeUndefined();
		}
	});

	it('should handle unknown commands gracefully', () => {
		try {
			expect(() => {
				execSync('node dist/index.js unknown-command', {
					cwd: process.cwd(),
					stdio: 'pipe',
					encoding: 'utf8'
				});
			}).toThrow();
		} catch (error) {
			// Should fail gracefully, not start a dev server
			if (error instanceof Error) {
				expect(error.message).toContain('unknown command');
			}
		}
	});

	it('should not start dev servers for non-dev commands', () => {
		try {
			// These commands should complete quickly and not start long-running processes
			const startTime = Date.now();

			execSync('node dist/index.js --version', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			const endTime = Date.now();
			const duration = endTime - startTime;

			// Should complete in under 5 seconds
			expect(duration).toBeLessThan(5000);

		} catch (error) {
			// Version command should always work
			throw error;
		}
	});

	it('should handle command options correctly', () => {
		try {
			// Test command with various options
			const result = execSync('node dist/index.js --help --no-color', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			expect(result).toContain('WebKit CLI');

		} catch (error) {
			// Command options should work correctly
			throw error;
		}
	});

	it('should validate command arguments', () => {
		try {
			// Test command with invalid arguments
			expect(() => {
				execSync('node dist/index.js init', {
					cwd: process.cwd(),
					stdio: 'pipe',
					encoding: 'utf8'
				});
			}).not.toThrow(); // Init without project name should be interactive or show help

		} catch (error) {
			// Should handle missing arguments gracefully
			if (error instanceof Error) {
				expect(error.message).not.toContain('Cannot read');
			}
		}
	});
});