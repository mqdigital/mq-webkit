#!/usr/bin/env node

/**
 * WebKit CLI Setup Script
 * Cross-platform setup script for WebKit CLI (Node.js version)
 * Usage: curl -fsSL https://raw.githubusercontent.com/your-org/webkit/main/setup.js | node
 * Or: node setup.js
 */

import { spawn, execSync } from 'child_process';
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { homedir, platform } from 'os';
import { join, dirname } from 'path';
import { createInterface } from 'readline';
import { fileURLToPath } from 'url';

// Configuration
const CLI_VERSION = 'latest';
const INSTALL_DIR = join(homedir(), '.webkit');
const BIN_DIR = join(INSTALL_DIR, 'bin');
const CONFIG_DIR = join(homedir(), '.webkit');
const LOG_DIR = join(CONFIG_DIR, 'logs');

// Colors for output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[1;33m',
  blue: '\x1b[34m',
};

// Helper functions
function printStatus(message) {
  console.log(`${colors.blue}➜${colors.reset} ${message}`);
}

function printSuccess(message) {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
}

function printWarning(message) {
  console.log(`${colors.yellow}⚠${colors.reset} ${message}`);
}

function printError(message) {
  console.log(`${colors.red}✗${colors.reset} ${message}`);
}

function commandExists(command) {
  try {
    execSync(`${command} --version`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

async function detectPackageManager() {
  if (commandExists('bun')) return 'bun';
  if (commandExists('npm')) return 'npm';
  if (commandExists('yarn')) return 'yarn';
  if (commandExists('pnpm')) return 'pnpm';
  return 'none';
}

async function createDirectories() {
  printStatus('Creating directories...');

  const dirs = [BIN_DIR, CONFIG_DIR, LOG_DIR, join(CONFIG_DIR, 'backups')];

  for (const dir of dirs) {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }

  printSuccess('Directories created');
}

async function installCLI() {
  printStatus('Installing WebKit CLI...');

  const pkgManager = await detectPackageManager();

  if (pkgManager === 'none') {
    printError('No package manager found. Please install Node.js and npm/bun first.');
    process.exit(1);
  }

  printStatus(`Using package manager: ${pkgManager}`);

  return new Promise((resolve, reject) => {
    const args = ['install', '-g', `@webkit/cli@${CLI_VERSION}`];
    const child = spawn(pkgManager, args, { stdio: 'pipe' });

    child.stdout.on('data', (data) => {
      process.stdout.write(data.toString());
    });

    child.stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });

    child.on('close', (code) => {
      if (code === 0) {
        printSuccess('WebKit CLI installed globally');
        resolve();
      } else {
        printError(`Installation failed with code ${code}`);
        reject(new Error(`Installation failed with code ${code}`));
      }
    });

    child.on('error', (error) => {
      printError(`Installation failed: ${error.message}`);
      reject(error);
    });
  });
}

function createDefaultConfig() {
  printStatus('Creating default configuration...');

  const configFile = join(CONFIG_DIR, 'config.json');

  if (!existsSync(configFile)) {
    const config = {
      version: '1.0.0',
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      cli: {
        defaultFormat: 'text',
        defaultExecutionMode: 'fallback',
        enableColors: true,
        enableProgress: true,
        maxHistory: 1000,
        autoBackup: true,
        backupLocation: join(CONFIG_DIR, 'backups'),
      },
      validation: {
        strictMode: false,
        enableSuggestions: true,
        maxErrors: 10,
        customRules: {},
      },
      logging: {
        level: 'info',
        file: join(LOG_DIR, 'webkit.log'),
        maxSize: '10MB',
        maxFiles: 5,
        enableConsole: true,
      },
      plugins: {
        enabled: [],
        disabled: [],
        config: {},
      },
    };

    writeFileSync(configFile, JSON.stringify(config, null, 2));
    printSuccess('Default configuration created');
  } else {
    printWarning('Configuration file already exists');
  }
}

async function verifyInstallation() {
  printStatus('Verifying installation...');

  if (commandExists('webkit')) {
    try {
      const version = execSync('webkit --version', { encoding: 'utf8' }).trim();
      printSuccess(`WebKit CLI ${version} is installed and accessible`);
    } catch {
      printSuccess('WebKit CLI is installed and accessible');
    }

    // Test basic commands
    printStatus('Testing basic commands...');

    try {
      execSync('webkit --help', { stdio: 'pipe' });
      printSuccess('Help command works');
    } catch {
      printError('Help command failed');
    }

    try {
      execSync('webkit config show', { stdio: 'pipe', timeout: 5000 });
      printSuccess('Config command works');
    } catch {
      printWarning('Config command failed (expected in new installation)');
    }

    return true;
  } else {
    printError('WebKit CLI not found in PATH');

    // Check if it's installed but not in PATH
    const pkgManager = await detectPackageManager();
    let installPath = '';

    try {
      if (pkgManager === 'bun') {
        installPath = execSync('bun global bin', { encoding: 'utf8' }).trim();
      } else if (pkgManager === 'npm') {
        const prefix = execSync('npm config get prefix', { encoding: 'utf8' }).trim();
        installPath = join(prefix, 'bin');
      }
    } catch {}

    if (installPath && existsSync(installPath)) {
      printWarning(`WebKit CLI might be installed at: ${installPath}`);
      printWarning(`Make sure ${installPath} is in your PATH`);
    }

    return false;
  }
}

function showNextSteps() {
  console.log('');
  console.log(`${colors.blue}🎉 WebKit CLI Setup Complete!${colors.reset}`);
  console.log('==============================');
  console.log('');

  console.log(`${colors.green}Next Steps:${colors.reset}`);
  console.log(`1. ${colors.yellow}Restart your terminal${colors.reset} or reload your shell profile`);
  console.log(`2. ${colors.yellow}Create a new project:${colors.reset} webkit init my-project`);
  console.log(`3. ${colors.yellow}Navigate to your project:${colors.reset} cd my-project`);
  console.log(`4. ${colors.yellow}Start development:${colors.reset} bun run dev`);
  console.log('');

  console.log(`${colors.blue}Available Commands:${colors.reset}`);
  console.log('  webkit --help           - Show all available commands');
  console.log('  webkit init --help       - Show init command options');
  console.log('  webkit config show       - Show current configuration');
  console.log('  webkit component list    - List available components');
  console.log('');

  console.log(`${colors.blue}Documentation:${colors.reset}`);
  console.log('  https://github.com/your-org/webkit/wiki');
  console.log('');
}

async function question(query) {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer.toLowerCase());
    });
  });
}

