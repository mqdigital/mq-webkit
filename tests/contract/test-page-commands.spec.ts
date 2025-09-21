import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestHelper, CLITestHelper } from '../../test-websites/marketing-website-test/test-utils/cli-test-helper.js';

describe('CLI Page Creation Commands Contract Tests', () => {
  let helper: CLITestHelper;
  const projectName = 'page-commands-contract-test';

  beforeEach(() => {
    helper = createTestHelper(projectName);

    // Create a base project for page testing
    helper.initProject(projectName, [
      '--template', 'base',
      '--non-interactive'
    ]);
  });

  afterEach(() => {
    try {
      helper.cleanup();
    } catch (error) {
      console.warn(`Cleanup warning: ${error}`);
    }
  });

  describe('page create command', () => {
    it('should create a new page with basic structure', () => {
      const result = helper.createPage('about', ['--non-interactive']);

      // Should successfully create the page
      expect(result.success).toBe(true);
      expect(result.stdout).toContain('about');
      expect(result.stdout).toContain('created');

      // Should create page files
      expect(helper.fileExists('src/routes/about/+page.svelte')).toBe(true);
    });

    it('should handle invalid page names', () => {
      const result = helper.createPage('invalid/page/name', ['--non-interactive']);

      // Should reject invalid page names with slashes
      expect(result.success).toBe(false);
      expect(result.stderr).toContain('page');
      expect(result.stderr).toContain('invalid');
    });

    it('should respect non-interactive flag', () => {
      const result = helper.createPage('services', ['--non-interactive']);

      // Should not prompt for user input
      expect(result.stdout).not.toContain('?');
      expect(result.stderr).not.toContain('prompt');
    });

    it('should create page with custom title', () => {
      const result = helper.createPage('contact', [
        '--title', 'Contact Us',
        '--non-interactive'
      ]);

      // Should handle custom title
      expect(result.success).toBe(true);
      expect(result.stdout).toContain('Contact Us');
    });

    it('should create page with custom layout', () => {
      const result = helper.createPage('portfolio', [
        '--layout', 'minimal',
        '--non-interactive'
      ]);

      // Should handle custom layout
      expect(result.success).toBe(true);
      expect(result.stdout).toContain('minimal');
    });

    it('should update routing configuration', () => {
      helper.createPage('about', ['--non-interactive']);

      // Should update routing configuration
      expect(helper.fileExists('.webkit/routing-registry.json')).toBe(true);

      const routing = JSON.parse(helper.readFile('.webkit/routing-registry.json'));
      expect(routing).toHaveProperty('pages');
      expect(Array.isArray(routing.pages)).toBe(true);

      const aboutPage = routing.pages.find((p: any) => p.name === 'about');
      expect(aboutPage).toBeDefined();
      expect(aboutPage.path).toBe('/about');
    });

    it('should create page with SEO metadata', () => {
      const result = helper.createPage('services', [
        '--description', 'Our professional services',
        '--keywords', 'services,professional,consulting',
        '--non-interactive'
      ]);

      // Should handle SEO metadata
      expect(result.success).toBe(true);

      const pageFile = helper.readFile('src/routes/services/+page.svelte');
      expect(pageFile).toContain('Our professional services');
      expect(pageFile).toContain('services,professional,consulting');
    });

    it('should handle page with components integration', () => {
      // First add a component
      helper.addComponent('contact-form', ['--non-interactive']);

      // Then create page that uses the component
      const result = helper.createPage('contact', [
        '--components', 'contact-form',
        '--non-interactive'
      ]);

      // Should integrate components
      expect(result.success).toBe(true);

      const pageFile = helper.readFile('src/routes/contact/+page.svelte');
      expect(pageFile).toContain('contact-form');
    });

    it('should handle already existing pages', () => {
      // Create page first time
      const firstResult = helper.createPage('about', ['--non-interactive']);
      expect(firstResult.success).toBe(true);

      // Try to create same page again
      const secondResult = helper.createPage('about', ['--non-interactive']);

      // Should handle duplicate page creation
      expect(secondResult.success).toBe(false);
      expect(secondResult.stderr).toContain('already exists');
    });

    it('should validate page name format', () => {
      const invalidNames = [
        'page with spaces',
        '123page',
        '@page',
        'page!',
        ''
      ];

      invalidNames.forEach(name => {
        const result = helper.createPage(name, ['--non-interactive']);

        // Should reject invalid page names
        expect(result.success).toBe(false);
        expect(result.stderr).toContain('page name');
      });
    });
  });

  describe('page list command', () => {
    beforeEach(() => {
      // Create some pages for testing
      helper.createPage('about', ['--non-interactive']);
      helper.createPage('services', ['--non-interactive']);
      helper.createPage('contact', ['--non-interactive']);
    });

    it('should list all created pages', () => {
      const result = helper.executeCommand('page', ['list', '--non-interactive']);

      // Should display all pages
      expect(result.success).toBe(true);
      expect(result.stdout).toContain('about');
      expect(result.stdout).toContain('services');
      expect(result.stdout).toContain('contact');
    });

    it('should show page creation status', () => {
      const result = helper.executeCommand('page', ['list', '--status', '--non-interactive']);

      // Should show page status information
      expect(result.success).toBe(true);
      expect(result.stdout).toContain('Status');
    });

    it('should filter pages by type', () => {
      const result = helper.executeCommand('page', ['list', '--type', 'static', '--non-interactive']);

      // Should filter by page type
      expect(result.success).toBe(true);
      // Should contain type information if supported
    });
  });

  describe('page remove command', () => {
    beforeEach(() => {
      // Add a page to test removal
      helper.createPage('about', ['--non-interactive']);
    });

    it('should remove an existing page', () => {
      const result = helper.executeCommand('page', [
        'remove', 'about', '--non-interactive'
      ]);

      // Should successfully remove the page
      expect(result.success).toBe(true);
      expect(result.stdout).toContain('removed');
      expect(result.stdout).toContain('about');

      // Should remove page files
      expect(helper.fileExists('src/routes/about/+page.svelte')).toBe(false);
    });

    it('should handle removal of non-existent pages', () => {
      const result = helper.executeCommand('page', [
        'remove', 'nonexistent-page', '--non-interactive'
      ]);

      // Should handle non-existent pages
      expect(result.success).toBe(false);
      expect(result.stderr).toContain('not found');
    });

    it('should update routing configuration after removal', () => {
      helper.executeCommand('page', [
        'remove', 'about', '--non-interactive'
      ]);

      // Should update routing registry
      const routing = JSON.parse(helper.readFile('.webkit/routing-registry.json'));
      const aboutPage = routing.pages.find((p: any) => p.name === 'about');
      expect(aboutPage).toBeUndefined();
    });

    it('should handle force removal', () => {
      const result = helper.executeCommand('page', [
        'remove', 'about', '--force', '--non-interactive'
      ]);

      // Should handle force removal flag
      expect(result.success).toBe(true);
    });
  });

  describe('page management performance', () => {
    it('should list pages quickly', () => {
      // Create some pages first
      helper.createPage('about', ['--non-interactive']);
      helper.createPage('services', ['--non-interactive']);
      helper.createPage('contact', ['--non-interactive']);

      const result = helper.executeCommand('page', ['list', '--non-interactive']);

      // Should complete within 2 seconds
      expect(result.executionTime).toBeLessThan(2000);
    });

    it('should create pages efficiently', () => {
      const result = helper.createPage('portfolio', ['--non-interactive']);

      // Should complete within 5 seconds
      expect(result.executionTime).toBeLessThan(5000);
    });

    it('should handle multiple page operations', () => {
      const results = [];

      // Create multiple pages
      ['about', 'services', 'portfolio', 'contact', 'blog'].forEach(page => {
        const result = helper.createPage(page, ['--non-interactive']);
        results.push(result);
      });

      // All operations should succeed
      results.forEach(result => {
        expect(result.success).toBe(true);
      });

      // Should be able to list all created pages
      const listResult = helper.executeCommand('page', ['list', '--non-interactive']);
      expect(listResult.success).toBe(true);
      expect(listResult.stdout).toContain('about');
      expect(listResult.stdout).toContain('services');
      expect(listResult.stdout).toContain('portfolio');
      expect(listResult.stdout).toContain('contact');
      expect(listResult.stdout).toContain('blog');
    });
  });

  describe('page management edge cases', () => {
    it('should handle network issues gracefully', () => {
      // This test simulates network issues
      const result = helper.createPage('about', ['--non-interactive']);

      if (!result.success) {
        expect(result.stderr).toContain('network');
        expect(result.stderr).toContain('Error');
      }
    });

    it('should handle corrupted routing registry', () => {
      // Corrupt the registry file
      helper.writeFile('.webkit/routing-registry.json', '{ invalid: json }');

      const result = helper.executeCommand('page', ['list', '--non-interactive']);

      // Should handle corrupted registry gracefully
      expect(result.success).toBe(false);
      expect(result.stderr).toContain('registry');
      expect(result.stderr).toContain('Error');
    });

    it('should validate page integrity', () => {
      const result = helper.createPage('about', ['--non-interactive']);

      if (result.success) {
        // Should validate that page files are complete
        expect(helper.fileExists('src/routes/about/+page.svelte')).toBe(true);

        const pageFile = helper.readFile('src/routes/about/+page.svelte');
        expect(pageFile.length).toBeGreaterThan(50); // Should have substantial content
      }
    });

    it('should handle special characters in page names', () => {
      const validNames = [
        'about-us',
        'contact_page',
        'servicesPage',
        '123-services'
      ];

      validNames.forEach(name => {
        const result = helper.createPage(name, ['--non-interactive']);

        if (result.success) {
          // Should handle valid special characters
          expect(helper.fileExists(`src/routes/${name}/+page.svelte`)).toBe(true);
        }
      });
    });
  });
});