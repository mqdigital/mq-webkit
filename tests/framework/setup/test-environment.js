/**
 * Test Environment Management System
 * Phase 3.11 - Task T071
 *
 * Provides comprehensive test environment setup, management, and isolation
 * for reliable and reproducible testing across different scenarios.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';
import { execSync, spawn } from 'child_process';
import { TestConfigManager } from '../config/test-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Environment Types
 */
export const EnvironmentType = {
  DEVELOPMENT: 'development',
  TESTING: 'testing',
  STAGING: 'staging',
  PRODUCTION: 'production',
  CI_CD: 'ci_cd',
  E2E: 'e2e',
  UNIT: 'unit',
  INTEGRATION: 'integration',
  PERFORMANCE: 'performance',
  SECURITY: 'security'
};

/**
 * Isolation Levels
 */
export const IsolationLevel = {
  NONE: 'none',
  PROCESS: 'process',
  CONTAINER: 'container',
  VM: 'vm',
  NETWORK: 'network'
};

/**
 * Resource Types
 */
export const ResourceType = {
  DATABASE: 'database',
  FILE_SYSTEM: 'file_system',
  NETWORK: 'network',
  MEMORY: 'memory',
  CPU: 'cpu',
  STORAGE: 'storage',
  CACHE: 'cache',
  QUEUE: 'queue'
};

/**
 * Test Environment Manager
 */
export class TestEnvironmentManager {
  constructor(options = {}) {
    this.options = {
      environment: options.environment || EnvironmentType.TESTING,
      isolationLevel: options.isolationLevel || IsolationLevel.PROCESS,
      baseDir: options.baseDir || './test-environments',
      enableCleanup: options.enableCleanup !== false,
      enableBackup: options.enableBackup !== false,
      enableMonitoring: options.enableMonitoring !== false,
      enableParallel: options.enableParallel !== false,
      maxParallelEnvironments: options.maxParallelEnvironments || 5,
      configManager: options.configManager || new TestConfigManager(),
      ...options
    };

    this.environments = new Map();
    this.resources = new Map();
    this.monitors = new Map();
    this.activeSessions = new Set();
    this.cleanupHooks = new Set();

    this.initializeEnvironmentTypes();
    this.initializeResourceManagers();
  }

  initializeEnvironmentTypes() {
    // Define environment templates
    this.environmentTemplates = {
      [EnvironmentType.DEVELOPMENT]: {
        nodeEnv: 'development',
        debugMode: true,
        logLevel: 'debug',
        features: {
          hotReload: true,
          sourceMaps: true,
          devTools: true,
          verboseErrors: true
        },
        resources: {
          [ResourceType.MEMORY]: '2GB',
          [ResourceType.CPU]: '2 cores',
          [ResourceType.STORAGE]: '5GB'
        }
      },
      [EnvironmentType.TESTING]: {
        nodeEnv: 'test',
        debugMode: false,
        logLevel: 'info',
        features: {
          testRunner: true,
          coverage: true,
          mockServices: true,
          isolation: true
        },
        resources: {
          [ResourceType.MEMORY]: '1GB',
          [ResourceType.CPU]: '1 core',
          [ResourceType.STORAGE]: '2GB'
        }
      },
      [EnvironmentType.E2E]: {
        nodeEnv: 'test',
        debugMode: true,
        logLevel: 'info',
        features: {
          browserAutomation: true,
          screenshotCapture: true,
          videoRecording: false,
          networkSimulation: true
        },
        resources: {
          [ResourceType.MEMORY]: '4GB',
          [ResourceType.CPU]: '2 cores',
          [ResourceType.STORAGE]: '10GB'
        }
      },
      [EnvironmentType.PERFORMANCE]: {
        nodeEnv: 'production',
        debugMode: false,
        logLevel: 'warn',
        features: {
          profiling: true,
          monitoring: true,
          loadTesting: true,
          benchmarking: true
        },
        resources: {
          [ResourceType.MEMORY]: '8GB',
          [ResourceType.CPU]: '4 cores',
          [ResourceType.STORAGE]: '20GB'
        }
      }
    };
  }

