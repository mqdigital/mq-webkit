import chalk from 'chalk';
import inquirer from 'inquirer';
import { ModuleService } from '../../services/module-service.js';

/**
 * Module management command
 */
export async function module(action: string, moduleName?: string, options: any = {}) {
	const moduleService = new ModuleService();

	try {
		switch (action.toLowerCase()) {
			case 'install':
			case 'add':
				await installModule(moduleService, moduleName, options);
				break;

			case 'uninstall':
			case 'remove':
				await uninstallModule(moduleService, moduleName, options);
				break;

			case 'list':
				await listModules(moduleService);
				break;

			case 'info':
				await showModuleInfo(moduleService, moduleName);
				break;

			case 'installed':
				await listInstalledModules(moduleService);
				break;

			default:
				console.error(chalk.red(`❌ Unknown module action: ${action}`));
				console.log(chalk.cyan('Available actions: install, uninstall, list, info, installed'));
				process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}

/**
 * Install a module
 */
async function installModule(moduleService: ModuleService, moduleName?: string, options: any = {}): Promise<void> {
	if (!moduleName) {
		const modules = moduleService.getModules();
		if (modules.length === 0) {
			console.log(chalk.yellow('⚠️  No modules available.'));
			return;
		}

		const { selectedModule } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedModule',
				message: 'Select a module to install:',
				choices: modules.map(m => ({
					name: `${m.name} - ${m.description}`,
					value: m.name
				}))
			}
		]);

		moduleName = selectedModule;
	}

	const module = moduleService.getModule(moduleName);
	if (!module) {
		console.error(chalk.red(`❌ Module '${moduleName}' not found`));
		return;
	}

	console.log(chalk.blue(`📦 Installing ${module.name}...`));
	console.log(chalk.cyan(`📋 Description: ${module.description}`));
	console.log(chalk.cyan(`🔧 Features: ${module.features.join(', ')}`));

	const { confirm } = await inquirer.prompt([
		{
			type: 'confirm',
			name: 'confirm',
			message: `Do you want to install ${module.name}?`,
			default: true
		}
	]);

	if (!confirm) {
		console.log(chalk.yellow('❌ Module installation cancelled.'));
		return;
	}

	await moduleService.install(moduleName, options);

	console.log(chalk.green(`🎉 ${module.name} installed successfully!`));
	console.log(chalk.cyan(`📁 Routes created: ${module.routes.join(', ')}`));
	console.log(chalk.yellow('💡 You may need to restart your development server to see changes.'));
}

/**
 * Uninstall a module
 */
async function uninstallModule(moduleService: ModuleService, moduleName?: string, options: any = {}): Promise<void> {
	if (!moduleName) {
		const installed = moduleService.listInstalled();
		if (installed.length === 0) {
			console.log(chalk.yellow('⚠️  No modules are currently installed.'));
			return;
		}

		const { selectedModule } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedModule',
				message: 'Select a module to uninstall:',
				choices: installed.map(name => {
					const module = moduleService.getModule(name);
					return {
						name: module ? `${module.name} - ${module.description}` : name,
						value: name
					};
				})
			}
		]);

		moduleName = selectedModule;
	}

	await moduleService.uninstall(moduleName, options);

	const module = moduleService.getModule(moduleName);
	if (module) {
		console.log(chalk.green(`🗑️  ${module.name} uninstalled successfully!`));
	} else {
		console.log(chalk.green(`🗑️  Module '${moduleName}' uninstalled successfully!`));
	}
}

/**
 * List available modules
 */
async function listModules(moduleService: ModuleService): Promise<void> {
	const modules = moduleService.getModules();
	const installed = moduleService.listInstalled();

	console.log(chalk.blue('📦 Available Modules'));
	console.log(chalk.cyan('=================='));

	if (modules.length === 0) {
		console.log(chalk.yellow('⚠️  No modules available.'));
		return;
	}

	modules.forEach(module => {
		const isInstalled = installed.includes(module.name);
		const indicator = isInstalled ? chalk.green(' ✓ installed') : '';

		console.log(`\n${chalk.cyan(module.name)}${indicator}`);
		console.log(`  ${chalk.gray(module.description)}`);
		console.log(`  Features: ${module.features.join(', ')}`);
		console.log(`  Routes: ${module.routes.join(', ')}`);
	});

	console.log(chalk.yellow('\n💡 Use "webkit module install <name>" to install a module'));
}

/**
 * Show module information
 */
async function showModuleInfo(moduleService: ModuleService, moduleName?: string): Promise<void> {
	if (!moduleName) {
		const modules = moduleService.getModules();
		if (modules.length === 0) {
			console.log(chalk.yellow('⚠️  No modules available.'));
			return;
		}

		const { selectedModule } = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedModule',
				message: 'Select a module to view:',
				choices: modules.map(m => ({
					name: `${m.name} - ${m.description}`,
					value: m.name
				}))
			}
		]);

		moduleName = selectedModule;
	}

	const module = moduleService.getModule(moduleName);
	if (!module) {
		console.error(chalk.red(`❌ Module '${moduleName}' not found`));
		return;
	}

	const isInstalled = moduleService.listInstalled().includes(moduleName);

	console.log(chalk.blue(`📦 ${module.name}`));
	console.log(chalk.cyan('================'));
	console.log(`${chalk.green('Version:')} ${module.version}`);
	console.log(`${chalk.green('Type:')} ${module.type}`);
	console.log(`${chalk.green('Installed:')} ${isInstalled ? chalk.green('Yes') : chalk.yellow('No')}`);
	console.log(`\n${chalk.green('Description:')} ${module.description}`);
	console.log(`\n${chalk.green('Features:')} ${module.features.join(', ')}`);
	console.log(`\n${chalk.green('Routes:')} ${module.routes.join(', ')}`);
	console.log(`\n${chalk.green('Files:')} ${module.files.length} files will be created`);

	if (module.dependencies.length > 0) {
		console.log(`\n${chalk.green('Dependencies:')} ${module.dependencies.join(', ')}`);
	}
}

/**
 * List installed modules
 */
async function listInstalledModules(moduleService: ModuleService): Promise<void> {
	const installed = moduleService.listInstalled();

	console.log(chalk.blue('📦 Installed Modules'));
	console.log(chalk.cyan('==================='));

	if (installed.length === 0) {
		console.log(chalk.yellow('⚠️  No modules are currently installed.'));
		console.log(chalk.cyan('Use "webkit module install <name>" to install a module.'));
		return;
	}

	installed.forEach(moduleName => {
		const module = moduleService.getModule(moduleName);
		if (module) {
			console.log(`\n${chalk.green(module.name)}`);
			console.log(`  ${chalk.gray(module.description)}`);
			console.log(`  Routes: ${module.routes.join(', ')}`);
		} else {
			console.log(`\n${chalk.green(moduleName)}`);
			console.log(`  ${chalk.gray('Module configuration not found')}`);
		}
	});

	console.log(chalk.yellow('\n💡 Use "webkit module uninstall <name>" to remove a module.'));
}