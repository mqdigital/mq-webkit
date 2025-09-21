#!/usr/bin/env node

/**
 * WebKit CLI Setup Script (Node.js)
 * This script sets up the WebKit CLI from source for manual installation testing
 */

import { execSync } from 'child_process';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { join, dirname, basename } from 'path';
import { homedir } from 'os';

// Colors for output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logInfo(message) {
  log(`[INFO] ${message}`, 'blue');
}

function logSuccess(message) {
  log(`[SUCCESS] ${message}`, 'green');
}

function logWarning(message) {
  log(`[WARNING] ${message}`, 'yellow');
}

function logError(message) {
  log(`[ERROR] ${message}`, 'red');
}

// Check if script is run from the correct directory
if (!existsSync('package.json') || !existsSync('src')) {
  logError('This script must be run from the WebKit CLI project root directory');
  process.exit(1);
}

// Function to detect package manager
function detectPackageManager() {
  const packageManagers = ['bun', 'npm', 'yarn', 'pnpm'];

  for (const pm of packageManagers) {
    try {
      execSync(`${pm} --version`, { stdio: 'pipe' });
      return pm;
    } catch (error) {
      // Continue to next package manager
    }
  }

  logError('No package manager found. Please install bun, npm, yarn, or pnpm.');
  process.exit(1);
}

// Function to run command with error handling
function runCommand(command, errorMessage) {
  try {
    return execSync(command, { stdio: 'pipe', encoding: 'utf8' });
  } catch (error) {
    logError(`${errorMessage}: ${error.message}`);
    process.exit(1);
  }
}

// Function to install dependencies
function installDependencies(packageManager) {
  logInfo(`Installing dependencies using ${packageManager}...`);

  const installCommand = packageManager === 'npm' ? 'npm install' : `${packageManager} install`;
  runCommand(installCommand, 'Failed to install dependencies');

  logSuccess('Dependencies installed successfully');
}

// Function to build the project
function buildProject(packageManager) {
  logInfo('Building WebKit CLI...');

  const buildCommand = `${packageManager} run build`;
  runCommand(buildCommand, 'Failed to build project');

  logSuccess('Project built successfully');
}

// Function to install CLI globally
function installCliGlobally(packageManager) {
  logInfo('Installing WebKit CLI globally...');

  let globalCommand;
  switch (packageManager) {
    case 'bun':
      globalCommand = 'bun install --global';
      break;
    case 'npm':
      globalCommand = 'npm install --global';
      break;
    case 'yarn':
      globalCommand = 'yarn global add';
      break;
    case 'pnpm':
      globalCommand = 'pnpm install --global';
      break;
  }

  runCommand(globalCommand, 'Failed to install CLI globally');
  logSuccess('WebKit CLI installed globally');
}

// Function to create test project
function createTestProject() {
  const testDir = 'test-websites/marketing-website-test';
  logInfo('Creating test project structure...');

  // Create directory structure
  mkdirSync(testDir, { recursive: true });

  // Create a simple test script
  const testScript = `#!/usr/bin/env node

import { execSync } from 'child_process';

console.log('Testing WebKit CLI installation...');

// Test if webkit command is available
try {
  execSync('webkit --version', { stdio: 'pipe' });
  console.log('✓ webkit command is available');

  // Test webkit version
  try {
    execSync('webkit --version', { stdio: 'pipe' });
    console.log('✓ Version check passed');
  } catch (error) {
    console.log('⚠ Version check failed');
  }

  // Test webkit help
  try {
    execSync('webkit --help', { stdio: 'pipe' });
    console.log('✓ Help command works');
  } catch (error) {
    console.log('⚠ Help command failed');
  }

  console.log('WebKit CLI is working correctly');
} catch (error) {
  console.log('✗ webkit command is not available');
  process.exit(1);
}
`;

  writeFileSync(join(testDir, 'test-cli.js'), testScript);

  // Create package.json for test project
  const testPackageJson = {
    name: 'webkit-test-project',
    version: '1.0.0',
    scripts: {
      test: 'node test-cli.js',
    },
  };

  writeFileSync(join(testDir, 'package.json'), JSON.stringify(testPackageJson, null, 2));

  logSuccess(`Test project created at ${testDir}`);
}

