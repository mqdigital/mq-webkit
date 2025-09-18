#!/usr/bin/env node

import { Command } from 'commander';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Get package.json for version info
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
let packageJson;

try {
	// Try to read from development location first
	packageJson = JSON.parse(
		readFileSync(join(__dirname, '..', '..', 'package.json'), 'utf-8')
	);
} catch (error) {
	// Fallback to built location
	try {
		packageJson = JSON.parse(
			readFileSync(join(__dirname, 'package.json'), 'utf-8')
		);
	} catch (error2) {
		// Final fallback - use hardcoded version
		packageJson = { version: '1.0.0' };
	}
}

// Create CLI program
const program = new Command();

// Configure CLI
program
	.name('webkit')
	.description('WebKit CLI - Build standardized client websites with SvelteKit, Daisy UI, and Payload CMS')
	.version(packageJson.version, '-v, --version', 'Display version number')
	.helpOption('-h, --help', 'Display help for command');

// Global options
program
	.option('-d, --debug', 'Enable debug mode')
	.option('--verbose', 'Enable verbose output')
	.option('-q, --quiet', 'Suppress output except errors')
	.option('--no-color', 'Disable colored output');

// Configure command
program
	.command('init')
	.description('Initialize a new WebKit project')
	.argument('[project-name]', 'Name of the project to create')
	.option('-t, --template <template>', 'Project template to use', 'base')
	.option('-d, --dir <directory>', 'Target directory', '.')
	.option('--skip-install', 'Skip dependency installation')
	.option('--skip-git', 'Skip git initialization')
	.action(async (projectName, options) => {
		const { init } = await import('./commands/init.ts');
		await init(projectName, options);
	});

// Template command
program
	.command('template')
	.description('Manage project templates')
	.argument('<action>', 'Action to perform (list, info, create)')
	.argument('[template-name]', 'Template name')
	.option('--output <file>', 'Output file for template info')
	.action(async (action, templateName, options) => {
		const { template } = await import('./commands/template.ts');
		await template(action, templateName, options);
	});

// Theme management command
program
	.command('theme')
	.description('Manage website themes using DaisyUI')
	.argument('<action>', 'Action to perform (create, apply, list, remove, current)')
	.argument('[theme-name]', 'Theme name')
	.action(async (action, themeName, options) => {
		const { theme } = await import('./commands/theme.ts');
		await theme(action, themeName, options);
	});

// Module management command
program
	.command('module')
	.description('Manage functionality modules (blog, contact, projects, etc.)')
	.argument('<action>', 'Action to perform (install, uninstall, list, info, installed)')
	.argument('[module-name]', 'Module name')
	.option('-f, --force', 'Force operation')
	.option('--skip-dependencies', 'Skip installing dependencies')
	.action(async (action, moduleName, options) => {
		const { module } = await import('./commands/module.ts');
		await module(action, moduleName, options);
	});

// Component management commands
program
	.command('component')
	.description('Manage project components')
	.argument('<action>', 'Action to perform (list, add, update, remove, info)')
	.argument('[component-name]', 'Component name')
	.option('-t, --template <template>', 'Component template to use')
	.option('-f, --force', 'Overwrite existing component')
	.option('--no-install', 'Skip dependency installation')
	.option('--dry-run', 'Show what would be done without making changes')
	.option('--preserve-customizations', 'Preserve component customizations')
	.option('--clean-deps', 'Remove unused dependencies')
	.option('-v, --to-version <version>', 'Target version')
	.action(async (action, componentName, options) => {
		const { component } = await import('./commands/component.ts');
		await component(action, componentName, options);
	});

// Legacy commands for backward compatibility
program
	.command('add')
	.description('Add components to the project (legacy - use "component add" instead)')
	.argument('[component-type]', 'Type of component to add')
	.argument('[component-name]', 'Name of the component')
	.option('-t, --template <template>', 'Component template to use')
	.option('-f, --force', 'Overwrite existing component')
	.option('--no-install', 'Skip dependency installation')
	.allowUnknownOption(true)
	.action(async (componentType, componentName, options) => {
		const { component } = await import('./commands/component.ts');
		await component('add', componentName || componentType, options);
	});

program
	.command('update')
	.description('Update components in the project (legacy - use "component update" instead)')
	.argument('[component-name]', 'Name of component to update (or "all" for all components)')
	.option('-t, --to-version <version>', 'Target version')
	.option('--dry-run', 'Show what would be updated without making changes')
	.option('--preserve-customizations', 'Preserve component customizations')
	.action(async (componentName, options) => {
		const { component } = await import('./commands/component.ts');
		await component('update', componentName, options);
	});

program
	.command('remove')
	.description('Remove components from the project (legacy - use "component remove" instead)')
	.argument('<component-name>', 'Name of component to remove')
	.option('-f, --force', 'Remove without confirmation')
	.option('--clean-deps', 'Remove unused dependencies')
	.action(async (componentName, options) => {
		const { component } = await import('./commands/component.ts');
		await component('remove', componentName, options);
	});

