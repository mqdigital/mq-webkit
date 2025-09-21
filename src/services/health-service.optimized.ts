import { ConfigurationService } from './configuration.service.js';
import { DaisyUIService } from './daisyui-service.js';

export interface ProjectConfiguration {
  projectName: string;
  theme?: string;
  components?: string[];
  template?: string;
  dependencies?: Record<string, string>;
  build?: {
    devServer?: {
      port?: number;
    };
  };
}

export interface HealthCheck {
  category: string;
  status: 'healthy' | 'warning' | 'error';
  message: string;
  suggestions?: string[];
  metadata?: Record<string, any>;
}

export interface HealthReport {
  overall: 'healthy' | 'warning' | 'error';
  score: number;
  checks: HealthCheck[];
  summary: {
    total: number;
    healthy: number;
    warning: number;
    error: number;
  };
  recommendations: string[];
  timestamp: string;
  executionTime: number;
}

/**
 * Optimized Health Service with concurrent health checks and caching
 */
export class HealthService {
  private configService: ConfigurationService;
  private daisyUIService: DaisyUIService;
  private healthCache: Map<string, HealthReport> = new Map();
  private cacheTimeout: number = 5 * 60 * 1000; // 5 minutes

  constructor(configService: ConfigurationService, daisyUIService: DaisyUIService) {
    this.configService = configService;
    this.daisyUIService = daisyUIService;
  }

