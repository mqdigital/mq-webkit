import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Component Management CLI', () => {
  const testProjectPath = join(process.cwd(), 'test-websites', 'fluffy-stuff-components-test');

  beforeEach(() => {
    // Clean up any existing test project
    if (existsSync(testProjectPath)) {
      rmSync(testProjectPath, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    // Clean up test project after each test
    if (existsSync(testProjectPath)) {
      rmSync(testProjectPath, { recursive: true, force: true });
    }
  });

  beforeEach(() => {
    // Initialize project first
    try {
      execSync(`node dist/index.js init fluffy-stuff-components-test --dir test-websites`, {
        stdio: 'pipe',
        cwd: process.cwd()
      });
    } catch (error) {
      // Expected to fail initially
      console.log('Project initialization failed (expected in TDD)');
    }
  });

  it('should list available components using CLI command', () => {
    // This test should fail initially - TDD approach
    expect(() => {
      const result = execSync(`node dist/index.js component list`, {
        stdio: 'pipe',
        cwd: testProjectPath,
        encoding: 'utf-8'
      });
      expect(result).toContain('Available Components');
    }).not.toThrow();
  });

  it('should add a component using CLI command', () => {
    // Test adding a navigation component
    expect(() => {
      execSync(`node dist/index.js component add navigation`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });
    }).not.toThrow();

    // Check if component was created
    const navComponentPath = join(testProjectPath, 'src', 'lib', 'components', 'Navigation.svelte');
    expect(existsSync(navComponentPath)).toBe(true);
  });

  it('should add multiple components without conflicts', () => {
    // Test adding multiple components
    const components = ['header', 'footer', 'hero'];

    components.forEach(component => {
      expect(() => {
        execSync(`node dist/index.js component add ${component}`, {
          stdio: 'pipe',
          cwd: testProjectPath
        });
      }).not.toThrow();
    });

    // Verify all components were created
    components.forEach(component => {
      const componentPath = join(testProjectPath, 'src', 'lib', 'components', `${component.charAt(0).toUpperCase() + component.slice(1)}.svelte`);
      expect(existsSync(componentPath)).toBe(true);
    });
  });

  it('should integrate components with theme system', () => {
    // Add a component and check theme integration
    execSync(`node dist/index.js component add hero`, {
      stdio: 'pipe',
      cwd: testProjectPath
    });

    const heroComponentPath = join(testProjectPath, 'src', 'lib', 'components', 'Hero.svelte');
    if (existsSync(heroComponentPath)) {
      const componentContent = readFileSync(heroComponentPath, 'utf-8');
      expect(componentContent).toMatch(/class=["'][^"']*[^"']*["']/);
    }
  });

  it('should handle component updates', () => {
    // Test component update functionality
    execSync(`node dist/index.js component add hero`, {
      stdio: 'pipe',
      cwd: testProjectPath
    });

    expect(() => {
      execSync(`node dist/index.js component update hero --to-version 2.0.0`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });
    }).not.toThrow();
  });

  it('should handle component removal', () => {
    // Test component removal functionality
    execSync(`node dist/index.js component add test-component`, {
      stdio: 'pipe',
      cwd: testProjectPath
    });

    const componentPath = join(testProjectPath, 'src', 'lib', 'components', 'TestComponent.svelte');
    expect(existsSync(componentPath)).toBe(true);

    expect(() => {
      execSync(`node dist/index.js component remove test-component`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });
    }).not.toThrow();

    expect(existsSync(componentPath)).toBe(false);
  });

  it('should provide component information', () => {
    // Test component info functionality
    expect(() => {
      const result = execSync(`node dist/index.js component info hero`, {
        stdio: 'pipe',
        cwd: testProjectPath,
        encoding: 'utf-8'
      });
      expect(result).toContain('Hero Component');
      expect(result).toContain('Version');
      expect(result).toContain('Description');
    }).not.toThrow();
  });
});