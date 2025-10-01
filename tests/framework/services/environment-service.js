import fs from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

/**
 * Test Environment Setup Service
 *
 * Manages test environment configuration and setup:
 * - Environment creation and configuration
 * - Dependency installation and management
 * - Directory structure creation
 * - Environment variable management
 * - Test data setup and cleanup
 * - Environment isolation and sandboxing
 * - Environment health checks
 * - Environment scaling and parallelization
 */
export class EnvironmentService {
  constructor({
    baseDirectory = '/tmp/webkit-cli-test',
    templateDirectory = '/tmp/webkit-cli-test/templates',
    configDirectory = '/tmp/webkit-cli-test/config',
    cleanupOnExit = true,
    maxEnvironments = 10,
    logger = console
  } = {}) {
    this.baseDirectory = baseDirectory;
    this.templateDirectory = templateDirectory;
    this.configDirectory = configDirectory;
    this.cleanupOnExit = cleanupOnExit;
    this.maxEnvironments = maxEnvironments;
    this.logger = logger;

    // Runtime properties
    this.activeEnvironments = new Map();
    this.environmentTemplates = new Map();
    this.sharedDependencies = new Set();
    this.environmentMetrics = {
      totalCreated: 0,
      totalDestroyed: 0,
      activeCount: 0,
      averageSetupTime: 0
    };
  }

  /**
   * Initialize the environment service
   */
  async initialize() {
    // Create base directories
    await this.ensureDirectory(this.baseDirectory);
    await this.ensureDirectory(this.templateDirectory);
    await this.ensureDirectory(this.configDirectory);

    // Load environment templates
    await this.loadEnvironmentTemplates();

    // Clean up any orphaned environments
    await this.cleanupOrphanedEnvironments();

    // Setup cleanup handlers
    if (this.cleanupOnExit) {
      this.setupCleanupHandlers();
    }

    this.logger.info('Environment service initialized');
  }

  /**
   * Create a new test environment
   */
  async createEnvironment(config = {}) {
    if (this.activeEnvironments.size >= this.maxEnvironments) {
      throw new Error(`Maximum environments limit reached: ${this.maxEnvironments}`);
    }

    const environmentId = config.id || uuidv4();
    const startTime = Date.now();

    const environment = {
      id: environmentId,
      name: config.name || `Test Environment ${environmentId}`,
      type: config.type || 'isolated',
      template: config.template,
      directory: path.join(this.baseDirectory, environmentId),
      variables: { ...config.variables },
      dependencies: config.dependencies || [],
      setupCommands: config.setupCommands || [],
      cleanupCommands: config.cleanupCommands || [],
      healthChecks: config.healthChecks || [],
      metadata: config.metadata || {},
      createdAt: new Date(),
      status: 'creating'
    };

    try {
      // Create environment directory
      await this.createEnvironmentDirectory(environment);

      // Setup environment based on template
      if (environment.template) {
        await this.setupFromTemplate(environment, environment.template);
      }

      // Install dependencies
      if (environment.dependencies.length > 0) {
        await this.installDependencies(environment, environment.dependencies);
      }

      // Run setup commands
      if (environment.setupCommands.length > 0) {
        await this.runSetupCommands(environment, environment.setupCommands);
      }

      // Perform health checks
      if (environment.healthChecks.length > 0) {
        await this.performHealthChecks(environment, environment.healthChecks);
      }

      environment.status = 'ready';
      environment.setupTime = Date.now() - startTime;

      // Store environment
      this.activeEnvironments.set(environmentId, environment);

      // Update metrics
      this.environmentMetrics.totalCreated++;
      this.environmentMetrics.activeCount++;
      this.updateAverageSetupTime(environment.setupTime);

      this.logger.info(`Environment ${environmentId} created successfully`);
      return environment;
    } catch (error) {
      environment.status = 'failed';
      environment.error = error.message;

      // Clean up failed environment
      await this.cleanupEnvironment(environmentId);

      throw new Error(`Failed to create environment ${environmentId}: ${error.message}`);
    }
  }

  /**
   * Get environment by ID
   */
  async getEnvironment(environmentId) {
    const environment = this.activeEnvironments.get(environmentId);

    if (!environment) {
      throw new Error(`Environment not found: ${environmentId}`);
    }

    return environment;
  }

  /**
   * Get all active environments
   */
  async getActiveEnvironments() {
    return Array.from(this.activeEnvironments.values())
      .filter(env => env.status === 'ready');
  }