  initializeResourceManagers() {
    this.resourceManagers = {
      [ResourceType.DATABASE]: new DatabaseResourceManager(),
      [ResourceType.FILE_SYSTEM]: new FileSystemResourceManager(),
      [ResourceType.NETWORK]: new NetworkResourceManager(),
      [ResourceType.MEMORY]: new MemoryResourceManager(),
      [ResourceType.CACHE]: new CacheResourceManager(),
      [ResourceType.QUEUE]: new QueueResourceManager()
    };
  }

  async createEnvironment(name, environmentType, options = {}) {
    const envId = this.generateEnvironmentId(name);

    try {
      // Check if environment already exists
      if (this.environments.has(envId)) {
        throw new Error(`Environment ${envId} already exists`);
      }

      // Get environment template
      const template = this.environmentTemplates[environmentType];
      if (!template) {
        throw new Error(`Unknown environment type: ${environmentType}`);
      }

      // Create environment configuration
      const environmentConfig = {
        id: envId,
        name,
        type: environmentType,
        status: 'creating',
        createdAt: Date.now(),
        config: { ...template, ...options },
        resources: {},
        processes: [],
        dependencies: [],
        isolation: this.options.isolationLevel
      };

      // Create environment directory
      const envDir = path.join(this.options.baseDir, envId);
      await fs.mkdir(envDir, { recursive: true });

      // Setup isolation
      await this.setupIsolation(environmentConfig);

      // Allocate resources
      await this.allocateResources(environmentConfig);

      // Install dependencies
      await this.installDependencies(environmentConfig);

      // Start monitoring
      if (this.options.enableMonitoring) {
        await this.startMonitoring(environmentConfig);
      }

      // Store environment
      this.environments.set(envId, environmentConfig);
      environmentConfig.status = 'ready';

      return environmentConfig;

    } catch (error) {
      // Cleanup on failure
      if (this.options.enableCleanup) {
        await this.cleanupEnvironment(envId);
      }
      throw new Error(`Failed to create environment ${envId}: ${error.message}`);
    }
  }

  async setupIsolation(environmentConfig) {
    switch (this.options.isolationLevel) {
      case IsolationLevel.CONTAINER:
        await this.setupContainerIsolation(environmentConfig);
        break;
      case IsolationLevel.PROCESS:
        await this.setupProcessIsolation(environmentConfig);
        break;
      case IsolationLevel.NETWORK:
        await this.setupNetworkIsolation(environmentConfig);
        break;
      case IsolationLevel.VM:
        await this.setupVMIsolation(environmentConfig);
        break;
      default:
        // No isolation
        break;
    }
  }

  async setupProcessIsolation(environmentConfig) {
    const envDir = path.join(this.options.baseDir, environmentConfig.id);

    // Create isolated process configuration
    environmentConfig.isolationConfig = {
      workingDirectory: envDir,
      environmentVariables: {
        NODE_ENV: environmentConfig.config.nodeEnv,
        TEST_ENV_ID: environmentConfig.id,
        PATH: process.env.PATH
      },
      processLimits: {
        maxMemory: this.parseMemoryLimit(environmentConfig.config.resources[ResourceType.MEMORY]),
        maxCpuTime: 300000, // 5 minutes
        maxFileSize: 1024 * 1024 * 100 // 100MB
      }
    };
  }

  async setupContainerIsolation(environmentConfig) {
    // Create Docker container configuration
    environmentConfig.isolationConfig = {
      containerName: `webkit-test-${environmentConfig.id}`,
      image: 'node:18-alpine',
      ports: [],
      volumes: [],
      environment: {
        NODE_ENV: environmentConfig.config.nodeEnv,
        TEST_ENV_ID: environmentConfig.id
      },
      resources: {
        memory: environmentConfig.config.resources[ResourceType.MEMORY],
        cpus: environmentConfig.config.resources[ResourceType.CPU]
      }
    };

    // Note: Docker integration would be implemented here
    // This is a placeholder for container setup
  }

  async setupNetworkIsolation(environmentConfig) {
    environmentConfig.isolationConfig = {
      networkNamespace: `test-net-${environmentConfig.id}`,
      dnsServers: ['8.8.8.8', '8.8.4.4'],
      firewallRules: [
        // Allow localhost
        { direction: 'in', source: '127.0.0.1', action: 'allow' },
        // Allow outbound connections
        { direction: 'out', action: 'allow' }
      ],
      portMappings: {}
    };
  }

