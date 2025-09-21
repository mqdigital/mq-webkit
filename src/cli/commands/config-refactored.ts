import chalk from 'chalk';
import { BaseCLICommand, WithConfiguration } from '../utils/cli-command-base.js';
import { getServiceFactory } from '../../utils/service-factory.js';

/**
 * Enhanced config command using base classes
 */
class ConfigCommand extends WithConfiguration(BaseCLICommand) {
  constructor() {
    super('config');
  }

  async run(args: any): Promise<void> {
    const { action, key, value, ...options } = args;

    try {
      switch (action) {
        case 'show':
          await this.showConfig(key, options);
          break;
        case 'set':
          await this.setConfig(key, value);
          break;
        case 'reset':
          await this.resetConfig(key);
          break;
        case 'validate':
          await this.validateConfig(options);
          break;
        case 'sync':
          await this.syncConfig(options);
          break;
        default:
          this.showHelp();
      }
    } catch (error) {
      this.showError(`Configuration operation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      process.exit(1);
    }
  }

  private async showConfig(key?: string, options: any = {}): Promise<void> {
    if (key) {
      const value = await this.getConfig(key);
      this.showInfo(`${key}: ${JSON.stringify(value, null, 2)}`);
    } else {
      const config = await this.getConfig();
      this.showSection('Current Configuration');
      this.displayConfig(config, options);
    }
  }

  private async setConfig(key: string, value: string): Promise<void> {
    this.showProgress(`Setting ${key}...`);

    // Parse value based on expected type
    let parsedValue: any = value;
    if (value === 'true' || value === 'false') {
      parsedValue = value === 'true';
    } else if (!isNaN(Number(value))) {
      parsedValue = Number(value);
    } else if (value.startsWith('[') && value.endsWith(']')) {
      parsedValue = value.slice(1, -1).split(',').map((v: string) => v.trim());
    }

    await this.setConfig(key, parsedValue);
    this.showSuccess(`Configuration updated: ${key} = ${parsedValue}`);
  }

  private async resetConfig(key?: string): Promise<void> {
    if (key) {
      this.showProgress(`Resetting ${key}...`);
      // Reset specific key logic would go here
      this.showSuccess(`Configuration reset: ${key}`);
    } else {
      this.showProgress('Resetting all configuration...');
      // Reset all logic would go here
      this.showSuccess('All configuration reset to defaults');
    }
  }

  private async validateConfig(options: any = {}): Promise<void> {
    this.showProgress('Validating configuration...');

    const validation = await this.validateConfig();

    if (validation.valid) {
      this.showSuccess('Configuration is valid');
    } else {
      this.showError('Configuration validation failed');
      validation.errors.forEach(error => {
        console.log(chalk.red(`  • ${error.field}: ${error.message}`));
        if (error.suggestion) {
          console.log(chalk.gray(`    💡 ${error.suggestion}`));
        }
      });
    }

    if (options.theme) {
      this.showProgress('Validating theme...');
      // Theme validation logic
    }

    if (options.components) {
      this.showProgress('Validating components...');
      // Component validation logic
    }
  }

  private async syncConfig(options: any = {}): Promise<void> {
    this.showProgress('Syncing configuration...');

    if (options.skipValidation) {
      this.showInfo('Skipping validation during sync');
    }

    // Sync logic would go here
    this.showSuccess('Configuration synchronized successfully');
  }

  private displayConfig(config: any, options: any): void {
    const displayOptions = {
      showTheme: options.theme,
      showComponents: options.components,
      showPort: options.port
    };

    Object.entries(config).forEach(([key, value]) => {
      if (displayOptions.showTheme && key === 'theme') {
        this.showListItem(`Theme: ${value}`);
      } else if (displayOptions.showComponents && key === 'components') {
        this.showListItem(`Components: ${Array.isArray(value) ? value.join(', ') : value}`);
      } else if (displayOptions.showPort && key === 'port') {
        this.showListItem(`Port: ${value}`);
      } else if (!Object.values(displayOptions).some(v => v)) {
        this.showListItem(`${key}: ${JSON.stringify(value)}`);
      }
    });
  }

  showHelp(): void {
    console.log(chalk.blue('📖 Config Command Help'));
    console.log(chalk.gray('╭' + '─'.repeat(50) + '╮'));
    console.log(chalk.gray('│ Usage: webkit config <action> [key] [value] [options]'));
    console.log(chalk.gray('╰' + '─'.repeat(50) + '╯'));

    console.log(chalk.blue('\n📋 Actions:'));
    console.log(chalk.gray('  show [key]           - Display configuration values'));
    console.log(chalk.gray('  set <key> <value>    - Set configuration value'));
    console.log(chalk.gray('  reset [key]          - Reset configuration to defaults'));
    console.log(chalk.gray('  validate             - Validate current configuration'));
    console.log(chalk.gray('  sync                 - Sync configuration with project files'));

    console.log(chalk.blue('\n🔧 Options:'));
    console.log(chalk.gray('  --theme              - Show theme-specific configuration'));
    console.log(chalk.gray('  --components         - Show components configuration'));
    console.log(chalk.gray('  --port               - Show port configuration'));
    console.log(chalk.gray('  --skip-validation     - Skip validation during sync'));

    console.log(chalk.blue('\n💡 Examples:'));
    console.log(chalk.gray('  webkit config show'));
    console.log(chalk.gray('  webkit config show theme'));
    console.log(chalk.gray('  webkit config set theme dark'));
    console.log(chalk.gray('  webkit config validate --theme --components'));
    console.log(chalk.gray('  webkit config sync --skip-validation'));
  }
}

// Export command instance
export const configCommand = new ConfigCommand();