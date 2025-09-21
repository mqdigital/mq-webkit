import chalk from 'chalk';
import inquirer from 'inquirer';
import { ProjectConfiguration } from '../../src/cli/enhanced/project-config.js';
import { DaisyUIConfig } from '../../src/cli/enhanced/daisyui-config.js';
import { AssumedDefaults } from '../../src/cli/enhanced/defaults.js';
import { CLIParameter } from '../../src/cli/enhanced/parameter-validation.js';
import { ConfigurationManager } from '../../src/services/configuration.service.js';
import { DaisyUIService } from '../../src/services/daisyui-service.js';
import { HealthService } from '../../src/services/health-service.js';
import { TemplateService } from '../../src/services/template-service.js';
import { performanceOptimizer } from '../../src/utils/performance-optimizer.js';
import { LoggingService, LogCategory } from '../../src/services/logging.service.js';
import { ErrorHandler } from '../../src/utils/error-handler.js';

/**
 * Optimized init command with performance improvements
 */
export async function init(projectName?: string, options: any = {}) {
  const startTime = Date.now();

  // Initialize services with lazy loading
  const configService = new ConfigurationManager({
    createIfNotExists: false // Lazy load config
  });

  const daisyUIService = new DaisyUIService(configService);
  const healthService = new HealthService(configService, daisyUIService);
  const templateService = new TemplateService();
  const loggingService = new LoggingService({
    enableStructured: true,
    enablePerformanceTracking: true,
    environment: process.env.NODE_ENV || 'development'
  });

  loggingService.logCommand('init', true, undefined, {
    category: LogCategory.COMMAND,
    metadata: {
      projectName,
      options,
      nonInteractive: !!options.nonInteractive
    }
  });

  try {
    // Performance measurement wrapper
    const result = await performanceOptimizer.measure('init', async () => {
      // Validate environment for non-interactive mode
      if (options.nonInteractive && !projectName) {
        throw new Error('Project name is required in non-interactive mode. Use --project-name <name>');
      }

      // Create project configuration with caching
      const projectConfig = await performanceOptimizer.withCache(
        `project-config:${projectName || 'default'}`,
        async () => {
          const assumedDefaults = new AssumedDefaults();
          const paramValidator = new CLIParameter();

          // Validate CLI parameters with performance optimization
          const validatedParams = await performanceOptimizer.measure('parameter-validation', async () => {
            return paramValidator.validate({
              projectName: projectName || 'webkit-project',
              template: options.template || assumedDefaults.template,
              theme: options.theme || assumedDefaults.theme,
              components: options.components ? options.components.split(',').map((c: string) => c.trim()) : assumedDefaults.components,
              port: options.port || assumedDefaults.port
            });
          });

          // Create project configuration
          return new ProjectConfiguration({
            projectName: validatedParams.projectName,
            template: validatedParams.template,
            theme: validatedParams.theme,
            components: validatedParams.components,
            port: validatedParams.port,
            nonInteractive: options.nonInteractive,
            force: options.force || false
          });
        },
        10 * 60 * 1000 // 10 minute cache
      );

      // Initialize project with concurrent operations
      const initResult = await performanceOptimizer.concurrent([
        () => createProjectStructure(projectConfig, templateService),
        () => setupConfiguration(projectConfig, configService),
        () => setupDaisyUI(projectConfig, daisyUIService),
        () => validateProjectHealth(projectConfig, healthService),
        () => setupTemplate(projectConfig, templateService)
      ], {
        maxConcurrent: 3,
        batchSize: 5
      });

      // Handle initialization results
      const [structureResult, configResult, daisyResult, healthResult, templateResult] = initResult;

      if (!structureResult.success) {
        throw new Error(`Project structure creation failed: ${structureResult.error}`);
      }

      if (!configResult.success) {
        throw new Error(`Configuration setup failed: ${configResult.error}`);
      }

      if (!daisyResult.success) {
        console.warn(chalk.yellow(`⚠️ Daisy UI setup had issues: ${daisyResult.error}`));
      }

      if (!healthResult.success) {
        console.warn(chalk.yellow(`⚠️ Health check failed: ${healthResult.error}`));
      }

      return {
        success: true,
        projectPath: structureResult.projectPath,
        projectConfig,
        healthReport: healthResult.report,
        performanceMetrics: performanceOptimizer.analyzeMetrics()
      };
    }, {
      projectName,
      options,
      nonInteractive: options.nonInteractive
    });

    // Display results
    console.log(chalk.green('✅ Project initialized successfully!'));
    console.log(chalk.cyan(`📍 Location: ${result.projectPath}`));
    console.log(chalk.cyan(`🎨 Theme: ${result.projectConfig.theme}`));
    console.log(chalk.cyan(`🧩 Components: ${result.projectConfig.components.join(', ')}`));

    if (result.healthReport) {
      const score = Math.round(result.healthReport.score * 100);
      const scoreColor = score >= 80 ? chalk.green : score >= 60 ? chalk.yellow : chalk.red;
      console.log(scoreColor(`📊 Health Score: ${score}%`));
    }

    // Show performance metrics if enabled
    if (options.showPerformance) {
      const metrics = performanceOptimizer.analyzeMetrics();
      console.log(chalk.blue('\n📈 Performance Metrics:'));
      console.log(chalk.gray(`  Total operations: ${metrics.totalOperations}`));
      console.log(chalk.gray(`  Average duration: ${Math.round(metrics.averageDuration)}ms`));
      console.log(chalk.gray(`  Success rate: ${Math.round(metrics.successRate)}%`));
    }

    const executionTime = Date.now() - startTime;
    loggingService.logCommand('init', true, executionTime, {
      category: LogCategory.COMMAND,
      metadata: {
        projectName: result.projectConfig.projectName,
        projectPath: result.projectPath,
        executionTime,
        success: result.success,
        healthScore: result.healthReport?.score || 0,
        nonInteractive: options.nonInteractive
      }
    });

    // Show next steps
    showNextSteps(result.projectConfig.projectName, result.projectPath, result.projectConfig);

  } catch (error) {
    const executionTime = Date.now() - startTime;
    loggingService.error('Init command failed', {
      category: LogCategory.COMMAND,
      metadata: {
        projectName,
        executionTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        nonInteractive: options.nonInteractive
      }
    });

    const formattedError = ErrorHandler.formatError(error as Error, {
      context: 'Project initialization',
      code: 'INIT_FAILED'
    });
    ErrorHandler.showError(formattedError);
    process.exit(1);
  }
}