  async setupVMIsolation(environmentConfig) {
    environmentConfig.isolationConfig = {
      vmName: `webkit-vm-${environmentConfig.id}`,
      osType: 'linux',
      cpuCount: 2,
      memorySize: '2048MB',
      diskSize: '20GB',
      networkAdapter: 'nat'
    };

    // Note: VM integration would be implemented here
    // This is a placeholder for VM setup
  }

  async allocateResources(environmentConfig) {
    const resources = environmentConfig.config.resources;

    for (const [resourceType, allocation] of Object.entries(resources)) {
      const manager = this.resourceManagers[resourceType];
      if (manager) {
        try {
          const resource = await manager.allocate(allocation, environmentConfig);
          environmentConfig.resources[resourceType] = resource;
        } catch (error) {
          console.error(`Failed to allocate ${resourceType}:`, error);
          // Continue with other resources even if one fails
        }
      }
    }
  }

  async installDependencies(environmentConfig) {
    const envDir = path.join(this.options.baseDir, environmentConfig.id);

    try {
      // Copy package.json if it exists
      const packageJsonPath = path.join(process.cwd(), 'package.json');
      if (await this.fileExists(packageJsonPath)) {
        await fs.copyFile(packageJsonPath, path.join(envDir, 'package.json'));
      }

      // Install dependencies
      if (environmentConfig.dependencies.length > 0) {
        await this.executeCommand(envDir, 'npm install', {
          cwd: envDir,
          env: environmentConfig.isolationConfig?.environmentVariables
        });
      }

    } catch (error) {
      console.warn(`Dependency installation warning: ${error.message}`);
      // Don't fail the environment setup for dependency issues
    }
  }

  async startMonitoring(environmentConfig) {
    const monitor = new EnvironmentMonitor(environmentConfig);
    await monitor.start();
    this.monitors.set(environmentConfig.id, monitor);
  }

  async executeInEnvironment(environmentId, command, options = {}) {
    const environment = this.environments.get(environmentId);
    if (!environment) {
      throw new Error(`Environment ${environmentId} not found`);
    }

    if (environment.status !== 'ready') {
      throw new Error(`Environment ${environmentId} is not ready (status: ${environment.status})`);
    }

    const envDir = path.join(this.options.baseDir, environmentId);

    return await this.executeCommand(envDir, command, {
      cwd: envDir,
      env: {
        ...environment.isolationConfig?.environmentVariables,
        ...options.env
      },
      timeout: options.timeout || 30000,
      ...options
    });
  }

