import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Contact Form Module', () => {
  const testProjectPath = join(process.cwd(), 'test-websites', 'fluffy-stuff-contact-test');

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
      execSync(`node dist/index.js init fluffy-stuff-contact-test --dir test-websites`, {
        stdio: 'pipe',
        cwd: process.cwd()
      });
    } catch (error) {
      // Expected to fail initially
      console.log('Project initialization failed (expected in TDD)');
    }
  });

  it('should install contact form module using CLI command', () => {
    // This test should fail initially - TDD approach
    expect(() => {
      execSync(`node dist/index.js module install contact`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });
    }).not.toThrow();
  });

  it('should create contact page with form', () => {
    // Check for contact page
    const contactPagePath = join(testProjectPath, 'src', 'routes', 'contact', '+page.svelte');
    expect(existsSync(contactPagePath)).toBe(true);

    const pageContent = readFileSync(contactPagePath, 'utf-8');
    expect(pageContent).toContain('<form');
    expect(pageContent).toContain('type="submit"');
  });

  it('should create contact form component with validation', () => {
    // Check for contact form component
    const contactFormPath = join(testProjectPath, 'src', 'lib', 'components', 'contact', 'ContactForm.svelte');
    expect(existsSync(contactFormPath)).toBe(true);

    const componentContent = readFileSync(contactFormPath, 'utf-8');
    expect(componentContent).toContain('name');
    expect(componentContent).toContain('email');
    expect(componentContent).toContain('message');
    expect(componentContent).toContain('validation');
  });

  it('should create contact form submission handling', () => {
    // Check for form submission endpoint
    const contactApiPath = join(testProjectPath, 'src', 'routes', 'api', 'contact', '+server.ts');
    expect(existsSync(contactApiPath)).toBe(true);

    if (existsSync(contactApiPath)) {
      const apiContent = readFileSync(contactApiPath, 'utf-8');
      expect(apiContent).toContain('POST');
      expect(apiContent).toContain('email');
      expect(apiContent).toContain('validation');
    }
  });

  it('should create contact form validation schema', () => {
    // Check for validation schema
    const validationPath = join(testProjectPath, 'src', 'lib', 'validations', 'contact.ts');
    expect(existsSync(validationPath)).toBe(true);

    if (existsSync(validationPath)) {
      const validationContent = readFileSync(validationPath, 'utf-8');
      expect(validationContent).toContain('zod');
      expect(validationContent).toContain('email');
    }
  });

  it('should integrate contact form with theme system', () => {
    // Check that contact form uses theme classes
    const contactFormPath = join(testProjectPath, 'src', 'lib', 'components', 'contact', 'ContactForm.svelte');
    if (existsSync(contactFormPath)) {
      const componentContent = readFileSync(contactFormPath, 'utf-8');
      expect(componentContent).toMatch(/class=["'][^"']*form[^"']*["']/);
      expect(componentContent).toMatch(/class=["'][^"']*input[^"']*["']/);
    }
  });

  it('should create contact form success/error handling', () => {
    // Check for success/error components
    const formMessagePath = join(testProjectPath, 'src', 'lib', 'components', 'contact', 'FormMessage.svelte');
    expect(existsSync(formMessagePath)).toBe(true);

    if (existsSync(formMessagePath)) {
      const componentContent = readFileSync(formMessagePath, 'utf-8');
      expect(componentContent).toContain('success');
      expect(componentContent).toContain('error');
    }
  });
});