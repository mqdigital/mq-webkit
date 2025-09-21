import inquirer from 'inquirer';
import { BaseCommand, CommandOptions } from '../base-command.js';
import { ModuleService } from '../../services/module-service.js';

export interface ModuleOptions extends CommandOptions {
	force?: boolean;
	skipDependencies?: boolean;
}

export class ModuleCommand extends BaseCommand {
	private moduleService: ModuleService;

	constructor() {
		super();
		this.moduleService = new ModuleService();
	}

	async execute(options: ModuleOptions, action?: string, moduleName?: string): Promise<void> {
		if (!action) {
			this.error('Module action is required');
			this.info('Available actions: install, uninstall, list, info, installed');
			process.exit(1);
		}

		const normalizedAction = action.toLowerCase();

		switch (normalizedAction) {
			case 'install':
			case 'add':
				await this.installModule(moduleName, options);
				break;

			case 'uninstall':
			case 'remove':
				await this.uninstallModule(moduleName, options);
				break;

			case 'list':
				await this.listModules();
				break;

			case 'info':
				await this.showModuleInfo(moduleName);
				break;

			case 'installed':
				await this.listInstalledModules();
				break;

			default:
				this.error(`Unknown module action: ${action}`);
				this.info('Available actions: install, uninstall, list, info, installed');
				process.exit(1);
		}
	}

	private async installModule(moduleName?: string, options?: ModuleOptions): Promise<void> {
		this.validateProject();

		// Get module name if not provided
		const selectedModule = await this.getModuleName(moduleName);
		if (!selectedModule) {
			return;
		}

		this.info(`📦 Installing module: ${selectedModule}`);

		// Get module details
		const moduleConfig = this.moduleService.getModule(selectedModule);
		if (!moduleConfig) {
			this.error(`Module not found: ${selectedModule}`);
			return;
		}

		// Show module information
		this.info(`📋 Module: ${moduleConfig.name} v${moduleConfig.version}`);
		this.info(`📝 Description: ${moduleConfig.description}`);
		this.info(`🔧 Dependencies: ${moduleConfig.dependencies.join(', ') || 'None'}`);

		// Check if module is already installed
		if (this.moduleService.isModuleInstalled(selectedModule)) {
			if (options?.force) {
				this.warn(`Module ${selectedModule} is already installed. Reinstalling due to --force...`);
			} else {
				this.warn(`Module ${selectedModule} is already installed. Use --force to reinstall.`);
				return;
			}
		}

		// Install the module
		this.step(1, 3, 'Installing module files...');
		await this.moduleService.installModule(selectedModule, {
			force: options?.force || false,
			skipDependencies: options?.skipDependencies || false
		});

		this.step(2, 3, 'Configuring module...');
		await this.moduleService.configureModule(selectedModule);

		this.step(3, 3, 'Validating installation...');
		const validationResult = await this.moduleService.validateModuleInstallation(selectedModule);

		if (!validationResult.success) {
			this.error(`Module installation validation failed: ${validationResult.errors.join(', ')}`);
			this.warn('You may need to manually fix the issues or reinstall the module.');
			return;
		}

		this.success(`✅ Module ${selectedModule} installed successfully!`);

		// Show next steps
		if (moduleConfig.setupInstructions) {
			this.info('\n📋 Setup Instructions:');
			moduleConfig.setupInstructions.forEach(instruction => {
				this.info(`  • ${instruction}`);
			});
		}

		this.info(`\n🔧 Available commands for ${selectedModule}:`);
		moduleConfig.commands?.forEach(command => {
			this.info(`  webkit ${command}`);
		});
	}

