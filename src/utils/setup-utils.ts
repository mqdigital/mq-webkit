import { spawn, execSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { homedir, platform } from 'os';
import { join } from 'path';

/**
 * Setup utilities for cross-platform installation
 * Extracted common functionality from setup scripts for testing
 */

export interface PlatformInfo {
  os: string;
  arch: string;
  platform: NodeJS.Platform;
}

export interface PackageManager {
  name: 'bun' | 'npm' | 'yarn' | 'pnpm';
  command: string;
  globalFlag: string;
}

export interface SetupConfig {
  version: string;
  installDir: string;
  binDir: string;
  configDir: string;
  logDir: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Get platform information
 */
export function getPlatformInfo(): PlatformInfo {
  return {
    os: platform(),
    arch: process.arch,
    platform: platform()
  };
}

/**
 * Check if a command exists on the system
 */
export function commandExists(command: string): boolean {
  try {
    execSync(`command -v ${command}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Detect available package manager
 */
export function detectPackageManager(): PackageManager | null {
  const packageManagers: PackageManager[] = [
    { name: 'bun', command: 'bun', globalFlag: 'global' },
    { name: 'npm', command: 'npm', globalFlag: '--global' },
    { name: 'yarn', command: 'yarn', globalFlag: 'global' },
    { name: 'pnpm', command: 'pnpm', globalFlag: 'global' }
  ];

  for (const pm of packageManagers) {
    if (commandExists(pm.command)) {
      return pm;
    }
  }

  return null;
}

/**
 * Create default setup configuration
 */
export function createSetupConfig(overrides: Partial<SetupConfig> = {}): SetupConfig {
  const defaultConfig: SetupConfig = {
    version: 'latest',
    installDir: join(homedir(), '.webkit'),
    binDir: join(homedir(), '.webkit', 'bin'),
    configDir: join(homedir(), '.webkit'),
    logDir: join(homedir(), '.webkit', 'logs')
  };

  return { ...defaultConfig, ...overrides };
}

/**
 * Validate setup prerequisites
 */
export function validatePrerequisites(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check Node.js
  if (!commandExists('node')) {
    errors.push('Node.js is not installed');
  } else {
    try {
      const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
      const majorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);

      if (majorVersion < 18) {
        warnings.push(`Node.js version ${nodeVersion} is outdated. Recommended: 18+`);
      }
    } catch {
      warnings.push('Could not determine Node.js version');
    }
  }

  // Check package manager
  const packageManager = detectPackageManager();
  if (!packageManager) {
    errors.push('No package manager found. Please install npm, yarn, pnpm, or bun');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Create necessary directories for installation
 */
export function createDirectories(config: SetupConfig): { success: boolean; errors: string[] } {
  const errors: string[] = [];
  const directories = [config.installDir, config.binDir, config.configDir, config.logDir];

  for (const dir of directories) {
    try {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    } catch (error) {
      errors.push(`Failed to create directory ${dir}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return {
    success: errors.length === 0,
    errors
  };
}

/**
 * Verify CLI installation
 */
export function verifyInstallation(): { installed: boolean; version?: string; errors: string[] } {
  const errors: string[] = [];

  if (!commandExists('webkit')) {
    return {
      installed: false,
      errors: ['WebKit CLI is not installed or not in PATH']
    };
  }

  try {
    const version = execSync('webkit --version', { encoding: 'utf8' }).trim();
    return {
      installed: true,
      version,
      errors: []
    };
  } catch (error) {
    errors.push(`Failed to get WebKit CLI version: ${error instanceof Error ? error.message : String(error)}`);
    return {
      installed: false,
      errors
    };
  }
}

/**
 * Get shell completion setup commands
 */
export function getShellCompletionCommands(): Record<string, string> {
  return {
    bash: 'echo \'eval "$(webkit completion bash)"\' >> ~/.bashrc',
    zsh: 'echo \'eval "$(webkit completion zsh)"\' >> ~/.zshrc',
    fish: 'echo \'webkit completion fish | source\' >> ~/.config/fish/config.fish',
    powershell: 'Add-Content -Path $PROFILE -Value "$(webkit completion powershell)"'
  };
}

/**
 * Detect current shell
 */
export function detectCurrentShell(): string {
  const shell = process.env.SHELL || process.env.COMSPEC || '';

  if (shell.includes('bash')) return 'bash';
  if (shell.includes('zsh')) return 'zsh';
  if (shell.includes('fish')) return 'fish';
  if (shell.includes('powershell') || shell.includes('pwsh')) return 'powershell';

  // Default based on platform
  if (process.platform === 'win32') return 'powershell';
  return 'bash';
}

/**
 * Generate installation URL based on platform and package manager
 */
export function getInstallationUrl(packageManager: PackageManager, version: string = 'latest'): string {
  if (packageManager.name === 'bun') {
    return `bun install -g @webkit/cli@${version}`;
  } else {
    return `${packageManager.command} install ${packageManager.globalFlag} @webkit/cli@${version}`;
  }
}

/**
 * Format output with colors (simplified for cross-platform compatibility)
 */
export function formatOutput(type: 'info' | 'success' | 'warning' | 'error', message: string): string {
  const symbols = {
    info: '➜',
    success: '✓',
    warning: '⚠',
    error: '✗'
  };

  return `${symbols[type]} ${message}`;
}

/**
 * Clean up installation directories
 */
export function cleanupInstallation(config: SetupConfig): { success: boolean; errors: string[] } {
  const errors: string[] = [];

  try {
    if (existsSync(config.installDir)) {
      execSync(`rm -rf "${config.installDir}"`, { stdio: 'pipe' });
    }
  } catch (error) {
    errors.push(`Failed to remove installation directory: ${error instanceof Error ? error.message : String(error)}`);
  }

  return {
    success: errors.length === 0,
    errors
  };
}

/**
 * Check if setup script has proper permissions
 */
export function checkScriptPermissions(scriptPath: string): { executable: boolean; error?: string } {
  try {
    if (!existsSync(scriptPath)) {
      return { executable: false, error: 'Script file does not exist' };
    }

    // For non-Windows platforms, check execute permissions
    if (process.platform !== 'win32') {
      execSync(`test -x "${scriptPath}"`, { stdio: 'pipe' });
    }

    return { executable: true };
  } catch (error) {
    return {
      executable: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Parse script arguments
 */
export function parseScriptArgs(args: string[]): Record<string, string> {
  const parsed: Record<string, string> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith('--')) {
        parsed[key] = nextArg;
        i++; // Skip next arg as it's the value
      } else {
        parsed[key] = 'true';
      }
    }
  }

  return parsed;
}