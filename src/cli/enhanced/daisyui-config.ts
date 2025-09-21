import { z } from "zod";
import { BaseConfiguration, SchemaBuilders, ValidationPatterns } from "../../utils/configuration-base.js";

/**
 * DaisyUIConfig represents the DaisyUI configuration for the project
 */
export class DaisyUIConfig extends BaseConfiguration<DaisyUIConfigData> {
	public enabled: boolean;
	public theme: string;
	public themes: DaisyUITheme[];
	public components: DaisyUIComponent[];
	public customThemes: Record<string, DaisyUICustomTheme>;

	/**
	 * Create a new DaisyUIConfig
	 * @param config DaisyUI configuration object
	 * @throws ValidationError if configuration is invalid
	 */
	constructor(config: DaisyUIConfigData) {
		super(config, DaisyUIConfigSchema);
		const validatedConfig = this.config;

		this.enabled = validatedConfig.enabled ?? true;
		this.theme = validatedConfig.theme ?? 'light';
		this.themes = validatedConfig.themes ?? this.getDefaultThemes();
		this.components = validatedConfig.components ?? this.getDefaultComponents();
		this.customThemes = validatedConfig.customThemes ?? {};
	}

	/**
	 * Validate the current DaisyUI configuration using base class
	 * @returns Validation result with errors if any
	 */
	validate(): ValidationResult {
		const baseValidation = super.validate();
		const errors = this.getValidationErrors();

		// Add custom validations for DaisyUI-specific rules
		const customErrors: ValidationError[] = [];

		// Validate theme uniqueness
		if (this.themes && this.themes.length > 0) {
			const themeNames = this.themes.map(t => t.name);
			const uniqueNames = new Set(themeNames);
			if (uniqueNames.size !== themeNames.length) {
				customErrors.push({
					field: 'themes',
					message: 'Themes contain duplicate names',
					suggestion: 'Ensure each theme has a unique name.'
				});
			}
		}

		// Validate theme name patterns
		if (this.theme && !ValidationPatterns.themeName.test(this.theme)) {
			customErrors.push({
				field: 'theme',
				message: 'Theme name contains invalid characters',
				suggestion: 'Use only letters, numbers, and hyphens. Must start with a letter.'
			});
		}

		// Validate component uniqueness
		if (this.components && this.components.length > 0) {
			const componentNames = this.components.map(c => c.name);
			const uniqueNames = new Set(componentNames);
			if (uniqueNames.size !== componentNames.length) {
				customErrors.push({
					field: 'components',
					message: 'Components contain duplicate names',
					suggestion: 'Ensure each component has a unique name.'
				});
			}
		}

		// Combine base and custom validation errors
		const allErrors = [
			...errors.map(error => ({
				field: error.split(':')[0],
				message: error,
				suggestion: this.getSuggestionForField(error.split(':')[0])
			})),
			...customErrors
		];

		return {
			isValid: baseValidation && customErrors.length === 0,
			errors: allErrors
		};
	}

	/**
	 * Generate Tailwind configuration with DaisyUI settings
	 * @returns Tailwind configuration object
	 */
	generateTailwindConfig(): TailwindDaisyUIConfig {
		const baseConfig = this.getBaseTailwindConfig();

		if (!this.enabled) {
			return baseConfig;
		}

		return {
			...baseConfig,
			daisyui: {
				themes: this.generateThemesConfig(),
				plugins: this.generatePluginsConfig(),
				styled: true,
				base: true,
				utils: true,
				logs: true,
				rtl: false,
				prefix: "",
				theme: this.theme
			}
		};
	}

	/**
	 * Generate CSS imports for DaisyUI
	 * @returns CSS import statements
	 */
	generateCSSImports(): string[] {
		if (!this.enabled) {
			return [];
		}

		const imports: string[] = [];

		// Add main DaisyUI import
		imports.push("@import 'daisyui/theme.css';");

		// Add custom theme imports
		Object.entries(this.customThemes).forEach(([themeName, theme]) => {
			if (theme.cssImport) {
				imports.push(`@import '${theme.cssImport}';`);
			}
		});

		// Add component-specific imports
		this.components.forEach(component => {
			if (component.cssImport) {
				imports.push(`@import '${component.cssImport}';`);
			}
		});

		return imports;
	}

	/**
	 * Get base Tailwind configuration
	 * @returns Base Tailwind config
	 */
	private getBaseTailwindConfig(): TailwindDaisyUIConfig {
		return {
			content: [],
			theme: {
				extend: {}
			},
			plugins: []
		};
	}

	/**
	 * Generate themes configuration for Tailwind
	 * @returns Themes configuration
	 */
	private generateThemesConfig(): DaisyUIThemesConfig {
		const themes: DaisyUIThemesConfig = {};

		// Add built-in themes
		this.themes.forEach(theme => {
			themes[theme.name] = {
				primary: theme.primary,
				secondary: theme.secondary,
				accent: theme.accent,
				neutral: theme.neutral,
				"base-100": theme.base100,
				info: theme.info,
				success: theme.success,
				warning: theme.warning,
				error: theme.error,
				...theme.customProperties
			};
		});

		// Add custom themes
		Object.entries(this.customThemes).forEach(([themeName, theme]) => {
			themes[themeName] = {
				primary: theme.primary,
				secondary: theme.secondary,
				accent: theme.accent,
				neutral: theme.neutral,
				"base-100": theme.base100,
				info: theme.info,
				success: theme.success,
				warning: theme.warning,
				error: theme.error,
				...theme.customProperties
			};
		});

		return themes;
	}