// Function to verify installation
function verifyInstallation() {
  logInfo('Verifying WebKit CLI installation...');

  try {
    // Check if webkit command is available
    const version = execSync('webkit --version', { stdio: 'pipe', encoding: 'utf8' });
    logSuccess('WebKit CLI is available in PATH');
    logSuccess(`WebKit CLI version: ${version.trim()}`);

    // Test help command
    try {
      execSync('webkit --help', { stdio: 'pipe' });
      logSuccess('WebKit CLI help command works');
    } catch (error) {
      logWarning('WebKit CLI help command failed');
    }

    return true;
  } catch (error) {
    logError('WebKit CLI is not available in PATH');
    return false;
  }
}

// Function to setup shell configuration
function setupShellConfig() {
  const shell = process.env.SHELL || '';
  const home = homedir();

  logInfo(`Setting up shell configuration for ${basename(shell)}...`);

  let configFile;
  switch (basename(shell)) {
    case 'bash':
      configFile = join(home, '.bashrc');
      break;
    case 'zsh':
      configFile = join(home, '.zshrc');
      break;
    case 'fish':
      configFile = join(home, '.config', 'fish', 'config.fish');
      break;
    default:
      logWarning(`Unsupported shell: ${shell}`);
      return;
  }

  const currentDir = process.cwd();
  const aliasLine = `alias webkit='npx tsx ${currentDir}/src/cli/index.ts'`;

  // Check if webkit alias already exists
  if (existsSync(configFile)) {
    const configContent = readFileSync(configFile, 'utf8');
    if (configContent.includes('webkit=')) {
      logInfo(`WebKit CLI configuration already exists in ${configFile}`);
      return;
    }
  }

  // Add alias to shell configuration
  const configContent = existsSync(configFile) ? readFileSync(configFile, 'utf8') : '';
  const newContent = `${configContent}\n\n# WebKit CLI alias\n${aliasLine}\n`;

  writeFileSync(configFile, newContent);

  logSuccess(`Added webkit alias to ${configFile}`);
  logInfo(`Please restart your shell or run: source ${configFile}`);
}

// Function to create npm global link
function createNpmLink() {
  logInfo('Creating npm global link...');

  try {
    runCommand('npm link', 'Failed to create npm global link');
    logSuccess('npm global link created successfully');
  } catch (error) {
    logWarning('Failed to create npm global link');
  }
}

// Main setup process
function main() {
  logInfo('Starting WebKit CLI setup...');

  try {
    // Detect package manager
    const packageManager = detectPackageManager();
    logSuccess(`Detected package manager: ${packageManager}`);

    // Install dependencies
    installDependencies(packageManager);

    // Build project
    buildProject(packageManager);

    // Setup shell configuration
    setupShellConfig();

    // Create npm global link
    createNpmLink();

    // Create test project
    createTestProject();

    // Verify installation
    if (verifyInstallation()) {
      logSuccess('WebKit CLI setup completed successfully!');
      console.log('');
      console.log('Next steps:');
      console.log('1. Restart your shell or source your shell configuration file');
      console.log('2. Test the CLI by running: webkit --help');
      console.log('3. Create a test project: webkit init my-test-project --template base --non-interactive');
      console.log('');
      console.log('Test project is available at: test-websites/marketing-website-test');
    } else {
      logError('WebKit CLI setup failed!');
      console.log('');
      console.log('Troubleshooting:');
      console.log('1. Make sure you have Node.js installed');
      console.log('2. Check that your package manager is working');
      console.log('3. Verify the build completed successfully');
      console.log('4. Try running: npx tsx ' + process.cwd() + '/src/cli/index.ts --help');
      process.exit(1);
    }
  } catch (error) {
    logError(`Setup failed: ${error.message}`);
    process.exit(1);
  }
}

// Run main function
main();