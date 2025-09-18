import chalk from 'chalk';
import inquirer from 'inquirer';
import { ThemeService } from '../../services/theme-service.js';

/**
 * Theme management command
 */
export async function theme(action: string, themeName?: string, options: any = {}) {
	const themeService = new ThemeService();

	try {
		switch (action.toLowerCase()) {
			case 'create':
			case 'generate':
				await createTheme(themeService);
				break;

			case 'apply':
				await applyTheme(themeService, themeName);
				break;

			case 'list':
				await listThemes(themeService);
				break;

			case 'remove':
				await removeTheme(themeService, themeName);
				break;

			case 'current':
				await showCurrentTheme(themeService);
				break;

			default:
				console.error(chalk.red(`❌ Unknown theme action: ${action}`));
				console.log(chalk.cyan('Available actions: create, apply, list, remove, current'));
				process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}

/**
 * Create a new theme
 */
async function createTheme(themeService: ThemeService): Promise<void> {
	console.log(chalk.blue('🎨 Create New Theme'));
	console.log(chalk.cyan('================'));

	// Generate theme configuration
	const themes = await themeService.generateTheme();

	// Apply the theme
	await themeService.applyTheme(themes);

	console.log(chalk.green('🎉 Theme created and applied successfully!'));

	if (themes.light && themes.dark) {
		console.log(chalk.yellow('💡 Theme switcher component added! Add <ThemeSwitcher /> to your layout.'));
	} else {
		console.log(chalk.yellow('💡 You may need to restart your development server to see changes.'));
	}
}

/**
 * Apply an existing theme
 */
async function applyTheme(themeService: ThemeService, themeName?: string): Promise<void> {
	if (!themeName) {
		const themes = themeService.listThemes();
		if (themes.length === 0) {
			console.log(chalk.yellow('⚠️  No themes found. Create a theme first with "webkit theme create"'));
			return;
		}

		const { selectedTheme } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedTheme',
				message: 'Select a theme to apply:',
				choices: themes
			}
		]);

		themeName = selectedTheme;
	}

	console.log(chalk.blue(`🎨 Applying theme: ${themeName}`));

	// For predefined themes, apply them directly
	await themeService.applyTheme({
		themeName: themeName,
		lightTheme: themeName,
		darkTheme: themeName === 'light' ? 'dark' : 'light'
	});

	console.log(chalk.green(`✅ Theme '${themeName}' applied successfully!`));
	console.log(chalk.yellow('💡 You may need to restart your development server to see changes.'));
}

/**
 * List available themes
 */
async function listThemes(themeService: ThemeService): Promise<void> {
	const themes = themeService.listThemes();
	const currentTheme = themeService.getCurrentTheme();

	console.log(chalk.blue('🎨 Available Themes'));
	console.log(chalk.cyan('=================='));

	if (themes.length === 0) {
		console.log(chalk.yellow('⚠️  No themes found. Create a theme first with "webkit theme create"'));
		return;
	}

	themes.forEach(theme => {
		const indicator = theme === currentTheme ? chalk.green(' ✓ (active)') : '';
		console.log(`  ${chalk.cyan(theme)}${indicator}`);
	});

	if (currentTheme) {
		console.log(chalk.green(`\n✅ Current theme: ${currentTheme}`));
	}
}

/**
 * Remove a theme
 */
async function removeTheme(themeService: ThemeService, themeName?: string): Promise<void> {
	if (!themeName) {
		const themes = themeService.listThemes();
		if (themes.length === 0) {
			console.log(chalk.yellow('⚠️  No themes found.'));
			return;
		}

		const { selectedTheme } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedTheme',
				message: 'Select a theme to remove:',
				choices: themes
			}
		]);

		themeName = selectedTheme;
	}

	const { confirm } = await inquirer.prompt([
		{
			type: 'confirm',
			name: 'confirm',
			message: `Are you sure you want to remove the theme '${themeName}'?`,
			default: false
		}
	]);

	if (!confirm) {
		console.log(chalk.yellow('❌ Theme removal cancelled.'));
		return;
	}

	await themeService.removeTheme(themeName);
	console.log(chalk.yellow('💡 You may need to restart your development server to see changes.'));
}

/**
 * Show current theme
 */
async function showCurrentTheme(themeService: ThemeService): Promise<void> {
	const currentTheme = themeService.getCurrentTheme();

	if (currentTheme) {
		console.log(chalk.green(`✅ Current theme: ${currentTheme}`));
	} else {
		console.log(chalk.yellow('⚠️  No theme is currently applied.'));
		console.log(chalk.cyan('Create a theme with "webkit theme create" or apply one with "webkit theme apply"'));
	}
}