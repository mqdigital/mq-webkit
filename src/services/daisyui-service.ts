import { DaisyUIConfig, DaisyUITheme, DaisyUIComponent, DaisyUICustomTheme, TailwindDaisyUIConfig, ValidationResult as DaisyUIValidationResult } from '../cli/enhanced/daisyui-config.js';

/**
 * Service for Daisy UI configuration generation and validation
 */
export class DaisyUIService {
  private configService: any;
  private readonly AVAILABLE_THEMES = [
    'light', 'dark', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'synthwave', 'retro',
    'cyberpunk', 'valentine', 'halloween', 'garden', 'forest', 'aqua', 'lofi', 'pastel',
    'fantasy', 'wireframe', 'black', 'luxury', 'dracula', 'cmyk', 'autumn', 'business',
    'acid', 'lemonade', 'night', 'coffee', 'winter', 'dim', 'nord', 'sunset'
  ];
  private readonly DEFAULT_THEME_COLORS = {
    light: {
      primary: '#3b82f6',
      secondary: '#64748b',
      accent: '#14b8a6',
      neutral: '#1e293b',
      base100: '#ffffff',
      info: '#0ea5e9',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444'
    },
    dark: {
      primary: '#60a5fa',
      secondary: '#94a3b8',
      accent: '#2dd4bf',
      neutral: '#f1f5f9',
      base100: '#1e293b',
      info: '#38bdf8',
      success: '#34d399',
      warning: '#fbbf24',
      error: '#f87171'
    }
  };

  constructor(configService?: any) {
    this.configService = configService;
  }

  /**
   * Generate basic Daisy UI configuration
   * @param projectConfig Project configuration
   * @returns Generated Daisy UI configuration
   */
  async generateConfiguration(projectConfig: any): Promise<DaisyUIConfig> {
    const enabled = true;
    const theme = projectConfig.theme || 'light';
    const themes = this.generateAvailableThemes(theme);
    const components = this.generateDefaultComponents();
    const customThemes = projectConfig.customThemes ? this.parseCustomThemes(projectConfig.customThemes) : {};

    return new DaisyUIConfig({
      enabled,
      theme,
      themes,
      components,
      customThemes
    });
  }

