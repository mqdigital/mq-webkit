import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Theme Configuration Workflow', () => {
  const testProjectPath = join(process.cwd(), 'test-websites', 'fluffy-stuff-theme-test');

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

  it('should initialize theme configuration during project creation', () => {
    // This test should fail initially - TDD approach
    expect(() => {
      execSync(`node dist/index.js init fluffy-stuff-theme-test --dir test-websites`, {
        stdio: 'pipe',
        cwd: process.cwd()
      });
    }).not.toThrow();

    // Check for theme-related configuration
    const webkitConfigPath = join(testProjectPath, 'webkit.config.json');
    expect(existsSync(webkitConfigPath)).toBe(true);

    const config = JSON.parse(readFileSync(webkitConfigPath, 'utf-8'));
    expect(config.theme).toBeDefined();
  });

  it('should apply a beautiful but fun theme appropriate for boutique cake business', () => {
    // Verify theme is applied correctly
    const appCssPath = join(testProjectPath, 'src', 'app.css');
    expect(existsSync(appCssPath)).toBe(true);

    const cssContent = readFileSync(appCssPath, 'utf-8');
    expect(cssContent).toContain('[data-theme="light"]');
    expect(cssContent).toContain('[data-theme="dark"]');
  });

  it('should create theme switcher component for light/dark mode support', () => {
    // Check for theme switcher component
    const themeSwitcherPath = join(testProjectPath, 'src', 'lib', 'components', 'theme-switcher.svelte');
    expect(existsSync(themeSwitcherPath)).toBe(true);

    const componentContent = readFileSync(themeSwitcherPath, 'utf-8');
    expect(componentContent).toContain('currentTheme');
    expect(componentContent).toContain('toggleTheme');
  });

  it('should configure Tailwind with simplified theme names', () => {
    // Check Tailwind configuration
    const tailwindConfigPath = join(testProjectPath, 'tailwind.config.js');
    expect(existsSync(tailwindConfigPath)).toBe(true);

    const configContent = readFileSync(tailwindConfigPath, 'utf-8');
    expect(configContent).toContain('light');
    expect(configContent).toContain('dark');
  });

  it('should handle theme customization options', () => {
    // Test that theme can be customized
    const webkitConfigPath = join(testProjectPath, 'webkit.config.json');
    const config = JSON.parse(readFileSync(webkitConfigPath, 'utf-8'));

    expect(config.theme.name).toBeDefined();
    expect(config.theme.light).toBe('light');
    expect(config.theme.dark).toBe('dark');
    expect(config.theme.hasThemeSwitcher).toBe(true);
  });
});