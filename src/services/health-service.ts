import { ProjectConfiguration } from '../cli/enhanced/project-config.js';
import { DaisyUIConfig } from '../cli/enhanced/daisyui-config.js';
import { ValidationError } from '../utils/config-validator.js';

/**
 * Health check interface
 */
export interface HealthCheck {
  category: string;
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  message: string;
  suggestions?: string[];
  details?: any;
}

/**
 * Health report interface
 */
export interface HealthReport {
  overall: 'healthy' | 'warning' | 'error' | 'unknown';
  timestamp: string;
  checks: HealthCheck[];
  summary: {
    total: number;
    healthy: number;
    warnings: number;
    errors: number;
    unknown: number;
  };
  recommendations: string[];
}

/**
 * Service for comprehensive project health checking and validation
 */
export class HealthService {
  private configService: any;
  private daisyUIService: any;

  constructor(configService?: any, daisyUIService?: any) {
    this.configService = configService;
    this.daisyUIService = daisyUIService;
  }

  /**
   * Check overall project health
   * @param projectConfig Project configuration
   * @returns Complete health report
   */
  async checkProjectHealth(projectConfig: ProjectConfiguration): Promise<HealthReport> {
    const checks: HealthCheck[] = [];
    const timestamp = new Date().toISOString();

    // Environment detection and validation
    const envHealth = await this.checkEnvironmentHealth(projectConfig);
    checks.push(envHealth);

    // Project configuration health
    const configHealth = this.checkProjectConfigurationHealth(projectConfig);
    checks.push(configHealth);

    // Dependencies health
    const depsHealth = await this.checkDependenciesHealth(projectConfig);
    checks.push(depsHealth);

    // Daisy UI health
    const daisyHealth = await this.checkDaisyUIHealth(projectConfig);
    checks.push(daisyHealth);

    // File system health
    const fsHealth = await this.checkFileSystemHealth(projectConfig);
    checks.push(fsHealth);

    // Performance health
    const perfHealth = this.checkPerformanceHealth(projectConfig);
    checks.push(perfHealth);

    // Security health
    const securityHealth = await this.checkSecurityHealth(projectConfig);
    checks.push(securityHealth);

    // Compatibility health
    const compatibilityHealth = this.checkCompatibilityHealth(projectConfig);
    checks.push(compatibilityHealth);

    // CLI-specific diagnostics
    const cliHealth = await this.checkCLIDiagnostics(projectConfig);
    checks.push(cliHealth);

    // Network connectivity
    const networkHealth = await this.checkNetworkConnectivity(projectConfig);
    checks.push(networkHealth);

    // Build system health
    const buildHealth = await this.checkBuildSystemHealth(projectConfig);
    checks.push(buildHealth);

    return this.generateHealthReport(checks, timestamp);
  }

  /**
   * Check environment detection and validation
   * @param projectConfig Project configuration
   * @returns Environment health check
   */
  async checkEnvironmentHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const warnings: string[] = [];
    const envDetails: any = {};

    // Detect Node.js version
    try {
      const nodeVersion = process.version;
      const nodeMajor = parseInt(nodeVersion.slice(1).split('.')[0]);

      envDetails.nodeVersion = nodeVersion;

      if (nodeMajor < 18) {
        issues.push(`Node.js version ${nodeVersion} is outdated`);
        suggestions.push('Upgrade to Node.js 18 or higher');
      } else if (nodeMajor < 20) {
        warnings.push(`Node.js version ${nodeVersion} - consider upgrading to 20+`);
        suggestions.push('Consider upgrading to Node.js 20 or higher for better performance');
      }
    } catch (error) {
      issues.push('Node.js version detection failed');
      suggestions.push('Ensure Node.js is properly installed');
    }

    // Detect environment type
    const nodeEnv = process.env.NODE_ENV || 'development';
    envDetails.environment = nodeEnv;

    // Detect package manager
    const packageManager = this.detectPackageManager();
    envDetails.packageManager = packageManager;

