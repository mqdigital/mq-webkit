import { CLICommand } from '../models/cli-command';
import { TestProject } from '../models/test-project';
import { ValidationResult } from '../models/validation-result';
import { ValidationFinding } from '../models/validation-finding';
import { ValidationError } from '../models/validation-error';
import { Module } from '../models/module';
import { Page } from '../models/page';
import { CommandExecutor } from './command-executor';

/**
 * Core validation service that orchestrates CLI validation testing.
 * Provides high-level validation workflows for WebKit CLI functionality.
 */
export class ValidationService {
  private testDir: string;
  private validationId: string;
  private commandExecutor: CommandExecutor;

  constructor(testDir: string = 'test-websites') {
    this.testDir = testDir;
    this.validationId = this.generateValidationId();
    this.commandExecutor = new CommandExecutor();
  }

  /**
   * Generate unique validation ID
   */
  private generateValidationId(): string {
    return `service-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Validate complete CLI workflow end-to-end
   */
  async validateCompleteWorkflow(projectName?: string): Promise<ValidationResult> {
    const projectNameToUse = projectName || `test-validation-${Date.now()}`;

    try {
      // Initialize test project
      const testProject = new TestProject({
        projectName: projectNameToUse,
        projectPath: `${this.testDir}/${projectNameToUse}`,
        templateName: 'base',
        templateId: '39f55975-9cd7-465e-bf45-641782ee19ab',
        status: 'pending'
      });

      let validationResult = ValidationResult.createInitial(testProject);

      // Step 1: Validate template listing
      console.log('📋 Validating template listing...');
      const templateResult = await this.validateTemplateListing();
      validationResult = validationResult.withCommand(templateResult.command);

      if (!templateResult.success) {
        const finding = ValidationFinding.fromCommandFailure(
          templateResult.command.command,
          templateResult.command.args,
          templateResult.command.exitCode,
          templateResult.command.stderr || 'Template listing failed'
        );
        validationResult = validationResult.withFinding(finding);
      }

      // Step 2: Validate project creation
      console.log('🚀 Validating project creation...');
      const creationResult = await this.validateProjectCreation(projectNameToUse);
      validationResult = validationResult.withCommand(creationResult.command);

      if (!creationResult.success) {
        const finding = ValidationFinding.fromCommandFailure(
          creationResult.command.command,
          creationResult.command.args,
          creationResult.command.exitCode,
          creationResult.command.stderr || 'Project creation failed'
        );
        validationResult = validationResult.withFinding(finding);
      } else {
        // Update test project status
        const updatedProject = testProject.withStatus('created');
        validationResult = new ValidationResult({
          ...validationResult.toJSON(),
          testProject: updatedProject
        });
      }

      // Step 3: Validate module installation (only if project creation succeeded)
      if (creationResult.success) {
        console.log('📦 Validating module installation...');
        const moduleResult = await this.validateModuleInstallation(projectNameToUse);
        validationResult = validationResult.withCommand(moduleResult.command);

        if (!moduleResult.success) {
          const finding = ValidationFinding.major(
            'module',
            'Blog module installation failed',
            `Failed to install blog module: ${moduleResult.command.stderr || 'Unknown error'}`,
            [`webkit module install blog`],
            'Blog module should install successfully',
            'Module installation failed'
          );
          validationResult = validationResult.withFinding(finding);
        } else {
          // Add blog module to test project
          const blogModule = Module.createBlog().withStatus('installed');
          const updatedProject = validationResult.testProject.withModule(blogModule);
          validationResult = new ValidationResult({
            ...validationResult.toJSON(),
            testProject: updatedProject
          });
        }
      }

      // Step 4: Validate page creation (only if project creation succeeded)
      if (creationResult.success) {
        console.log('📄 Validating page creation...');
        const pageResult = await this.validatePageCreation(projectNameToUse);
        validationResult = validationResult.withCommands(pageResult.commands);

        if (!pageResult.success) {
          const finding = ValidationFinding.major(
            'file_system',
            'Page creation failed',
            `Failed to create pages: ${pageResult.error || 'Unknown error'}`,
            ['Create pages in src/routes directory'],
            'Pages should be created successfully',
            'Page creation failed'
          );
          validationResult = validationResult.withFinding(finding);
        } else {
          // Add pages to test project
          let updatedProject = validationResult.testProject;
          for (const page of pageResult.pages) {
            updatedProject = updatedProject.withPage(page);
          }
          validationResult = new ValidationResult({
            ...validationResult.toJSON(),
            testProject: updatedProject
          });
        }
      }

      // Step 5: Validate build (only if project creation succeeded)
      if (creationResult.success) {
        console.log('🔨 Validating build process...');
        const buildResult = await this.validateBuild(projectNameToUse);
        validationResult = validationResult.withCommand(buildResult.command);

        if (!buildResult.success) {
          const finding = ValidationFinding.fromBuildFailure(
            'npm run build',
            buildResult.command.stderr || 'Build failed'
          );
          validationResult = validationResult.withFinding(finding);
        } else {
          // Update build status
          const updatedProject = validationResult.testProject.withBuildStatus('success');
          validationResult = new ValidationResult({
            ...validationResult.toJSON(),
            testProject: updatedProject
          });
        }
      }

      // Add final recommendations
      const recommendations = this.generateRecommendations(validationResult);
      for (const rec of recommendations) {
        validationResult = validationResult.withRecommendation(rec);
      }

      return validationResult;

    } catch (error) {
      console.error('Validation workflow failed:', error);

      // Create failed result
      const testProject = new TestProject({
        projectName: projectNameToUse,
        projectPath: `${this.testDir}/${projectNameToUse}`,
        templateName: 'base',
        templateId: '39f55975-9cd7-465e-bf45-641782ee19ab',
        status: 'failed'
      });

      return ValidationResult.createFailed(testProject, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Validate template listing functionality
   */
  private async validateTemplateListing(): Promise<{ success: boolean; command: CLICommand }> {
    try {
      const command = await this.commandExecutor.executeWebKitCommand('template', ['list']);
      return { success: command.success, command };
    } catch (error) {
      return {
        success: false,
        command: CLICommand.failed('template', ['list'], 1, error instanceof Error ? error.message : 'Unknown error')
      };
    }
  }

  /**
   * Validate project creation
   */
  private async validateProjectCreation(projectName: string): Promise<{ success: boolean; command: CLICommand }> {
    try {
      const command = await this.commandExecutor.executeWebKitCommand('init', [projectName, '--template', 'base']);
      return { success: command.success, command };
    } catch (error) {
      return {
        success: false,
        command: CLICommand.failed('init', [projectName, '--template', 'base'], 1, error instanceof Error ? error.message : 'Unknown error')
      };
    }
  }

  /**
   * Validate module installation
   */
  private async validateModuleInstallation(projectName: string): Promise<{ success: boolean; command: CLICommand }> {
    try {
      const command = await this.commandExecutor.executeWebKitCommand('module', ['install', 'blog'], {
        cwd: `${this.testDir}/${projectName}`
      });
      return { success: command.success, command };
    } catch (error) {
      return {
        success: false,
        command: CLICommand.failed('module', ['install', 'blog'], 1, error instanceof Error ? error.message : 'Unknown error')
      };
    }
  }

  /**
   * Validate page creation
   */
  private async validatePageCreation(projectName: string): Promise<{
    success: boolean;
    commands: CLICommand[];
    pages: Page[];
    error?: string
  }> {
    try {
      const commands: CLICommand[] = [];
      const pages: Page[] = [];

      // Create basic pages
      const pageNames = ['home', 'about', 'contact'];
      for (const pageName of pageNames) {
        const command = await this.commandExecutor.executeWebKitCommand('page', ['create', pageName], {
          cwd: `${this.testDir}/${projectName}`
        });
        commands.push(command);
        if (command.success) {
          pages.push(Page.createBasic(pageName));
        }
      }

      return { success: true, commands, pages };
    } catch (error) {
      return {
        success: false,
        commands: [],
        pages: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Validate build process
   */
  private async validateBuild(projectName: string): Promise<{ success: boolean; command: CLICommand }> {
    try {
      const command = await this.commandExecutor.executePackageManagerCommand('run', ['build'], 'npm', {
        cwd: `${this.testDir}/${projectName}`
      });
      return { success: command.success, command };
    } catch (error) {
      return {
        success: false,
        command: CLICommand.failed('build', [], 1, error instanceof Error ? error.message : 'Unknown error')
      };
    }
  }

  /**
   * Generate recommendations based on validation results
   */
  private generateRecommendations(result: ValidationResult): string[] {
    const recommendations: string[] = [];

    const criticalFindings = result.getFindingsBySeverity('critical');
    const majorFindings = result.getFindingsBySeverity('major');
    const failedCommands = result.getFailedCommands();

    if (criticalFindings.length > 0) {
      recommendations.push('Address all critical findings before using the CLI in production');
    }

    if (majorFindings.length > 0) {
      recommendations.push('Review and fix major issues to improve CLI reliability');
    }

    if (failedCommands.length > 0) {
      recommendations.push('Test each failed command individually to diagnose issues');
    }

    const failedProjectCreation = failedCommands.some(cmd => cmd.command === 'init' && !cmd.success);
    if (failedProjectCreation) {
      recommendations.push('Check CLI installation and system requirements');
    }

    const failedModuleInstallation = failedCommands.some(cmd => cmd.command === 'module' && !cmd.success);
    if (failedModuleInstallation) {
      recommendations.push('Verify module registry and network connectivity');
    }

    const failedBuild = failedCommands.some(cmd => cmd.command === 'build' && !cmd.success);
    if (failedBuild) {
      recommendations.push('Review project dependencies and build configuration');
    }

    if (result.getCommandSuccessRate() < 100) {
      recommendations.push('Consider adding more robust error handling and logging');
    }

    return recommendations;
  }

  /**
   * Quick validation check - basic functionality test
   */
  async quickValidation(): Promise<{ success: boolean; message: string }> {
    try {
      // Test basic CLI availability
      const templateResult = await this.validateTemplateListing();

      if (!templateResult.success) {
        return {
          success: false,
          message: 'CLI is not responding to basic commands'
        };
      }

      // Test project creation with a temporary name
      const tempProjectName = `quick-test-${Date.now()}`;
      const creationResult = await this.validateProjectCreation(tempProjectName);

      return {
        success: creationResult.success,
        message: creationResult.success
          ? 'Basic CLI functionality is working'
          : 'Project creation failed'
      };

    } catch (error) {
      return {
        success: false,
        message: `Quick validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Get validation status
   */
  getValidationId(): string {
    return this.validationId;
  }

  /**
   * Clean up test artifacts
   */
  async cleanup(): Promise<void> {
    try {
      await this.commandExecutor.cleanup();
      console.log(`🧹 Cleaning up validation artifacts for ${this.validationId}...`);
    } catch (error) {
      console.warn('⚠️ Cleanup completed with errors:', error);
    }
  }
}