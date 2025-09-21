import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { z } from 'zod';

/**
 * Daisy UI theme configuration schema
 */
export const DaisyUIThemeSchema = z.object({
	name: z.string(),
	primary: z.string(),
	secondary: z.string(),
	accent: z.string(),
	neutral: z.string(),
	base100: z.string(),
	info: z.string(),
	success: z.string(),
	warning: z.string(),
	error: z.string()
});

export type DaisyUITheme = z.infer<typeof DaisyUIThemeSchema>;

/**
 * Daisy UI configuration schema
 */
export const DaisyUIConfigSchema = z.object({
	enabled: z.boolean(),
	theme: z.string(),
	themes: z.array(DaisyUIThemeSchema),
	components: z.array(z.object({
		name: z.string(),
		enabled: z.boolean(),
		customStyles: z.string().optional()
	})),
	customThemes: z.record(z.string(), DaisyUIThemeSchema).optional(),
	rtl: z.boolean().default(false),
	styled: z.boolean().default(true),
	base: z.boolean().default(true),
	utils: z.boolean().default(true),
	logs: z.boolean().default(true),
	prefix: z.string().default(''),
	darkTheme: z.string().optional(),
	lightTheme: z.string().optional()
});

export type DaisyUIConfig = z.infer<typeof DaisyUIConfigSchema>;

/**
 * Tailwind configuration schema with Daisy UI
 */
export const TailwindDaisyUIConfigSchema = z.object({
	content: z.array(z.string()),
	theme: z.object({
		extend: z.object({
			colors: z.record(z.string(), z.union([z.string(), z.object({})])).optional(),
			fontFamily: z.record(z.string(), z.array(z.string())).optional(),
			spacing: z.record(z.string(), z.union([z.string(), z.number()])).optional()
		}).optional()
	}),
	plugins: z.array(z.string()),
	daisyui: z.object({
		theme: z.union([z.string(), z.array(z.string())]),
		themes: z.array(z.string()).optional(),
		styled: z.boolean().optional(),
		base: z.boolean().optional(),
		utils: z.boolean().optional(),
		logs: z.boolean().optional(),
		rtl: z.boolean().optional(),
		prefix: z.string().optional(),
		darkTheme: z.string().optional(),
		lightTheme: z.string().optional()
	})
});

export type TailwindDaisyUIConfig = z.infer<typeof TailwindDaisyUIConfigSchema>;

/**
 * CSS configuration schema
 */
export const CSSConfigSchema = z.object({
	imports: z.array(z.string()),
	variables: z.record(z.string(), z.string()),
	customStyles: z.string().optional(),
	themeStyles: z.string().optional()
});

export type CSSConfig = z.infer<typeof CSSConfigSchema>;

/**
 * Daisy UI Configuration Generator
 */