    // Detect OS platform
    const platform = process.platform;
    const arch = process.arch;
    envDetails.platform = `${platform} (${arch})`;

    // Check for critical environment variables
    const criticalEnvVars = ['HOME', 'PATH', 'USER', 'SHELL'];
    const missingEnvVars = criticalEnvVars.filter(envVar => !process.env[envVar]);

    if (missingEnvVars.length > 0) {
      warnings.push(`Missing environment variables: ${missingEnvVars.join(', ')}`);
      suggestions.push('Ensure all required environment variables are set');
    }

    // Check for WebKit-specific environment variables
    const webkitEnvVars = ['WEBKIT_DEBUG', 'WEBKIT_CONFIG_PATH', 'WEBKIT_TEMPLATE_DIR'];
    const webkitEnvVarsPresent = webkitEnvVars.filter(envVar => process.env[envVar] !== undefined);

    if (webkitEnvVarsPresent.length > 0) {
      envDetails.webkitConfig = {
        configured: true,
        variables: webkitEnvVarsPresent
      };
    }

    // Check memory availability
    if (typeof process.memoryUsage === 'function') {
      try {
        const memoryUsage = process.memoryUsage();
        const memoryUsageMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
        envDetails.memoryUsage = `${memoryUsageMB}MB`;

        if (memoryUsageMB > 1000) {
          warnings.push('High memory usage detected');
          suggestions.push('Consider optimizing memory usage or restarting the process');
        }
      } catch (error) {
        warnings.push('Memory usage detection failed');
      }
    }

    // Check for development tools availability
    const devTools = ['git', 'npm', 'node'];
    const missingDevTools = await this.checkDevToolsAvailability(devTools);

    if (missingDevTools.length > 0) {
      issues.push(`Missing development tools: ${missingDevTools.join(', ')}`);
      suggestions.push('Install missing development tools');
    }

    // Validate environment compatibility with project requirements
    if (projectConfig.environments) {
      const envValidation = this.validateEnvironmentCompatibility(projectConfig.environments, nodeEnv);
      if (!envValidation.compatible) {
        issues.push(`Environment compatibility issue: ${envValidation.reason}`);
        suggestions.push(envValidation.suggestion);
      }
    }

