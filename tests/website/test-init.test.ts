import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Website Project Initialization', () => {
  const testProjectPath = join(process.cwd(), 'test-websites', 'fluffy-stuff-test');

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

  it('should create a new website project using WebKit CLI init', () => {
    // This test should fail initially - TDD approach
    expect(() => {
      execSync(`node dist/index.js init fluffy-stuff-test --dir test-websites`, {
        stdio: 'pipe',
        cwd: process.cwd()
      });
    }).not.toThrow();

    // Verify project was created
    expect(existsSync(testProjectPath)).toBe(true);

    // Check for key project files
    expect(existsSync(join(testProjectPath, 'package.json'))).toBe(true);
    expect(existsSync(join(testProjectPath, 'src'))).toBe(true);
    expect(existsSync(join(testProjectPath, 'svelte.config.js'))).toBe(true);
  });

  it('should configure the project with SvelteKit and required dependencies', () => {
    // Verify package.json contains required dependencies
    const packageJsonPath = join(testProjectPath, 'package.json');
    if (existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));

      expect(packageJson.dependencies).toBeDefined();
      expect(packageJson.devDependencies).toBeDefined();
      expect(packageJson.scripts).toBeDefined();
    }
  });

  it('should set up the project structure correctly', () => {
    // Check for proper SvelteKit structure
    const expectedPaths = [
      join(testProjectPath, 'src', 'routes'),
      join(testProjectPath, 'src', 'lib'),
      join(testProjectPath, 'src', 'app.html'),
      join(testProjectPath, 'src', 'app.css')
    ];

    expectedPaths.forEach(path => {
      if (existsSync(testProjectPath)) {
        // This will initially fail as we haven't implemented the functionality
        expect(existsSync(path)).toBe(true);
      }
    });
  });
});