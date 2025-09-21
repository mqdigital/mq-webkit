import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Complete Website Build Integration', () => {
  const testProjectPath = join(process.cwd(), 'test-websites', 'fluffy-stuff-integration-test');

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

  it('should build complete website from start to finish using CLI commands', () => {
    // This is a comprehensive integration test - should fail initially
    expect(() => {
      // Step 1: Initialize project
      execSync(`node dist/index.js init fluffy-stuff-integration-test --dir test-websites`, {
        stdio: 'pipe',
        cwd: process.cwd()
      });

      // Step 2: Configure theme
      execSync(`node dist/index.js theme create`, {
        stdio: 'pipe',
        input: 'light\nboth\nFluffy Stuff Theme\n',
        cwd: testProjectPath
      });

      // Step 3: Install blog module
      execSync(`node dist/index.js module install blog`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });

      // Step 4: Install contact module
      execSync(`node dist/index.js module install contact`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });

      // Step 5: Add components
      execSync(`node dist/index.js component add header`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });

      execSync(`node dist/index.js component add footer`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });

      execSync(`node dist/index.js component add hero`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });

      // Step 6: Build the project
      execSync(`npm run build`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });
    }).not.toThrow();

    // Verify project structure
    expect(existsSync(testProjectPath)).toBe(true);
    expect(existsSync(join(testProjectPath, 'package.json'))).toBe(true);
    expect(existsSync(join(testProjectPath, 'build'))).toBe(true);
  });

  it('should have all required pages and routes', () => {
    const requiredRoutes = [
      join(testProjectPath, 'src', 'routes', '+page.svelte'),
      join(testProjectPath, 'src', 'routes', 'about', '+page.svelte'),
      join(testProjectPath, 'src', 'routes', 'contact', '+page.svelte'),
      join(testProjectPath, 'src', 'routes', 'blog', '+page.svelte'),
      join(testProjectPath, 'src', 'routes', 'products', '+page.svelte')
    ];

    requiredRoutes.forEach(route => {
      expect(existsSync(route)).toBe(true);
    });
  });

  it('should have theme system properly configured', () => {
    // Check theme configuration
    const webkitConfigPath = join(testProjectPath, 'webkit.config.json');
    expect(existsSync(webkitConfigPath)).toBe(true);

    const config = JSON.parse(readFileSync(webkitConfigPath, 'utf-8'));
    expect(config.theme).toBeDefined();
    expect(config.theme.hasThemeSwitcher).toBe(true);

    // Check theme switcher component
    const themeSwitcherPath = join(testProjectPath, 'src', 'lib', 'components', 'theme-switcher.svelte');
    expect(existsSync(themeSwitcherPath)).toBe(true);

    // Check app.css contains theme styles
    const appCssPath = join(testProjectPath, 'src', 'app.css');
    const cssContent = readFileSync(appCssPath, 'utf-8');
    expect(cssContent).toContain('[data-theme="light"]');
    expect(cssContent).toContain('[data-theme="dark"]');
  });

  it('should have blog functionality properly integrated', () => {
    // Check blog routes and components
    const blogRoutes = [
      join(testProjectPath, 'src', 'routes', 'blog', '+page.svelte'),
      join(testProjectPath, 'src', 'routes', 'blog', '[slug]', '+page.svelte')
    ];

    blogRoutes.forEach(route => {
      expect(existsSync(route)).toBe(true);
    });

    // Check blog components
    const blogComponents = [
      join(testProjectPath, 'src', 'lib', 'components', 'blog', 'BlogList.svelte'),
      join(testProjectPath, 'src', 'lib', 'components', 'blog', 'BlogPost.svelte')
    ];

    blogComponents.forEach(component => {
      expect(existsSync(component)).toBe(true);
    });
  });

  it('should have contact form functionality', () => {
    // Check contact page
    const contactPagePath = join(testProjectPath, 'src', 'routes', 'contact', '+page.svelte');
    expect(existsSync(contactPagePath)).toBe(true);

    // Check contact form component
    const contactFormPath = join(testProjectPath, 'src', 'lib', 'components', 'contact', 'ContactForm.svelte');
    expect(existsSync(contactFormPath)).toBe(true);

    // Check contact API endpoint
    const contactApiPath = join(testProjectPath, 'src', 'routes', 'api', 'contact', '+server.ts');
    expect(existsSync(contactApiPath)).toBe(true);
  });

  it('should have navigation system', () => {
    // Check navigation component
    const navigationPath = join(testProjectPath, 'src', 'lib', 'components', 'Navigation.svelte');
    expect(existsSync(navigationPath)).toBe(true);

    // Check header and footer components
    const headerPath = join(testProjectPath, 'src', 'lib', 'components', 'Header.svelte');
    const footerPath = join(testProjectPath, 'src', 'lib', 'components', 'Footer.svelte');
    expect(existsSync(headerPath)).toBe(true);
    expect(existsSync(footerPath)).toBe(true);
  });

  it('should build successfully without errors', () => {
    // Check if build directory exists and has files
    const buildPath = join(testProjectPath, 'build');
    expect(existsSync(buildPath)).toBe(true);

    const buildFiles = [
      join(buildPath, 'index.html'),
      join(buildPath, '_app', 'immutable', 'nodes'),
      join(buildPath, '_app', 'immutable', 'assets')
    ];

    buildFiles.forEach(file => {
      expect(existsSync(file)).toBe(true);
    });
  });
});