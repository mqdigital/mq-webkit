import { ConfigurationService } from './configuration.service.js';
import { DaisyUIConfigGenerator } from '../utils/daisyui-config-generator.js';

export interface DaisyUIProjectConfig {
  projectName: string;
  theme?: string;
  themes?: string[];
  components?: string[];
  template?: string;
  customCSS?: {
    variables?: Record<string, string>;
    styles?: string;
  };
}

export interface DaisyUIValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  score: number;
}

/**
 * Optimized DaisyUI Service with performance improvements
 */
export class DaisyUIService {
  private configService: ConfigurationService;
  private configGenerator: DaisyUIConfigGenerator;
  private themeCache: Map<string, any> = new Map();
  private componentCache: Map<string, any> = new Map();
  private validationCache: Map<string, DaisyUIValidationResult> = new Map();

  // Lazy-loaded theme data
  private _availableThemes: string[] | null = null;
  private _availableComponents: string[] | null = null;
  private _themeDefaults: Map<string, any> | null = null;

  constructor(configService: ConfigurationService) {
    this.configService = configService;
    this.configGenerator = new DaisyUIConfigGenerator();
  }

  /**
   * Generate Daisy UI configuration (optimized with caching)
   */
  async generateConfiguration(projectConfig: DaisyUIProjectConfig): Promise<any> {
    const cacheKey = this.generateCacheKey(projectConfig);

    // Check cache first
    if (this.themeCache.has(cacheKey)) {
      return this.themeCache.get(cacheKey);
    }

    const theme = projectConfig.theme || 'light';
    const themes = projectConfig.themes || [theme];
    const components = projectConfig.components || ['navigation', 'hero', 'footer'];

    const config = await this.configGenerator.generateDaisyUIConfig({
      theme,
      themes,
      components,
      customThemes: projectConfig.customCSS?.variables || {}
    });

    // Cache the result
    this.themeCache.set(cacheKey, config);

    return config;
  }

