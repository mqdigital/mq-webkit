#!/usr/bin/env node

import chalk from 'chalk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { TemplateService } from '../../services/template-service.js';
import { ConfigurationService } from '../../services/config-service.js';
import { DaisyUIService } from '../../services/daisyui-service.js';
import { HealthService } from '../../services/health-service.js';

/**
 * Simple test version of init command to debug the issue
 */
export async function initTest(projectName?: string, options: any = {}) {
	console.log(chalk.blue('🚀 Initializing WebKit project...'));
	console.log(chalk.cyan(`📁 Project: ${projectName}`));
	console.log(chalk.cyan(`📋 Template: ${options.template}`));
	console.log(chalk.cyan(`📍 Target: ${join(process.cwd(), options.dir || '.', projectName || 'test')}`));

	// Test TemplateService
	console.log(chalk.yellow('🔍 Testing TemplateService...'));
	try {
		const templateService = new TemplateService();
		const templates = templateService.getTemplates();
		console.log(chalk.green(`✅ TemplateService loaded ${templates.length} templates`));
	} catch (error) {
		console.log(chalk.red(`❌ TemplateService failed: ${error}`));
	}

	// Test ConfigurationService
	console.log(chalk.yellow('🔍 Testing ConfigurationService...'));
	try {
		const configService = new ConfigurationService();
		const config = configService.createProjectConfig({
			projectName: projectName || 'test',
			template: options.template,
			theme: options.theme,
			port: 3000
		});
		console.log(chalk.green(`✅ ConfigurationService created config for ${config.projectName}`));
	} catch (error) {
		console.log(chalk.red(`❌ ConfigurationService failed: ${error}`));
	}

	// Test DaisyUIService
	console.log(chalk.yellow('🔍 Testing DaisyUIService...'));
	try {
		const configService = new ConfigurationService();
		const daisyUIService = new DaisyUIService(configService);
		const daisyUIConfig = await daisyUIService.generateConfiguration({
			projectName: projectName || 'test',
			template: options.template,
			theme: options.theme,
			port: 3000
		});
		console.log(chalk.green(`✅ DaisyUIService generated config with theme ${daisyUIConfig.theme}`));
	} catch (error) {
		console.log(chalk.red(`❌ DaisyUIService failed: ${error}`));
	}

	// Test HealthService
	console.log(chalk.yellow('🔍 Testing HealthService...'));
	try {
		const configService = new ConfigurationService();
		const daisyUIService = new DaisyUIService(configService);
		const healthService = new HealthService(configService, daisyUIService);
		const health = await healthService.checkDaisyUIHealth({
			projectName: projectName || 'test',
			template: options.template,
			theme: options.theme,
			port: 3000
		});
		console.log(chalk.green(`✅ HealthService check completed with score ${health.score}`));
	} catch (error) {
		console.log(chalk.red(`❌ HealthService failed: ${error}`));
	}

	// Test templateService.initializeProject
	console.log(chalk.yellow('🔍 Testing templateService.initializeProject...'));
	try {
		const templateService = new TemplateService();
		await templateService.initializeProject(
			projectName || 'test',
			options.template,
			{
				projectName: projectName || 'test',
				template: options.template,
				theme: options.theme,
				port: 3000,
				targetDir: '.',
				skipInstall: true,
				skipGit: true,
				force: true
			}
		);
		console.log(chalk.green(`✅ templateService.initializeProject completed successfully`));
	} catch (error) {
		console.log(chalk.red(`❌ templateService.initializeProject failed: ${error}`));
	}

	// Check if directory already exists
	const projectPath = join(process.cwd(), options.dir || '.', projectName || 'test');
	if (existsSync(projectPath)) {
		console.log(chalk.yellow(`⚠️ Directory ${projectName} already exists.`));
		return;
	}

	console.log(chalk.green('✅ Project initialized successfully!'));
}