// Development commands
program
	.command('dev')
	.description('Start development server')
	.option('-p, --port <port>', 'Port to run dev server on', '3000')
	.option('-h, --host <host>', 'Host to bind to', 'localhost')
	.option('--open', 'Open browser automatically')
	.action(async (options) => {
		const { dev } = await import('./commands/dev.ts');
		await dev(options);
	});

program
	.command('build')
	.description('Build the application')
	.option('--force', 'Build even if type checking or linting fails')
	.option('--optimize', 'Optimize the build')
	.option('--analyze', 'Analyze build output')
	.action(async (options) => {
		const { build } = await import('./commands/build.ts');
		await build(options);
	});

program
	.command('deploy')
	.description('Deploy the project')
	.argument('[environment]', 'Target environment', 'production')
	.option('--dry-run', 'Show what would be deployed')
	.option('--no-build', 'Skip build step')
	.action(async (environment, options) => {
		const { deploy } = await import('./commands/deploy.ts');
		await deploy(environment, options);
	});

// Dependency management commands
program
	.command('deps')
	.description('Manage project dependencies')
	.argument('[action]', 'Action to perform (list, add, remove, update, check)')
	.argument('[package-name]', 'Package name')
	.option('-p, --production', 'Show only production dependencies')
	.option('-d, --development', 'Show only development dependencies')
	.option('-D, --dev', 'Add as development dependency')
	.option('-f, --force', 'Force operation')
	.option('--latest', 'Update to latest version')
	.option('--dry-run', 'Show what would be done')
	.option('--fix', 'Automatically fix vulnerabilities')
	.action(async (action, packageName, options) => {
		const { deps } = await import('./commands/deps.ts');
		await deps(action, packageName, options);
	});

// Code quality commands
program
	.command('format')
	.description('Format code using ultracite')
	.argument('[path]', 'Path to format (default: current directory)')
	.option('--check', 'Check formatting without making changes')
	.option('--write', 'Write formatted files back to disk')
	.action(async (path, options) => {
		const { format } = await import('./commands/format.ts');
		await format(path || '.', options);
	});

program
	.command('lint')
	.description('Lint code using ultracite')
	.argument('[path]', 'Path to lint (default: current directory)')
	.option('--fix', 'Automatically fix fixable issues')
	.option('--max-warnings <number>', 'Maximum number of warnings allowed', '0')
	.action(async (path, options) => {
		const { lint } = await import('./commands/lint.ts');
		await lint(path || '.', options);
	});

// Component upgrade command
program
	.command('upgrade')
	.description('Upgrade components with customization preservation')
	.argument('[component-name]', 'Name of component to upgrade (or "all")')
	.option('-t, --to-version <version>', 'Target version')
	.option('--dry-run', 'Show what would be upgraded')
	.option('--backup', 'Create backup before upgrading')
	.action(async (componentName, options) => {
		const { upgrade } = await import('./commands/upgrade.ts');
		await upgrade(componentName, options);
	});

// Additional basic commands
program
	.command('test')
	.description('Run tests')
	.option('-w, --watch', 'Watch mode')
	.option('--coverage', 'Generate coverage report')
	.option('--reporter <reporter>', 'Test reporter', 'spec')
	.action(async (options) => {
		const { test } = await import('./commands/test.ts');
		await test(options);
	});

program
	.command('preview')
	.description('Preview build locally')
	.option('-p, --port <port>', 'Port to run preview server on', '4173')
	.option('-h, --host <host>', 'Host to bind to', 'localhost')
	.option('--open', 'Open browser automatically')
	.action(async (options) => {
		const { preview } = await import('./commands/preview.ts');
		await preview(options);
	});

program
	.command('clean')
	.description('Clean build artifacts and cache')
	.option('--all', 'Clean all including node_modules and cache')
	.option('--cache', 'Clean only cache')
	.option('--build', 'Clean only build artifacts')
	.action(async (options) => {
		const { clean } = await import('./commands/clean.ts');
		await clean(options);
	});

program
	.command('install')
	.description('Install project dependencies')
	.option('--frozen-lockfile', 'Install using exact lockfile')
	.option('--pure-lockfile', 'Don\'t generate a lockfile')
	.option('--no-save', 'Don\'t save to package.json')
	.action(async (options) => {
		const { install } = await import('./commands/install.ts');
		await install(options);
	});

// Global error handling
program.exitOverride((err) => {
	// Suppress help and version display errors (they're expected)
	if (err.code === 'commander.helpDisplayed' || err.code === 'commander.version') {
		process.exit(err.exitCode || 0);
	}
	throw err;
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
	console.error('Unhandled Rejection at:', promise, 'reason:', reason);
	process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
	console.error('Uncaught Exception:', error);
	process.exit(1);
});

// Parse command line arguments
program.parse();

// Export for testing
export { program };