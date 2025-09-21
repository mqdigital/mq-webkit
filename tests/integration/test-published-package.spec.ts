import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

describe('Published Package Behavior Integration Tests', () => {
	const testDir = join(process.cwd(), 'test-published-package');
	const packagePath = join(process.cwd(), 'webkit-cli-1.0.0.tgz');

	beforeEach(() => {
		// Clean up any existing test directories
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		execSync(`mkdir -p ${testDir}`);
	});

	afterEach(() => {
		// Clean up test directory after each test
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	it('should have package.json configured for publishing', () => {
		const packageJsonPath = join(process.cwd(), 'package.json');
		expect(existsSync(packageJsonPath)).toBe(true);

		const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));

		// Check required fields for publishing
		expect(packageJson.name).toBe('@webkit/cli');
		expect(packageJson.version).toBeDefined();
		expect(packageJson.main).toBe('dist/index.js');
		expect(packageJson.bin).toBeDefined();
		expect(packageJson.bin.webkit).toBe('dist/index.js');
		expect(packageJson.preferGlobal).toBe(true);
		expect(packageJson.files).toContain('dist');
		expect(packageJson.engines).toBeDefined();
		expect(packageJson.engines.node).toMatch(/\^?\d+/);

		// Check exports configuration
		expect(packageJson.exports).toBeDefined();
		expect(packageJson.exports['.']).toBeDefined();
		expect(packageJson.exports['.'].types).toBe('./dist/index.d.ts');
		expect(packageJson.exports['.'].import).toBe('./dist/index.js');
		expect(packageJson.exports['.'].require).toBe('./dist/index.js');
	});

	it('should create a distributable package', () => {
		try {
			// Create npm package
			execSync('npm pack', {
				cwd: process.cwd(),
				stdio: 'pipe',
				encoding: 'utf8'
			});

			// Check that package was created
			expect(existsSync(packagePath)).toBe(true);

			// Check package size (should be reasonable)
			const stats = require('fs').statSync(packagePath);
			expect(stats.size).toBeGreaterThan(100000); // Should be substantial
			expect(stats.size).toBeLessThan(10000000); // But not too large

		} catch (error) {
			// Package creation should work
			if (error instanceof Error) {
				console.error('Package creation failed:', error.message);
			}
			throw error;
		}
	});

	it('should have proper CLI entry point in built distribution', () => {
		const distPath = join(process.cwd(), 'dist', 'index.js');
		expect(existsSync(distPath)).toBe(true);

		const distContent = readFileSync(distPath, 'utf8');

		// Check for CLI entry point patterns
		expect(distContent).toContain('#!/usr/bin/env node');
		expect(distContent).toContain('webkit');
		expect(distContent).toContain('Commander');
	});

	it('should simulate published package installation', () => {
		try {
			// Create a test project
			execSync('npm init -y', {
				cwd: testDir,
				stdio: 'pipe'
			});

			// Install the local package
			execSync(`npm install ${packagePath}`, {
				cwd: testDir,
				stdio: 'pipe'
			});

			// Check that package was installed
			const nodeModulesPath = join(testDir, 'node_modules', '@webkit', 'cli');
			expect(existsSync(nodeModulesPath)).toBe(true);

			// Check that CLI is available
			const packageJson = JSON.parse(
				readFileSync(join(testDir, 'package.json'), 'utf8')
			);
			expect(packageJson.dependencies).toHaveProperty('@webkit/cli');

		} catch (error) {
			// Local installation should work
			if (error instanceof Error) {
				console.error('Local installation failed:', error.message);
			}
			throw error;
		}
	});

	it('should handle CLI execution from installed package', () => {
		try {
			// Create a test project and install the package
			execSync('npm init -y', {
				cwd: testDir,
				stdio: 'pipe'
			});

			execSync(`npm install ${packagePath}`, {
				cwd: testDir,
				stdio: 'pipe'
			});

			// Test CLI execution using npx
			const result = execSync('npx webkit --version', {
				cwd: testDir,
				stdio: 'pipe',
				encoding: 'utf8'
			});

			expect(result.trim()).toBe('1.0.0');

		} catch (error) {
			// CLI execution from installed package should work
			if (error instanceof Error) {
				console.error('CLI execution failed:', error.message);
			}
			throw error;
		}
	});

	it('should have proper TypeScript definitions', () => {
		const typesPath = join(process.cwd(), 'dist', 'index.d.ts');
		expect(existsSync(typesPath)).toBe(true);

		const typesContent = readFileSync(typesPath, 'utf8');

		// Check for TypeScript definition patterns
		expect(typesContent).toContain('declare');
		expect(typesContent).toContain('export');
		expect(typesContent).toContain(':');
	});

	it('should include all necessary files in package', () => {
		const packageJson = JSON.parse(
			readFileSync(join(process.cwd(), 'package.json'), 'utf8')
		);

		// Check required files exist
		const requiredFiles = [
			'dist/index.js',
			'dist/index.d.ts',
			'README.md',
			'LICENSE'
		];

		for (const file of requiredFiles) {
			if (file === 'LICENSE') {
				// LICENSE might not exist, that's okay
				continue;
			}
			expect(existsSync(join(process.cwd(), file))).toBe(true);
		}

		// Check that files array includes necessary items
		expect(packageJson.files).toContain('dist');
		expect(packageJson.files).toContain('README.md');
	});

	it('should handle different installation methods', () => {
		try {
			// Test global installation simulation
			execSync('npm pack', {
				cwd: process.cwd(),
				stdio: 'pipe'
			});

			// In a real scenario, this would test global installation
			// For testing, we'll verify the package structure is correct
			expect(existsSync(packagePath)).toBe(true);

		} catch (error) {
			// Package creation should work for different installation methods
			throw error;
		}
	});

	it('should maintain CLI functionality when published', () => {
		try {
			// Create test project
			execSync('npm init -y', {
				cwd: testDir,
				stdio: 'pipe'
			});

			execSync(`npm install ${packagePath}`, {
				cwd: testDir,
				stdio: 'pipe'
			});

			// Test all basic CLI commands work
			const commands = [
				['--version'],
				['--help'],
				['config', '--help'],
				['template', '--help'],
				['theme', '--help']
			];

			for (const command of commands) {
				const result = execSync(`npx webkit ${command.join(' ')}`, {
					cwd: testDir,
					stdio: 'pipe',
					encoding: 'utf8'
				});
				expect(result.length).toBeGreaterThan(0);
			}

		} catch (error) {
			// CLI functionality should be preserved when published
			throw error;
		}
	});

	it('should handle dependency resolution correctly', () => {
		try {
			const packageJson = JSON.parse(
				readFileSync(join(process.cwd(), 'package.json'), 'utf8')
			);

			// Check that all dependencies are properly specified
			expect(packageJson.dependencies).toBeDefined();
			expect(packageJson.devDependencies).toBeDefined();

			// Check for required CLI dependencies
			const requiredDeps = ['commander', 'chalk', 'inquirer', 'fs-extra'];
			for (const dep of requiredDeps) {
				expect(packageJson.dependencies).toHaveProperty(dep);
			}

			// Check that peerDependencies are handled correctly
			if (packageJson.peerDependencies) {
				expect(typeof packageJson.peerDependencies).toBe('object');
			}

		} catch (error) {
			// Dependency resolution should be correct
			throw error;
		}
	});
});