    return {
      category: 'Environment',
      status: issues.length === 0 ? (warnings.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (warnings.length === 0 ? 'Environment is properly configured' : `Found ${warnings.length} environment warnings`) :
        `Found ${issues.length} environment issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: {
        ...envDetails,
        warnings,
        missingDevTools,
        issues
      }
    };
  }

  /**
   * Detect available package manager
   * @returns Detected package manager name
   */
  private detectPackageManager(): string {
    // Check for lock files in current directory
    const fs = require('fs');
    const path = require('path');

    try {
      if (fs.existsSync('package-lock.json')) {
        return 'npm';
      } else if (fs.existsSync('yarn.lock')) {
        return 'yarn';
      } else if (fs.existsSync('pnpm-lock.yaml')) {
        return 'pnpm';
      } else if (fs.existsSync('bun.lockb')) {
        return 'bun';
      }
    } catch (error) {
      // File system check failed, proceed with detection
    }

    // Check for package manager availability in PATH
    const packageManagers = ['npm', 'yarn', 'pnpm', 'bun'];
    for (const pm of packageManagers) {
      if (this.isCommandAvailable(pm)) {
        return pm;
      }
    }

    return 'unknown';
  }

  /**
   * Check if a command is available in PATH
   * @param command Command to check
   * @returns True if command is available
   */
  private isCommandAvailable(command: string): boolean {
    try {
      const { execSync } = require('child_process');
      execSync(`${command} --version`, { stdio: 'pipe' });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Check development tools availability
   * @param tools Array of tool names to check
   * @returns Array of missing tools
   */
  private async checkDevToolsAvailability(tools: string[]): Promise<string[]> {
    const missing: string[] = [];

    for (const tool of tools) {
      if (!this.isCommandAvailable(tool)) {
        missing.push(tool);
      }
    }

    return missing;
  }

  /**
   * Validate environment compatibility with project requirements
   * @param environments Project environment configuration
   * @param currentEnv Current environment
   * @returns Compatibility validation result
   */
  private validateEnvironmentCompatibility(environments: any, currentEnv: string): { compatible: boolean; reason?: string; suggestion?: string } {
    // Check if current environment is configured
    if (!environments[currentEnv]) {
      return {
        compatible: false,
        reason: `Environment '${currentEnv}' is not configured`,
        suggestion: 'Add configuration for the current environment'
      };
    }

    // Check environment-specific requirements
    const envConfig = environments[currentEnv];

    if (envConfig.requiredNodeVersion) {
      const nodeVersion = process.version;
      const nodeMajor = parseInt(nodeVersion.slice(1).split('.')[0]);
      const requiredMajor = parseInt(envConfig.requiredNodeVersion);

      if (nodeMajor < requiredMajor) {
        return {
          compatible: false,
          reason: `Node.js ${nodeVersion} is below required version ${envConfig.requiredNodeVersion}`,
          suggestion: `Upgrade to Node.js ${envConfig.requiredNodeVersion} or higher`
        };
      }
    }

    return { compatible: true };
  }

  /**
   * Check project configuration health
   * @param projectConfig Project configuration
   * @returns Configuration health check
   */
  checkProjectConfigurationHealth(projectConfig: ProjectConfiguration): HealthCheck {
    const issues: string[] = [];
    const suggestions: string[] = [];

    // Check required fields
    if (!projectConfig.projectName) {
      issues.push('Project name is missing');
      suggestions.push('Set a valid project name');
    }

    if (!projectConfig.template) {
      issues.push('Template is not specified');
      suggestions.push('Choose a template for your project');
    }

    if (!projectConfig.theme) {
      issues.push('Theme is not specified');
      suggestions.push('Select a theme for your project');
    }

    // Check project name validity
    if (projectConfig.projectName && !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(projectConfig.projectName)) {
      issues.push('Invalid project name format');
      suggestions.push('Use lowercase letters, numbers, and hyphens only');
    }

    // Check port configuration
    if (projectConfig.port && (projectConfig.port < 1 || projectConfig.port > 65535)) {
      issues.push('Invalid port number');
      suggestions.push('Use a port between 1 and 65535');
    }

    // Check path configuration
    if (projectConfig.paths) {
      const pathIssues = this.validatePaths(projectConfig.paths);
      issues.push(...pathIssues);
    }

    return {
      category: 'Project Configuration',
      status: issues.length === 0 ? 'healthy' : issues.length > 3 ? 'error' : 'warning',
      message: issues.length === 0 ? 'Project configuration is valid' : `Found ${issues.length} configuration issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { issues }
    };
  }

  /**
   * Check dependencies health
   * @param projectConfig Project configuration
   * @returns Dependencies health check
   */
  async checkDependenciesHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const outdated: string[] = [];
    const missing: string[] = [];

    // Check required dependencies
    const requiredDeps = ['svelte', '@sveltejs/kit', 'tailwindcss', 'daisyui'];
    const currentDeps = projectConfig.dependencies || {};

    requiredDeps.forEach(dep => {
      if (!currentDeps[dep]) {
        missing.push(dep);
        issues.push(`Missing required dependency: ${dep}`);
        suggestions.push(`Install ${dep}: npm install ${dep}`);
      }
    });

    // Check dependency versions
    Object.entries(currentDeps).forEach(([dep, version]) => {
      if (typeof version === 'string' && this.isVersionOutdated(version)) {
        outdated.push(dep);
        issues.push(`Outdated dependency: ${dep}@${version}`);
        suggestions.push(`Update ${dep} to latest version`);
      }
    });