	/**
	 * Generate plugins configuration for Tailwind
	 * @returns Plugins configuration
	 */
	private generatePluginsConfig(): string[] {
		const plugins: string[] = [];

		// Add required DaisyUI plugin
		plugins.push("daisyui");

		// Add component-specific plugins
		this.components.forEach(component => {
			if (component.plugin) {
				plugins.push(component.plugin);
			}
		});

		return plugins;
	}

	/**
	 * Get suggestion for field validation error
	 * @param field Field name
	 * @returns Suggestion string or null
	 */
	private getSuggestionForField(field: string): string | null {
		const suggestions: Record<string, string> = {
			theme: 'Choose from available themes: light, dark, corporate, modern, etc.',
			themes: 'Ensure each theme has unique colors and proper naming.',
			components: 'Select from available components: button, card, modal, etc.',
			customThemes: 'Custom themes must follow the same structure as built-in themes.'
		};
		return suggestions[field] || 'Please check the DaisyUI configuration value.';
	}

	/**
	 * Get default themes
	 * @returns Default themes array
	 */
	private getDefaultThemes(): DaisyUITheme[] {
		return [
			{
				name: 'light',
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
			{
				name: 'dark',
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
		];
	}

	/**
	 * Get default components
	 * @returns Default components array
	 */
	private getDefaultComponents(): DaisyUIComponent[] {
		return [
			{
				name: 'button',
				enabled: true
			},
			{
				name: 'card',
				enabled: true
			},
			{
				name: 'modal',
				enabled: true
			}
		];
	}

	/**
	 * Create configuration from JSON
	 * @param json JSON representation
	 * @returns DaisyUIConfig instance
	 */
	static fromJSON(json: DaisyUIConfigData): DaisyUIConfig {
		return new DaisyUIConfig(json);
	}
}

// Type definitions
export interface DaisyUIConfigData {
	enabled: boolean;
	theme: string;
	themes: DaisyUITheme[];
	components: DaisyUIComponent[];
	customThemes: Record<string, DaisyUICustomTheme>;
}

export interface DaisyUITheme {
	name: string;
	primary: string;
	secondary: string;
	accent: string;
	neutral: string;
	base100: string;
	info: string;
	success: string;
	warning: string;
	error: string;
	customProperties?: Record<string, string>;
}

export interface DaisyUIComponent {
	name: string;
	enabled: boolean;
	cssImport?: string;
	plugin?: string;
	config?: Record<string, any>;
}

export interface DaisyUICustomTheme {
	name: string;
	primary: string;
	secondary: string;
	accent: string;
	neutral: string;
	base100: string;
	info: string;
	success: string;
	warning: string;
	error: string;
	cssImport?: string;
	customProperties?: Record<string, string>;
}

export interface ValidationResult {
	isValid: boolean;
	errors: ValidationError[];
}

export interface ValidationError {
	field: string;
	message: string;
	suggestion: string | null;
}

export interface TailwindDaisyUIConfig {
	content: string[];
	theme: {
		extend: Record<string, any>;
	};
	plugins: string[];
	daisyui?: {
		themes: DaisyUIThemesConfig;
		plugins: string[];
		styled: boolean;
		base: boolean;
		utils: boolean;
		logs: boolean;
		rtl: boolean;
		prefix: string;
		theme: string;
	};
}

export type DaisyUIThemesConfig = Record<string, DaisyUIThemeColors>;

export interface DaisyUIThemeColors {
	primary: string;
	secondary: string;
	accent: string;
	neutral: string;
	"base-100": string;
	info: string;
	success: string;
	warning: string;
	error: string;
	[key: string]: string;
}

// Zod schemas using SchemaBuilders
const DaisyUIThemeSchema = z.object({
	name: SchemaBuilders.stringField(1, 30),
	primary: SchemaBuilders.stringField(1, 10),
	secondary: SchemaBuilders.stringField(1, 10),
	accent: SchemaBuilders.stringField(1, 10),
	neutral: SchemaBuilders.stringField(1, 10),
	base100: SchemaBuilders.stringField(1, 10),
	info: SchemaBuilders.stringField(1, 10),
	success: SchemaBuilders.stringField(1, 10),
	warning: SchemaBuilders.stringField(1, 10),
	error: SchemaBuilders.stringField(1, 10),
	customProperties: z.record(SchemaBuilders.stringField(1, 50)).optional(),
});

const DaisyUIComponentSchema = z.object({
	name: SchemaBuilders.stringField(1, 30),
	enabled: SchemaBuilders.booleanField(),
	cssImport: SchemaBuilders.stringField(1, 200).optional(),
	plugin: SchemaBuilders.stringField(1, 100).optional(),
	config: z.record(z.any()).optional(),
});

const DaisyUICustomThemeSchema = z.object({
	name: SchemaBuilders.stringField(1, 30),
	primary: SchemaBuilders.stringField(1, 10),
	secondary: SchemaBuilders.stringField(1, 10),
	accent: SchemaBuilders.stringField(1, 10),
	neutral: SchemaBuilders.stringField(1, 10),
	base100: SchemaBuilders.stringField(1, 10),
	info: SchemaBuilders.stringField(1, 10),
	success: SchemaBuilders.stringField(1, 10),
	warning: SchemaBuilders.stringField(1, 10),
	error: SchemaBuilders.stringField(1, 10),
	cssImport: SchemaBuilders.stringField(1, 200).optional(),
	customProperties: z.record(SchemaBuilders.stringField(1, 50)).optional(),
});

const DaisyUIConfigSchema = z.object({
	enabled: SchemaBuilders.booleanField(true),
	theme: SchemaBuilders.stringField(1, 30).optional(),
	themes: z.array(DaisyUIThemeSchema).optional(),
	components: z.array(DaisyUIComponentSchema).optional(),
	customThemes: z.record(DaisyUICustomThemeSchema).optional(),
});

// Export error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}