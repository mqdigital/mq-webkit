import inquirer from 'inquirer';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BaseCommand, CommandOptions } from '../base-command.js';

export interface UninstallOptions extends CommandOptions {
	force?: boolean;
	clean?: boolean;
	keepConfig?: boolean;
	backup?: boolean;
	components?: string;
	modules?: string;
}

export class UninstallCommand extends BaseCommand {
	async execute(options: UninstallOptions): Promise<void> {
		const projectRoot = this.context.projectRoot;

		this.info('🗑️ WebKit Uninstall Utility');

		// Check what we're uninstalling
		const { targetType } = await inquirer.prompt([
			{
				type: 'list',
				name: 'targetType',
				message: 'What would you like to uninstall?',
				choices: [
					{ name: 'Remove WebKit CLI globally', value: 'cli' },
					{ name: 'Remove WebKit from current project', value: 'project' },
					{ name: 'Remove specific components', value: 'components' },
					{ name: 'Remove specific modules', value: 'modules' },
					{ name: 'Completely reset project', value: 'reset' }
				]
			}
		]);

		switch (targetType) {
			case 'cli':
				await this.uninstallCLI(options);
				break;
			case 'project':
				await this.uninstallFromProject(options);
				break;
			case 'components':
				await this.uninstallComponents(options);
				break;
			case 'modules':
				await this.uninstallModules(options);
				break;
			case 'reset':
				await this.resetProject(options);
				break;
		}
	}