  async executeCommand(cwd, command, options = {}) {
    return new Promise((resolve, reject) => {
      const child = spawn(command, {
        cwd,
        shell: true,
        env: { ...process.env, ...options.env },
        timeout: options.timeout
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve({ stdout, stderr, code });
        } else {
          reject(new Error(`Command failed with exit code ${code}: ${stderr}`));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  async getEnvironment(environmentId) {
    const environment = this.environments.get(environmentId);
    if (!environment) {
      throw new Error(`Environment ${environmentId} not found`);
    }

    // Add resource usage information
    const monitor = this.monitors.get(environmentId);
    if (monitor) {
      environment.resourceUsage = await monitor.getStats();
    }

    return environment;
  }

  async listEnvironments() {
    const environments = [];

    for (const [id, environment] of this.environments) {
      environments.push(await this.getEnvironment(id));
    }

    return environments;
  }

  async stopEnvironment(environmentId) {
    const environment = this.environments.get(environmentId);
    if (!environment) {
      throw new Error(`Environment ${environmentId} not found`);
    }

    environment.status = 'stopping';

    try {
      // Stop monitoring
      const monitor = this.monitors.get(environmentId);
      if (monitor) {
        await monitor.stop();
        this.monitors.delete(environmentId);
      }

      // Cleanup resources
      await this.cleanupResources(environmentId);

      // Stop processes
      await this.stopProcesses(environmentId);

      environment.status = 'stopped';

    } catch (error) {
      environment.status = 'error';
      throw new Error(`Failed to stop environment ${environmentId}: ${error.message}`);
    }
  }

  async cleanupEnvironment(environmentId) {
    try {
      await this.stopEnvironment(environmentId);

      // Remove environment directory
      const envDir = path.join(this.options.baseDir, environmentId);
      if (await this.fileExists(envDir)) {
        await fs.rm(envDir, { recursive: true, force: true });
      }

      // Remove from tracking
      this.environments.delete(environmentId);
      this.activeSessions.delete(environmentId);

    } catch (error) {
      console.error(`Cleanup warning for ${environmentId}:`, error);
    }
  }

  async cleanupResources(environmentId) {
    const environment = this.environments.get(environmentId);
    if (!environment) return;

    for (const [resourceType, resource] of Object.entries(environment.resources)) {
      const manager = this.resourceManagers[resourceType];
      if (manager && resource) {
        try {
          await manager.release(resource);
        } catch (error) {
          console.warn(`Failed to release ${resourceType} resource:`, error);
        }
      }
    }
  }

  async stopProcesses(environmentId) {
    const environment = this.environments.get(environmentId);
    if (!environment) return;

    for (const process of environment.processes) {
      try {
        if (process.pid) {
          process.kill('SIGTERM');
          // Force kill if still running
          setTimeout(() => {
            try {
              process.kill('SIGKILL');
            } catch (e) {
              // Process already terminated
            }
          }, 5000);
        }
      } catch (error) {
        console.warn(`Failed to stop process ${process.pid}:`, error);
      }
    }
  }

  async cloneEnvironment(sourceId, targetName) {
    const sourceEnvironment = this.environments.get(sourceId);
    if (!sourceEnvironment) {
      throw new Error(`Source environment ${sourceId} not found`);
    }

    // Create new environment with same configuration
    const newEnvironment = await this.createEnvironment(
      targetName,
      sourceEnvironment.type,
      sourceEnvironment.config
    );

    // Copy data from source to target
    await this.copyEnvironmentData(sourceId, newEnvironment.id);

    return newEnvironment;
  }

  async copyEnvironmentData(sourceId, targetId) {
    const sourceDir = path.join(this.options.baseDir, sourceId);
    const targetDir = path.join(this.options.baseDir, targetId);

    if (await this.fileExists(sourceDir)) {
      // Copy all files except environment-specific configurations
      await fs.cp(sourceDir, targetDir, {
        recursive: true,
        filter: (src) => {
          const relativePath = path.relative(sourceDir, src);
          // Skip environment-specific files
          return !relativePath.includes('.env') &&
                 !relativePath.includes('node_modules');
        }
      });
    }
  }

  async backupEnvironment(environmentId, backupPath) {
    const environment = this.environments.get(environmentId);
    if (!environment) {
      throw new Error(`Environment ${environmentId} not found`);
    }

    const envDir = path.join(this.options.baseDir, environmentId);
    const backupData = {
      environmentId,
      timestamp: Date.now(),
      config: environment.config,
      resources: environment.resources,
      status: environment.status
    };

    // Create backup directory
    await fs.mkdir(backupPath, { recursive: true });

    // Save environment metadata
    const metadataPath = path.join(backupPath, 'environment-metadata.json');
    await fs.writeFile(metadataPath, JSON.stringify(backupData, null, 2));

    // Copy environment files
    if (await this.fileExists(envDir)) {
      const filesBackupPath = path.join(backupPath, 'files');
      await fs.cp(envDir, filesBackupPath, { recursive: true });
    }

    return backupPath;
  }

  async restoreEnvironment(environmentId, backupPath) {
    // Clean up existing environment
    await this.cleanupEnvironment(environmentId);

    // Load backup metadata
    const metadataPath = path.join(backupPath, 'environment-metadata.json');
    const backupData = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));

    // Recreate environment
    const environment = await this.createEnvironment(
      backupData.environmentId,
      backupData.config.type,
      backupData.config
    );

    // Restore files
    const filesBackupPath = path.join(backupPath, 'files');
    if (await this.fileExists(filesBackupPath)) {
      const envDir = path.join(this.options.baseDir, environmentId);
      await fs.cp(filesBackupPath, envDir, { recursive: true });
    }

    return environment;
  }

  async getEnvironmentStats(environmentId) {
    const environment = this.environments.get(environmentId);
    if (!environment) {
      throw new Error(`Environment ${environmentId} not found`);
    }

    const monitor = this.monitors.get(environmentId);
    const stats = monitor ? await monitor.getStats() : {};

    return {
      id: environmentId,
      status: environment.status,
      type: environment.type,
      uptime: Date.now() - environment.createdAt,
      resources: environment.resources,
      stats,
      processes: environment.processes.length
    };
  }

  generateEnvironmentId(name) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6);
    const sanitizedName = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    return `${sanitizedName}-${timestamp}-${random}`;
  }

  parseMemoryLimit(memoryString) {
    if (typeof memoryString === 'number') return memoryString;

    const units = { GB: 1024 * 1024 * 1024, MB: 1024 * 1024, KB: 1024 };
    const match = memoryString.match(/^(\d+)(GB|MB|KB)?$/i);
    if (!match) return 1024 * 1024 * 1024; // Default 1GB

    const value = parseInt(match[1]);
    const unit = match[2]?.toUpperCase() || 'GB';
    return value * units[unit];
  }

  async fileExists(filePath) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async cleanupAll() {
    const environmentIds = Array.from(this.environments.keys());

    for (const environmentId of environmentIds) {
      try {
        await this.cleanupEnvironment(environmentId);
      } catch (error) {
        console.error(`Failed to cleanup environment ${environmentId}:`, error);
      }
    }

    // Stop all monitors
    for (const monitor of this.monitors.values()) {
      await monitor.stop();
    }
    this.monitors.clear();

    // Clear all tracking
    this.environments.clear();
    this.resources.clear();
    this.activeSessions.clear();
  }

  getSummary() {
    return {
      totalEnvironments: this.environments.size,
      activeEnvironments: Array.from(this.environments.values()).filter(e => e.status === 'ready').length,
      activeMonitors: this.monitors.size,
      activeSessions: this.activeSessions.size,
      isolationLevel: this.options.isolationLevel,
      baseDirectory: this.options.baseDir,
      cleanupEnabled: this.options.enableCleanup,
      backupEnabled: this.options.enableBackup,
      monitoringEnabled: this.options.enableMonitoring
    };
  }
}

/**
 * Resource Manager Base Class
 */
class ResourceManager {
  async allocate(allocation, environment) {
    throw new Error('allocate method must be implemented');
  }