async function main() {
  console.log('');
  console.log(`${colors.blue}🚀 WebKit CLI Setup${colors.reset}`);
  console.log('==============================');
  console.log('');

  // Check if already installed
  if (commandExists('webkit')) {
    printWarning('WebKit CLI is already installed');
    const answer = await question('Do you want to reinstall/upgrade? [y/N]: ');
    if (!answer.startsWith('y')) {
      printStatus('Setup cancelled');
      process.exit(0);
    }
  }

  // Check prerequisites
  printStatus('Checking prerequisites...');

  if (!commandExists('node')) {
    printError('Node.js is not installed. Please install Node.js 18+ first.');
    process.exit(1);
  }

  try {
    const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
    const majorVersion = parseInt(nodeVersion.substring(1).split('.')[0]);
    if (majorVersion < 18) {
      printError(`Node.js version 18 or higher is required. Current version: ${nodeVersion}`);
      process.exit(1);
    }
    printSuccess(`Node.js ${nodeVersion} is installed`);
  } catch (error) {
    printError('Failed to get Node.js version');
    process.exit(1);
  }

  // Installation steps
  try {
    await createDirectories();
    await installCLI();
    createDefaultConfig();
    const installSuccess = await verifyInstallation();

    if (installSuccess) {
      console.log('');
      showNextSteps();
    } else {
      printError('Installation verification failed');
      process.exit(1);
    }
  } catch (error) {
    printError(`Setup failed: ${error.message}`);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  printError(`Uncaught exception: ${error.message}`);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  printError(`Unhandled rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});

// Run main function
main();