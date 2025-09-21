import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestHelper, CLITestHelper } from '../../test-websites/marketing-website-test/test-utils/cli-test-helper.js';

describe('CLI Init Command Contract Tests', () => {
  let helper: CLITestHelper;
  const projectName = 'marketing-contract-test';

  beforeEach(() => {
    helper = createTestHelper(projectName);
  });

  afterEach(() => {
    try {
      helper.cleanup();
    } catch (error) {
      // Cleanup may fail if project wasn't created
      console.warn(`Cleanup warning: ${error}`);
    }
  });

  describe('webkit init command behavior', () => {
    it('should create a new project with marketing template', () => {
      // This test should initially fail because the marketing template may not exist
      const result = helper.initProject(projectName, [
        '--template', 'marketing',
        '--theme', 'corporate',
        '--port', '3001',
        '--non-interactive'
      ]);

      // Initially expected to fail - this will drive the implementation
      expect(result.success).toBe(true);
      expect(result.executionTime).toBeLessThan(10000); // Should complete within 10 seconds
      expect(result.stdout).toContain('Initializing WebKit project');
    });

    it('should create required project files', () => {
      // First create the project
      helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Then verify the structure
      const validation = helper.validateProjectStructure();

      // Initially expected to fail - drives requirement for proper file creation
      expect(validation.valid).toBe(true);
      expect(validation.issues).toHaveLength(0);
    });

    it('should handle invalid template names gracefully', () => {
      const result = helper.initProject(projectName, [
        '--template', 'nonexistent-template',
        '--non-interactive'
      ]);

      // Should handle invalid input gracefully
      expect(result.success).toBe(false);
      expect(result.stderr).toContain('template');
    });

    it('should respect non-interactive flag', () => {
      const result = helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Should not prompt for user input
      expect(result.stdout).not.toContain('?');
      expect(result.stderr).not.toContain('prompt');
    });

    it('should apply specified theme', () => {
      helper.initProject(projectName, [
        '--template', 'base',
        '--theme', 'corporate',
        '--non-interactive'
      ]);

      // Should apply the specified theme
      const configResult = helper.showConfig();
      expect(configResult.success).toBe(true);
      expect(configResult.stdout).toContain('corporate');
    });

    it('should set custom port configuration', () => {
      const customPort = '3001';
      helper.initProject(projectName, [
        '--template', 'base',
        '--port', customPort,
        '--non-interactive'
      ]);

      // Should configure the custom port
      const configResult = helper.showConfig();
      expect(configResult.success).toBe(true);
      expect(configResult.stdout).toContain(customPort);
    });

    it('should handle existing project directory', () => {
      // Create project first time
      const firstResult = helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);
      expect(firstResult.success).toBe(true);

      // Try to create again in same directory
      const secondResult = helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Should handle existing directory appropriately
      expect(secondResult.success).toBe(false);
      expect(secondResult.stderr).toContain('already exists');
    });

    it('should create project with proper permissions', () => {
      helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Should be able to read and write files
      expect(helper.fileExists('package.json')).toBe(true);
      expect(helper.fileExists('src/routes/+page.svelte')).toBe(true);

      // Should be able to read config
      const packageJson = helper.readFile('package.json');
      expect(JSON.parse(packageJson)).toHaveProperty('name');
    });

    it('should validate project name format', () => {
      const invalidName = 'invalid project name with spaces';
      const result = helper.initProject(invalidName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Should reject invalid project names
      expect(result.success).toBe(false);
      expect(result.stderr).toContain('project name');
    });

    it('should provide helpful error messages for missing dependencies', () => {
      // This test ensures proper error handling
      const result = helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      if (!result.success) {
        expect(result.stderr).toContain('Error');
        expect(result.stderr).not.toBe('');
      }
    });
  });

  describe('performance requirements', () => {
    it('should complete initialization within reasonable time', () => {
      const result = helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Should complete within 30 seconds
      expect(result.executionTime).toBeLessThan(30000);
    });

    it('should not use excessive memory', () => {
      const memBefore = process.memoryUsage().heapUsed;

      helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      const memAfter = process.memoryUsage().heapUsed;
      const memIncrease = memAfter - memBefore;

      // Should not use more than 100MB additional memory
      expect(memIncrease).toBeLessThan(100 * 1024 * 1024);
    });
  });

  describe('configuration requirements', () => {
    it('should create proper webkit configuration', () => {
      helper.initProject(projectName, [
        '--template', 'base',
        '--non-interactive'
      ]);

      // Should have .webkit directory and config
      expect(helper.fileExists('.webkit/config.json')).toBe(true);

      const config = JSON.parse(helper.readFile('.webkit/config.json'));
      expect(config).toHaveProperty('project');
      expect(config.project).toHaveProperty('name');
    });

    it('should configure development settings', () => {
      helper.initProject(projectName, [
        '--template', 'base',
        '--port', '3002',
        '--non-interactive'
      ]);

      const config = JSON.parse(helper.readFile('.webkit/config.json'));

      // Should have proper development configuration
      expect(config.project.port).toBe('3002');
      expect(config.project.template).toBe('base');
    });
  });
});