	private async uninstallModule(moduleName?: string, options?: ModuleOptions): Promise<void> {
		this.validateProject();

		// Get module name if not provided
		const selectedModule = await this.getInstalledModuleName(moduleName);
		if (!selectedModule) {
			return;
		}

		this.info(`🗑️ Uninstalling module: ${selectedModule}`);

		// Check if module is installed
		if (!this.moduleService.isModuleInstalled(selectedModule)) {
			this.error(`Module ${selectedModule} is not installed`);
			return;
		}

		// Get module details
		const moduleConfig = this.moduleService.getModule(selectedModule);
		if (!moduleConfig) {
			this.error(`Module configuration not found: ${selectedModule}`);
			return;
		}

		// Confirm uninstallation
		if (!options?.force) {
			const { confirm } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'confirm',
					message: `Are you sure you want to uninstall the ${moduleConfig.name} module? This will remove all associated files and configurations.`,
					default: false
				}
			]);

			if (!confirm) {
				this.info('Module uninstallation cancelled.');
				return;
			}
		}

		// Uninstall the module
		this.step(1, 2, 'Removing module files...');
		await this.moduleService.uninstallModule(selectedModule);

		this.step(2, 2, 'Cleaning up configurations...');
		await this.moduleService.cleanupModule(selectedModule);

		this.success(`✅ Module ${selectedModule} uninstalled successfully!`);
	}

	private async listModules(): Promise<void> {
		const modules = this.moduleService.getAvailableModules();

		if (modules.length === 0) {
			this.info('No modules available');
			return;
		}

		this.info('📦 Available Modules:');
		this.info('');

		modules.forEach(module => {
			this.info(`${chalk.green(module.name)} (${chalk.gray(module.version)})`);
			this.info(`  ${chalk.cyan(module.description)}`);
			this.info(`  Type: ${module.type}`);
			this.info(`  Dependencies: ${module.dependencies.join(', ') || 'None'}`);
			this.info('');
		});
	}

	private async showModuleInfo(moduleName?: string): Promise<void> {
		if (!moduleName) {
			this.error('Module name is required');
			return;
		}

		const moduleConfig = this.moduleService.getModule(moduleName);
		if (!moduleConfig) {
			this.error(`Module not found: ${moduleName}`);
			return;
		}

		this.info(`📋 Module Information:`);
		this.info(`Name: ${chalk.green(moduleConfig.name)}`);
		this.info(`Version: ${chalk.gray(moduleConfig.version)}`);
		this.info(`Type: ${moduleConfig.type}`);
		this.info(`Description: ${moduleConfig.description}`);
		this.info(`Dependencies: ${moduleConfig.dependencies.join(', ') || 'None'}`);
		this.info(`Features: ${moduleConfig.features.join(', ') || 'None'}`);

		if (moduleConfig.setupInstructions) {
			this.info('\nSetup Instructions:');
			moduleConfig.setupInstructions.forEach(instruction => {
				this.info(`  • ${instruction}`);
			});
		}

		if (moduleConfig.commands) {
			this.info('\nAvailable Commands:');
			moduleConfig.commands.forEach(command => {
				this.info(`  • webkit ${command}`);
			});
		}

		const isInstalled = this.moduleService.isModuleInstalled(moduleName);
		this.info(`\nStatus: ${isInstalled ? chalk.green('Installed') : chalk.yellow('Not Installed')}`);
	}

	private async listInstalledModules(): Promise<void> {
		this.validateProject();

		const installedModules = this.moduleService.getInstalledModules();

		if (installedModules.length === 0) {
			this.info('No modules installed in this project');
			return;
		}

		this.info('📦 Installed Modules:');
		this.info('');

		installedModules.forEach(moduleName => {
			const moduleConfig = this.moduleService.getModule(moduleName);
			if (moduleConfig) {
				this.info(`${chalk.green(moduleConfig.name)} (${chalk.gray(moduleConfig.version)})`);
				this.info(`  ${chalk.cyan(moduleConfig.description)}`);
				this.info(`  Type: ${moduleConfig.type}`);
				this.info('');
			} else {
				this.info(`${chalk.yellow(moduleName)} (Configuration not found)`);
			}
		});
	}

	private async getModuleName(moduleName?: string): Promise<string | undefined> {
		if (moduleName) {
			return moduleName;
		}

		const modules = this.moduleService.getAvailableModules();
		if (modules.length === 0) {
			this.error('No modules available');
			return undefined;
		}

		const choices = modules.map(module => ({
			name: `${module.name} - ${module.description}`,
			value: module.name
		}));

		const { selectedModule } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedModule',
				message: 'Which module would you like to install?',
				choices
			}
		]);

		return selectedModule;
	}

	private async getInstalledModuleName(moduleName?: string): Promise<string | undefined> {
		if (moduleName) {
			return moduleName;
		}

		const installedModules = this.moduleService.getInstalledModules();
		if (installedModules.length === 0) {
			this.error('No modules installed in this project');
			return undefined;
		}

		const choices = installedModules.map(name => {
			const moduleConfig = this.moduleService.getModule(name);
			return {
				name: moduleConfig ? `${moduleConfig.name} - ${moduleConfig.description}` : name,
				value: name
			};
		});

		const { selectedModule } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedModule',
				message: 'Which module would you like to uninstall?',
				choices
			}
		]);

		return selectedModule;
	}
}

/**
 * Legacy function for backward compatibility
 */
export async function module(action: string, moduleName?: string, options: ModuleOptions = {}): Promise<void> {
	const command = new ModuleCommand();
	await command.run(options, action, moduleName);
}