  /**
   * Generate Tailwind configuration with Daisy UI plugin
   * @param projectConfig Project configuration
   * @returns Tailwind configuration object
   */
  async generateTailwindConfig(projectConfig: any): Promise<any> {
    const daisyConfig = await this.generateConfiguration(projectConfig);

    return {
      content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx,svelte,vue}",
        "./node_modules/daisyui/dist/**/*.js"
      ],
      theme: {
        extend: {
          colors: {
            primary: daisyConfig.theme === 'dark' ? '#60a5fa' : '#3b82f6',
            secondary: daisyConfig.theme === 'dark' ? '#94a3b8' : '#64748b'
          }
        }
      },
      plugins: ['daisyui'],
      daisyui: {
        theme: daisyConfig.theme,
        themes: daisyConfig.themes.map(t => t.name),
        styled: true,
        base: true,
        utils: true,
        logs: true,
        rtl: false,
        prefix: ""
      }
    };
  }

  /**
   * Generate proper CSS imports for Daisy UI
   * @param projectConfig Project configuration
   * @returns CSS import statements
   */
  async generateCSSImports(projectConfig: any): Promise<string> {
    const daisyConfig = await this.generateConfiguration(projectConfig);

    let cssImports = '';

    // Add Tailwind base imports
    cssImports += '@tailwind base;\n';
    cssImports += '@tailwind components;\n';
    cssImports += '@tailwind utilities;\n\n';

    // Add Daisy UI theme imports
    cssImports += '/* Daisy UI Theme */\n';

    if (daisyConfig.theme === 'dark') {
      cssImports += ':root {\n';
      cssImports += '  --primary: #60a5fa;\n';
      cssImports += '  --secondary: #94a3b8;\n';
      cssImports += '  --accent: #2dd4bf;\n';
      cssImports += '  --neutral: #f1f5f9;\n';
      cssImports += '  --base-100: #1e293b;\n';
      cssImports += '  --info: #38bdf8;\n';
      cssImports += '  --success: #34d399;\n';
      cssImports += '  --warning: #fbbf24;\n';
      cssImports += '  --error: #f87171;\n';
      cssImports += '}\n\n';
    } else {
      cssImports += ':root {\n';
      cssImports += '  --primary: #3b82f6;\n';
      cssImports += '  --secondary: #64748b;\n';
      cssImports += '  --accent: #14b8a6;\n';
      cssImports += '  --neutral: #1e293b;\n';
      cssImports += '  --base-100: #ffffff;\n';
      cssImports += '  --info: #0ea5e9;\n';
      cssImports += '  --success: #10b981;\n';
      cssImports += '  --warning: #f59e0b;\n';
      cssImports += '  --error: #ef4444;\n';
      cssImports += '}\n\n';
    }

    return cssImports;
  }

  /**
   * Generate component-specific Daisy UI configuration
   * @param projectConfig Project configuration
   * @returns Component-specific configuration
   */
  async generateComponentConfiguration(projectConfig: any): Promise<any> {
    const components = projectConfig.components || [];
    const config: any = {};

    components.forEach((component: string) => {
      config[component] = {
        theme: projectConfig.theme || 'light',
        enabled: true,
        customStyles: this.getComponentCustomStyles(component)
      };
    });

    return config;
  }

  /**
   * Validate Daisy UI theme availability
   * @param theme Theme name to validate
   * @throws Error if theme is not available
   */
  async validateTheme(theme: string): Promise<void> {
    if (!this.AVAILABLE_THEMES.includes(theme)) {
      throw new Error(`Theme '${theme}' not found. Available themes: ${this.AVAILABLE_THEMES.join(', ')}`);
    }
  }

  /**
   * Generate multi-theme configuration
   * @param projectConfig Project configuration
   * @returns Multi-theme configuration
   */
  async generateMultiThemeConfiguration(projectConfig: any): Promise<any> {
    const themes = projectConfig.themes || ['light', 'dark'];
    const validatedThemes = themes.filter((theme: string) => this.AVAILABLE_THEMES.includes(theme));

    return {
      themes: validatedThemes,
      darkTheme: 'dark',
      lightTheme: 'light',
      defaultTheme: projectConfig.theme || 'light',
      themeSwitcher: {
        enabled: true,
        storageKey: 'theme',
        defaultTheme: projectConfig.theme || 'light'
      }
    };
  }

  /**
   * Generate theme switcher configuration
   * @param projectConfig Project configuration
   * @returns Theme switcher configuration
   */
  async generateThemeSwitcherConfig(projectConfig: any): Promise<any> {
    return {
      enabled: true,
      defaultTheme: projectConfig.theme || 'light',
      storageKey: 'theme',
      themes: ['light', 'dark'],
      labels: {
        light: 'Light',
        dark: 'Dark'
      },
      icons: {
        light: '☀️',
        dark: '🌙'
      }
    };
  }

  /**
   * Generate responsive Daisy UI configuration
   * @param projectConfig Project configuration
   * @returns Responsive configuration
   */
  async generateResponsiveConfiguration(projectConfig: any): Promise<any> {
    return {
      responsive: projectConfig.responsive || true,
      breakpoints: {
        mobile: '640px',
        tablet: '768px',
        laptop: '1024px',
        desktop: '1280px'
      },
      responsiveThemes: {
        mobile: projectConfig.theme || 'light',
        tablet: projectConfig.theme || 'light',
        desktop: projectConfig.theme || 'light'
      }
    };
  }

  /**
   * Generate accessibility configuration for Daisy UI
   * @param projectConfig Project configuration
   * @returns Accessibility configuration
   */
  async generateAccessibilityConfiguration(projectConfig: any): Promise<any> {
    const accessibility = projectConfig.accessibility || {};

    return {
      accessibility: {
        highContrast: accessibility.highContrast || false,
        reducedMotion: accessibility.reducedMotion || false,
        focusVisible: true,
        keyboardNavigation: true,
        screenReader: true,
        colorBlind: {
          protanopia: false,
          deuteranopia: false,
          tritanopia: false,
          achromatopsia: false
        }
      }
    };
  }

  /**
   * Generate custom component styles with Daisy UI
   * @param projectConfig Project configuration
   * @returns Custom CSS styles
   */
  async generateCustomStyles(projectConfig: any): Promise<string> {
    const customStyles = projectConfig.customStyles || {};
    let styles = '';

    Object.entries(customStyles).forEach(([key, value]) => {
      styles += `--${key}: ${value};\n`;
    });

    return styles;
  }

  /**
   * Validate Daisy UI configuration completeness
   * @param config Daisy UI configuration to validate
   * @returns Validation result
   */
  async validateConfiguration(config: DaisyUIConfig): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    if (!config.enabled) {
      errors.push('Daisy UI must be enabled');
    }

    if (!config.theme || config.theme.trim() === '') {
      errors.push('Theme is required');
    }

    if (!config.themes || config.themes.length === 0) {
      errors.push('At least one theme must be specified');
    }

    if (!config.components) {
      errors.push('Components array is required');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate configuration for different project types
   * @param projectConfig Project configuration
   * @returns Project type-specific configuration
   */
  async generateProjectTypeConfiguration(projectConfig: any): Promise<any> {
    const template = projectConfig.template || 'base';
    const config: any = {
      template,
      theme: projectConfig.theme || 'light'
    };

    switch (template) {
      case 'cms':
        config.cmsComponents = {
          admin: {
            theme: 'corporate',
            dashboard: true,
            forms: true
          },
          content: {
            editor: true,
            media: true
          }
        };
        break;
      case 'blog':
        config.blogComponents = {
          posts: {
            theme: 'light',
            comments: true,
            sharing: true
          },
          sidebar: {
            categories: true,
            archive: true
          }
        };
        break;
      case 'ecommerce':
        config.ecommerceComponents = {
          products: {
            theme: 'light',
            cart: true,
            checkout: true
          },
          user: {
            account: true,
            orders: true
          }
        };
        break;
      default:
        config.baseComponents = {
          navigation: true,
          hero: true,
          footer: true
        };
    }

    return config;
  }

  /**
   * Generate available themes for the configuration
   * @param primaryTheme Primary theme
   * @returns Array of available themes
   */
  private generateAvailableThemes(primaryTheme: string): DaisyUITheme[] {
    const themes: DaisyUITheme[] = [];

    // Add primary theme
    if (this.AVAILABLE_THEMES.includes(primaryTheme)) {
      themes.push(this.createTheme(primaryTheme));
    }

    // Add light and dark themes if not already included
    if (primaryTheme !== 'light' && this.AVAILABLE_THEMES.includes('light')) {
      themes.push(this.createTheme('light'));
    }

    if (primaryTheme !== 'dark' && this.AVAILABLE_THEMES.includes('dark')) {
      themes.push(this.createTheme('dark'));
    }

    return themes;
  }

  /**
   * Create a theme object with colors
   * @param themeName Theme name
   * @returns Theme object
   */
  private createTheme(themeName: string): DaisyUITheme {
    const colors = this.DEFAULT_THEME_COLORS[themeName as keyof typeof this.DEFAULT_THEME_COLORS] || this.DEFAULT_THEME_COLORS.light;

    return {
      name: themeName,
      primary: colors.primary,
      secondary: colors.secondary,
      accent: colors.accent,
      neutral: colors.neutral,
      base100: colors.base100,
      info: colors.info,
      success: colors.success,
      warning: colors.warning,
      error: colors.error
    };
  }

  /**
   * Generate default components
   * @returns Array of default components
   */
  private generateDefaultComponents(): DaisyUIComponent[] {
    return [
      { name: 'button', enabled: true },
      { name: 'card', enabled: true },
      { name: 'modal', enabled: true },
      { name: 'form', enabled: true },
      { name: 'alert', enabled: true }
    ];
  }

  /**
   * Parse custom themes from project configuration
   * @param customThemes Custom themes configuration
   * @returns Parsed custom themes
   */
  private parseCustomThemes(customThemes: any): Record<string, DaisyUICustomTheme> {
    const themes: Record<string, DaisyUICustomTheme> = {};

    Object.entries(customThemes).forEach(([name, config]: [string, any]) => {
      themes[name] = {
        name,
        primary: config.primary || '#3b82f6',
        secondary: config.secondary || '#64748b',
        accent: config.accent || '#14b8a6',
        neutral: config.neutral || '#1e293b',
        base100: config.base100 || '#ffffff',
        info: config.info || '#0ea5e9',
        success: config.success || '#10b981',
        warning: config.warning || '#f59e0b',
        error: config.error || '#ef4444',
        ...config
      };
    });

    return themes;
  }

  /**
   * Get custom styles for a specific component
   * @param component Component name
   * @returns Custom styles for the component
   */
  private getComponentCustomStyles(component: string): string {
    const styles: Record<string, string> = {
      navigation: '/* Navigation custom styles */\n.nav-link { transition: all 0.3s ease; }',
      hero: '/* Hero custom styles */\n.hero-bg { background-size: cover; }',
      footer: '/* Footer custom styles */\n.footer-links { text-decoration: none; }',
      modal: '/* Modal custom styles */\n.modal-backdrop { backdrop-filter: blur(4px); }',
      form: '/* Form custom styles */\n.form-input:focus { outline: none; }'
    };

    return styles[component] || '';
  }
}