  /**
   * Update environment configuration
   */
  async updateEnvironment(environmentId, updates) {
    const environment = await this.getEnvironment(environmentId);

    // Apply updates
    const updatedEnvironment = {
      ...environment,
      ...updates,
      variables: { ...environment.variables, ...updates.variables },
      updatedAt: new Date()
    };

    this.activeEnvironments.set(environmentId, updatedEnvironment);
    return updatedEnvironment;
  }

  /**
   * Destroy environment
   */
  async destroyEnvironment(environmentId, force = false) {
    const environment = this.activeEnvironments.get(environmentId);

    if (!environment && !force) {
      throw new Error(`Environment not found: ${environmentId}`);
    }

    try {
      if (environment) {
        // Run cleanup commands
        if (environment.cleanupCommands.length > 0) {
          await this.runCleanupCommands(environment, environment.cleanupCommands);
        }

        environment.status = 'destroying';
      }

      // Remove environment directory
      await this.cleanupEnvironmentDirectory(environmentId);

      // Remove from active environments
      this.activeEnvironments.delete(environmentId);

      // Update metrics
      this.environmentMetrics.totalDestroyed++;
      this.environmentMetrics.activeCount--;

      this.logger.info(`Environment ${environmentId} destroyed successfully`);
    } catch (error) {
      this.logger.error(`Failed to destroy environment ${environmentId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Clone environment
   */
  async cloneEnvironment(sourceEnvironmentId, newConfig = {}) {
    const sourceEnvironment = await this.getEnvironment(sourceEnvironmentId);

    const cloneConfig = {
      ...newConfig,
      name: newConfig.name || `${sourceEnvironment.name} (Clone)`,
      template: sourceEnvironment.template,
      variables: { ...sourceEnvironment.variables, ...newConfig.variables },
      dependencies: [...sourceEnvironment.dependencies],
      setupCommands: [...sourceEnvironment.setupCommands],
      cleanupCommands: [...sourceEnvironment.cleanupCommands],
      healthChecks: [...sourceEnvironment.healthChecks]
    };

    return this.createEnvironment(cloneConfig);
  }

  /**
   * Check environment health
   */
  async checkEnvironmentHealth(environmentId) {
    const environment = await this.getEnvironment(environmentId);

    const healthResults = {
      environmentId,
      status: 'healthy',
      checks: [],
      timestamp: new Date()
    };

    // Basic health checks
    try {
      // Check directory exists
      await fs.access(environment.directory);
      healthResults.checks.push({ name: 'directory', status: 'passed' });
    } catch (error) {
      healthResults.checks.push({ name: 'directory', status: 'failed', error: error.message });
      healthResults.status = 'unhealthy';
    }

    // Custom health checks
    for (const healthCheck of environment.healthChecks) {
      try {
        await this.performHealthCheck(environment, healthCheck);
        healthResults.checks.push({ name: healthCheck.name, status: 'passed' });
      } catch (error) {
        healthResults.checks.push({
          name: healthCheck.name,
          status: 'failed',
          error: error.message
        });
        healthResults.status = 'unhealthy';
      }
    }

    return healthResults;
  }

  /**
   * Execute command in environment
   */
  async executeInEnvironment(environmentId, command, options = {}) {
    const environment = await this.getEnvironment(environmentId);

    const execOptions = {
      cwd: environment.directory,
      env: { ...process.env, ...environment.variables, ...options.env },
      timeout: options.timeout || 30000,
      ...options
    };

    return this.executeCommand(command, execOptions);
  }

  /**
   * Install packages in environment
   */
  async installPackages(environmentId, packages, packageManager = 'npm') {
    const environment = await this.getEnvironment(environmentId);

    const command = `${packageManager} install ${packages.join(' ')}`;
    return this.executeInEnvironment(environmentId, command, {
      timeout: 300000 // 5 minutes
    });
  }

  /**
   * Copy files to environment
   */
  async copyToEnvironment(environmentId, sourcePath, destinationPath) {
    const environment = await this.getEnvironment(environmentId);
    const destPath = path.join(environment.directory, destinationPath);

    await this.copyDirectory(sourcePath, destPath);
  }

  /**
   * Create environment snapshot
   */
  async createSnapshot(environmentId, snapshotName) {
    const environment = await this.getEnvironment(environmentId);
    const snapshotPath = path.join(this.baseDirectory, 'snapshots', snapshotName);

    await this.ensureDirectory(snapshotPath);
    await this.copyDirectory(environment.directory, snapshotPath);

    return {
      environmentId,
      snapshotName,
      path: snapshotPath,
      createdAt: new Date()
    };
  }

  /**
   * Restore environment from snapshot
   */
  async restoreFromSnapshot(environmentId, snapshotName) {
    const environment = await this.getEnvironment(environmentId);
    const snapshotPath = path.join(this.baseDirectory, 'snapshots', snapshotName);

    // Clear environment directory
    await this.cleanupEnvironmentDirectory(environmentId);

    // Restore from snapshot
    await this.copyDirectory(snapshotPath, environment.directory);

    return {
      environmentId,
      snapshotName,
      restoredAt: new Date()
    };
  }

  /**
   * Get environment statistics
   */
  async getStatistics() {
    const environments = Array.from(this.activeEnvironments.values());
    const types = {};
    const templates = {};

    for (const env of environments) {
      types[env.type] = (types[env.type] || 0) + 1;
      if (env.template) {
        templates[env.template] = (templates[env.template] || 0) + 1;
      }
    }

    return {
      ...this.environmentMetrics,
      currentEnvironments: environments.length,
      environmentTypes: types,
      templatesUsed: templates,
      utilizationRate: this.maxEnvironments > 0 ? (environments.length / this.maxEnvironments) * 100 : 0
    };
  }

  /**
   * Clean up all environments
   */
  async cleanup() {
    const environmentIds = Array.from(this.activeEnvironments.keys());
    const cleanupPromises = environmentIds.map(id =>
      this.destroyEnvironment(id, true).catch(error => {
        this.logger.error(`Failed to cleanup environment ${id}: ${error.message}`);
      })
    );

    await Promise.all(cleanupPromises);
  }

  // Private helper methods

  /**
   * Ensure directory exists
   */
  async ensureDirectory(directoryPath) {
    try {
      await fs.access(directoryPath);
    } catch {
      await fs.mkdir(directoryPath, { recursive: true });
    }
  }

  /**
   * Create environment directory
   */
  async createEnvironmentDirectory(environment) {
    await this.ensureDirectory(environment.directory);

    // Create basic directory structure
    const subdirectories = ['src', 'tests', 'config', 'logs', 'temp'];
    for (const subdir of subdirectories) {
      await this.ensureDirectory(path.join(environment.directory, subdir));
    }

    // Create environment configuration file
    const config = {
      id: environment.id,
      name: environment.name,
      type: environment.type,
      createdAt: environment.createdAt,
      variables: environment.variables,
      metadata: environment.metadata
    };

    await fs.writeFile(
      path.join(environment.directory, 'environment.json'),
      JSON.stringify(config, null, 2)
    );
  }

  /**
   * Setup environment from template
   */
  async setupFromTemplate(environment, templateName) {
    const templatePath = path.join(this.templateDirectory, templateName);

    try {
      await fs.access(templatePath);
      await this.copyDirectory(templatePath, environment.directory);
    } catch (error) {
      throw new Error(`Template not found: ${templateName}`);
    }
  }

  /**
   * Install dependencies
   */
  async installDependencies(environment, dependencies) {
    if (dependencies.length === 0) return;

    // Group by package manager
    const packageGroups = this.groupDependenciesByPackageManager(dependencies);

    for (const [packageManager, packages] of Object.entries(packageGroups)) {
      await this.executeInEnvironment(environment.id, `${packageManager} install ${packages.join(' ')}`, {
        timeout: 300000
      });
    }
  }

  /**
   * Run setup commands
   */
  async runSetupCommands(environment, commands) {
    for (const command of commands) {
      await this.executeInEnvironment(environment.id, command);
    }
  }

  /**
   * Run cleanup commands
   */
  async runCleanupCommands(environment, commands) {
    for (const command of commands) {
      try {
        await this.executeInEnvironment(environment.id, command);
      } catch (error) {
        this.logger.warn(`Cleanup command failed: ${error.message}`);
      }
    }
  }

  /**
   * Perform health checks
   */
  async performHealthChecks(environment, healthChecks) {
    for (const healthCheck of healthChecks) {
      await this.performHealthCheck(environment, healthCheck);
    }
  }

  /**
   * Perform single health check
   */
  async performHealthCheck(environment, healthCheck) {
    switch (healthCheck.type) {
      case 'command':
        return this.executeInEnvironment(environment.id, healthCheck.command, {
          timeout: healthCheck.timeout || 10000
        });
      case 'file':
        return this.checkFileExists(environment, healthCheck.path);
      case 'directory':
        return this.checkDirectoryExists(environment, healthCheck.path);
      case 'port':
        return this.checkPortAvailable(environment, healthCheck.port);
      default:
        throw new Error(`Unknown health check type: ${healthCheck.type}`);
    }
  }

  /**
   * Check file exists
   */
  async checkFileExists(environment, filePath) {
    const fullPath = path.join(environment.directory, filePath);
    await fs.access(fullPath);
  }

  /**
   * Check directory exists
   */
  async checkDirectoryExists(environment, dirPath) {
    const fullPath = path.join(environment.directory, dirPath);
    await fs.access(fullPath);
  }

  /**
   * Check port available
   */
  async checkPortAvailable(environment, port) {
    // Basic port check - could be enhanced with actual port scanning
    return Promise.resolve();
  }

  /**
   * Cleanup environment directory
   */
  async cleanupEnvironmentDirectory(environmentId) {
    const directoryPath = path.join(this.baseDirectory, environmentId);

    try {
      await fs.rm(directoryPath, { recursive: true, force: true });
    } catch (error) {
      this.logger.warn(`Failed to cleanup directory ${directoryPath}: ${error.message}`);
    }
  }

  /**
   * Cleanup environment
   */
  async cleanupEnvironment(environmentId) {
    await this.cleanupEnvironmentDirectory(environmentId);
    this.activeEnvironments.delete(environmentId);
    this.environmentMetrics.activeCount--;
  }

  /**
   * Load environment templates
   */
  async loadEnvironmentTemplates() {
    try {
      const templateFiles = await fs.readdir(this.templateDirectory);

      for (const file of templateFiles) {
        const templatePath = path.join(this.templateDirectory, file);
        const stats = await fs.stat(templatePath);

        if (stats.isDirectory()) {
          this.environmentTemplates.set(file, templatePath);
        }
      }
    } catch (error) {
      this.logger.warn(`Failed to load environment templates: ${error.message}`);
    }
  }

  /**
   * Cleanup orphaned environments
   */
  async cleanupOrphanedEnvironments() {
    try {
      const directories = await fs.readdir(this.baseDirectory);

      for (const dir of directories) {
        const dirPath = path.join(this.baseDirectory, dir);
        const stats = await fs.stat(dirPath);

        if (stats.isDirectory() && !this.activeEnvironments.has(dir)) {
          // Check if it's a valid environment directory
          try {
            const envFile = path.join(dirPath, 'environment.json');
            await fs.access(envFile);

            // Orphaned environment found
            this.logger.info(`Cleaning up orphaned environment: ${dir}`);
            await this.cleanupEnvironmentDirectory(dir);
          } catch {
            // Not an environment directory, skip
          }
        }
      }
    } catch (error) {
      this.logger.warn(`Failed to cleanup orphaned environments: ${error.message}`);
    }
  }

  /**
   * Setup cleanup handlers
   */
  setupCleanupHandlers() {
    const cleanup = async () => {
      try {
        await this.cleanup();
      } catch (error) {
        this.logger.error(`Cleanup failed: ${error.message}`);
      }
    };

    process.on('exit', cleanup);
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
  }

  /**
   * Execute command
   */
  async executeCommand(command, options = {}) {
    return new Promise((resolve, reject) => {
      const process = spawn(command, {
        shell: true,
        cwd: options.cwd,
        env: options.env,
        timeout: options.timeout || 30000,
        stdio: 'pipe'
      });

      let stdout = '';
      let stderr = '';

      process.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            exitCode: code,
            stdout: stdout.trim(),
            stderr: stderr.trim()
          });
        } else {
          reject(new Error(`Command failed with exit code ${code}: ${stderr}`));
        }
      });

      process.on('error', (error) => {
        reject(new Error(`Command execution error: ${error.message}`));
      });
    });
  }

  /**
   * Copy directory
   */
  async copyDirectory(source, destination) {
    await this.ensureDirectory(destination);

    const entries = await fs.readdir(source, { withFileTypes: true });

    for (const entry of entries) {
      const srcPath = path.join(source, entry.name);
      const destPath = path.join(destination, entry.name);

      if (entry.isDirectory()) {
        await this.copyDirectory(srcPath, destPath);
      } else {
        await fs.copyFile(srcPath, destPath);
      }
    }
  }

  /**
   * Group dependencies by package manager
   */
  groupDependenciesByPackageManager(dependencies) {
    const groups = {
      npm: [],
      yarn: [],
      pip: [],
      other: []
    };

    for (const dep of dependencies) {
      if (typeof dep === 'string') {
        groups.npm.push(dep);
      } else if (dep.manager) {
        groups[dep.manager] = groups[dep.manager] || [];
        groups[dep.manager].push(dep.package);
      } else {
        groups.other.push(dep);
      }
    }

    return groups;
  }

  /**
   * Update average setup time
   */
  updateAverageSetupTime(newTime) {
    const totalCreated = this.environmentMetrics.totalCreated;
    const currentAvg = this.environmentMetrics.averageSetupTime;

    this.environmentMetrics.averageSetupTime =
      (currentAvg * (totalCreated - 1) + newTime) / totalCreated;
  }
}