import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { spawn } from 'child_process';

describe('Page Builder Interactive Flow - Integration Tests', () => {
  const testProjectDir = './test-temp-interactive';

  beforeEach(() => {
    // Clean up any existing test directory
    if (existsSync(testProjectDir)) {
      execSync(`rm -rf ${testProjectDir}`);
    }

    // Create test project
    execSync(`mkdir -p ${testProjectDir}`);
    execSync(`cd ${testProjectDir} && npm init -y`);
  });

  afterEach(() => {
    // Clean up test directory
    if (existsSync(testProjectDir)) {
      execSync(`rm -rf ${testProjectDir}`);
    }
  });

  describe('Interactive Page Creation', () => {
    it('should start interactive page builder session', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'about',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Simulate user input
      child.stdin.write('header\n'); // Select header component
      child.stdin.write('My Header\n'); // Header title
      child.stdin.write('exit\n'); // Exit page builder

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      child.stderr.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('page builder');
      expect(output).toContain('header');
    });

    it('should handle component selection and configuration', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'services',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Simulate user input for complete flow
      child.stdin.write('hero\n'); // Select hero
      child.stdin.write('Our Services\n'); // Hero title
      child.stdin.write('Professional services for your needs\n'); // Hero subtitle
      child.stdin.write('cards\n'); // Select cards
      child.stdin.write('3\n'); // Number of cards
      child.stdin.write('exit\n'); // Exit

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('hero');
      expect(output).toContain('cards');
    });

    it('should maintain component order as selected', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'contact',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Select components in specific order
      child.stdin.write('header\n');
      child.stdin.write('Header\n');
      child.stdin.write('hero\n');
      child.stdin.write('Contact Us\n');
      child.stdin.write('form\n');
      child.stdin.write('Contact Form\n');
      child.stdin.write('footer\n');
      child.stdin.write('Footer\n');
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);

      // Check generated page file for correct order
      const pagePath = join(testProjectDir, 'src', 'routes', 'contact', '+page.svelte');
      if (existsSync(pagePath)) {
        const pageContent = readFileSync(pagePath, 'utf8');
        expect(pageContent.indexOf('Header')).toBeLessThan(pageContent.indexOf('Contact Us'));
        expect(pageContent.indexOf('Contact Us')).toBeLessThan(pageContent.indexOf('Contact Form'));
      }
    });
  });

  describe('Component Configuration', () => {
    it('should configure component properties interactively', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'test-config',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Configure hero component with custom properties
      child.stdin.write('hero\n');
      child.stdin.write('Custom Hero Title\n');
      child.stdin.write('Custom Hero Subtitle\n');
      child.stdin.write('Custom hero content with styling\n');
      child.stdin.write('dark\n'); // Theme selection
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('Custom Hero Title');
      expect(output).toContain('dark');
    });

    it('should validate component configuration during interactive session', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'validation-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Try to provide invalid configuration
      child.stdin.write('hero\n');
      child.stdin.write('\n'); // Empty title (should be rejected)
      child.stdin.write('Valid Title\n'); // Provide valid title
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('required');
      expect(output).toContain('Valid Title');
    });
  });

  describe('Session Management', () => {
    it('should handle session cancellation', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'cancel-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Start session then cancel
      child.stdin.write('header\n');
      child.stdin.write('cancel\n'); // Cancel operation

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(1); // Should exit with error code
      expect(output).toContain('cancelled');
    });

    it('should save and restore session state', async () => {
      // This test would require session persistence functionality
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'session-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      child.stdin.write('header\n');
      child.stdin.write('Session Test Header\n');
      child.stdin.write('save\n'); // Save session
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('saved');
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid component selection gracefully', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'error-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      child.stdin.write('invalid-component\n'); // Invalid selection
      child.stdin.write('header\n'); // Valid selection
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('invalid');
      expect(output).toContain('header');
    });

    it('should handle file system errors during page creation', async () => {
      // Create directory with restrictive permissions
      const restrictedDir = join(testProjectDir, 'restricted');
      execSync(`mkdir -p ${restrictedDir}`);
      execSync(`chmod 000 ${restrictedDir}`);

      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'permission-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      child.stdin.write('header\n');
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      // Reset permissions for cleanup
      execSync(`chmod 755 ${restrictedDir}`);

      expect(exitCode).toBe(1);
      expect(output).toContain('permission');
    });
  });

  describe('User Experience', () => {
    it('should provide clear prompts and feedback', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'ux-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      child.stdin.write('help\n'); // Request help
      child.stdin.write('header\n');
      child.stdin.write('UX Test Header\n');
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('available components');
      expect(output).toContain('header');
      expect(output).toContain('UX Test Header');
    });

    it('should show progress during page creation', async () => {
      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'progress-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      child.stdin.write('header\n');
      child.stdin.write('Progress Header\n');
      child.stdin.write('hero\n');
      child.stdin.write('Progress Hero\n');
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('Creating');
      expect(output).toContain('Installing');
      expect(output).toContain('Generating');
    });
  });

  describe('Backward Compatibility', () => {
    it('should work with existing project configuration', async () => {
      // Create existing webkit.config.json
      const existingConfig = {
        name: 'existing-project',
        components: ['existing-component'],
        theme: {
          primary: 'blue',
        },
      };
      writeFileSync(
        join(testProjectDir, 'webkit.config.json'),
        JSON.stringify(existingConfig, null, 2)
      );

      const child = spawn('node', [
        '../../src/cli/index.js',
        'page',
        'create',
        'existing-test',
      ], {
        cwd: testProjectDir,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      child.stdin.write('header\n');
      child.stdin.write('Existing Project Header\n');
      child.stdin.write('exit\n');

      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on('close', resolve);
      });

      expect(exitCode).toBe(0);
      expect(output).toContain('existing-project');

      // Verify config was updated
      const configPath = join(testProjectDir, 'webkit.config.json');
      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      expect(config.components).toContain('existing-component');
    });
  });
});