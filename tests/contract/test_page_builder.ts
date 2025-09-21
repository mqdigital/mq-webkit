import { describe, it, expect, beforeEach } from 'bun:test';
import { PageBuilderService } from '../../src/services/page-builder.service';

describe('Page Builder API - Contract Tests', () => {
  let pageBuilder: PageBuilderService;

  beforeEach(() => {
    pageBuilder = new PageBuilderService();
  });

  describe('Page Creation', () => {
    it('should create a new page with specified components', async () => {
      const pageOptions = {
        pageName: 'about',
        components: ['header', 'hero', 'footer'],
        title: 'About Us',
        description: 'Learn about our company',
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(true);
      expect(result.page).toBeDefined();
      expect(result.page.name).toBe('about');
      expect(result.page.components).toHaveLength(3);
      expect(result.page.components[0].type).toBe('header');
      expect(result.page.components[1].type).toBe('hero');
      expect(result.page.components[2].type).toBe('footer');
    });

    it('should maintain component order as specified', async () => {
      const pageOptions = {
        pageName: 'services',
        components: ['hero', 'cards', 'testimonials', 'footer'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(true);
      const componentTypes = result.page.components.map(c => c.type);
      expect(componentTypes).toEqual(['hero', 'cards', 'testimonials', 'footer']);
    });

    it('should reject invalid page names', async () => {
      const pageOptions = {
        pageName: 'invalid@name',
        components: ['header'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid page name');
    });

    it('should reject invalid component names', async () => {
      const pageOptions = {
        pageName: 'contact',
        components: ['header', 'invalid-component'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid component');
    });
  });

  describe('Interactive Component Selection', () => {
    it('should support interactive component selection flow', async () => {
      const sessionId = 'test-session-123';
      const selections = [
        { componentId: 'header', order: 0 },
        { componentId: 'hero', order: 1 },
        { componentId: 'footer', order: 2 },
      ];

      // Start interactive session
      const session = await pageBuilder.startInteractiveSession('test-page', sessionId);
      expect(session.sessionId).toBe(sessionId);
      expect(session.completed).toBe(false);

      // Add components
      for (const selection of selections) {
        const addResult = await pageBuilder.addComponentToSession(sessionId, selection);
        expect(addResult.success).toBe(true);
      }

      // Complete session and create page
      const completeResult = await pageBuilder.completeInteractiveSession(sessionId);
      expect(completeResult.success).toBe(true);
      expect(completeResult.page.components).toHaveLength(3);
    });

    it('should handle session cancellation', async () => {
      const sessionId = 'test-session-cancel';

      await pageBuilder.startInteractiveSession('test-page', sessionId);

      const cancelResult = await pageBuilder.cancelInteractiveSession(sessionId);
      expect(cancelResult.success).toBe(true);
      expect(cancelResult.cancelled).toBe(true);
    });

    it('should validate component order in interactive mode', async () => {
      const sessionId = 'test-session-order';

      await pageBuilder.startInteractiveSession('test-page', sessionId);

      // Try to add component with invalid order
      const invalidOrder = -1;
      const addResult = await pageBuilder.addComponentToSession(sessionId, {
        componentId: 'header',
        order: invalidOrder,
      });

      expect(addResult.success).toBe(false);
      expect(addResult.error).toContain('Invalid component order');
    });
  });

  describe('Page Configuration', () => {
    it('should apply default page metadata', async () => {
      const pageOptions = {
        pageName: 'contact',
        components: ['header', 'form'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(true);
      expect(result.page.metadata).toBeDefined();
      expect(result.page.metadata.route).toBe('/contact');
      expect(result.page.createdAt).toBeInstanceOf(Date);
    });

    it('should support custom page configuration', async () => {
      const pageOptions = {
        pageName: 'products',
        components: ['header', 'cards'],
        title: 'Our Products',
        description: 'Browse our product catalog',
        metadata: {
          author: 'Marketing Team',
          seoTitle: 'Products - Our Company',
          seoDescription: 'Explore our range of products',
        },
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(true);
      expect(result.page.title).toBe('Our Products');
      expect(result.page.metadata.author).toBe('Marketing Team');
      expect(result.page.metadata.seoTitle).toBe('Products - Our Company');
    });

    it('should generate page files in correct location', async () => {
      const pageOptions = {
        pageName: 'blog',
        components: ['header', 'card'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(true);
      expect(result.filePath).toContain('/src/routes/blog/');
      expect(result.filePath).toContain('+page.svelte');
    });
  });

  describe('Component Management', () => {
    it('should list available components', async () => {
      const components = await pageBuilder.getAvailableComponents();

      expect(components).toBeInstanceOf(Array);
      expect(components.length).toBeGreaterThan(0);

      const headerComponent = components.find(c => c.id === 'header');
      expect(headerComponent).toBeDefined();
      expect(headerComponent.type).toBe('navigation');
    });

    it('should validate component configuration', async () => {
      const componentConfig = {
        title: 'Welcome to Our Site',
        subtitle: 'Building amazing experiences',
        content: 'This is the hero section content',
      };

      const validationResult = await pageBuilder.validateComponentConfig('hero', componentConfig);

      expect(validationResult.valid).toBe(true);
      expect(validationResult.config).toEqual(componentConfig);
    });

    it('should reject invalid component configuration', async () => {
      const componentConfig = {
        title: '', // Empty title should be invalid
        content: 'Some content',
      };

      const validationResult = await pageBuilder.validateComponentConfig('hero', componentConfig);

      expect(validationResult.valid).toBe(false);
      expect(validationResult.errors).toContain('Title is required for hero component');
    });
  });

  describe('Error Handling', () => {
    it('should handle duplicate page creation', async () => {
      const pageOptions = {
        pageName: 'about',
        components: ['header'],
      };

      // Create page first time
      await pageBuilder.createPage(pageOptions);

      // Try to create same page again
      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Page already exists');
    });

    it('should handle missing component registry', async () => {
      // This would require mocking the component registry to return empty
      const pageOptions = {
        pageName: 'test',
        components: ['nonexistent'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Component not found');
    });

    it('should handle file system errors gracefully', async () => {
      // This would require mocking file system operations
      const pageOptions = {
        pageName: 'permission-denied',
        components: ['header'],
      };

      const result = await pageBuilder.createPage(pageOptions);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});