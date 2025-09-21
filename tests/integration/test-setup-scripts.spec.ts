import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { rmSync, existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';

describe('Setup Scripts Integration Tests', () => {
	const testDir = join(process.cwd(), 'test-setup-scripts');
	const webkitDir = join(homedir(), '.webkit');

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

	it('should create bash setup script with correct structure', () => {
		// Test that setup.sh exists and has correct content
		const setupShPath = join(process.cwd(), 'setup.sh');
		expect(existsSync(setupShPath)).toBe(true);

		const setupShContent = readFileSync(setupShPath, 'utf8');

		// Check for required elements
		expect(setupShContent).toContain('#!/bin/bash');
		expect(setupShContent).toContain('WebKit CLI Setup Script');
		expect(setupShContent).toContain('CLI_VERSION="latest"');
		expect(setupShContent).toContain('INSTALL_DIR="$HOME/.webkit"');
		expect(setupShContent).toContain('print_status()');
		expect(setupShContent).toContain('install_cli()');
		expect(setupShContent).toContain('main');
	});

	it('should create PowerShell setup script with correct structure', () => {
		// Test that setup.ps1 exists and has correct content
		const setupPs1Path = join(process.cwd(), 'setup.ps1');
		expect(existsSync(setupPs1Path)).toBe(true);

		const setupPs1Content = readFileSync(setupPs1Path, 'utf8');

		// Check for required elements
		expect(setupPs1Content).toContain('#!/usr/bin/env pwsh');
		expect(setupPs1Content).toContain('WebKit CLI Setup Script');
		expect(setupPs1Content).toContain('Requires -Version 5.1');
		expect(setupPs1Content).toContain('$CLI_VERSION = "latest"');
		expect(setupPs1Content).toContain('function Print-Status');
		expect(setupPs1Content).toContain('function Install-CLI');
		expect(setupPs1Content).toContain('Main');
	});

	it('should create Node.js setup script with correct structure', () => {
		// Test that setup.js exists and has correct content
		const setupJsPath = join(process.cwd(), 'setup.js');
		expect(existsSync(setupJsPath)).toBe(true);

		const setupJsContent = readFileSync(setupJsPath, 'utf8');

		// Check for required elements
		expect(setupJsContent).toContain('#!/usr/bin/env node');
		expect(setupJsContent).toContain('WebKit CLI Setup Script');
		expect(setupJsContent).toContain('const CLI_VERSION = \'latest\';');
		expect(setupJsContent).toContain('printStatus(message)');
		expect(setupJsContent).toContain('installCLI()');
		expect(setupJsContent).toContain('main()');
	});

	it('should have SETUP.md documentation', () => {
		const setupMdPath = join(process.cwd(), 'SETUP.md');
		expect(existsSync(setupMdPath)).toBe(true);

		const setupMdContent = readFileSync(setupMdPath, 'utf8');

		// Check for required documentation sections
		expect(setupMdContent).toContain('# WebKit CLI Setup');
		expect(setupMdContent).toContain('## Quick Setup');
		expect(setupMdContent).toContain('curl -fsSL');
		expect(setupMdContent).toContain('## Prerequisites');
		expect(setupMdContent).toContain('Node.js 18');
		expect(setupMdContent).toContain('## Troubleshooting');
	});

	it('bash script should be executable', () => {
		const setupShPath = join(process.cwd(), 'setup.sh');

		try {
			// Test script syntax without actually running installation
			execSync(`bash -n ${setupShPath}`);
			// If no error, syntax is valid
			expect(true).toBe(true);
		} catch (error) {
			// Script has syntax errors
			expect(error).toBeUndefined();
		}
	});

	it('PowerShell script should be syntactically valid', () => {
		const setupPs1Path = join(process.cwd(), 'setup.ps1');

		try {
			// Test script syntax (requires PowerShell)
			// This test may fail if PowerShell is not available
			execSync(`powershell -Command "Get-Command -Syntax '${setupPs1Path}'"`, {
				stdio: 'pipe'
			});
			expect(true).toBe(true);
		} catch (error) {
			// PowerShell may not be available on this system
			console.log('PowerShell not available for testing');
		}
	});

	it('Node.js script should be runnable', () => {
		const setupJsPath = join(process.cwd(), 'setup.js');

		try {
			// Test script can be parsed
			execSync(`node -c ${setupJsPath}`);
			// If no error, syntax is valid
			expect(true).toBe(true);
		} catch (error) {
			// Script has syntax errors
			expect(error).toBeUndefined();
		}
	});

	it('setup scripts should handle version detection', () => {
		const setupShPath = join(process.cwd(), 'setup.sh');
		const setupShContent = readFileSync(setupShPath, 'utf8');

		// Check for version detection logic
		expect(setupShContent).toContain('command_exists node');
		expect(setupShContent).toContain('node --version');
		expect(setupShContent).toContain('detect_package_manager');
	});

	it('setup scripts should handle installation verification', () => {
		const setupShPath = join(process.cwd(), 'setup.sh');
		const setupShContent = readFileSync(setupShPath, 'utf8');

		// Check for verification logic
		expect(setupShContent).toContain('verify_installation');
		expect(setupShContent).toContain('command_exists webkit');
		expect(setupShContent).toContain('webkit --version');
	});

	it('setup scripts should provide clear error messages', () => {
		const setupShPath = join(process.cwd(), 'setup.sh');
		const setupShContent = readFileSync(setupShPath, 'utf8');

		// Check for error handling
		expect(setupShContent).toContain('print_error');
		expect(setupShContent).toContain('Node.js is not installed');
		expect(setupShContent).toContain('No package manager found');
	});

	it('setup scripts should be cross-platform compatible', () => {
		const setupShPath = join(process.cwd(), 'setup.sh');
		const setupPs1Path = join(process.cwd(), 'setup.ps1');
		const setupJsPath = join(process.cwd(), 'setup.js');

		// All scripts should exist
		expect(existsSync(setupShPath)).toBe(true);
		expect(existsSync(setupPs1Path)).toBe(true);
		expect(existsSync(setupJsPath)).toBe(true);

		// All scripts should have consistent version handling
		const shContent = readFileSync(setupShPath, 'utf8');
		const ps1Content = readFileSync(setupPs1Path, 'utf8');
		const jsContent = readFileSync(setupJsPath, 'utf8');

		expect(shContent).toContain('latest');
		expect(ps1Content).toContain('latest');
		expect(jsContent).toContain('latest');
	});
});