  /**
   * Check project health with concurrent execution
   */
  async checkProjectHealth(projectConfig: ProjectConfiguration): Promise<HealthReport> {
    const startTime = Date.now();
    const cacheKey = this.generateCacheKey(projectConfig);

    // Check cache
    const cachedReport = this.healthCache.get(cacheKey);
    if (cachedReport && this.isCacheValid(cachedReport)) {
      return cachedReport;
    }

    try {
      // Run all health checks in parallel
      const checks = await Promise.allSettled([
        this.checkProjectConfigurationHealth(projectConfig),
        this.checkDependenciesHealth(projectConfig),
        this.checkDaisyUIHealth(projectConfig),
        this.checkFileSystemHealth(projectConfig),
        this.checkPerformanceHealth(projectConfig),
        this.checkSecurityHealth(projectConfig),
        this.checkCompatibilityHealth(projectConfig)
      ]);

      // Process results
      const processedChecks: HealthCheck[] = [];
      checks.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          processedChecks.push(result.value);
        } else {
          processedChecks.push({
            category: this.getCategoryName(index),
            status: 'error',
            message: `Health check failed: ${result.reason}`,
            suggestions: ['Check system logs for more details']
          });
        }
      });

      const report = this.generateHealthReport(processedChecks, new Date().toISOString());
      report.executionTime = Date.now() - startTime;

      // Cache the result
      this.healthCache.set(cacheKey, report);

      return report;
    } catch (error) {
      return this.generateErrorReport(error instanceof Error ? error.message : 'Unknown error', Date.now() - startTime);
    }
  }

  /**
   * Check project configuration health
   */
  private async checkProjectConfigurationHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const validation = await this.configService.validate();

      if (validation.valid) {
        return {
          category: 'Configuration',
          status: 'healthy',
          message: 'Project configuration is valid',
          metadata: {
            validationScore: this.calculateValidationScore(validation)
          }
        };
      }

      return {
        category: 'Configuration',
        status: validation.errors.length > 0 ? 'error' : 'warning',
        message: `Configuration has ${validation.errors.length} errors and ${validation.warnings.length} warnings`,
        suggestions: [
          'Run "webkit config validate" for detailed information',
          'Check configuration syntax and required fields'
        ],
        metadata: {
          errors: validation.errors,
          warnings: validation.warnings
        }
      };
    } catch (error) {
      return {
        category: 'Configuration',
        status: 'error',
        message: `Configuration validation failed: ${error}`,
        suggestions: ['Check configuration file permissions and format']
      };
    }
  }

  /**
   * Check dependencies health
   */
  private async checkDependenciesHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const dependencies = projectConfig.dependencies || {};
      const issues: string[] = [];
      const suggestions: string[] = [];

      // Check for critical dependencies
      const criticalDeps = ['@sveltejs/kit', 'svelte', 'tailwindcss', 'daisyui'];
      const missingDeps = criticalDeps.filter(dep => !dependencies[dep]);

      if (missingDeps.length > 0) {
        issues.push(`Missing critical dependencies: ${missingDeps.join(', ')}`);
        suggestions.push(`Install missing dependencies: ${missingDeps.map(dep => `npm install ${dep}`).join(' ')}`);
      }

      // Check version compatibility
      const versionIssues = this.checkVersionCompatibility(dependencies);
      if (versionIssues.length > 0) {
        issues.push(...versionIssues);
        suggestions.push('Update dependencies to compatible versions');
      }

      return {
        category: 'Dependencies',
        status: issues.length > 0 ? 'error' : 'healthy',
        message: issues.length > 0 ? `Found ${issues.length} dependency issues` : 'All dependencies are healthy',
        suggestions: suggestions.length > 0 ? suggestions : undefined,
        metadata: {
          dependenciesCount: Object.keys(dependencies).length,
          issues: issues
        }
      };
    } catch (error) {
      return {
        category: 'Dependencies',
        status: 'error',
        message: `Dependency check failed: ${error}`,
        suggestions: ['Check package.json and network connectivity']
      };
    }
  }

  /**
   * Check Daisy UI health
   */
  private async checkDaisyUIHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const daisyUIConfig = await this.daisyUIService.generateConfiguration(projectConfig);
      const validation = await this.daisyUIService.validateConfiguration(daisyUIConfig);

      if (validation.valid) {
        return {
          category: 'Daisy UI',
          status: 'healthy',
          message: 'Daisy UI configuration is valid',
          metadata: {
            theme: projectConfig.theme || 'light',
            components: projectConfig.components || [],
            validationScore: validation.score
          }
        };
      }

      return {
        category: 'Daisy UI',
        status: validation.errors.length > 0 ? 'error' : 'warning',
        message: `Daisy UI configuration has issues (score: ${validation.score})`,
        suggestions: [
          'Check theme availability',
          'Validate component configurations',
          'Run "webkit theme validate" for detailed information'
        ],
        metadata: {
          errors: validation.errors,
          warnings: validation.warnings,
          score: validation.score
        }
      };
    } catch (error) {
      return {
        category: 'Daisy UI',
        status: 'error',
        message: `Daisy UI check failed: ${error}`,
        suggestions: ['Check Daisy UI installation and theme configuration']
      };
    }
  }

  /**
   * Check file system health
   */
  private async checkFileSystemHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const fs = await import('fs/promises');
      const path = await import('path');
      const issues: string[] = [];
      const suggestions: string[] = [];

      // Check if project directory exists
      const projectPath = process.cwd();
      try {
        await fs.access(projectPath);
      } catch {
        issues.push('Project directory not accessible');
        suggestions.push('Check project directory permissions');
      }

      // Check for required files
      const requiredFiles = ['package.json', 'svelte.config.js'];
      const missingFiles: string[] = [];

      for (const file of requiredFiles) {
        try {
          await fs.access(path.join(projectPath, file));
        } catch {
          missingFiles.push(file);
        }
      }

      if (missingFiles.length > 0) {
        issues.push(`Missing required files: ${missingFiles.join(', ')}`);
        suggestions.push('Initialize project with required configuration files');
      }

      return {
        category: 'File System',
        status: issues.length > 0 ? 'error' : 'healthy',
        message: issues.length > 0 ? `Found ${issues.length} file system issues` : 'File system is healthy',
        suggestions: suggestions.length > 0 ? suggestions : undefined,
        metadata: {
          projectPath,
          issues: issues
        }
      };
    } catch (error) {
      return {
        category: 'File System',
        status: 'error',
        message: `File system check failed: ${error}`,
        suggestions: ['Check file system permissions and accessibility']
      };
    }
  }

  /**
   * Check performance health
   */
  private async checkPerformanceHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const issues: string[] = [];
      const suggestions: string[] = [];

      // Check configuration size
      const configSize = JSON.stringify(projectConfig).length;
      if (configSize > 50000) { // 50KB
        issues.push('Project configuration is large (>50KB)');
        suggestions.push('Consider splitting configuration into multiple files');
      }

      // Check component count
      const componentCount = projectConfig.components?.length || 0;
      if (componentCount > 20) {
        issues.push('Many components configured (>20)');
        suggestions.push('Consider lazy loading or code splitting');
      }

      // Check theme complexity
      if (projectConfig.themes && projectConfig.themes.length > 5) {
        issues.push('Many themes configured (>5)');
        suggestions.push('Consider reducing theme count for better performance');
      }

      return {
        category: 'Performance',
        status: issues.length > 0 ? 'warning' : 'healthy',
        message: issues.length > 0 ? `Found ${issues.length} performance considerations` : 'Performance is optimal',
        suggestions: suggestions.length > 0 ? suggestions : undefined,
        metadata: {
          configSize,
          componentCount,
          themeCount: projectConfig.themes?.length || 1,
          issues: issues
        }
      };
    } catch (error) {
      return {
        category: 'Performance',
        status: 'error',
        message: `Performance check failed: ${error}`,
        suggestions: ['Check system resources and configuration complexity']
      };
    }
  }

  /**
   * Check security health
   */
  private async checkSecurityHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const issues: string[] = [];
      const suggestions: string[] = [];

      // Check for security-related configurations
      const port = projectConfig.build?.devServer?.port || 3000;
      if (port < 1024) {
        issues.push('Development server port is privileged (<1024)');
        suggestions.push('Use port 1024 or higher for development');
      }

      // Check for sensitive information in configuration
      const configStr = JSON.stringify(projectConfig).toLowerCase();
      const sensitivePatterns = ['password', 'secret', 'key', 'token'];
      const foundPatterns = sensitivePatterns.filter(pattern => configStr.includes(pattern));

      if (foundPatterns.length > 0) {
        issues.push(`Potential sensitive information found: ${foundPatterns.join(', ')}`);
        suggestions.push('Move sensitive information to environment variables');
      }

      return {
        category: 'Security',
        status: issues.length > 0 ? 'warning' : 'healthy',
        message: issues.length > 0 ? `Found ${issues.length} security considerations` : 'Security is healthy',
        suggestions: suggestions.length > 0 ? suggestions : undefined,
        metadata: {
          port,
          foundPatterns: foundPatterns,
          issues: issues
        }
      };
    } catch (error) {
      return {
        category: 'Security',
        status: 'error',
        message: `Security check failed: ${error}`,
        suggestions: ['Check configuration for security issues']
      };
    }
  }

  /**
   * Check compatibility health
   */
  private async checkCompatibilityHealth(projectConfig: ProjectConfiguration): Promise<HealthCheck> {
    try {
      const issues: string[] = [];
      const suggestions: string[] = [];

      // Check Node.js version compatibility
      const nodeVersion = process.version;
      const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
      if (majorVersion < 18) {
        issues.push(`Node.js version ${nodeVersion} is outdated`);
        suggestions.push('Upgrade to Node.js 18 or higher');
      }

      // Check template compatibility with theme
      if (projectConfig.template === 'cms' && !projectConfig.theme) {
        issues.push('CMS template requires theme configuration');
        suggestions.push('Configure a theme for CMS template');
      }

      return {
        category: 'Compatibility',
        status: issues.length > 0 ? 'warning' : 'healthy',
        message: issues.length > 0 ? `Found ${issues.length} compatibility issues` : 'Compatibility is healthy',
        suggestions: suggestions.length > 0 ? suggestions : undefined,
        metadata: {
          nodeVersion,
          template: projectConfig.template || 'base',
          theme: projectConfig.theme || 'light',
          issues: issues
        }
      };
    } catch (error) {
      return {
        category: 'Compatibility',
        status: 'error',
        message: `Compatibility check failed: ${error}`,
        suggestions: ['Check system requirements and configuration compatibility']
      };
    }
  }

  /**
   * Generate health report from checks
   */
  private generateHealthReport(checks: HealthCheck[], timestamp: string): HealthReport {
    const summary = {
      total: checks.length,
      healthy: checks.filter(c => c.status === 'healthy').length,
      warning: checks.filter(c => c.status === 'warning').length,
      error: checks.filter(c => c.status === 'error').length
    };

    const score = this.calculateHealthScore(checks);
    const overall = this.determineOverallStatus(checks);
    const recommendations = this.generateRecommendations(checks);

    return {
      overall,
      score,
      checks,
      summary,
      recommendations,
      timestamp,
      executionTime: 0 // Will be set by the calling method
    };
  }

  /**
   * Generate error report
   */
  private generateErrorReport(error: string, executionTime: number): HealthReport {
    return {
      overall: 'error',
      score: 0,
      checks: [{
        category: 'System',
        status: 'error',
        message: `Health check system error: ${error}`,
        suggestions: ['Check system logs and try again']
      }],
      summary: {
        total: 1,
        healthy: 0,
        warning: 0,
        error: 1
      },
      recommendations: ['Check system logs and try again'],
      timestamp: new Date().toISOString(),
      executionTime
    };
  }

  /**
   * Calculate health score
   */
  private calculateHealthScore(checks: HealthCheck[]): number {
    if (checks.length === 0) return 1.0;

    let totalScore = 0;
    checks.forEach(check => {
      switch (check.status) {
        case 'healthy':
          totalScore += 1.0;
          break;
        case 'warning':
          totalScore += 0.5;
          break;
        case 'error':
          totalScore += 0.0;
          break;
      }
    });

    return totalScore / checks.length;
  }

  /**
   * Determine overall status
   */
  private determineOverallStatus(checks: HealthCheck[]): 'healthy' | 'warning' | 'error' {
    const errorCount = checks.filter(c => c.status === 'error').length;
    const warningCount = checks.filter(c => c.status === 'warning').length;

    if (errorCount > 0) return 'error';
    if (warningCount > 0) return 'warning';
    return 'healthy';
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(checks: HealthCheck[]): string[] {
    const recommendations: string[] = [];

    checks.forEach(check => {
      if (check.suggestions) {
        recommendations.push(...check.suggestions);
      }
    });

    // Remove duplicates and limit to top recommendations
    return [...new Set(recommendations)].slice(0, 5);
  }

  /**
   * Generate cache key
   */
  private generateCacheKey(projectConfig: ProjectConfiguration): string {
    return `health:${JSON.stringify({
      projectName: projectConfig.projectName,
      theme: projectConfig.theme,
      template: projectConfig.template,
      componentCount: projectConfig.components?.length || 0,
      dependenciesCount: Object.keys(projectConfig.dependencies || {}).length
    })}`;
  }

  /**
   * Check if cache is valid
   */
  private isCacheValid(report: HealthReport): boolean {
    const cacheAge = Date.now() - new Date(report.timestamp).getTime();
    return cacheAge < this.cacheTimeout;
  }

  /**
   * Calculate validation score
   */
  private calculateValidationScore(validation: { valid: boolean; errors: string[]; warnings: string[] }): number {
    if (validation.valid) return 1.0;

    const errorPenalty = validation.errors.length * 0.2;
    const warningPenalty = validation.warnings.length * 0.05;

    return Math.max(0, 1.0 - errorPenalty - warningPenalty);
  }

  /**
   * Check version compatibility
   */
  private checkVersionCompatibility(dependencies: Record<string, string>): string[] {
    const issues: string[] = [];

    // Check for known version conflicts
    const svelteVersion = dependencies['svelte'];
    const svelteKitVersion = dependencies['@sveltejs/kit'];

    if (svelteVersion && svelteKitVersion) {
      const svelteMajor = parseInt(svelteVersion.replace('^', '').split('.')[0]);
      const svelteKitMajor = parseInt(svelteKitVersion.replace('^', '').split('.')[0]);

      if (svelteMajor < 4 && svelteKitMajor >= 2) {
        issues.push('Svelte version 4+ is recommended for SvelteKit 2+');
      }
    }

    return issues;
  }

  /**
   * Get category name by index
   */
  private getCategoryName(index: number): string {
    const categories = [
      'Configuration',
      'Dependencies',
      'Daisy UI',
      'File System',
      'Performance',
      'Security',
      'Compatibility'
    ];
    return categories[index] || 'Unknown';
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.healthCache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { cacheSize: number; cacheTimeout: number } {
    return {
      cacheSize: this.healthCache.size,
      cacheTimeout: this.cacheTimeout
    };
  }
}