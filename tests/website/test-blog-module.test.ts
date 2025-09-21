import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('Blog Module Installation', () => {
  const testProjectPath = join(process.cwd(), 'test-websites', 'fluffy-stuff-blog-test');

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
      execSync(`node dist/index.js init fluffy-stuff-blog-test --dir test-websites`, {
        stdio: 'pipe',
        cwd: process.cwd()
      });
    } catch (error) {
      // Expected to fail initially
      console.log('Project initialization failed (expected in TDD)');
    }
  });

  it('should install blog module using CLI command', () => {
    // This test should fail initially - TDD approach
    expect(() => {
      execSync(`node dist/index.js module install blog`, {
        stdio: 'pipe',
        cwd: testProjectPath
      });
    }).not.toThrow();
  });

  it('should create blog routes and pages', () => {
    // Check for blog-related routes
    const blogRoutes = [
      join(testProjectPath, 'src', 'routes', 'blog'),
      join(testProjectPath, 'src', 'routes', 'blog', '[slug]', '+page.svelte'),
      join(testProjectPath, 'src', 'routes', 'blog', '+page.svelte')
    ];

    blogRoutes.forEach(route => {
      expect(existsSync(route)).toBe(true);
    });
  });

  it('should create blog data structures and services', () => {
    // Check for blog data files
    const blogDataPath = join(testProjectPath, 'src', 'lib', 'data', 'blog.ts');
    expect(existsSync(blogDataPath)).toBe(true);

    // Check for blog service
    const blogServicePath = join(testProjectPath, 'src', 'lib', 'services', 'blog.ts');
    expect(existsSync(blogServicePath)).toBe(true);
  });

  it('should create blog components', () => {
    // Check for blog components
    const blogComponents = [
      join(testProjectPath, 'src', 'lib', 'components', 'blog', 'BlogPost.svelte'),
      join(testProjectPath, 'src', 'lib', 'components', 'blog', 'BlogList.svelte'),
      join(testProjectPath, 'src', 'lib', 'components', 'blog', 'BlogCard.svelte')
    ];

    blogComponents.forEach(component => {
      expect(existsSync(component)).toBe(true);
    });
  });

  it('should integrate blog with theme system', () => {
    // Check that blog components use theme classes
    const blogPostPath = join(testProjectPath, 'src', 'lib', 'components', 'blog', 'BlogPost.svelte');
    if (existsSync(blogPostPath)) {
      const componentContent = readFileSync(blogPostPath, 'utf-8');
      expect(componentContent).toMatch(/class=["'][^"']*card[^"']*["']/);
    }
  });

  it('should create sample blog posts for demonstration', () => {
    // Check for sample blog posts
    const samplePostsPath = join(testProjectPath, 'src', 'data', 'blog-posts.json');
    expect(existsSync(samplePostsPath)).toBe(true);

    if (existsSync(samplePostsPath)) {
      const posts = JSON.parse(readFileSync(samplePostsPath, 'utf-8'));
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBeGreaterThan(0);
    }
  });
});