import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import open from 'open';

/**
 * Theme management service
 */
export class ThemeService {
	private readonly configPath: string;

	constructor(projectPath: string = process.cwd()) {
		this.configPath = join(projectPath, 'webkit.config.json');
	}

	/**
	 * Get current theme configuration
	 */
	getCurrentTheme(): string | null {
		try {
			const config = JSON.parse(readFileSync(this.configPath, 'utf-8'));
			return config.theme || null;
		} catch {
			return null;
		}
	}

	/**
	 * Generate theme using DaisyUI theme generator with light/dark mode support
	 */
	async generateTheme(): Promise<{ light: string; dark: string; themeName: string }> {
		console.log(chalk.blue('🎨 Theme Configuration'));
		console.log(chalk.cyan('===================='));

		// Ask about theme modes
		const { themeMode } = await inquirer.prompt([
			{
				type: 'list',
				name: 'themeMode',
				message: 'Which theme modes would you like to configure?',
				choices: [
					{ name: 'Light mode only', value: 'light' },
					{ name: 'Dark mode only', value: 'dark' },
					{ name: 'Both light and dark modes (recommended)', value: 'both' },
					{ name: 'Use existing DaisyUI themes', value: 'existing' }
				]
			}
		]);

		let lightTheme = '';
		let darkTheme = '';
		let themeName = '';

		if (themeMode === 'existing') {
			return await this.selectExistingThemes();
		}

		// Get theme name
		const { name } = await inquirer.prompt([
			{
				type: 'input',
				name: 'name',
				message: 'Theme name:',
				default: themeMode === 'both' ? 'custom' : `${themeMode}-theme`,
				validate: (input: string) => {
					if (!input || input.trim().length === 0) {
						return 'Theme name is required';
					}
					if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(input)) {
						return 'Theme name must start with a letter and contain only alphanumeric characters and hyphens';
					}
					return true;
				}
			}
		]);

		themeName = name;

		if (themeMode === 'light' || themeMode === 'both') {
			console.log(chalk.blue('\n🌞 Light Theme Configuration'));
			console.log(chalk.cyan('==========================='));
			lightTheme = await this.generateSingleTheme('light', themeName);
		}

		if (themeMode === 'dark' || themeMode === 'both') {
			console.log(chalk.blue('\n🌙 Dark Theme Configuration'));
			console.log(chalk.cyan('=========================='));
			darkTheme = await this.generateSingleTheme('dark', themeName);
		}