/**
 * Create project structure with performance optimization
 */
async function createProjectStructure(
  projectConfig: ProjectConfiguration,
  templateService: TemplateService
): Promise<{ success: boolean; projectPath: string; error?: string }> {
  return performanceOptimizer.measure('create-project-structure', async () => {
    try {
      const targetDir = cliOptions.dir || '.';
      const projectPath = join(process.cwd(), targetDir, projectConfig.projectName);

      // Check if directory exists
      const fs = await import('fs/promises');
      const path = await import('path');

      try {
        await fs.access(projectPath);
        if (!projectConfig.force) {
          throw new Error(`Directory ${projectPath} already exists. Use --force to overwrite.`);
        }
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }

      // Create project directory structure with optimized operations
      const dirs = [
        'src',
        'src/lib',
        'src/lib/components',
        'src/routes',
        'src/styles',
        'tests',
        'docs',
        'scripts'
      ];

      // Create directories concurrently
      await Promise.all(dirs.map(dir =>
        fs.mkdir(path.join(projectPath, dir), { recursive: true })
      ));

      return { success: true, projectPath };
    } catch (error) {
      return {
        success: false,
        projectPath: '',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });
}

/**
 * Setup configuration with performance optimization
 */
async function setupConfiguration(
  projectConfig: ProjectConfiguration,
  configService: ConfigurationManager
): Promise<{ success: boolean; error?: string }> {
  return performanceOptimizer.measure('setup-configuration', async () => {
    try {
      // Apply configuration with caching
      await performanceOptimizer.withCache(
        `config-setup:${projectConfig.projectName}`,
        async () => {
          await configService.set('project.name', projectConfig.projectName);
          await configService.set('project.template', projectConfig.template);
          await configService.set('project.theme', projectConfig.theme);
          await configService.set('project.components', projectConfig.components);
          await configService.set('build.devServer.port', projectConfig.port);
        },
        5 * 60 * 1000 // 5 minute cache
      );

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });
}

/**
 * Setup Daisy UI with performance optimization
 */
async function setupDaisyUI(
  projectConfig: ProjectConfiguration,
  daisyUIService: DaisyUIService
): Promise<{ success: boolean; error?: string }> {
  return performanceOptimizer.measure('setup-daisyui', async () => {
    try {
      // Generate Daisy UI configuration with caching
      const daisyUIConfig = await performanceOptimizer.withCache(
        `daisyui-config:${projectConfig.theme}:${projectConfig.components.join(',')}`,
        async () => {
          return daisyUIService.generateConfiguration({
            projectName: projectConfig.projectName,
            theme: projectConfig.theme,
            components: projectConfig.components,
            template: projectConfig.template
          });
        },
        10 * 60 * 1000 // 10 minute cache
      );

      // Validate Daisy UI configuration
      const validation = await daisyUIService.validateConfiguration(daisyUIConfig);
      if (!validation.valid) {
        throw new Error(`Daisy UI validation failed: ${validation.errors.join(', ')}`);
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });
}

/**
 * Validate project health with performance optimization
 */
async function validateProjectHealth(
  projectConfig: ProjectConfiguration,
  healthService: HealthService
): Promise<{ success: boolean; report?: any; error?: string }> {
  return performanceOptimizer.measure('validate-health', async () => {
    try {
      // Run health check with caching
      const healthReport = await performanceOptimizer.withCache(
        `health-check:${projectConfig.projectName}:${JSON.stringify(projectConfig)}`,
        async () => {
          return healthService.checkProjectHealth({
            projectName: projectConfig.projectName,
            theme: projectConfig.theme,
            components: projectConfig.components,
            template: projectConfig.template
          });
        },
        2 * 60 * 1000 // 2 minute cache
      );

      return { success: true, report: healthReport };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });
}

/**
 * Setup template with performance optimization
 */
async function setupTemplate(
  projectConfig: ProjectConfiguration,
  templateService: TemplateService
): Promise<{ success: boolean; error?: string }> {
  return performanceOptimizer.measure('setup-template', async () => {
    try {
      // Create template with caching
      await performanceOptimizer.withCache(
        `template-setup:${projectConfig.template}:${projectConfig.projectName}`,
        async () => {
          return templateService.createTemplate({
            projectName: projectConfig.projectName,
            template: projectConfig.template,
            projectPath: join(process.cwd(), projectConfig.projectName),
            options: {
              theme: projectConfig.theme,
              components: projectConfig.components,
              port: projectConfig.port
            }
          });
        },
        15 * 60 * 1000 // 15 minute cache
      );

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });
}

/**
 * Show next steps to the user
 */
function showNextSteps(projectName: string, projectPath: string, projectConfig: ProjectConfiguration): void {
  console.log(chalk.blue('\n📋 Next steps:'));
  console.log(chalk.gray(`  cd ${projectName}`));
  console.log(chalk.gray(`  npm run dev`));
  console.log(chalk.gray(`  npm run build`));

  console.log(chalk.blue('\n🔧 Available commands:'));
  console.log(chalk.gray('  webkit config show     - Show configuration'));
  console.log(chalk.gray('  webkit theme apply     - Apply theme'));
  console.log(chalk.gray('  webkit config validate  - Validate configuration'));
  console.log(chalk.gray('  webkit health check     - Check project health'));

  console.log(chalk.blue('\n📦 Available modules:'));
  console.log(chalk.gray('• webkit module install blog    - Complete blog system'));
  console.log(chalk.gray('• webkit module install contact  - Contact form with validation'));
  console.log(chalk.gray('• webkit module install projects - Project portfolio'));
  console.log(chalk.gray('• webkit module install gallery  - Image gallery'));
  console.log(chalk.gray('• webkit module install faq      - FAQ system'));
}

// Import required modules
import { join } from 'path';

// CLI options would normally come from the command parser
const cliOptions = { dir: '.' };