  /**
   * Generate Tailwind configuration (optimized with memoization)
   */
  async generateTailwindConfig(
    projectConfig: DaisyUIProjectConfig,
    daisyUIConfig: any,
    customExtend?: any
  ): Promise<any> {
    const cacheKey = `tailwind:${JSON.stringify(projectConfig)}:${JSON.stringify(customExtend || {})}`;

    // Check cache
    if (this.componentCache.has(cacheKey)) {
      return this.componentCache.get(cacheKey);
    }

    const config = await this.configGenerator.generateTailwindConfig({
      content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx,svelte,vue}",
        "./node_modules/daisyui/dist/**/*.js"
      ],
      daisyuiConfig,
      customExtend: customExtend || {}
    });

    // Cache the result
    this.componentCache.set(cacheKey, config);

    return config;
  }

  /**
   * Generate CSS imports (optimized with caching)
   */
  async generateCSSImports(projectConfig: DaisyUIProjectConfig): Promise<string> {
    const cacheKey = `css:${JSON.stringify(projectConfig)}`;

    // Check cache
    if (this.componentCache.has(cacheKey)) {
      return this.componentCache.get(cacheKey);
    }

    const daisyUIConfig = await this.generateConfiguration(projectConfig);
    const cssConfig = this.configGenerator.generateCSSConfig({
      daisyuiConfig,
      customVariables: projectConfig.customCSS?.variables || {},
      customStyles: projectConfig.customCSS?.styles || '',
      includeThemeStyles: true
    });

    // Generate CSS content
    let cssContent = '';

    // Add imports
    cssConfig.imports.forEach(imp => {
      cssContent += `${imp}\n`;
    });

    cssContent += '\n';

    // Add CSS variables
    if (Object.keys(cssConfig.variables).length > 0) {
      cssContent += ':root {\n';
      Object.entries(cssConfig.variables).forEach(([key, value]) => {
        cssContent += `  ${key}: ${value};\n`;
      });
      cssContent += '}\n\n';
    }

    // Add theme styles
    if (cssConfig.themeStyles) {
      cssContent += cssConfig.themeStyles;
      cssContent += '\n';
    }

    // Add custom styles
    if (cssConfig.customStyles) {
      cssContent += cssConfig.customStyles;
      cssContent += '\n';
    }

    // Cache the result
    this.componentCache.set(cacheKey, cssContent);

    return cssContent;
  }

  /**
   * Generate component configuration (optimized with caching)
   */
  async generateComponentConfiguration(projectConfig: DaisyUIProjectConfig): Promise<any> {
    const cacheKey = `components:${JSON.stringify(projectConfig.components || [])}`;

    // Check cache
    if (this.componentCache.has(cacheKey)) {
      return this.componentCache.get(cacheKey);
    }

    const components = projectConfig.components || ['navigation', 'hero', 'footer'];
    const config = await this.configGenerator.generateComponentConfigs(components);

    // Cache the result
    this.componentCache.set(cacheKey, config);

    return config;
  }

  /**
   * Validate theme (optimized with lazy loading)
   */
  async validateTheme(theme: string): Promise<void> {
    const availableThemes = await this.getAvailableThemes();

    if (!availableThemes.includes(theme)) {
      throw new Error(`Theme '${theme}' not found. Available themes: ${availableThemes.join(', ')}`);
    }
  }

  /**
   * Validate configuration (optimized with caching)
   */
  async validateConfiguration(daisyUIConfig: any): Promise<DaisyUIValidationResult> {
    const configHash = JSON.stringify(daisyUIConfig);

    // Check cache
    if (this.validationCache.has(configHash)) {
      return this.validationCache.get(configHash)!;
    }

    const validationResult = this.configGenerator.validateConfiguration(daisyUIConfig);

    // Calculate validation score
    const score = this.calculateValidationScore(validationResult);

    const result: DaisyUIValidationResult = {
      valid: validationResult.valid,
      errors: validationResult.errors,
      warnings: validationResult.warnings,
      score
    };

    // Cache the result
    this.validationCache.set(configHash, result);

    return result;
  }

  /**
   * Sync configuration with project files (optimized with parallel operations)
   */
  async syncConfiguration(projectConfig: DaisyUIProjectConfig, daisyUIConfig: any): Promise<any> {
    try {
      // Run configuration generation in parallel
      const [tailwindConfig, cssImports] = await Promise.all([
        this.generateTailwindConfig(projectConfig, daisyUIConfig),
        this.generateCSSImports(projectConfig)
      ]);

      return {
        tailwindConfig,
        cssImports,
        synced: true
      };
    } catch (error) {
      return {
        tailwindConfig: null,
        cssImports: '',
        synced: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get available themes (lazy-loaded)
   */
  getAvailableThemes(): string[] {
    if (!this._availableThemes) {
      this._availableThemes = [
        'light', 'dark', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'synthwave', 'retro',
        'cyberpunk', 'valentine', 'halloween', 'garden', 'forest', 'aqua', 'lofi', 'pastel',
        'fantasy', 'wireframe', 'black', 'luxury', 'dracula', 'cmyk', 'autumn', 'business',
        'acid', 'lemonade', 'night', 'coffee', 'winter', 'dim', 'nord', 'sunset'
      ];
    }
    return [...this._availableThemes];
  }

  /**
   * Get available components (lazy-loaded)
   */
  getAvailableComponents(): string[] {
    if (!this._availableComponents) {
      this._availableComponents = [
        'navigation', 'hero', 'footer', 'modal', 'form', 'alert', 'card',
        'button', 'dropdown', 'tabs', 'accordion', 'badge', 'avatar', 'divider',
        'drawer', 'join', 'mask', 'progress', 'radial', 'range', 'rating',
        'swap', 'tooltip', 'chat', 'code', 'kbd', 'link', 'menu', 'mockup',
        'phone', 'textarea', 'select', 'checkbox', 'radio', 'toggle', 'input'
      ];
    }
    return [...this._availableComponents];
  }

  /**
   * Get theme defaults (lazy-loaded with caching)
   */
  getThemeDefaults(theme: string): any | null {
    if (!this._themeDefaults) {
      this._themeDefaults = new Map();
    }

    // Check cache
    if (this._themeDefaults.has(theme)) {
      return this._themeDefaults.get(theme);
    }

    const availableThemes = this.getAvailableThemes();
    if (!availableThemes.includes(theme)) {
      return null;
    }

    // Generate theme defaults (this would normally come from the config generator)
    const defaults = this.generateThemeDefaults(theme);

    // Cache the result
    this._themeDefaults.set(theme, defaults);

    return defaults;
  }

  /**
   * Generate theme switcher (optimized with caching)
   */
  async generateThemeSwitcher(
    themes: string[],
    defaultTheme: string,
    options: {
      storageKey?: string;
      icons?: Record<string, string>;
      labels?: Record<string, string>;
    } = {}
  ): Promise<any> {
    const cacheKey = `switcher:${themes.join(',')}:${defaultTheme}:${JSON.stringify(options)}`;

    // Check cache
    if (this.componentCache.has(cacheKey)) {
      return this.componentCache.get(cacheKey);
    }

    const switcherConfig = this.configGenerator.generateThemeSwitcherConfig({
      themes,
      defaultTheme,
      storageKey: options.storageKey || 'theme',
      icons: options.icons || {
        light: '☀️',
        dark: '🌙'
      },
      labels: options.labels || {
        light: 'Light',
        dark: 'Dark'
      }
    });

    // Cache the result
    this.componentCache.set(cacheKey, switcherConfig);

    return switcherConfig;
  }

  /**
   * Clear all caches (useful for testing or development)
   */
  clearCaches(): void {
    this.themeCache.clear();
    this.componentCache.clear();
    this.validationCache.clear();
    this._availableThemes = null;
    this._availableComponents = null;
    this._themeDefaults = null;
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    themeCacheSize: number;
    componentCacheSize: number;
    validationCacheSize: number;
    availableThemesLoaded: boolean;
    availableComponentsLoaded: boolean;
    themeDefaultsLoaded: boolean;
  } {
    return {
      themeCacheSize: this.themeCache.size,
      componentCacheSize: this.componentCache.size,
      validationCacheSize: this.validationCache.size,
      availableThemesLoaded: this._availableThemes !== null,
      availableComponentsLoaded: this._availableComponents !== null,
      themeDefaultsLoaded: this._themeDefaults !== null
    };
  }

  /**
   * Generate cache key for project configuration
   */
  private generateCacheKey(projectConfig: DaisyUIProjectConfig): string {
    return `config:${JSON.stringify({
      theme: projectConfig.theme,
      themes: projectConfig.themes,
      components: projectConfig.components,
      template: projectConfig.template
    })}`;
  }

  /**
   * Calculate validation score
   */
  private calculateValidationScore(validationResult: any): number {
    if (validationResult.valid) {
      return 1.0;
    }

    const errorPenalty = validationResult.errors.length * 0.2;
    const warningPenalty = validationResult.warnings.length * 0.05;

    return Math.max(0, 1.0 - errorPenalty - warningPenalty);
  }

  /**
   * Generate theme defaults (simplified version)
   */
  private generateThemeDefaults(theme: string): any {
    const baseDefaults = {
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

    return baseDefaults[theme as keyof typeof baseDefaults] || baseDefaults.light;
  }
}