export class DaisyUIConfigGenerator {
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
		},
		corporate: {
			primary: '#2563eb',
			secondary: '#64748b',
			accent: '#059669',
			neutral: '#0f172a',
			base100: '#f8fafc',
			info: '#0284c7',
			success: '#16a34a',
			warning: '#d97706',
			error: '#dc2626'
		},
		modern: {
			primary: '#8b5cf6',
			secondary: '#64748b',
			accent: '#06b6d4',
			neutral: '#1e293b',
			base100: '#ffffff',
			info: '#0ea5e9',
			success: '#10b981',
			warning: '#f59e0b',
			error: '#ef4444'
		}
	};

	/**
	 * Generate Daisy UI configuration
	 */
	generateDaisyUIConfig(options: {
		theme: string;
		themes?: string[];
		components?: string[];
		customThemes?: Record<string, any>;
		rtl?: boolean;
		styled?: boolean;
		base?: boolean;
		utils?: boolean;
		logs?: boolean;
		prefix?: string;
	}): DaisyUIConfig {
		const {
			theme,
			themes = [theme],
			components = ['button', 'card', 'modal', 'form', 'alert'],
			customThemes = {},
			rtl = false,
			styled = true,
			base = true,
			utils = true,
			logs = true,
			prefix = ''
		} = options;

		// Validate theme
		if (!this.AVAILABLE_THEMES.includes(theme)) {
			throw new Error(`Theme '${theme}' not found. Available themes: ${this.AVAILABLE_THEMES.join(', ')}`);
		}

		// Generate theme objects
		const themeObjects = themes
			.filter(t => this.AVAILABLE_THEMES.includes(t))
			.map(t => this.createThemeObject(t));

		// Add custom themes
		const customThemeObjects = Object.entries(customThemes).map(([name, config]) => ({
			name,
			...this.DEFAULT_THEME_COLORS.light,
			...config
		}));

		// Generate component configurations
		const componentObjects = components.map(componentName => ({
			name: componentName,
			enabled: true,
			customStyles: this.getComponentCustomStyles(componentName)
		}));

		const config: DaisyUIConfig = {
			enabled: true,
			theme,
			themes: [...themeObjects, ...customThemeObjects],
			components: componentObjects,
			customThemes: customThemeObjects.length > 0 ?
				Object.fromEntries(customThemeObjects.map(t => [t.name, t])) : undefined,
			rtl,
			styled,
			base,
			utils,
			logs,
			prefix,
			darkTheme: themes.includes('dark') ? 'dark' : undefined,
			lightTheme: themes.includes('light') ? 'light' : undefined
		};

		return DaisyUIConfigSchema.parse(config);
	}

	/**
	 * Generate Tailwind configuration with Daisy UI
	 */
	generateTailwindConfig(options: {
		content?: string[];
		daisyuiConfig: DaisyUIConfig;
		customExtend?: any;
	}): TailwindDaisyUIConfig {
		const {
			content = [
				"./index.html",
				"./src/**/*.{js,ts,jsx,tsx,svelte,vue}",
				"./node_modules/daisyui/dist/**/*.js"
			],
			daisyuiConfig,
			customExtend = {}
		} = options;

		// Generate color extensions from theme
		const colorExtend: Record<string, any> = {};
		const primaryTheme = daisyuiConfig.themes.find(t => t.name === daisyuiConfig.theme);
		if (primaryTheme) {
			colorExtend.primary = primaryTheme.primary;
			colorExtend.secondary = primaryTheme.secondary;
			colorExtend.accent = primaryTheme.accent;
			colorExtend.neutral = primaryTheme.neutral;
		}

		const config: TailwindDaisyUIConfig = {
			content,
			theme: {
				extend: {
					colors: {
						...colorExtend,
						...customExtend.colors
					},
					...customExtend
				}
			},
			plugins: ['daisyui'],
			daisyui: {
				theme: daisyuiConfig.theme,
				themes: daisyuiConfig.themes.map(t => t.name),
				styled: daisyuiConfig.styled,
				base: daisyuiConfig.base,
				utils: daisyuiConfig.utils,
				logs: daisyuiConfig.logs,
				rtl: daisyuiConfig.rtl,
				prefix: daisyuiConfig.prefix,
				darkTheme: daisyuiConfig.darkTheme,
				lightTheme: daisyuiConfig.lightTheme
			}
		};

		return TailwindDaisyUIConfigSchema.parse(config);
	}

	/**
	 * Generate CSS configuration
	 */
	generateCSSConfig(options: {
		daisyuiConfig: DaisyUIConfig;
		customVariables?: Record<string, string>;
		customStyles?: string;
		includeThemeStyles?: boolean;
	}): CSSConfig {
		const {
			daisyuiConfig,
			customVariables = {},
			customStyles = '',
			includeThemeStyles = true
		} = options;

		const imports: string[] = [
			'@tailwind base;',
			'@tailwind components;',
			'@tailwind utilities;'
		];

		const variables: Record<string, string> = {};

		// Add theme-specific CSS variables
		if (includeThemeStyles) {
			const primaryTheme = daisyuiConfig.themes.find(t => t.name === daisyuiConfig.theme);
			if (primaryTheme) {
				Object.entries(primaryTheme).forEach(([key, value]) => {
					if (key !== 'name') {
						variables[`--${key}`] = value;
					}
				});
			}
		}

		// Add custom variables
		Object.entries(customVariables).forEach(([key, value]) => {
			variables[`--${key}`] = value;
		});

		// Generate theme styles
		let themeStyles = '';
		if (includeThemeStyles && daisyuiConfig.themes.length > 0) {
			themeStyles = this.generateThemeStyles(daisyuiConfig.themes);
		}

		const config: CSSConfig = {
			imports,
			variables,
			customStyles,
			themeStyles
		};

		return CSSConfigSchema.parse(config);
	}

	/**
	 * Generate Daisy UI theme switcher configuration
	 */
	generateThemeSwitcherConfig(options: {
		themes: string[];
		defaultTheme?: string;
		storageKey?: string;
		icons?: Record<string, string>;
		labels?: Record<string, string>;
	}): any {
		const {
			themes = ['light', 'dark'],
			defaultTheme = 'light',
			storageKey = 'theme',
			icons = {
				light: '☀️',
				dark: '🌙'
			},
			labels = {
				light: 'Light',
				dark: 'Dark'
			}
		} = options;

		return {
			enabled: true,
			themes,
			defaultTheme,
			storageKey,
			icons,
			labels,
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
	}

	/**
	 * Generate Daisy UI component configurations
	 */
	generateComponentConfigs(components: string[]): Record<string, any> {
		const configs: Record<string, any> = {};

		components.forEach(component => {
			switch (component) {
				case 'navigation':
					configs.navigation = {
						theme: 'light',
						classes: {
							navbar: 'navbar bg-base-100 shadow-lg',
							navLink: 'btn btn-ghost',
							dropdown: 'dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52'
						}
					};
					break;
				case 'hero':
					configs.hero = {
						theme: 'light',
						classes: {
							hero: 'hero min-h-screen bg-base-200',
							content: 'hero-content text-center',
							title: 'text-5xl font-bold',
							description: 'py-6'
						}
					};
					break;
				case 'card':
					configs.card = {
						theme: 'light',
						classes: {
							card: 'card bg-base-100 shadow-xl',
							body: 'card-body',
							title: 'card-title',
							actions: 'card-actions justify-end'
						}
					};
					break;
				case 'modal':
					configs.modal = {
						theme: 'light',
						classes: {
							modal: 'modal',
							box: 'modal-box',
							action: 'modal-action',
							backdrop: 'modal-backdrop bg-black bg-opacity-50'
						}
					};
					break;
				case 'form':
					configs.form = {
						theme: 'light',
						classes: {
							form: 'form-control',
							input: 'input input-bordered',
							label: 'label',
							select: 'select select-bordered',
							textarea: 'textarea textarea-bordered',
							button: 'btn btn-primary'
						}
					};
					break;
				default:
					configs[component] = {
						theme: 'light',
						enabled: true
					};
			}
		});

		return configs;
	}

	/**
	 * Write configuration files
	 */
	writeConfigFiles(options: {
		projectPath: string;
		tailwindConfig?: TailwindDaisyUIConfig;
		cssConfig?: CSSConfig;
		themeSwitcherConfig?: any;
		componentConfigs?: Record<string, any>;
	}): void {
		const {
			projectPath,
			tailwindConfig,
			cssConfig,
			themeSwitcherConfig,
			componentConfigs
		} = options;

		// Write Tailwind config
		if (tailwindConfig) {
			const tailwindConfigPath = join(projectPath, 'tailwind.config.js');
			const tailwindConfigContent = `/** @type {import('tailwindcss').Config} */
export default ${JSON.stringify(tailwindConfig, null, 2)};
`;
			writeFileSync(tailwindConfigPath, tailwindConfigContent);
		}

		// Write CSS file
		if (cssConfig) {
			const cssPath = join(projectPath, 'src', 'app.css');
			const cssContent = this.generateCSSContent(cssConfig);
			writeFileSync(cssPath, cssContent);
		}

		// Write theme switcher component
		if (themeSwitcherConfig) {
			const componentsDir = join(projectPath, 'src', 'lib', 'components');
			if (!existsSync(componentsDir)) {
				mkdirSync(componentsDir, { recursive: true });
			}

			const themeSwitcherPath = join(componentsDir, 'ThemeSwitcher.svelte');
			const themeSwitcherContent = this.generateThemeSwitcherComponent(themeSwitcherConfig);
			writeFileSync(themeSwitcherPath, themeSwitcherContent);
		}

		// Write component configurations
		if (componentConfigs) {
			const configPath = join(projectPath, 'daisyui.config.json');
			writeFileSync(configPath, JSON.stringify(componentConfigs, null, 2));
		}
	}

	/**
	 * Validate Daisy UI configuration
	 */
	validateConfiguration(config: DaisyUIConfig): { valid: boolean; errors: string[]; warnings: string[] } {
		const errors: string[] = [];
		const warnings: string[] = [];

		try {
			// Validate with Zod schema
			DaisyUIConfigSchema.parse(config);
		} catch (error) {
			if (error instanceof z.ZodError) {
				errors.push(...error.errors.map(e => e.message));
			}
		}

		// Validate theme availability
		if (!this.AVAILABLE_THEMES.includes(config.theme)) {
			errors.push(`Theme '${config.theme}' not found`);
		}

		// Validate component names
		const validComponents = ['button', 'card', 'modal', 'form', 'alert', 'navigation', 'hero', 'footer'];
		const invalidComponents = config.components
			.filter(c => !validComponents.includes(c.name))
			.map(c => c.name);

		if (invalidComponents.length > 0) {
			warnings.push(`Unknown components: ${invalidComponents.join(', ')}`);
		}

		return {
			valid: errors.length === 0,
			errors,
			warnings
		};
	}

	/**
	 * Create theme object from theme name
	 */
	private createThemeObject(themeName: string): DaisyUITheme {
		const colors = this.DEFAULT_THEME_COLORS[themeName as keyof typeof this.DEFAULT_THEME_COLORS] ||
			this.DEFAULT_THEME_COLORS.light;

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
	 * Get custom styles for a component
	 */
	private getComponentCustomStyles(componentName: string): string {
		const styles: Record<string, string> = {
			navigation: `
				/* Navigation custom styles */
				.nav-link {
					transition: all 0.3s ease;
				}
				.nav-link:hover {
					transform: translateY(-2px);
				}
			`,
			hero: `
				/* Hero custom styles */
				.hero-bg {
					background-size: cover;
					background-position: center;
				}
				.hero-content {
					backdrop-filter: blur(8px);
				}
			`,
			card: `
				/* Card custom styles */
				.card {
					transition: transform 0.3s ease, box-shadow 0.3s ease;
				}
				.card:hover {
					transform: translateY(-4px);
					box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
				}
			`,
			modal: `
				/* Modal custom styles */
				.modal-backdrop {
					backdrop-filter: blur(4px);
				}
				.modal-box {
					animation: modalSlideIn 0.3s ease-out;
				}
				@keyframes modalSlideIn {
					from {
						transform: translateY(-50px);
						opacity: 0;
					}
					to {
						transform: translateY(0);
						opacity: 1;
					}
				}
			`,
			form: `
				/* Form custom styles */
				.form-input:focus {
					outline: none;
					box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
				}
				.form-label {
					font-weight: 500;
				}
			`,
			button: `
				/* Button custom styles */
				.btn-primary {
					transition: all 0.2s ease;
				}
				.btn-primary:hover {
					transform: scale(1.05);
				}
				.btn-primary:active {
					transform: scale(0.95);
				}
			`,
			alert: `
				/* Alert custom styles */
				.alert {
					transition: all 0.3s ease;
				}
				.alert-success {
					border-left: 4px solid #10b981;
				}
				.alert-error {
					border-left: 4px solid #ef4444;
				}
				.alert-warning {
					border-left: 4px solid #f59e0b;
				}
			`,
			footer: `
				/* Footer custom styles */
				.footer {
					border-top: 1px solid rgba(0, 0, 0, 0.1);
				}
				.footer-link {
					transition: color 0.2s ease;
				}
				.footer-link:hover {
					color: var(--primary);
				}
			`
		};

		return styles[componentName] || '';
	}

	/**
	 * Generate theme styles CSS
	 */
	private generateThemeStyles(themes: DaisyUITheme[]): string {
		let styles = '';

		themes.forEach(theme => {
			styles += `
/* Theme: ${theme.name} */
[data-theme="${theme.name}"] {
`;
			Object.entries(theme).forEach(([key, value]) => {
				if (key !== 'name') {
					styles += `  --${key}: ${value};\n`;
				}
			});
			styles += `}\n\n`;
		});

		return styles;
	}

	/**
	 * Generate CSS content from CSS config
	 */
	private generateCSSContent(config: CSSConfig): string {
		let content = '';

		// Add imports
		config.imports.forEach(imp => {
			content += `${imp}\n`;
		});

		content += '\n';

		// Add CSS variables
		if (Object.keys(config.variables).length > 0) {
			content += ':root {\n';
			Object.entries(config.variables).forEach(([key, value]) => {
				content += `  ${key}: ${value};\n`;
			});
			content += '}\n\n';
		}

		// Add theme styles
		if (config.themeStyles) {
			content += config.themeStyles;
			content += '\n';
		}

		// Add custom styles
		if (config.customStyles) {
			content += config.customStyles;
			content += '\n';
		}

		return content;
	}

	/**
	 * Generate theme switcher Svelte component
	 */
	private generateThemeSwitcherComponent(config: any): string {
		return `<script>
	let currentTheme = localStorage.getItem('${config.storageKey}') || '${config.defaultTheme}';
	let isOpen = false;

	// Set initial theme
	document.documentElement.setAttribute('data-theme', currentTheme);

	// Theme switcher function
	function setTheme(theme) {
		currentTheme = theme;
		document.documentElement.setAttribute('data-theme', theme);
		localStorage.setItem('${config.storageKey}', theme);
		isOpen = false;
	}

	// Listen for system theme changes
	if (window.matchMedia) {
		const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
		colorSchemeQuery.addEventListener('change', (e) => {
			if (!localStorage.getItem('${config.storageKey}')) {
				setTheme(e.matches ? 'dark' : 'light');
			}
		});
	}
</script>

<div class="dropdown dropdown-end">
	<button
		class="${config.component.button.class}"
		onclick={() => isOpen = !isOpen}
		{...config.component.button.attributes}
	>
		<span class="${config.component.icon.class}">
			{#if currentTheme === 'dark'}
				${config.icons.dark}
			{:else}
				${config.icons.light}
			{/if}
		</span>
	</button>

	{#if isOpen}
		<ul class="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52 z-50">
			{#each config.themes as theme}
				<li>
					<a
						class="flex items-center gap-2"
						onclick={() => setTheme(theme)}
						class:active={currentTheme === theme}
					>
						<span>
							{#if theme === 'dark'}
								${config.icons.dark}
							{:else}
								${config.icons.light}
							{/if}
						</span>
						<span>{config.labels[theme] || theme}</span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.dropdown {
		position: relative;
	}

	.dropdown-content {
		position: absolute;
		right: 0;
		margin-top: 0.5rem;
	}

	.active {
		background-color: hsl(var(--primary) / 0.1);
		color: hsl(var(--primary));
	}
</style>
`;
	}
}