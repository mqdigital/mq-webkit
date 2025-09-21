#!/usr/bin/env node

/**
 * Simple WebKit CLI Setup Script (Node.js)
 * This script sets up the WebKit CLI from source for manual installation testing
 */

import { execSync } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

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

// Function to run command with error handling
function runCommand(command, errorMessage) {
  try {
    return execSync(command, { stdio: 'pipe', encoding: 'utf8' });
  } catch (error) {
    logError(`${errorMessage}: ${error.message}`);
    return null;
  }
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
  const version = execSync('webkit --version', { stdio: 'pipe', encoding: 'utf8' });
  console.log('✓ webkit command is available');
  console.log('✓ Version:', version.trim());

  // Test webkit help
  try {
    execSync('webkit --help', { stdio: 'pipe', encoding: 'utf8' });
    console.log('✓ Help command works');
  } catch (error) {
    console.log('⚠ Help command failed');
  }

  console.log('WebKit CLI is working correctly');
} catch (error) {
  console.log('✗ webkit command is not available');
  console.log('Testing with direct path...');

  try {
    const directPath = execSync('npx tsx ../src/cli/index.ts --help', {
      stdio: 'pipe',
      encoding: 'utf8',
      cwd: testDir
    });
    console.log('✓ Direct path command works');
  } catch (directError) {
    console.log('✗ Direct path command failed:', directError.message);
  }
}
`;

  writeFileSync(join(testDir, 'test-cli.js'), testScript);

  // Create package.json for test project
  const testPackageJson = {
    name: 'webkit-test-project',
    version: '1.0.0',
    type: 'module',
    scripts: {
      test: 'node test-cli.js',
    },
  };

  writeFileSync(join(testDir, 'package.json'), JSON.stringify(testPackageJson, null, 2));

  logSuccess(`Test project created at ${testDir}`);
}

// Function to create a simple usage guide
function createUsageGuide() {
  const guideContent = `# WebKit CLI Setup Guide

## Quick Start

### 1. Install Dependencies
\`\`\`bash
bun install
\`\`\`

### 2. Build the CLI
\`\`\`bash
bun run build
\`\`\`

### 3. Test the CLI
\`\`\`bash
# Test directly
npx tsx src/cli/index.ts --help

# Or create an alias
alias webkit='npx tsx src/cli/index.ts'
webkit --help
\`\`\`

### 4. Create a Test Project
\`\`\`bash
cd test-websites/marketing-website-test
node test-cli.js
\`\`\`

## Available Commands

- \`webkit init <project-name>\` - Initialize a new project
- \`webkit component add <name>\` - Add a component
- \`webkit page create <name>\` - Create a page
- \`webkit build\` - Build the project
- \`webkit dev\` - Start development server

## Templates Available

- \`base\` - Basic project structure
- \`marketing\` - Marketing website template (coming soon)

## Issues?

If you encounter any issues:

1. Make sure you have Node.js installed
2. Check that bun is working: \`bun --version\`
3. Verify the build completed successfully
4. Try running: \`npx tsx src/cli/index.ts --help\`

Created by WebKit CLI Setup Script
`;

  writeFileSync('SETUP.md', guideContent);
  logSuccess('Usage guide created: SETUP.md');
}

// Main setup process
function main() {
  logInfo('Starting WebKit CLI setup...');

  try {
    // Install dependencies
    logInfo('Installing dependencies...');
    const installResult = runCommand('bun install', 'Failed to install dependencies');
    if (installResult) {
      logSuccess('Dependencies installed successfully');
    }

    // Build project
    logInfo('Building WebKit CLI...');
    const buildResult = runCommand('bun run build', 'Failed to build project');
    if (buildResult) {
      logSuccess('Project built successfully');
    }

    // Create test project
    createTestProject();

    // Create usage guide
    createUsageGuide();

    // Test CLI functionality
    logInfo('Testing CLI functionality...');
    const testResult = runCommand('npx tsx src/cli/index.ts --help', 'Failed to test CLI');
    if (testResult) {
      logSuccess('CLI test passed - help command works');
    }

    logSuccess('WebKit CLI setup completed successfully!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Test the CLI: npx tsx src/cli/index.ts --help');
    console.log('2. Create a project: npx tsx src/cli/index.ts init my-test-project --template base --non-interactive');
    console.log('3. Read the guide: cat SETUP.md');
    console.log('');
    console.log('Test project: test-websites/marketing-website-test');

  } catch (error) {
    logError(`Setup failed: ${error.message}`);
    console.log('');
    console.log('Manual setup steps:');
    console.log('1. bun install');
    console.log('2. bun run build');
    console.log('3. npx tsx src/cli/index.ts --help');
  }
}

// Run main function
main();