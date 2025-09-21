import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TemplateService } from '../../src/services/template-service.js';
import { ProjectConfiguration } from '../../src/cli/enhanced/project-config.js';
import { DaisyUIConfig } from '../../src/cli/enhanced/daisyui-config.js';

describe('Template System Enhancement', () => {
  let templateService: TemplateService;
  let mockConfigService: any;
  let mockDaisyUIService: any;

  beforeEach(() => {
    mockConfigService = {
      createProjectConfig: vi.fn(),
      applyDefaults: vi.fn()
    };

    mockDaisyUIService = {
      generateConfiguration: vi.fn(),
      generateTailwindConfig: vi.fn(),
      generateCSSImports: vi.fn()
    };

    templateService = new TemplateService(mockConfigService, mockDaisyUIService);
  });

  it('should generate enhanced template with configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'enhanced-project',
      template: 'base',
      theme: 'light'
    });

    const daisyConfig = new DaisyUIConfig({
      enabled: true,
      theme: 'light',
      themes: ['light', 'dark']
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);
    mockDaisyUIService.generateConfiguration.mockResolvedValue(daisyConfig);

    // Act
    const template = await templateService.generateEnhancedTemplate(projectConfig);

    // Assert
    expect(template).toBeDefined();
    expect(template.name).toBe('base');
    expect(template.configuration).toBeDefined();
    expect(template.configuration.daisyUI).toEqual(daisyConfig);
  });

  it('should generate template with proper Daisy UI integration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'daisy-project',
      template: 'base',
      theme: 'dark'
    });

    const tailwindConfig = {
      plugins: ['daisyui'],
      daisyui: { theme: 'dark' }
    };

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);
    mockDaisyUIService.generateTailwindConfig.mockResolvedValue(tailwindConfig);

    // Act
    const template = await templateService.generateTemplateWithDaisyUI(projectConfig);

    // Assert
    expect(template.tailwindConfig).toBeDefined();
    expect(template.tailwindConfig.plugins).toContain('daisyui');
    expect(template.tailwindConfig.daisyui.theme).toBe('dark');
  });

  it('should generate template with component integration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'component-project',
      template: 'base',
      theme: 'light',
      components: ['navigation', 'hero', 'footer']
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateTemplateWithComponents(projectConfig);

    // Assert
    expect(template.components).toBeDefined();
    expect(template.components.length).toBe(3);
    expect(template.components.map(c => c.name)).toContain('navigation');
    expect(template.components.map(c => c.name)).toContain('hero');
    expect(template.components.map(c => c.name)).toContain('footer');
  });

  it('should generate template with proper file structure', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'structure-project',
      template: 'base',
      theme: 'light'
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateTemplateStructure(projectConfig);

    // Assert
    expect(template.files).toBeDefined();
    expect(template.files.length).toBeGreaterThan(0);

    const srcDir = template.files.find(f => f.path.includes('src/'));
    expect(srcDir).toBeDefined();

    const packageJson = template.files.find(f => f.path === 'package.json');
    expect(packageJson).toBeDefined();
  });

  it('should generate template with proper dependencies', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'deps-project',
      template: 'base',
      theme: 'light'
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateTemplateDependencies(projectConfig);

    // Assert
    expect(template.dependencies).toBeDefined();
    expect(template.dependencies.dependencies).toContain('svelte');
    expect(template.dependencies.dependencies).toContain('@sveltejs/kit');
    expect(template.dependencies.devDependencies).toContain('tailwindcss');
    expect(template.dependencies.devDependencies).toContain('daisyui');
  });

  it('should generate template with scripts configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'scripts-project',
      template: 'base',
      theme: 'light'
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateTemplateScripts(projectConfig);

    // Assert
    expect(template.scripts).toBeDefined();
    expect(template.scripts.dev).toBe('vite dev');
    expect(template.scripts.build).toBe('vite build');
    expect(template.scripts.preview).toBe('vite preview');
  });

  it('should generate template with proper TypeScript configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'ts-project',
      template: 'base',
      theme: 'light',
      typescript: true
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateTypeScriptConfig(projectConfig);

    // Assert
    expect(template.typescript).toBeDefined();
    expect(template.files.find(f => f.path === 'tsconfig.json')).toBeDefined();
  });

  it('should generate template with proper testing setup', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'test-project',
      template: 'base',
      theme: 'light',
      testing: true
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateTestingSetup(projectConfig);

    // Assert
    expect(template.testing).toBeDefined();
    expect(template.dependencies.devDependencies).toContain('vitest');
    expect(template.scripts.test).toBe('vitest');
  });

  it('should generate template with proper build configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'build-project',
      template: 'base',
      theme: 'light'
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateBuildConfig(projectConfig);

    // Assert
    expect(template.build).toBeDefined();
    expect(template.viteConfig).toBeDefined();
    expect(template.viteConfig.build.outDir).toBe('dist');
  });

  it('should generate template with proper development configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'dev-project',
      template: 'base',
      theme: 'light'
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateDevConfig(projectConfig);

    // Assert
    expect(template.development).toBeDefined();
    expect(template.viteConfig.server.port).toBe(5173);
  });

  it('should validate template requirements before generation', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'validation-project',
      template: 'nonexistent-template',
      theme: 'light'
    });

    // Act & Assert
    await expect(templateService.generateEnhancedTemplate(projectConfig)).rejects.toThrow('Template not found');
  });

  it('should handle template generation errors gracefully', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'error-project',
      template: 'base',
      theme: 'light'
    });

    mockConfigService.createProjectConfig.mockRejectedValue(new Error('Config creation failed'));

    // Act & Assert
    await expect(templateService.generateEnhancedTemplate(projectConfig)).rejects.toThrow('Config creation failed');
  });

  it('should generate template with proper environment configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'env-project',
      template: 'base',
      theme: 'light',
      environments: {
        development: {
          mode: 'development',
          sourceMaps: true
        },
        production: {
          mode: 'production',
          sourceMaps: false
        }
      }
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateEnvironmentConfig(projectConfig);

    // Assert
    expect(template.environments).toBeDefined();
    expect(template.environments.development).toBeDefined();
    expect(template.environments.production).toBeDefined();
  });

  it('should generate template with proper CSS configuration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'css-project',
      template: 'base',
      theme: 'light'
    });

    const cssImports = '@tailwind base;\n@tailwind components;\n@tailwind utilities;';

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);
    mockDaisyUIService.generateCSSImports.mockResolvedValue(cssImports);

    // Act
    const template = await templateService.generateCSSConfig(projectConfig);

    // Assert
    expect(template.css).toBeDefined();
    expect(template.css.imports).toBe(cssImports);
  });

  it('should generate template with proper module integration', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'module-project',
      template: 'base',
      theme: 'light',
      modules: ['blog', 'contact', 'gallery']
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateModuleConfig(projectConfig);

    // Assert
    expect(template.modules).toBeDefined();
    expect(template.modules.length).toBe(3);
    expect(template.modules.map(m => m.name)).toContain('blog');
  });

  it('should generate complete template with all configurations', async () => {
    // Arrange
    const projectConfig = new ProjectConfiguration({
      projectName: 'complete-project',
      template: 'base',
      theme: 'light',
      components: ['navigation', 'footer'],
      modules: ['blog'],
      typescript: true,
      testing: true
    });

    mockConfigService.createProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const template = await templateService.generateCompleteTemplate(projectConfig);

    // Assert
    expect(template).toBeDefined();
    expect(template.name).toBe('base');
    expect(template.configuration).toBeDefined();
    expect(template.components).toBeDefined();
    expect(template.modules).toBeDefined();
    expect(template.typescript).toBe(true);
    expect(template.testing).toBe(true);
    expect(template.files.length).toBeGreaterThan(0);
  });
});