	private async uninstallCLI(options: UninstallOptions): Promise<void> {
		this.info('🔧 Uninstalling WebKit CLI...');

		// Show what will be removed
		this.warn('This will remove:');
		this.warn('  • WebKit CLI from your system');
		this.warn('  • Global WebKit configuration');
		this.warn('  • Cached templates and modules');

		if (!options.force) {
			const { confirm } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'confirm',
					message: 'Are you sure you want to uninstall WebKit CLI?',
					default: false
				}
			]);

			if (!confirm) {
				this.info('CLI uninstall cancelled.');
				return;
			}
		}

		this.step(1, 3, 'Removing CLI package...');

		try {
			// Try different package managers
			const packageManagers = ['bun', 'npm', 'yarn', 'pnpm'];
			let uninstalled = false;

			for (const pm of packageManagers) {
				try {
					const { execSync } = await import('node:child_process');
					execSync(`${pm} remove -g @webkit/cli`, { stdio: 'ignore' });
					this.info(`Removed using ${pm}`);
					uninstalled = true;
					break;
				} catch {
					// Try next package manager
				}
			}

			if (!uninstalled) {
				throw new Error('Could not uninstall CLI. Please remove manually using your package manager.');
			}

			this.step(2, 3, 'Cleaning up configuration...');

			// Remove global config
			const configPaths = [
				join(process.cwd(), '.config', 'webkit'),
				join(process.env.HOME || '', '.config', 'webkit'),
				join(process.env.APPDATA || '', 'webkit')
			];

			const { deletePath } = await import('../../utils/filesystem.js');
			for (const configPath of configPaths) {
				if (existsSync(configPath)) {
					deletePath(configPath);
				}
			}

			this.step(3, 3, 'Cleaning cache...');

			// Remove cache
			const cachePaths = [
				join(process.env.HOME || '', '.cache', 'webkit'),
				join(process.env.TEMP || '', 'webkit')
			];

			for (const cachePath of cachePaths) {
				if (existsSync(cachePath)) {
					deletePath(cachePath);
				}
			}

			this.success('✅ WebKit CLI uninstalled successfully!');
			this.info('Thank you for using WebKit!');

		} catch (error) {
			throw new Error(`Failed to uninstall CLI: ${error}`);
		}
	}

	private async uninstallFromProject(options: UninstallOptions): Promise<void> {
		this.validateProject();

		this.info('🏗️ Removing WebKit from project...');

		// Show what will be removed
		this.warn('This will remove:');
		this.warn('  • WebKit dependencies from package.json');
		this.warn('  • WebKit configuration files');
		this.warn('  • Generated WebKit files (unless --keep-config is used)');

		if (!options.force) {
			const { confirm } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'confirm',
					message: 'Are you sure you want to remove WebKit from this project?',
					default: false
				}
			]);

			if (!confirm) {
				this.info('Project uninstall cancelled.');
				return;
			}
		}

		const projectRoot = this.context.projectRoot;
		const packageJsonPath = join(projectRoot, 'package.json');

		if (!existsSync(packageJsonPath)) {
			throw new Error('package.json not found in current directory');
		}

		const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));

		this.step(1, 4, 'Removing WebKit dependencies...');

		// Remove WebKit dependencies
		const webkitDeps = [
			'@webkit/cli',
			'webkit',
			'@sveltejs/kit',
			'svelte',
			'tailwindcss',
			'daisyui',
			'postcss',
			'autoprefixer'
		];

		let modified = false;

		// Remove from dependencies
		if (packageJson.dependencies) {
			for (const dep of webkitDeps) {
				if (packageJson.dependencies[dep]) {
					delete packageJson.dependencies[dep];
					modified = true;
				}
			}
		}

		// Remove from devDependencies
		if (packageJson.devDependencies) {
			for (const dep of webkitDeps) {
				if (packageJson.devDependencies[dep]) {
					delete packageJson.devDependencies[dep];
					modified = true;
				}
			}
		}

		// Remove WebKit scripts
		if (packageJson.scripts) {
			const webkitScripts = [
				'dev', 'build', 'preview', 'check', 'test', 'lint',
				'format', 'typecheck', 'webkit', 'deploy'
			];

			for (const script of webkitScripts) {
				if (packageJson.scripts[script]) {
					delete packageJson.scripts[script];
					modified = true;
				}
			}
		}

		if (modified) {
			writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
		}

		this.step(2, 4, 'Removing configuration files...');

		// Remove config files unless keeping them
		if (!options.keepConfig) {
			const configFiles = [
				'svelte.config.js',
				'tailwind.config.js',
				'postcss.config.js',
				'vite.config.js',
				'tsconfig.json',
				'.eslintrc.js',
				'.prettierrc',
				'webkit.config.js'
			];

			const { deletePath } = await import('../../utils/filesystem.js');
			for (const file of configFiles) {
				const filePath = join(projectRoot, file);
				if (existsSync(filePath)) {
					deletePath(filePath);
				}
			}
		}

		this.step(3, 4, 'Removing generated files...');

		// Remove generated directories
		const generatedDirs = [
			'src/lib/components',
			'src/lib/utils',
			'src/routes',
			'src/content',
			'.svelte-kit',
			'build',
			'dist'
		];

		for (const dir of generatedDirs) {
			const dirPath = join(projectRoot, dir);
			if (existsSync(dirPath)) {
				const { deletePath } = await import('../../utils/filesystem.js');
				deletePath(dirPath);
			}
		}

		this.step(4, 4, 'Finalizing cleanup...');

		// Remove node_modules if requested
		if (options.clean) {
			const nodeModulesPath = join(projectRoot, 'node_modules');
			if (existsSync(nodeModulesPath)) {
				const { deletePath } = await import('../../utils/filesystem.js');
				deletePath(nodeModulesPath);
			}
		}

		this.success('✅ WebKit removed from project successfully!');
		this.info('📋 Next steps:');
		this.info('  • Review and manually remove any remaining WebKit-specific files');
		this.info('  • Run your package manager to install remaining dependencies');
	}

	private async uninstallComponents(options: UninstallOptions): Promise<void> {
		this.validateProject();

		this.info('🧩 Removing components...');

		// Get components to remove
		let componentsToRemove = options.components?.split(',').map(c => c.trim()) || [];

		if (componentsToRemove.length === 0) {
			// List available components
			const availableComponents = await this.getAvailableComponents();
			if (availableComponents.length === 0) {
				this.info('No components found in this project');
				return;
			}

			const { selectedComponents } = await inquirer.prompt([
				{
					type: 'checkbox',
					name: 'selectedComponents',
					message: 'Which components would you like to remove?',
					choices: availableComponents
				}
			]);

			componentsToRemove = selectedComponents;
		}

		if (componentsToRemove.length === 0) {
			this.info('No components selected for removal');
			return;
		}

		this.info(`Removing components: ${componentsToRemove.join(', ')}`);

		// Use the component service to remove components
		const { Component } = await import('./component.js');
		const componentService = new Component();

		for (const component of componentsToRemove) {
			try {
				await componentService.execute(
					{ ...options, force: options.force || false },
					'remove',
					component
				);
			} catch (error) {
				this.error(`Failed to remove component ${component}: ${error}`);
			}
		}

		this.success('✅ Components removed successfully!');
	}

	private async uninstallModules(options: UninstallOptions): Promise<void> {
		this.validateProject();

		this.info('📦 Removing modules...');

		// Get modules to remove
		let modulesToRemove = options.modules?.split(',').map(m => m.trim()) || [];

		if (modulesToRemove.length === 0) {
			// Use module command to list installed modules
			const { ModuleCommand } = await import('./module-enhanced.js');
			const moduleCommand = new ModuleCommand();

			// Get list of installed modules
			const installedModules = await this.getInstalledModules();
			if (installedModules.length === 0) {
				this.info('No modules found in this project');
				return;
			}

			const { selectedModules } = await inquirer.prompt([
				{
					type: 'checkbox',
					name: 'selectedModules',
					message: 'Which modules would you like to remove?',
					choices: installedModules.map(m => ({ name: m, value: m }))
				}
			]);

			modulesToRemove = selectedModules;
		}

		if (modulesToRemove.length === 0) {
			this.info('No modules selected for removal');
			return;
		}

		this.info(`Removing modules: ${modulesToRemove.join(', ')}`);

		// Use the module service to remove modules
		const { ModuleCommand } = await import('./module-enhanced.js');
		const moduleCommand = new ModuleCommand();

		for (const module of modulesToRemove) {
			try {
				await moduleCommand.run(
					{ ...options, force: options.force || false },
					'uninstall',
					module
				);
			} catch (error) {
				this.error(`Failed to remove module ${module}: ${error}`);
			}
		}

		this.success('✅ Modules removed successfully!');
	}

	private async resetProject(options: UninstallOptions): Promise<void> {
		this.validateProject();

		this.info('🔄 Resetting project...');

		this.warn('⚠️  WARNING: This will remove ALL WebKit-generated files and configurations!');
		this.warn('  • All components will be removed');
		this.warn('  • All modules will be removed');
		this.warn('  • All configuration files will be removed');
		this.warn('  • All generated content will be removed');
		this.warn('  • Only your source code and package.json will remain (modified)');

		if (!options.force) {
			const { confirm } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'confirm',
					message: 'Are you absolutely sure you want to reset this project?',
					default: false
				}
			]);

			if (!confirm) {
				this.info('Project reset cancelled.');
				return;
			}
		}

		// Create backup if requested
		if (options.backup) {
			this.step(0, 4, 'Creating backup...');
			await this.createBackup();
		}

		// Remove WebKit from project completely
		await this.uninstallFromProject({ ...options, force: true, clean: true });

		this.success('✅ Project reset successfully!');
		this.info('Your project has been reset to a clean state.');
	}

	private async getAvailableComponents(): Promise<string[]> {
		// Scan for components in the project
		const componentsDir = join(this.context.projectRoot, 'src', 'lib', 'components');
		const { existsSync, readdirSync } = await import('node:fs');
		const { join } = await import('node:path');

		if (!existsSync(componentsDir)) {
			return [];
		}

		try {
			const items = readdirSync(componentsDir);
			return items.filter(item => {
				const itemPath = join(componentsDir, item);
				return existsSync(itemPath) && !item.startsWith('.');
			});
		} catch {
			return [];
		}
	}

	private async getInstalledModules(): Promise<string[]> {
		// This would query the module service for installed modules
		return ['blog', 'contact', 'projects', 'gallery']; // Placeholder
	}

	private async createBackup(): Promise<void> {
		const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
		const backupName = `webkit-backup-${timestamp}`;
		const backupPath = join(this.context.projectRoot, '..', backupName);

		this.info(`Creating backup at: ${backupPath}`);

		const { copy } = await import('../../utils/filesystem.js');
		await copy(this.context.projectRoot, backupPath, { recursive: true });

		this.success(`Backup created: ${backupPath}`);
	}
}

/**
 * Legacy function for backward compatibility
 */
export async function uninstall(options: UninstallOptions = {}): Promise<void> {
	const command = new UninstallCommand();
	await command.run(options);
}