  async release(resource) {
    throw new Error('release method must be implemented');
  }
}

/**
 * Database Resource Manager
 */
class DatabaseResourceManager extends ResourceManager {
  async allocate(allocation, environment) {
    // Placeholder for database resource allocation
    return {
      type: ResourceType.DATABASE,
      allocation,
      connectionString: `sqlite::memory:${environment.id}.db`,
      createdAt: Date.now()
    };
  }

  async release(resource) {
    // Clean up database resources
    if (resource.connectionString) {
      // Close database connections, clean up files, etc.
    }
  }
}

/**
 * File System Resource Manager
 */
class FileSystemResourceManager extends ResourceManager {
  async allocate(allocation, environment) {
    const envDir = path.join(environment.options?.baseDir || './test-environments', environment.id);

    // Create temporary directories
    await fs.mkdir(path.join(envDir, 'temp'), { recursive: true });
    await fs.mkdir(path.join(envDir, 'uploads'), { recursive: true });
    await fs.mkdir(path.join(envDir, 'logs'), { recursive: true });

    return {
      type: ResourceType.FILE_SYSTEM,
      allocation,
      basePath: envDir,
      tempPath: path.join(envDir, 'temp'),
      uploadPath: path.join(envDir, 'uploads'),
      logPath: path.join(envDir, 'logs'),
      createdAt: Date.now()
    };
  }

  async release(resource) {
    // Clean up file system resources
    if (resource.basePath) {
      try {
        await fs.rm(resource.basePath, { recursive: true, force: true });
      } catch (error) {
        console.warn('Failed to cleanup file system resources:', error);
      }
    }
  }
}

/**
 * Network Resource Manager
 */
class NetworkResourceManager extends ResourceManager {
  async allocate(allocation, environment) {
    // Placeholder for network resource allocation
    return {
      type: ResourceType.NETWORK,
      allocation,
      ports: [],
      proxyUrl: null,
      createdAt: Date.now()
    };
  }

