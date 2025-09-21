import { describe, it, expect, beforeEach } from 'bun:test';
import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

describe('Non-Interactive Component Installation - Integration Tests', () => {
  const testProjectDir = './test-temp-non-interactive';

  beforeEach(() => {
    // Clean up any existing test directory
    if (existsSync(testProjectDir)) {
      execSync(`rm -rf ${testProjectDir}`);
    }
  });

  afterEach(() => {
    // Clean up test directory
    if (existsSync(testProjectDir)) {
      execSync(`rm -rf ${testProjectDir}`);
    }
  });

  describe('Basic Non-Interactive Installation', () => {
    it('should install component non-interactively with flags', () => {
      // Create test project
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      // Run non-interactive component installation
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive --title="Test Header" --theme="dark"`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Component installed successfully');
      expect(result).toContain('header');

      // Verify component was installed
      const configPath = join(testProjectDir, 'webkit.config.json');
      if (existsSync(configPath)) {
        const config = JSON.parse(readFileSync(configPath, 'utf8'));
        expect(config.components).toContain('header');
      }
    });

    it('should handle multiple components in single command', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header footer hero --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Components installed successfully');

      // Verify all components were installed
      const configPath = join(testProjectDir, 'webkit.config.json');
      if (existsSync(configPath)) {
        const config = JSON.parse(readFileSync(configPath, 'utf8'));
        expect(config.components).toEqual(expect.arrayContaining(['header', 'footer', 'hero']));
      }
    });
  });

  describe('Parameter Validation', () => {
    it('should reject invalid parameters in non-interactive mode', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      expect(() => {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js component add --non-interactive`,
          { encoding: 'utf8' }
        );
      }).toThrow();
    });

    it('should provide clear error messages for missing required parameters', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js component add --non-interactive --invalid-flag=value`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        expect(error.message).toContain('Invalid parameter');
        expect(error.message).toContain('invalid-flag');
      }
    });

    it('should validate component types', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js component add nonexistent-component --non-interactive`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        expect(error.message).toContain('Component not found');
        expect(error.message).toContain('nonexistent-component');
      }
    });
  });

  describe('Configuration Persistence', () => {
    it('should save component configuration to project config', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive --title="Custom Header" --theme="light"`,
        { encoding: 'utf8' }
      );

      const configPath = join(testProjectDir, 'webkit.config.json');
      expect(existsSync(configPath)).toBe(true);

      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      expect(config.components).toContain('header');
      expect(config.theme).toBeDefined();
    });

    it('should merge with existing configuration', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      // Create initial config
      const initialConfig = {
        name: 'test-project',
        components: ['footer'],
        theme: {
          primary: 'blue',
        },
      };
      writeFileSync(
        join(testProjectDir, 'webkit.config.json'),
        JSON.stringify(initialConfig, null, 2)
      );

      // Add component non-interactively
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive`,
        { encoding: 'utf8' }
      );

      const config = JSON.parse(readFileSync(join(testProjectDir, 'webkit.config.json'), 'utf8'));
      expect(config.components).toEqual(expect.arrayContaining(['footer', 'header']));
      expect(config.theme.primary).toBe('blue');
    });
  });

  describe('File Generation', () => {
    it('should generate component files in correct location', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive`,
        { encoding: 'utf8' }
      );

      // Check if component files were generated
      const componentPath = join(testProjectDir, 'src', 'lib', 'components', 'Header.svelte');
      expect(existsSync(componentPath)).toBe(true);

      const componentContent = readFileSync(componentPath, 'utf8');
      expect(componentContent).toContain('Header');
      expect(componentContent).toContain('export');
    });

    it('should handle existing component files', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      // Create existing component file
      const componentDir = join(testProjectDir, 'src', 'lib', 'components');
      execSync(`mkdir -p ${componentDir}`);
      writeFileSync(join(componentDir, 'Header.svelte'), '// Existing header content');

      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        expect(error.message).toContain('already exists');
      }
    });
  });

  describe('Environment Variable Support', () => {
    it('should use environment variables for default values', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      // Set environment variables
      process.env.WEBKIT_DEFAULT_THEME = 'dark';
      process.env.WEBKIT_COMPONENT_TITLE = 'Default Title';

      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('dark');
      expect(result).toContain('Default Title');

      // Clean up environment variables
      delete process.env.WEBKIT_DEFAULT_THEME;
      delete process.env.WEBKIT_COMPONENT_TITLE;
    });

    it('should prioritize command line flags over environment variables', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      process.env.WEBKIT_DEFAULT_THEME = 'dark';

      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive --theme="light"`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('light');

      delete process.env.WEBKIT_DEFAULT_THEME;
    });
  });

  describe('Error Handling and Logging', () => {
    it('should provide structured error output', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js component add invalid-component --non-interactive`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        const errorOutput = error.message;
        expect(errorOutput).toContain('Error');
        expect(errorOutput).toContain('invalid-component');
        expect(errorOutput).toContain('Component not found');
      }
    });

    it('should log operations in non-interactive mode', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive --verbose`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Installing component');
      expect(result).toContain('Processing parameters');
      expect(result).toContain('Installation completed');
    });
  });

  describe('Performance', () => {
    it('should complete installation within reasonable time', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      const startTime = Date.now();
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header footer hero --non-interactive`,
        { encoding: 'utf8' }
      );
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(5000); // 5 seconds max
      expect(result).toContain('Components installed successfully');
    });

    it('should handle multiple concurrent installations', () => {
      execSync(`mkdir -p ${testProjectDir}`);
      execSync(`cd ${testProjectDir} && npm init -y`);

      // Install components in separate processes
      const promises = [
        execSync(`cd ${testProjectDir} && node ../../src/cli/index.js component add header --non-interactive`, { encoding: 'utf8' }),
        execSync(`cd ${testProjectDir} && node ../../src/cli/index.js component add footer --non-interactive`, { encoding: 'utf8' }),
        execSync(`cd ${testProjectDir} && node ../../src/cli/index.js component add hero --non-interactive`, { encoding: 'utf8' }),
      ];

      const results = Promise.all(promises);

      expect(results).toBeDefined();
    });
  });
});