    // Check for conflicting dependencies
    const conflicts = this.findDependencyConflicts(currentDeps);
    if (conflicts.length > 0) {
      issues.push(`Found ${conflicts.length} dependency conflicts`);
      suggestions.push('Resolve dependency conflicts');
    }

    return {
      category: 'Dependencies',
      status: issues.length === 0 ? 'healthy' : missing.length > 0 ? 'error' : 'warning',
      message: issues.length === 0 ? 'All dependencies are up to date' : `Found ${issues.length} dependency issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { missing, outdated, conflicts }
    };
  }

  /**
   * Check Daisy UI health
   * @param projectConfig Project configuration
   * @returns Daisy UI health check
   */
  async checkDaisyUIHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];

    try {
      // Validate Daisy UI configuration
      if (this.daisyUIService) {
        const daisyConfig = await this.daisyUIService.generateConfiguration(projectConfig);
        const validation = await this.daisyUIService.validateConfiguration(daisyConfig);

        if (!validation.valid) {
          issues.push('Daisy UI configuration validation failed');
          suggestions.push('Review Daisy UI configuration');
        }
      }

      // Check theme compatibility
      const availableThemes = ['light', 'dark', 'corporate', 'synthwave', 'retro', 'cyberpunk'];
      if (projectConfig.theme && !availableThemes.includes(projectConfig.theme)) {
        issues.push(`Invalid theme: ${projectConfig.theme}`);
        suggestions.push(`Use available themes: ${availableThemes.join(', ')}`);
      }

      // Check component compatibility
      const availableComponents = ['navigation', 'hero', 'footer', 'modal', 'form'];
      const invalidComponents = (projectConfig.components || []).filter((comp: string) =>
        !availableComponents.includes(comp)
      );

      if (invalidComponents.length > 0) {
        issues.push(`Invalid components: ${invalidComponents.join(', ')}`);
        suggestions.push(`Use available components: ${availableComponents.join(', ')}`);
      }

    } catch (error) {
      issues.push('Daisy UI health check failed');
      suggestions.push('Check Daisy UI configuration');
    }

    return {
      category: 'Daisy UI',
      status: issues.length === 0 ? 'healthy' : issues.length > 2 ? 'error' : 'warning',
      message: issues.length === 0 ? 'Daisy UI configuration is healthy' : `Found ${issues.length} Daisy UI issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { issues }
    };
  }

  /**
   * Check file system health
   * @param projectConfig Project configuration
   * @returns File system health check
   */
  async checkFileSystemHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const inaccessiblePaths: string[] = [];

    // In a real implementation, this would check actual file system
    // For now, we'll validate path formats
    if (projectConfig.paths) {
      Object.entries(projectConfig.paths).forEach(([key, path]) => {
        if (typeof path === 'string') {
          if (path.includes('..')) {
            inaccessiblePaths.push(`${key}: ${path}`);
            issues.push(`Invalid path for ${key}`);
            suggestions.push('Use relative paths without parent directory references');
          }
          if (path.startsWith('/')) {
            inaccessiblePaths.push(`${key}: ${path}`);
            issues.push(`Absolute path for ${key}`);
            suggestions.push('Use relative paths instead of absolute paths');
          }
        }
      });
    }

    return {
      category: 'File System',
      status: issues.length === 0 ? 'healthy' : inaccessiblePaths.length > 3 ? 'error' : 'warning',
      message: issues.length === 0 ? 'File system paths are valid' : `Found ${issues.length} file system issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { inaccessiblePaths }
    };
  }

  /**
   * Check performance health
   * @param projectConfig Project configuration
   * @returns Performance health check
   */
  checkPerformanceHealth(projectConfig: ProjectConfiguration): HealthCheck {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const warnings: string[] = [];

    // Check component count
    const componentCount = projectConfig.components?.length || 0;
    if (componentCount > 50) {
      warnings.push(`High component count (${componentCount}) may impact build performance`);
      suggestions.push('Consider reducing component count or using dynamic imports');
    }

    // Check module count
    const moduleCount = projectConfig.modules?.length || 0;
    if (moduleCount > 10) {
      warnings.push(`Many modules (${moduleCount}) may affect runtime performance`);
      suggestions.push('Consider lazy loading modules');
    }

    // Check build configuration
    if (projectConfig.build) {
      if (!projectConfig.build.cache) {
        warnings.push('Build caching is disabled');
        suggestions.push('Enable build caching for better performance');
      }

      if (projectConfig.build.sourceMap && projectConfig.build.environment === 'production') {
        warnings.push('Source maps enabled in production');
        suggestions.push('Disable source maps in production for better performance');
      }
    }

    // Check for performance-heavy features
    if (projectConfig.enableAllFeatures) {
      issues.push('All features enabled may impact performance');
      suggestions.push('Enable only necessary features');
    }

    return {
      category: 'Performance',
      status: issues.length === 0 ? (warnings.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (warnings.length === 0 ? 'Performance is optimized' : `Found ${warnings.length} performance warnings`) :
        `Found ${issues.length} performance issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { warnings, componentCount, moduleCount }
    };
  }

  /**
   * Check security health
   * @param projectConfig Project configuration
   * @returns Security health check
   */
  async checkSecurityHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const warnings: string[] = [];

    // Check development server configuration
    if (projectConfig.build?.devServer) {
      const devServer = projectConfig.build.devServer;
      if (devServer.host === '0.0.0.0') {
        warnings.push('Development server accessible from all hosts');
        suggestions.push('Restrict development server to localhost in production');
      }

      if (devServer.https === false && projectConfig.build.environment === 'production') {
        issues.push('HTTP server in production');
        suggestions.push('Use HTTPS in production');
      }
    }

    // Check environment configuration
    if (projectConfig.build?.environment === 'production') {
      if (projectConfig.build.sourceMap) {
        warnings.push('Source maps enabled in production');
        suggestions.push('Disable source maps in production');
      }
    }

    // Check for sensitive environment variables
    const sensitiveEnvVars = ['API_KEY', 'SECRET_KEY', 'DATABASE_URL', 'JWT_SECRET'];
    const foundSensitiveVars = sensitiveEnvVars.filter(envVar => process.env[envVar]);

    if (foundSensitiveVars.length > 0) {
      warnings.push(`Sensitive environment variables detected: ${foundSensitiveVars.join(', ')}`);
      suggestions.push('Use environment-specific configuration files');
    }

    // Check for hardcoded secrets in configuration
    if (projectConfig.build?.apiUrl && projectConfig.build.apiUrl.includes('api_key')) {
      issues.push('Hardcoded API key detected in configuration');
      suggestions.push('Move API keys to environment variables');
    }

    return {
      category: 'Security',
      status: issues.length === 0 ? (warnings.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (warnings.length === 0 ? 'Security configuration is good' : `Found ${warnings.length} security warnings`) :
        `Found ${issues.length} security issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { warnings, sensitiveVariables: foundSensitiveVars }
    };
  }

  /**
   * Check compatibility health
   * @param projectConfig Project configuration
   * @returns Compatibility health check
   */
  checkCompatibilityHealth(projectConfig: ProjectConfiguration): HealthCheck {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const incompatibilities: string[] = [];

    // Check template compatibility
    const incompatibleTemplates = ['legacy', 'deprecated'];
    if (incompatibleTemplates.includes(projectConfig.template)) {
      incompatibilities.push(`Template '${projectConfig.template}' is deprecated`);
      suggestions.push('Use a modern template');
    }

    // Check dependency compatibility
    const incompatibleDeps = ['jquery', 'bootstrap@3', 'angularjs'];
    const deps = projectConfig.dependencies || {};

    Object.keys(deps).forEach(dep => {
      if (incompatibleDeps.some(incompatible => dep.startsWith(incompatible))) {
        incompatibilities.push(`Dependency '${dep}' may have compatibility issues`);
        suggestions.push('Consider using modern alternatives');
      }
    });

    // Check browser compatibility
    if (projectConfig.build?.minify === false) {
      warnings.push('Minification disabled may affect browser compatibility');
      suggestions.push('Enable minification for better browser support');
    }

    return {
      category: 'Compatibility',
      status: issues.length === 0 ? (incompatibilities.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (incompatibilities.length === 0 ? 'All components are compatible' : `Found ${incompatibilities.length} compatibility warnings`) :
        `Found ${issues.length} compatibility issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { incompatibilities }
    };
  }

  /**
   * Check CLI-specific diagnostics
   * @param projectConfig Project configuration
   * @returns CLI diagnostics health check
   */
  async checkCLIDiagnostics(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const warnings: string[] = [];
    const cliDetails: any = {};

    // Check CLI version compatibility
    const cliVersion = process.env.npm_package_version || 'unknown';
    cliDetails.cliVersion = cliVersion;

    // Check CLI configuration
    const configPath = process.env.WEBKIT_CONFIG_PATH || './webkit.config.js';
    cliDetails.configPath = configPath;

    // Check CLI environment variables
    const cliEnvVars = ['WEBKIT_DEBUG', 'WEBKIT_NON_INTERACTIVE', 'WEBKIT_CACHE_ENABLED', 'WEBKIT_PERFORMANCE_METRICS'];
    const configuredCliVars = cliEnvVars.filter(envVar => process.env[envVar] !== undefined);

    if (configuredCliVars.length > 0) {
      cliDetails.environmentVariables = configuredCliVars;
    }

    // Check CLI tool availability
    const cliTools = ['webkit', 'node', 'npm'];
    const missingCliTools = await this.checkDevToolsAvailability(cliTools);

    if (missingCliTools.length > 0) {
      issues.push(`Missing CLI tools: ${missingCliTools.join(', ')}`);
      suggestions.push('Install missing CLI tools');
    }

    // Check CLI cache directory
    const cacheDir = '.webkit/cache';
    try {
      const fs = require('fs');
      if (fs.existsSync(cacheDir)) {
        const stats = fs.statSync(cacheDir);
        const cacheSize = this.getDirectorySize(cacheDir);
        cliDetails.cacheSize = `${Math.round(cacheSize / 1024 / 1024)}MB`;

        if (cacheSize > 100 * 1024 * 1024) { // 100MB
          warnings.push('CLI cache directory is large');
          suggestions.push('Clear CLI cache: webkit cache clear');
        }
      } else {
        cliDetails.cacheExists = false;
      }
    } catch (error) {
      warnings.push('Unable to check CLI cache directory');
    }

    // Check CLI configuration validation
    if (this.configService) {
      try {
        const configValidation = await this.configService.validateConfiguration(projectConfig);
        if (!configValidation.valid) {
          issues.push('CLI configuration validation failed');
          suggestions.push('Review CLI configuration');
        }
        cliDetails.configValid = configValidation.valid;
      } catch (error) {
        warnings.push('CLI configuration validation check failed');
      }
    }

    return {
      category: 'CLI Diagnostics',
      status: issues.length === 0 ? (warnings.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (warnings.length === 0 ? 'CLI diagnostics are healthy' : `Found ${warnings.length} CLI warnings`) :
        `Found ${issues.length} CLI issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { ...cliDetails, warnings, missingCliTools }
    };
  }

  /**
   * Check network connectivity
   * @param projectConfig Project configuration
   * @returns Network connectivity health check
   */
  async checkNetworkConnectivity(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const warnings: string[] = [];
    const networkDetails: any = {};

    // Check internet connectivity
    try {
      const { execSync } = require('child_process');
      execSync('curl -s --connect-timeout 5 https://www.google.com', { stdio: 'pipe' });
      networkDetails.internetConnectivity = true;
    } catch (error) {
      warnings.push('No internet connectivity detected');
      suggestions.push('Check network connection for package installation');
      networkDetails.internetConnectivity = false;
    }

    // Check package registry connectivity
    try {
      const { execSync } = require('child_process');
      execSync('npm ping', { stdio: 'pipe' });
      networkDetails.npmRegistry = true;
    } catch (error) {
      warnings.push('Unable to connect to npm registry');
      suggestions.push('Check npm registry configuration');
      networkDetails.npmRegistry = false;
    }

    // Check DNS resolution
    try {
      const { execSync } = require('child_process');
      execSync('nslookup google.com', { stdio: 'pipe', timeout: 5000 });
      networkDetails.dnsResolution = true;
    } catch (error) {
      warnings.push('DNS resolution issues detected');
      suggestions.push('Check DNS configuration');
      networkDetails.dnsResolution = false;
    }

    // Check proxy configuration if applicable
    const proxyVars = ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy'];
    const proxyConfigs = proxyVars.filter(envVar => process.env[envVar]);

    if (proxyConfigs.length > 0) {
      networkDetails.proxyConfigured = true;
      networkDetails.proxyVariables = proxyConfigs;
    }

    return {
      category: 'Network Connectivity',
      status: issues.length === 0 ? (warnings.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (warnings.length === 0 ? 'Network connectivity is healthy' : `Found ${warnings.length} network warnings`) :
        `Found ${issues.length} network issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { ...networkDetails, warnings }
    };
  }

  /**
   * Check build system health
   * @param projectConfig Project configuration
   * @returns Build system health check
   */
  async checkBuildSystemHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    const issues: string[] = [];
    const suggestions: string[] = [];
    const warnings: string[] = [];
    const buildDetails: any = {};

    // Check build command availability
    if (projectConfig.build?.command) {
      const buildCommand = projectConfig.build.command.split(' ')[0];
      if (!this.isCommandAvailable(buildCommand)) {
        issues.push(`Build command not available: ${buildCommand}`);
        suggestions.push(`Install ${buildCommand} or update build command`);
      }
      buildDetails.buildCommand = projectConfig.build.command;
    }

    // Check build output directory
    if (projectConfig.build?.outputDir) {
      try {
        const fs = require('fs');
        const path = require('path');
        const outputPath = path.resolve(projectConfig.build.outputDir);

        if (fs.existsSync(outputPath)) {
          const stats = fs.statSync(outputPath);
          if (!stats.isDirectory()) {
            issues.push('Build output directory is not a directory');
            suggestions.push('Check build output directory configuration');
          }

          const buildSize = this.getDirectorySize(outputPath);
          buildDetails.buildSize = `${Math.round(buildSize / 1024 / 1024)}MB`;

          if (buildSize > 500 * 1024 * 1024) { // 500MB
            warnings.push('Build output is large');
            suggestions.push('Consider optimizing build size');
          }
        } else {
          buildDetails.buildDirExists = false;
        }
      } catch (error) {
        warnings.push('Unable to check build output directory');
      }
    }

    // Check build environment configuration
    if (projectConfig.build?.environment) {
      buildDetails.environment = projectConfig.build.environment;

      if (projectConfig.build.environment === 'production') {
        if (!projectConfig.build.minify) {
          warnings.push('Minification disabled in production');
          suggestions.push('Enable minification for production builds');
        }

        if (projectConfig.build.sourceMap) {
          warnings.push('Source maps enabled in production');
          suggestions.push('Disable source maps in production');
        }
      }
    }

    // Check build optimization settings
    if (projectConfig.build?.optimize === false) {
      warnings.push('Build optimization disabled');
      suggestions.push('Enable build optimization for better performance');
    }

    // Check build cache configuration
    if (projectConfig.build?.cache === false) {
      warnings.push('Build caching disabled');
      suggestions.push('Enable build caching for faster builds');
    }

    return {
      category: 'Build System',
      status: issues.length === 0 ? (warnings.length === 0 ? 'healthy' : 'warning') : 'error',
      message: issues.length === 0 ?
        (warnings.length === 0 ? 'Build system is healthy' : `Found ${warnings.length} build warnings`) :
        `Found ${issues.length} build issues`,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      details: { ...buildDetails, warnings }
    };
  }

  /**
   * Generate comprehensive health report
   * @param checks Array of health checks
   * @param timestamp Report timestamp
   * @returns Complete health report
   */
  private generateHealthReport(checks: HealthCheck[], timestamp: string): HealthReport {
    const summary = {
      total: checks.length,
      healthy: checks.filter(c => c.status === 'healthy').length,
      warnings: checks.filter(c => c.status === 'warning').length,
      errors: checks.filter(c => c.status === 'error').length,
      unknown: checks.filter(c => c.status === 'unknown').length
    };

    // Determine overall status
    let overall: 'healthy' | 'warning' | 'error' | 'unknown' = 'healthy';
    if (summary.errors > 0) {
      overall = 'error';
    } else if (summary.warnings > 0) {
      overall = 'warning';
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations(checks);

    return {
      overall,
      timestamp,
      checks,
      summary,
      recommendations
    };
  }

  /**
   * Generate actionable recommendations from health checks
   * @param checks Array of health checks
   * @returns Array of recommendations
   */
  private generateRecommendations(checks: HealthCheck[]): string[] {
    const recommendations: string[] = [];

    checks.forEach(check => {
      if (check.suggestions) {
        recommendations.push(...check.suggestions);
      }

      if (check.status === 'error') {
        recommendations.push(`Fix critical issues in ${check.category}`);
      }
    });

    // Remove duplicates and limit to top recommendations
    return [...new Set(recommendations)].slice(0, 10);
  }

  /**
   * Validate path configurations
   * @param paths Path configuration object
   * @returns Array of validation issues
   */
  private validatePaths(paths: any): string[] {
    const issues: string[] = [];

    Object.entries(paths).forEach(([key, value]) => {
      if (typeof value !== 'string' || value.trim() === '') {
        issues.push(`Invalid path for ${key}`);
      }
    });

    return issues;
  }

  /**
   * Check if a version is outdated
   * @param version Version string
   * @returns True if version appears outdated
   */
  private isVersionOutdated(version: string): boolean {
    // Simple version checking logic
    if (typeof version !== 'string') return false;

    const versionMatch = version.match(/^(\d+)\.(\d+)/);
    if (!versionMatch) return false;

    const [_, major, minor] = versionMatch;
    return parseInt(major) < 1 || (parseInt(major) === 1 && parseInt(minor) < 0);
  }

  /**
   * Find dependency conflicts
   * @param dependencies Dependencies object
   * @returns Array of conflict descriptions
   */
  private findDependencyConflicts(dependencies: Record<string, string>): string[] {
    const conflicts: string[] = [];

    // Simple conflict detection logic
    // In a real implementation, this would use a dependency resolution library
    if (dependencies['react'] && dependencies['vue']) {
      conflicts.push('Both React and Vue detected');
    }

    if (dependencies['svelte'] && dependencies['react']) {
      conflicts.push('Both Svelte and React detected');
    }

    return conflicts;
  }

  /**
   * Get directory size in bytes
   * @param dirPath Directory path
   * @returns Directory size in bytes
   */
  private getDirectorySize(dirPath: string): number {
    const fs = require('fs');
    const path = require('path');
    let totalSize = 0;

    try {
      const files = fs.readdirSync(dirPath);

      files.forEach(file => {
        const filePath = path.join(dirPath, file);
        const stats = fs.statSync(filePath);

        if (stats.isDirectory()) {
          totalSize += this.getDirectorySize(filePath);
        } else {
          totalSize += stats.size;
        }
      });
    } catch (error) {
      // Directory doesn't exist or can't be read
      return 0;
    }

    return totalSize;
  }
}