		return { light: lightTheme, dark: darkTheme, themeName };
	}

	/**
	 * Generate a single theme (light or dark)
	 */
	private async generateSingleTheme(mode: 'light' | 'dark', themeName: string): Promise<string> {
		console.log(chalk.blue(`🎨 Opening DaisyUI Theme Generator for ${mode} theme...`));
		console.log(chalk.cyan('📋 Please follow these steps:'));
		console.log(chalk.yellow(`1. Customize your ${mode} theme colors and settings`));
		console.log(chalk.yellow('2. Copy the generated CSS code'));
		console.log(chalk.yellow('3. Return to this terminal to paste it'));
		console.log(chalk.gray(`💡 The theme will be renamed to "${mode}" in your app.css for simplicity`));
		console.log('');

		// Open the theme generator
		await open('https://daisyui.com/theme-generator/');

		// Prompt for the theme CSS
		const { themeCss } = await inquirer.prompt([
			{
				type: 'editor',
				name: 'themeCss',
				message: `Paste the ${mode} theme CSS code here:`,
				validate: (input: string) => {
					if (!input || input.trim().length === 0) {
						return `${mode} theme CSS is required`;
					}
					if (!input.includes(':root') || !input.includes('[data-theme')) {
						return 'Invalid DaisyUI theme format. Please ensure you copied the complete theme code.';
					}
					return true;
				}
			}
		]);

		// Update the theme data-theme attribute to be simple "light" or "dark"
		const updatedCss = themeCss.replace(
			/\[data-theme=(["'])([^"']+)\1\]/g,
			`[data-theme="${mode}"]`
		);

		return updatedCss;
	}

	/**
	 * Select from existing DaisyUI themes
	 */
	private async selectExistingThemes(): Promise<{ light: string; dark: string; themeName: string }> {
		const { themeName } = await inquirer.prompt([
			{
				type: 'input',
				name: 'themeName',
				message: 'Theme configuration name:',
				default: 'custom-preset',
				validate: (input: string) => {
					if (!input || input.trim().length === 0) {
						return 'Theme name is required';
					}
					return true;
				}
			}
		]);

		const availableThemes = [
			'light', 'dark', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'synthwave',
			'retro', 'cyberpunk', 'valentine', 'halloween', 'garden', 'forest', 'aqua',
			'lofi', 'pastel', 'fantasy', 'wireframe', 'black', 'luxury', 'dracula',
			'cmyk', 'autumn', 'business', 'acid', 'lemonade', 'night', 'coffee',
			'winter', 'dim', 'nord', 'sunset'
		];

		const { lightTheme } = await inquirer.prompt([
			{
				type: 'list',
				name: 'lightTheme',
				message: 'Select light theme:',
				choices: availableThemes,
				default: 'light'
			}
		]);

		const { darkTheme } = await inquirer.prompt([
			{
				type: 'list',
				name: 'darkTheme',
				message: 'Select dark theme:',
				choices: availableThemes,
				default: 'dark'
			}
		]);

		return {
			light: '',
			dark: '',
			themeName: themeName
		};
	}

	/**
	 * Apply theme to the project with light/dark mode support
	 */
	async applyTheme(themes: { light?: string; dark?: string; themeName: string; lightTheme?: string; darkTheme?: string; }): Promise<void> {
		const appCssPath = join(process.cwd(), 'src', 'app.css');

		if (!existsSync(appCssPath)) {
			throw new Error('app.css not found. Please run this command in a SvelteKit project root.');
		}

		// Read current app.css
		let currentCss = readFileSync(appCssPath, 'utf-8');

		// Remove existing custom theme if present
		currentCss = currentCss.replace(/\/\* Custom DaisyUI Themes \*\/[\s\S]*?(?=\n\/\*|\n@|[\s\S]*$)/, '').trim();

		// Build theme CSS
		let themeCss = '/* Custom DaisyUI Themes */\n';

		// Handle custom themes (renamed to simple "light" and "dark")
		if (themes.light) {
			themeCss += themes.light + '\n\n';
		}
		if (themes.dark) {
			themeCss += themes.dark + '\n\n';
		}

		// Add theme switcher component if both light and dark themes exist
		if ((themes.light && themes.dark) || (themes.lightTheme && themes.darkTheme)) {
			themeCss += this.generateThemeSwitcherCss();
		}

		// Insert theme after Tailwind imports
		const tailwindImports = /@tailwind [\s\S]*?;\n/;
		if (tailwindImports.test(currentCss)) {
			currentCss = currentCss.replace(tailwindImports, `$&\n${themeCss}`);
		} else {
			currentCss = `${themeCss}\n${currentCss}`;
		}

		// Write updated CSS
		writeFileSync(appCssPath, currentCss);

		// Update tailwind.config.js to include themes (always use "light" and "dark")
		const themeNames = ['light', 'dark'];

		await this.updateTailwindConfig(themeNames);

		// Update webkit config
		await this.updateWebkitConfig({
			name: themes.themeName,
			light: 'light',
			dark: 'dark',
			customLight: themes.light ? themes.themeName : themes.lightTheme,
			customDark: themes.dark ? themes.themeName : themes.darkTheme,
			hasThemeSwitcher: (themes.light && themes.dark) || (themes.lightTheme && themes.darkTheme)
		});

		// Create theme switcher component if needed
		if ((themes.light && themes.dark) || (themes.lightTheme && themes.darkTheme)) {
			await this.createThemeSwitcherComponent();
		}

		console.log(chalk.green('✅ Theme applied successfully!'));
		if (themes.light && themes.dark) {
			console.log(chalk.cyan('🌞 Light theme:'), themes.themeName, '(renamed to "light" in app.css)');
			console.log(chalk.cyan('🌙 Dark theme:'), themes.themeName, '(renamed to "dark" in app.css)');
			console.log(chalk.yellow('💡 Theme switcher component added to your project!'));
			console.log(chalk.gray('💡 Use <ThemeSwitcher /> in your layout to enable theme switching'));
		} else if (themes.lightTheme && themes.darkTheme) {
			console.log(chalk.cyan('🌞 Light theme:'), themes.lightTheme, '(renamed to "light" in app.css)');
			console.log(chalk.cyan('🌙 Dark theme:'), themes.darkTheme, '(renamed to "dark" in app.css)');
			console.log(chalk.yellow('💡 Theme switcher component added to your project!'));
			console.log(chalk.gray('💡 Use <ThemeSwitcher /> in your layout to enable theme switching'));
		} else {
			console.log(chalk.cyan('📝 Theme name:'), themes.themeName);
		}
	}

	/**
	 * Generate CSS for theme switcher
	 */
	private generateThemeSwitcherCss(): string {
		return `/* Theme Switcher Styles */
.theme-switcher {
	position: fixed;
	top: 1rem;
	right: 1rem;
	z-index: 50;
}

.theme-switcher button {
	width: 3rem;
	height: 3rem;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 1.2rem;
	transition: all 0.3s ease;
}

[data-theme="dark"] .theme-switcher button {
	background-color: #1f2937;
	color: #f9fafb;
}

.theme-switcher button:hover {
	transform: scale(1.1);
}

`;
	}

	/**
	 * Create theme switcher component
	 */
	private async createThemeSwitcherComponent(): Promise<void> {
		const componentDir = join(process.cwd(), 'src', 'lib', 'components');
		const componentPath = join(componentDir, 'theme-switcher.svelte');

		// Create components directory if it doesn't exist
		if (!existsSync(componentDir)) {
			mkdirSync(componentDir, { recursive: true });
		}

		const componentCode = `<script lang="ts">
	import { onMount } from 'svelte';

	let currentTheme = 'light';
	let mounted = false;

	onMount(() => {
		// Check for saved theme preference or respect OS preference
		const savedTheme = localStorage.getItem('theme');
		const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

		currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');
		applyTheme(currentTheme);
		mounted = true;

		// Listen for system theme changes
		const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
		const handleChange = (e: MediaQueryListEvent) => {
			if (!localStorage.getItem('theme')) {
				currentTheme = e.matches ? 'dark' : 'light';
				applyTheme(currentTheme);
			}
		};

		mediaQuery.addEventListener('change', handleChange);

		return () => {
			mediaQuery.removeEventListener('change', handleChange);
		};
	});

	function applyTheme(theme: string) {
		if (mounted) {
			document.documentElement.setAttribute('data-theme', theme);
			currentTheme = theme;
			localStorage.setItem('theme', theme);
		}
	}

	function toggleTheme() {
		const newTheme = currentTheme === 'light' ? 'dark' : 'light';
		applyTheme(newTheme);
	}
</script>

<div class="theme-switcher">
	<button
		type="button"
		class="btn btn-ghost btn-circle"
		on:click={toggleTheme}
		title="Toggle theme"
		aria-label="Toggle theme"
	>
		{#if currentTheme === 'light'}
			🌙
		{:else}
			☀️
		{/if}
	</button>
</div>
`;

		writeFileSync(componentPath, componentCode);
	}

	/**
	 * Update tailwind.config.js to include custom themes
	 */
	private async updateTailwindConfig(themeNames: string[]): Promise<void> {
		const tailwindConfigPath = join(process.cwd(), 'tailwind.config.js');

		if (!existsSync(tailwindConfigPath)) {
			return; // Skip if tailwind config doesn't exist
		}

		let config = readFileSync(tailwindConfigPath, 'utf-8');

		// Add custom themes to daisyui themes if not already present
		const themesMatch = config.match(/themes:\s*\[([^\]]+)\]/);
		if (themesMatch) {
			let themes = themesMatch[1];

			for (const themeName of themeNames) {
				if (!themes.includes(`'${themeName}'`) && !themes.includes(`"${themeName}"`)) {
					themes = `${themes}, '${themeName}'`;
				}
			}

			config = config.replace(
				/themes:\s*\[([^\]]+)\]/,
				`themes: [${themes}]`
			);
		}

		writeFileSync(tailwindConfigPath, config);
	}

	/**
	 * Update webkit.config.json with theme information
	 */
	private async updateWebkitConfig(themeConfig: { name: string; light?: string; dark?: string; customLight?: string; customDark?: string; hasThemeSwitcher?: boolean }): Promise<void> {
		if (!existsSync(this.configPath)) {
			return; // Skip if webkit config doesn't exist
		}

		const config = JSON.parse(readFileSync(this.configPath, 'utf-8'));
		config.theme = {
			name: themeConfig.name,
			light: themeConfig.light,
			dark: themeConfig.dark,
			customLight: themeConfig.customLight,
			customDark: themeConfig.customDark,
			hasThemeSwitcher: themeConfig.hasThemeSwitcher || false
		};
		config.updatedAt = new Date().toISOString();

		writeFileSync(this.configPath, JSON.stringify(config, null, 2));
	}

	/**
	 * List available themes
	 */
	listThemes(): string[] {
		const tailwindConfigPath = join(process.cwd(), 'tailwind.config.js');

		if (!existsSync(tailwindConfigPath)) {
			return [];
		}

		try {
			const config = readFileSync(tailwindConfigPath, 'utf-8');
			const themesMatch = config.match(/themes:\s*\[([^\]]+)\]/);
			if (themesMatch) {
				return themesMatch[1]
					.split(',')
					.map(theme => theme.trim().replace(/['"]/g, ''))
					.filter(theme => theme.length > 0);
			}
		} catch {
			// Ignore errors
		}

		return [];
	}

	/**
	 * Remove custom theme
	 */
	async removeTheme(themeName: string): Promise<void> {
		const appCssPath = join(process.cwd(), 'src', 'app.css');

		if (!existsSync(appCssPath)) {
			throw new Error('app.css not found.');
		}

		// Remove custom theme from app.css
		let currentCss = readFileSync(appCssPath, 'utf-8');
		currentCss = currentCss.replace(/\/\* Custom DaisyUI Theme \*\/[\s\S]*?(?=\n\/\*|\n@|[\s\S]*$)/, '').trim();
		writeFileSync(appCssPath, currentCss);

		// Remove theme from tailwind config
		const tailwindConfigPath = join(process.cwd(), 'tailwind.config.js');
		if (existsSync(tailwindConfigPath)) {
			let config = readFileSync(tailwindConfigPath, 'utf-8');
			config = config.replace(
				new RegExp(`,?\\s*['"]${themeName}['"]`, 'g'),
				''
			);
			writeFileSync(tailwindConfigPath, config);
		}

		// Update webkit config
		if (existsSync(this.configPath)) {
			const config = JSON.parse(readFileSync(this.configPath, 'utf-8'));
			delete config.theme;
			config.updatedAt = new Date().toISOString();
			writeFileSync(this.configPath, JSON.stringify(config, null, 2));
		}

		console.log(chalk.green(`✅ Theme '${themeName}' removed successfully!`));
	}
}