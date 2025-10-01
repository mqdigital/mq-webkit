import chalk from 'chalk';
import { Command } from 'commander';
import { TemplateService } from '../../services/template-service.ts';

/**
 * Manage project templates
 * @param action Action to perform (list, info, create)
 * @param templateName Template name
 * @param options Command options
 */
export async function template(action?: string, templateName?: string, options: any = {}) {
	const templateService = new TemplateService();

	// If no action provided, show interactive menu
	if (!action) {
		const program = new Command('template')
			.description('Manage project templates')
			.summary('Manage project templates')
			.allowUnknownOption(false);

		program
			.command('list')
			.description('List available templates')
			.action(async () => {
				try {
					const templates = templateService.getTemplatesWithNames();
					console.log(chalk.blue('📋 Available templates:'));
					console.log('');

					templates.forEach(({name, template}) => {
						console.log(chalk.cyan(`  • ${name} (${template.name})`));
						console.log(chalk.gray(`     ${template.description}`));
						console.log(chalk.gray(`     ID: ${template.id}`));
						console.log(chalk.gray(`     Version: ${template.version}`));
						console.log(chalk.gray(`     Framework: ${template.framework}`));
						console.log(chalk.gray(`     Features: ${template.features.join(', ')}`));
						console.log('');
					});

					console.log(chalk.blue('Usage:'));
					console.log(chalk.gray('  webkit init my-project --template <template-name>'));
					console.log(chalk.gray('  webkit template info <template-name>'));

				} catch (error) {
					console.error(chalk.red(`❌ Failed to list templates: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		program
			.command('info')
			.description('Show detailed information about a template')
			.argument('<template-name>', 'Name of the template')
			.action(async (templateId) => {
				try {
					const template = templateService.getTemplate(templateId);
					if (!template) {
						console.error(chalk.red(`❌ Template '${templateId}' not found`));
						process.exit(1);
					}

					console.log(chalk.blue(`📋 Template: ${template.name}`));
					console.log('');
					console.log(chalk.cyan(`ID: ${template.id}`));
					console.log(chalk.cyan(`Version: ${template.version}`));
					console.log(chalk.cyan(`Type: ${template.type}`));
					console.log(chalk.cyan(`Framework: ${template.framework}`));
					console.log('');
					console.log(chalk.cyan('Description:'));
					console.log(chalk.gray(`  ${template.description}`));
					console.log('');
					console.log(chalk.cyan('Features:'));
					template.features.forEach(feature => {
						console.log(chalk.gray(`  • ${feature}`));
					});
					console.log('');
					console.log(chalk.cyan('Dependencies:'));
					if (template.dependencies.production) {
						console.log(chalk.gray('  Production:'));
						template.dependencies.production.forEach(dep => {
							console.log(chalk.gray(`    - ${dep}`));
						});
					}
					if (template.dependencies.development) {
						console.log(chalk.gray('  Development:'));
						template.dependencies.development.forEach(dep => {
							console.log(chalk.gray(`    - ${dep}`));
						});
					}
					console.log('');
					console.log(chalk.cyan('Configuration:'));
					console.log(chalk.gray(`  Dev Server: ${template.devServer.host}:${template.devServer.port}`));
					console.log(chalk.gray(`  Build Output: ${template.build.outputDir}`));

				} catch (error) {
					console.error(chalk.red(`❌ Failed to show template info: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		program
			.command('create')
			.description('Create a new custom template')
			.argument('<template-name>', 'Name of the template to create')
			.option('-f, --from <project>', 'Create template from existing project')
			.action(async (templateId, options) => {
				try {
					console.log(chalk.yellow('⚠️  Template creation is not yet implemented'));
					console.log(chalk.cyan(`Template creation for '${templateId}' would start from project: ${options.from || 'current directory'}`));
					console.log(chalk.blue('This feature will allow you to:'));
					console.log(chalk.gray('  • Extract project structure as template'));
					console.log(chalk.gray('  • Define template metadata'));
					console.log(chalk.gray('  • Package template for distribution'));
					console.log(chalk.gray('  • Share template with team'));
				} catch (error) {
					console.error(chalk.red(`❌ Failed to create template: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		await program.parseAsync();
		return;
	}

	// Handle direct action calls (legacy interface)
	try {
		switch (action) {
			case 'list':
				const templates = templateService.getTemplates();
				console.log(chalk.blue('📋 Available templates:'));
				console.log('');
				templates.forEach(template => {
					console.log(chalk.cyan(`  📁 ${template.id}`));
					console.log(chalk.gray(`     ${template.name}`));
					console.log(chalk.gray(`     ${template.description}`));
					console.log('');
				});
				break;

			case 'info':
				if (!templateName) {
					console.error(chalk.red('❌ Template name is required for info action'));
					return;
				}
				const template = templateService.getTemplate(templateName);
				if (!template) {
					console.error(chalk.red(`❌ Template '${templateName}' not found`));
					return;
				}

				console.log(chalk.blue(`📋 Template: ${template.name}`));
				console.log('');
				console.log(chalk.cyan(`ID: ${template.id}`));
				console.log(chalk.cyan(`Version: ${template.version}`));
				console.log(chalk.cyan(`Type: ${template.type}`));
				console.log(chalk.cyan(`Framework: ${template.framework}`));
				console.log('');
				console.log(chalk.cyan('Description:'));
				console.log(chalk.gray(`  ${template.description}`));
				console.log('');
				console.log(chalk.cyan('Features:'));
				template.features.forEach(feature => {
					console.log(chalk.gray(`  • ${feature}`));
				});
				break;

			case 'create':
				console.log(chalk.yellow('⚠️  Template creation is not yet implemented'));
				console.log(chalk.cyan(`This would create a new template: ${templateName}`));
				break;

			default:
				console.error(chalk.red(`❌ Unknown template action: ${action}`));
				console.log(chalk.blue('Available actions: list, info, create'));
				process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`❌ Failed to ${action} template: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}