  async release(resource) {
    // Clean up network resources
  }
}

/**
 * Memory Resource Manager
 */
class MemoryResourceManager extends ResourceManager {
  async allocate(allocation, environment) {
    return {
      type: ResourceType.MEMORY,
      allocation,
      usage: 0,
      limit: this.parseMemory(allocation),
      createdAt: Date.now()
    };
  }

  async release(resource) {
    // Memory cleanup is handled by garbage collector
  }

  parseMemory(memoryString) {
    if (typeof memoryString === 'number') return memoryString;

    const units = { GB: 1024 * 1024 * 1024, MB: 1024 * 1024, KB: 1024 };
    const match = memoryString.match(/^(\d+)(GB|MB|KB)?$/i);
    if (!match) return 1024 * 1024 * 1024;

    const value = parseInt(match[1]);
    const unit = match[2]?.toUpperCase() || 'GB';
    return value * units[unit];
  }
}

/**
 * Cache Resource Manager
 */
class CacheResourceManager extends ResourceManager {
  async allocate(allocation, environment) {
    return {
      type: ResourceType.CACHE,
      allocation,
      store: new Map(),
      maxSize: this.parseSize(allocation),
      createdAt: Date.now()
    };
  }

  async release(resource) {
    // Clear cache
    resource.store.clear();
  }

  parseSize(sizeString) {
    if (typeof sizeString === 'number') return sizeString;

    const units = { GB: 1024 * 1024 * 1024, MB: 1024 * 1024, KB: 1024 };
    const match = sizeString.match(/^(\d+)(GB|MB|KB)?$/i);
    if (!match) return 100 * 1024 * 1024; // Default 100MB

    const value = parseInt(match[1]);
    const unit = match[2]?.toUpperCase() || 'MB';
    return value * units[unit];
  }
}

/**
 * Queue Resource Manager
 */
class QueueResourceManager extends ResourceManager {
  async allocate(allocation, environment) {
    return {
      type: ResourceType.QUEUE,
      allocation,
      queues: new Map(),
      maxQueues: 10,
      createdAt: Date.now()
    };
  }

  async release(resource) {
    // Clear all queues
    for (const queue of resource.queues.values()) {
      queue.clear();
    }
    resource.queues.clear();
  }
}

/**
 * Environment Monitor
 */
class EnvironmentMonitor {
  constructor(environment) {
    this.environment = environment;
    this.stats = {
      startTime: Date.now(),
      memoryUsage: [],
      cpuUsage: [],
      diskUsage: [],
      networkActivity: []
    };
    this.monitoring = false;
    this.monitorInterval = null;
  }

  async start() {
    this.monitoring = true;

    // Collect stats every 5 seconds
    this.monitorInterval = setInterval(() => {
      this.collectStats();
    }, 5000);
  }

  async stop() {
    this.monitoring = false;

    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }
  }

  collectStats() {
    if (!this.monitoring) return;

    // Memory usage
    const memoryUsage = process.memoryUsage();
    this.stats.memoryUsage.push({
      timestamp: Date.now(),
      rss: memoryUsage.rss,
      heapTotal: memoryUsage.heapTotal,
      heapUsed: memoryUsage.heapUsed,
      external: memoryUsage.external
    });

    // CPU usage (simplified)
    const cpuUsage = process.cpuUsage();
    this.stats.cpuUsage.push({
      timestamp: Date.now(),
      user: cpuUsage.user,
      system: cpuUsage.system
    });

    // Keep only last 100 measurements
    if (this.stats.memoryUsage.length > 100) {
      this.stats.memoryUsage = this.stats.memoryUsage.slice(-100);
    }
    if (this.stats.cpuUsage.length > 100) {
      this.stats.cpuUsage = this.stats.cpuUsage.slice(-100);
    }
  }

  async getStats() {
    return {
      ...this.stats,
      uptime: Date.now() - this.stats.startTime,
      monitoring: this.monitoring
    };
  }
}

// Export default instance
export default new TestEnvironmentManager();