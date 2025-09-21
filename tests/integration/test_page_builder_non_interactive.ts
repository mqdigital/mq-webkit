import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';

describe('Page Builder Non-Interactive Flow - Integration Tests', () => {
  const testProjectDir = './test-temp-non-interactive-page';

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

  describe('Basic Non-Interactive Page Creation', () => {
    it('should create page with pre-defined components', () => {
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header,hero,footer" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');
      expect(result).toContain('about');

      // Verify page files were created
      const pagePath = join(testProjectDir, 'src', 'routes', 'about', '+page.svelte');
      expect(existsSync(pagePath)).toBe(true);

      const pageContent = readFileSync(pagePath, 'utf8');
      expect(pageContent).toContain('Header');
      expect(pageContent).toContain('Hero');
      expect(pageContent).toContain('Footer');
    });

    it('should maintain component order as specified', () => {
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create services --components="hero,cards,testimonials,footer" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');

      const pagePath = join(testProjectDir, 'src', 'routes', 'services', '+page.svelte');
      const pageContent = readFileSync(pagePath, 'utf8');

      // Verify component order
      const heroIndex = pageContent.indexOf('Hero');
      const cardsIndex = pageContent.indexOf('Cards');
      const testimonialsIndex = pageContent.indexOf('Testimonials');
      const footerIndex = pageContent.indexOf('Footer');

      expect(heroIndex).toBeLessThan(cardsIndex);
      expect(cardsIndex).toBeLessThan(testimonialsIndex);
      expect(testimonialsIndex).toBeLessThan(footerIndex);
    });

    it('should handle single component page', () => {
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create contact --components="form" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');

      const pagePath = join(testProjectDir, 'src', 'routes', 'contact', '+page.svelte');
      expect(existsSync(pagePath)).toBe(true);

      const pageContent = readFileSync(pagePath, 'utf8');
      expect(pageContent).toContain('Form');
      expect(pageContent).not.toContain('Header');
    });
  });

  describe('Page Configuration', () => {
    it('should apply custom page configuration', () => {
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header,hero" --title="About Our Company" --description="Learn more about us" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');

      const pagePath = join(testProjectDir, 'src', 'routes', 'about', '+page.svelte');
      const pageContent = readFileSync(pagePath, 'utf8');

      expect(pageContent).toContain('About Our Company');
      expect(pageContent).toContain('Learn more about us');
    });

    it('should generate page metadata', () => {
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create products --components="header,cards" --non-interactive`
      );

      const configPath = join(testProjectDir, 'webkit.config.json');
      expect(existsSync(configPath)).toBe(true);

      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      expect(config.pages).toBeDefined();
      expect(config.pages).toContain('products');
    });

    it('should handle custom page metadata', () => {
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create blog --components="header,card" --seo-title="Blog Posts" --seo-description="Read our latest blog posts" --non-interactive`
      );

      const pagePath = join(testProjectDir, 'src', 'routes', 'blog', '+page.svelte');
      const pageContent = readFileSync(pagePath, 'utf8');

      expect(pageContent).toContain('Blog Posts');
      expect(pageContent).toContain('Read our latest blog posts');
    });
  });

  describe('Parameter Validation', () => {
    it('should reject invalid page names', () => {
      expect(() => {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create invalid@name --components="header" --non-interactive`,
          { encoding: 'utf8' }
        );
      }).toThrow('Invalid page name');
    });

    it('should reject empty component list', () => {
      expect(() => {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create test --components="" --non-interactive`,
          { encoding: 'utf8' }
        );
      }).toThrow('At least one component is required');
    });

    it('should reject invalid component names', () => {
      expect(() => {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create test --components="header,invalid-component" --non-interactive`,
          { encoding: 'utf8' }
        );
      }).toThrow('Component not found: invalid-component');
    });

    it('should validate component compatibility', () => {
      expect(() => {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create test --components="header,header" --non-interactive`,
          { encoding: 'utf8' }
        );
      }).toThrow('Duplicate component');
    });
  });

  describe('Destructive Operations', () => {
    it('should warn before overwriting existing page', () => {
      // Create initial page
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header" --non-interactive`
      );

      // Try to overwrite without force flag
      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header,hero" --non-interactive`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        expect(error.message).toContain('already exists');
        expect(error.message).toContain('--force');
      }
    });

    it('should overwrite with force flag', () => {
      // Create initial page
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header" --non-interactive`
      );

      // Overwrite with force flag
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header,hero" --force --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page overwritten successfully');

      const pagePath = join(testProjectDir, 'src', 'routes', 'about', '+page.svelte');
      const pageContent = readFileSync(pagePath, 'utf8');

      expect(pageContent).toContain('Header');
      expect(pageContent).toContain('Hero');
    });

    it('should create backup before overwrite', () => {
      // Create initial page
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header" --non-interactive`
      );

      // Overwrite with force flag
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create about --components="header,hero" --force --non-interactive`
      );

      // Check if backup was created
      const backupPath = join(testProjectDir, 'src', 'routes', 'about', '+page.svelte.backup');
      expect(existsSync(backupPath)).toBe(true);
    });
  });

  describe('Batch Operations', () => {
    it('should create multiple pages in batch', () => {
      const pages = [
        { name: 'about', components: 'header,hero' },
        { name: 'services', components: 'header,cards,footer' },
        { name: 'contact', components: 'header,form,footer' },
      ];

      pages.forEach(page => {
        const result = execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create ${page.name} --components="${page.components}" --non-interactive`,
          { encoding: 'utf8' }
        );

        expect(result).toContain('Page created successfully');

        const pagePath = join(testProjectDir, 'src', 'routes', page.name, '+page.svelte');
        expect(existsSync(pagePath)).toBe(true);
      });
    });

    it('should handle large number of components', () => {
      const components = 'header,hero,cards,testimonials,faq,contact-form,map,footer';
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create complex --components="${components}" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');

      const pagePath = join(testProjectDir, 'src', 'routes', 'complex', '+page.svelte');
      const pageContent = readFileSync(pagePath, 'utf8');

      // Verify all components are present
      expect(pageContent).toContain('Header');
      expect(pageContent).toContain('Hero');
      expect(pageContent).toContain('Cards');
      expect(pageContent).toContain('Testimonials');
      expect(pageContent).toContain('FAQ');
      expect(pageContent).toContain('Contact Form');
      expect(pageContent).toContain('Map');
      expect(pageContent).toContain('Footer');
    });
  });

  describe('Integration with Existing System', () => {
    it('should integrate with existing component system', () => {
      // First install components
      execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js component add header footer hero --non-interactive`
      );

      // Then create page using installed components
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create integrated --components="header,hero,footer" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');

      const configPath = join(testProjectDir, 'webkit.config.json');
      const config = JSON.parse(readFileSync(configPath, 'utf8'));

      expect(config.components).toEqual(expect.arrayContaining(['header', 'footer', 'hero']));
    });

    it('should work with project themes', () => {
      // Set up theme configuration
      const themeConfig = {
        name: 'test-project',
        theme: {
          primary: 'purple',
          secondary: 'pink',
        },
      };
      writeFileSync(
        join(testProjectDir, 'webkit.config.json'),
        JSON.stringify(themeConfig, null, 2)
      );

      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create themed --components="header,hero" --non-interactive`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Page created successfully');

      const pagePath = join(testProjectDir, 'src', 'routes', 'themed', '+page.svelte');
      const pageContent = readFileSync(pagePath, 'utf8');

      expect(pageContent).toContain('purple');
      expect(pageContent).toContain('pink');
    });
  });

  describe('Performance and Reliability', () => {
    it('should complete page creation within reasonable time', () => {
      const startTime = Date.now();
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create performance --components="header,hero,cards,footer" --non-interactive`,
        { encoding: 'utf8' }
      );
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(3000); // 3 seconds max
      expect(result).toContain('Page created successfully');
    });

    it('should handle concurrent page creation', () => {
      const commands = [
        `cd ${testProjectDir} && node ../../src/cli/index.js page create concurrent1 --components="header,hero" --non-interactive`,
        `cd ${testProjectDir} && node ../../src/cli/index.js page create concurrent2 --components="header,cards" --non-interactive`,
        `cd ${testProjectDir} && node ../../src/cli/index.js page create concurrent3 --components="header,footer" --non-interactive`,
      ];

      const results = commands.map(cmd => execSync(cmd, { encoding: 'utf8' }));

      results.forEach(result => {
        expect(result).toContain('Page created successfully');
      });

      // Verify all pages were created
      ['concurrent1', 'concurrent2', 'concurrent3'].forEach(pageName => {
        const pagePath = join(testProjectDir, 'src', 'routes', pageName, '+page.svelte');
        expect(existsSync(pagePath)).toBe(true);
      });
    });
  });

  describe('Error Handling and Logging', () => {
    it('should provide structured error output', () => {
      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create invalid-page --components="header" --non-interactive`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        const errorOutput = error.message;
        expect(errorOutput).toContain('Error');
        expect(errorOutput).toContain('Invalid page name');
      }
    });

    it('should log operations in non-interactive mode', () => {
      const result = execSync(
        `cd ${testProjectDir} && node ../../src/cli/index.js page create logging --components="header,hero" --non-interactive --verbose`,
        { encoding: 'utf8' }
      );

      expect(result).toContain('Creating page');
      expect(result).toContain('Installing components');
      expect(result).toContain('Generating files');
    });

    it('should handle missing dependencies gracefully', () => {
      try {
        execSync(
          `cd ${testProjectDir} && node ../../src/cli/index.js page create missing-deps --components="nonexistent-component" --non-interactive`,
          { encoding: 'utf8' }
        );
      } catch (error) {
        expect(error.message).toContain('Component not found');
        expect(error.message).toContain('nonexistent-component');
      }
    });
  });
});