import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DaisyUIService } from '../../src/services/daisyui-service.js';
import { DaisyUIConfig } from '../../src/cli/enhanced/daisyui-config.js';

describe('Daisy UI Configuration Generation', () => {
  let daisyUIService: DaisyUIService;
  let mockConfigService: any;

  beforeEach(() => {
    mockConfigService = {
      getProjectConfig: vi.fn(),
      validateConfig: vi.fn()
    };

    daisyUIService = new DaisyUIService(mockConfigService);
  });

  it('should generate basic Daisy UI configuration with light theme', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'test-project',
      theme: 'light',
      template: 'base'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateConfiguration(projectConfig);

    // Assert
    expect(config).toBeDefined();
    expect(config.enabled).toBe(true);
    expect(config.theme).toBe('light');
    expect(config.themes).toContain('light');
    expect(config.themes).toContain('dark');
  });

  it('should generate Daisy UI configuration with dark theme', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'dark-project',
      theme: 'dark',
      template: 'base'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateConfiguration(projectConfig);

    // Assert
    expect(config.theme).toBe('dark');
    expect(config.themes).toContain('dark');
    expect(config.themes).toContain('light');
  });

  it('should generate configuration with custom themes', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'custom-project',
      theme: 'corporate',
      customThemes: ['corporate', 'brand']
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateConfiguration(projectConfig);

    // Assert
    expect(config.theme).toBe('corporate');
    expect(config.customThemes).toEqual(['corporate', 'brand']);
    expect(config.themes).toContain('corporate');
    expect(config.themes).toContain('brand');
  });

  it('should generate Tailwind configuration with Daisy UI plugin', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'tailwind-project',
      theme: 'light'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const tailwindConfig = await daisyUIService.generateTailwindConfig(projectConfig);

    // Assert
    expect(tailwindConfig.plugins).toContain('daisyui');
    expect(tailwindConfig.daisyui).toBeDefined();
    expect(tailwindConfig.daisyui.theme).toBe('light');
  });

  it('should generate proper CSS imports for Daisy UI', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'css-project',
      theme: 'light'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const cssImports = await daisyUIService.generateCSSImports(projectConfig);

    // Assert
    expect(cssImports).toContain('@tailwind base;');
    expect(cssImports).toContain('@tailwind components;');
    expect(cssImports).toContain('@tailwind utilities;');
  });

  it('should generate component-specific Daisy UI configuration', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'component-project',
      components: ['navigation', 'hero', 'footer'],
      theme: 'light'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateComponentConfiguration(projectConfig);

    // Assert
    expect(config.navigation).toBeDefined();
    expect(config.navigation.theme).toBe('light');
    expect(config.hero).toBeDefined();
    expect(config.footer).toBeDefined();
  });

  it('should validate Daisy UI theme availability', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'validation-project',
      theme: 'nonexistent-theme'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act & Assert
    await expect(daisyUIService.validateTheme('nonexistent-theme')).rejects.toThrow('Theme not found');
  });

  it('should handle multiple themes configuration', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'multi-theme-project',
      themes: ['light', 'dark', 'corporate', 'synthwave']
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateMultiThemeConfiguration(projectConfig);

    // Assert
    expect(config.themes).toEqual(['light', 'dark', 'corporate', 'synthwave']);
    expect(config.darkTheme).toBe('dark');
  });

  it('should generate theme switcher configuration', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'theme-switcher-project',
      theme: 'light'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const switcherConfig = await daisyUIService.generateThemeSwitcherConfig(projectConfig);

    // Assert
    expect(switcherConfig.enabled).toBe(true);
    expect(switcherConfig.defaultTheme).toBe('light');
    expect(switcherConfig.storageKey).toBe('theme');
  });

  it('should generate responsive Daisy UI configuration', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'responsive-project',
      theme: 'light',
      responsive: true
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateResponsiveConfiguration(projectConfig);

    // Assert
    expect(config.responsive).toBe(true);
    expect(config.breakpoints).toBeDefined();
    expect(config.breakpoints.mobile).toBe('640px');
  });

  it('should generate accessibility configuration for Daisy UI', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'a11y-project',
      theme: 'light',
      accessibility: {
        highContrast: true,
        reducedMotion: true
      }
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateAccessibilityConfiguration(projectConfig);

    // Assert
    expect(config.accessibility.highContrast).toBe(true);
    expect(config.accessibility.reducedMotion).toBe(true);
  });

  it('should generate custom component styles with Daisy UI', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'custom-styles-project',
      theme: 'light',
      customStyles: {
        primary: '#3b82f6',
        secondary: '#64748b'
      }
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const styles = await daisyUIService.generateCustomStyles(projectConfig);

    // Assert
    expect(styles).toContain('--primary: #3b82f6');
    expect(styles).toContain('--secondary: #64748b');
  });

  it('should validate Daisy UI configuration completeness', async () => {
    // Arrange
    const config = new DaisyUIConfig({
      enabled: true,
      theme: 'light',
      themes: ['light', 'dark']
    });

    // Act
    const validation = await daisyUIService.validateConfiguration(config);

    // Assert
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it('should detect missing required Daisy UI configuration', async () => {
    // Arrange
    const config = new DaisyUIConfig({
      enabled: true
      // Missing required theme
    });

    // Act & Assert
    await expect(daisyUIService.validateConfiguration(config)).rejects.toThrow('Theme is required');
  });

  it('should generate configuration for different project types', async () => {
    // Arrange
    const projectConfig = {
      projectName: 'cms-project',
      theme: 'light',
      template: 'cms'
    };

    mockConfigService.getProjectConfig.mockResolvedValue(projectConfig);

    // Act
    const config = await daisyUIService.generateProjectTypeConfiguration(projectConfig);

    // Assert
    expect(config.template).toBe('cms');
    expect(config.cmsComponents).toBeDefined();
    expect(config.cmsComponents.admin).toBeDefined();
  });
});