import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DaisyUIService } from '../../src/services/daisyui-service.js';
import { ConfigurationService } from '../../src/services/configuration.service.js';
import { DaisyUIConfigGenerator } from '../../src/utils/daisyui-config-generator.js';
import { ValidationError } from '../../src/utils/config-validator.js';

// Mock dependencies
vi.mock('../../src/services/configuration.service.js');
vi.mock('../../src/utils/daisyui-config-generator.js');
vi.mock('../../src/utils/config-validator.js');

describe('DaisyUIService', () => {
  let daisyUIService: DaisyUIService;
  let mockConfigService: ConfigurationService;
  let mockConfigGenerator: DaisyUIConfigGenerator;

  beforeEach(() => {
    mockConfigService = new ConfigurationService();
    mockConfigGenerator = new DaisyUIConfigGenerator();
    daisyUIService = new DaisyUIService(mockConfigService);
  });

  describe('Constructor', () => {
    it('should initialize with ConfigurationService', () => {
      expect(daisyUIService).toBeInstanceOf(DaisyUIService);
    });
  });

  describe('generateConfiguration', () => {
    it('should generate Daisy UI configuration with default options', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const expectedConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.generateDaisyUIConfig).mockResolvedValue(expectedConfig);

      const result = await daisyUIService.generateConfiguration(projectConfig);

      expect(result).toEqual(expectedConfig);
      expect(mockConfigGenerator.generateDaisyUIConfig).toHaveBeenCalledWith({
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      });
    });

    it('should handle multiple themes', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base',
        themes: ['light', 'dark']
      };

      const expectedConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light', 'dark'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.generateDaisyUIConfig).mockResolvedValue(expectedConfig);

      const result = await daisyUIService.generateConfiguration(projectConfig);

      expect(result).toEqual(expectedConfig);
      expect(mockConfigGenerator.generateDaisyUIConfig).toHaveBeenCalledWith({
        theme: 'light',
        themes: ['light', 'dark'],
        components: ['navigation', 'hero', 'footer']
      });
    });

    it('should use default theme when not specified', async () => {
      const projectConfig = {
        projectName: 'test-project',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const expectedConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.generateDaisyUIConfig).mockResolvedValue(expectedConfig);

      const result = await daisyUIService.generateConfiguration(projectConfig);

      expect(result).toEqual(expectedConfig);
    });

    it('should use default components when not specified', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        template: 'base'
      };

      const expectedConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.generateDaisyUIConfig).mockResolvedValue(expectedConfig);

      const result = await daisyUIService.generateConfiguration(projectConfig);

      expect(result).toEqual(expectedConfig);
    });
  });

  describe('generateTailwindConfig', () => {
    it('should generate Tailwind configuration with Daisy UI', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const daisyUIConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      const expectedTailwindConfig = {
        content: [
          "./index.html",
          "./src/**/*.{js,ts,jsx,tsx,svelte,vue}",
          "./node_modules/daisyui/dist/**/*.js"
        ],
        theme: {
          extend: {
            colors: {
              primary: '#3b82f6',
              secondary: '#64748b'
            }
          }
        },
        plugins: ['daisyui'],
        daisyui: {
          theme: 'light',
          themes: ['light'],
          styled: true,
          base: true,
          utils: true,
          logs: true
        }
      };

      vi.mocked(mockConfigGenerator.generateTailwindConfig).mockResolvedValue(expectedTailwindConfig);

      const result = await daisyUIService.generateTailwindConfig(projectConfig, daisyUIConfig);

      expect(result).toEqual(expectedTailwindConfig);
      expect(mockConfigGenerator.generateTailwindConfig).toHaveBeenCalledWith({
        daisyuiConfig,
        customExtend: {}
      });
    });

    it('should handle custom theme extensions', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'corporate',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const daisyUIConfig = {
        enabled: true,
        theme: 'corporate',
        themes: ['corporate'],
        components: ['navigation', 'hero', 'footer']
      };

      const expectedTailwindConfig = {
        content: [
          "./index.html",
          "./src/**/*.{js,ts,jsx,tsx,svelte,vue}",
          "./node_modules/daisyui/dist/**/*.js"
        ],
        theme: {
          extend: {
            colors: {
              primary: '#2563eb',
              secondary: '#64748b'
            }
          }
        },
        plugins: ['daisyui'],
        daisyui: {
          theme: 'corporate',
          themes: ['corporate'],
          styled: true,
          base: true,
          utils: true,
          logs: true
        }
      };

      vi.mocked(mockConfigGenerator.generateTailwindConfig).mockResolvedValue(expectedTailwindConfig);

      const result = await daisyUIService.generateTailwindConfig(projectConfig, daisyUIConfig);

      expect(result).toEqual(expectedTailwindConfig);
    });
  });

  describe('generateCSSImports', () => {
    it('should generate basic CSS imports', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const expectedCSS = `@tailwind base;
@tailwind components;
@tailwind utilities;

/* Theme: light */
[data-theme="light"] {
  --primary: #3b82f6;
  --secondary: #64748b;
  --accent: #14b8a6;
  --neutral: #1e293b;
  --base100: #ffffff;
  --info: #0ea5e9;
  --success: #10b981;
  --warning: #f59e0b;
  --error: #ef4444;
}

`;

      const result = await daisyUIService.generateCSSImports(projectConfig);

      expect(result).toBe(expectedCSS);
    });

    it('should generate CSS with custom variables', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base',
        customCSS: {
          variables: {
            'custom-color': '#ff0000',
            'spacing': '1rem'
          }
        }
      };

      const result = await daisyUIService.generateCSSImports(projectConfig);

      expect(result).toContain('--custom-color: #ff0000;');
      expect(result).toContain('--spacing: 1rem;');
    });
  });

  describe('generateComponentConfiguration', () => {
    it('should generate component configurations', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const expectedComponentConfig = {
        navigation: {
          theme: 'light',
          classes: {
            navbar: 'navbar bg-base-100 shadow-lg',
            navLink: 'btn btn-ghost',
            dropdown: 'dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52'
          }
        },
        hero: {
          theme: 'light',
          classes: {
            hero: 'hero min-h-screen bg-base-200',
            content: 'hero-content text-center',
            title: 'text-5xl font-bold',
            description: 'py-6'
          }
        },
        footer: {
          theme: 'light',
          classes: {
            footer: 'footer p-10 bg-base-200 text-base-content'
          }
        }
      };

      vi.mocked(mockConfigGenerator.generateComponentConfigs).mockResolvedValue(expectedComponentConfig);

      const result = await daisyUIService.generateComponentConfiguration(projectConfig);

      expect(result).toEqual(expectedComponentConfig);
      expect(mockConfigGenerator.generateComponentConfigs).toHaveBeenCalledWith(['navigation', 'hero', 'footer']);
    });

    it('should handle empty components array', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: [],
        template: 'base'
      };

      const expectedComponentConfig = {};

      vi.mocked(mockConfigGenerator.generateComponentConfigs).mockResolvedValue(expectedComponentConfig);

      const result = await daisyUIService.generateComponentConfiguration(projectConfig);

      expect(result).toEqual(expectedComponentConfig);
    });
  });

  describe('validateTheme', () => {
    it('should validate valid themes', async () => {
      const validThemes = ['light', 'dark', 'corporate', 'modern'];

      for (const theme of validThemes) {
        await expect(daisyUIService.validateTheme(theme)).resolves.not.toThrow();
      }
    });

    it('should reject invalid themes', async () => {
      const invalidThemes = ['invalid-theme', '', 'not-a-theme'];

      for (const theme of invalidThemes) {
        await expect(daisyUIService.validateTheme(theme)).rejects.toThrow();
      }
    });
  });

  describe('validateConfiguration', () => {
    it('should validate correct configuration', async () => {
      const daisyUIConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.validateConfiguration).mockReturnValue({
        valid: true,
        errors: [],
        warnings: []
      });

      const result = await daisyUIService.validateConfiguration(daisyUIConfig);

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
      expect(result.warnings).toEqual([]);
    });

    it('should detect invalid configuration', async () => {
      const daisyUIConfig = {
        enabled: true,
        theme: 'invalid-theme',
        themes: ['invalid-theme'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.validateConfiguration).mockReturnValue({
        valid: false,
        errors: ['Theme \'invalid-theme\' not found'],
        warnings: []
      });

      const result = await daisyUIService.validateConfiguration(daisyUIConfig);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Theme \'invalid-theme\' not found');
    });

    it('should handle configuration warnings', async () => {
      const daisyUIConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'unknown-component']
      };

      vi.mocked(mockConfigGenerator.validateConfiguration).mockReturnValue({
        valid: true,
        errors: [],
        warnings: ['Unknown components: unknown-component']
      });

      const result = await daisyUIService.validateConfiguration(daisyUIConfig);

      expect(result.valid).toBe(true);
      expect(result.warnings).toContain('Unknown components: unknown-component');
    });
  });

  describe('syncConfiguration', () => {
    it('should sync configuration with project files', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const daisyUIConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      const expectedTailwindConfig = {
        content: ["./index.html"],
        theme: { extend: {} },
        plugins: ['daisyui'],
        daisyui: { theme: 'light' }
      };

      const expectedCSSImports = '@tailwind base;\n@tailwind components;\n@tailwind utilities;';

      vi.mocked(mockConfigGenerator.generateTailwindConfig).mockResolvedValue(expectedTailwindConfig);
      vi.mocked(mockConfigGenerator.generateCSSConfig).mockReturnValue({
        imports: ['@tailwind base;', '@tailwind components;', '@tailwind utilities;'],
        variables: {},
        customStyles: '',
        themeStyles: ''
      });

      const result = await daisyUIService.syncConfiguration(projectConfig, daisyUIConfig);

      expect(result).toEqual({
        tailwindConfig: expectedTailwindConfig,
        cssImports: expectedCSSImports,
        synced: true
      });

      expect(mockConfigGenerator.generateTailwindConfig).toHaveBeenCalledWith({
        daisyuiConfig,
        customExtend: {}
      });
    });

    it('should handle sync errors gracefully', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'invalid-theme',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const daisyUIConfig = {
        enabled: true,
        theme: 'invalid-theme',
        themes: ['invalid-theme'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.generateTailwindConfig).mockRejectedValue(new Error('Invalid theme'));

      const result = await daisyUIService.syncConfiguration(projectConfig, daisyUIConfig);

      expect(result).toEqual({
        tailwindConfig: null,
        cssImports: '',
        synced: false,
        error: 'Invalid theme'
      });
    });
  });

  describe('getAvailableThemes', () => {
    it('should return list of available themes', () => {
      const themes = daisyUIService.getAvailableThemes();

      expect(Array.isArray(themes)).toBe(true);
      expect(themes).toContain('light');
      expect(themes).toContain('dark');
      expect(themes).toContain('corporate');
      expect(themes).toContain('modern');
    });
  });

  describe('getAvailableComponents', () => {
    it('should return list of available components', () => {
      const components = daisyUIService.getAvailableComponents();

      expect(Array.isArray(components)).toBe(true);
      expect(components).toContain('navigation');
      expect(components).toContain('hero');
      expect(components).toContain('footer');
      expect(components).toContain('card');
      expect(components).toContain('modal');
    });
  });

  describe('getThemeDefaults', () => {
    it('should return theme defaults for valid theme', () => {
      const defaults = daisyUIService.getThemeDefaults('light');

      expect(defaults).toBeDefined();
      expect(defaults.primary).toBe('#3b82f6');
      expect(defaults.secondary).toBe('#64748b');
      expect(defaults.accent).toBe('#14b8a6');
    });

    it('should return null for invalid theme', () => {
      const defaults = daisyUIService.getThemeDefaults('invalid-theme');

      expect(defaults).toBeNull();
    });
  });

  describe('generateThemeSwitcher', () => {
    it('should generate theme switcher component', async () => {
      const themes = ['light', 'dark'];
      const defaultTheme = 'light';

      const expectedSwitcher = {
        enabled: true,
        themes,
        defaultTheme,
        storageKey: 'theme',
        icons: {
          light: '☀️',
          dark: '🌙'
        },
        component: {
          button: {
            class: 'btn btn-ghost btn-circle',
            attributes: {
              'aria-label': 'Toggle theme'
            }
          },
          icon: {
            class: 'text-xl'
          }
        }
      };

      vi.mocked(mockConfigGenerator.generateThemeSwitcherConfig).mockReturnValue(expectedSwitcher);

      const result = await daisyUIService.generateThemeSwitcher(themes, defaultTheme);

      expect(result).toEqual(expectedSwitcher);
      expect(mockConfigGenerator.generateThemeSwitcherConfig).toHaveBeenCalledWith({
        themes,
        defaultTheme,
        storageKey: 'theme',
        icons: {
          light: '☀️',
          dark: '🌙'
        }
      });
    });

    it('should handle custom theme icons', async () => {
      const themes = ['light', 'dark'];
      const defaultTheme = 'light';
      const customIcons = {
        light: '🌞',
        dark: '🌚'
      };

      const expectedSwitcher = {
        enabled: true,
        themes,
        defaultTheme,
        storageKey: 'theme',
        icons: customIcons,
        component: {
          button: {
            class: 'btn btn-ghost btn-circle',
            attributes: {
              'aria-label': 'Toggle theme'
            }
          },
          icon: {
            class: 'text-xl'
          }
        }
      };

      vi.mocked(mockConfigGenerator.generateThemeSwitcherConfig).mockReturnValue(expectedSwitcher);

      const result = await daisyUIService.generateThemeSwitcher(themes, defaultTheme, {
        icons: customIcons
      });

      expect(result).toEqual(expectedSwitcher);
      expect(mockConfigGenerator.generateThemeSwitcherConfig).toHaveBeenCalledWith({
        themes,
        defaultTheme,
        storageKey: 'theme',
        icons: customIcons
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle configuration generation errors', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'invalid-theme',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      vi.mocked(mockConfigGenerator.generateDaisyUIConfig).mockRejectedValue(new Error('Invalid theme'));

      await expect(daisyUIService.generateConfiguration(projectConfig)).rejects.toThrow('Invalid theme');
    });

    it('should handle Tailwind config generation errors', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      const daisyUIConfig = {
        enabled: true,
        theme: 'light',
        themes: ['light'],
        components: ['navigation', 'hero', 'footer']
      };

      vi.mocked(mockConfigGenerator.generateTailwindConfig).mockRejectedValue(new Error('Config generation failed'));

      await expect(daisyUIService.generateTailwindConfig(projectConfig, daisyUIConfig)).rejects.toThrow('Config generation failed');
    });

    it('should handle CSS generation errors', async () => {
      const projectConfig = {
        projectName: 'test-project',
        theme: 'light',
        components: ['navigation', 'hero', 'footer'],
        template: 'base'
      };

      vi.mocked(mockConfigGenerator.generateCSSConfig).mockImplementation(() => {
        throw new Error('CSS generation failed');
      });

      await expect(daisyUIService.generateCSSImports(projectConfig)).rejects.toThrow('CSS generation failed');
    });
  });
});