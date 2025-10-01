import fs from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';

/**
 * Test Cleanup and Maintenance Service
 *
 * Manages cleanup and maintenance of test resources:
 * - Temporary file and directory cleanup
 * - Process cleanup and termination
 * - Database and cache cleanup
 * - Resource leak detection and prevention
 * - Storage management and optimization
 * - System health monitoring
 * - Scheduled maintenance tasks
 * - Cleanup reporting and analytics
 */
export class CleanupService {
  constructor({
    baseDirectory = '/tmp/webkit-cli-test',
    retentionPeriod = 24 * 60 * 60 * 1000, // 24 hours
    maxStorageSize = 1024 * 1024 * 1024, // 1GB
    cleanupSchedule = '0 2 * * *', // Daily at 2 AM
    logger = console,
    enableMonitoring = true
  } = {}) {
    this.baseDirectory = baseDirectory;
    this.retentionPeriod = retentionPeriod;
    this.maxStorageSize = maxStorageSize;
    this.cleanupSchedule = cleanupSchedule;
    this.logger = logger;
    this.enableMonitoring = enableMonitoring;

    // Runtime properties
    this.cleanupHistory = [];
    this.cleanupMetrics = {
      totalCleanups: 0,
      filesRemoved: 0,
      directoriesRemoved: 0,
      bytesFreed: 0,
      processesTerminated: 0,
      lastCleanupTime: null,
      averageCleanupTime: 0
    };
    this.monitoredResources = new Map();
    this.cleanupTasks = new Map();

    // Initialize cleanup service
    this.initialize();
  }

  /**
   * Initialize cleanup service
   */
  async initialize() {
    // Ensure base directory exists
    await this.ensureDirectory(this.baseDirectory);

    // Setup monitoring if enabled
    if (this.enableMonitoring) {
      await this.startMonitoring();
    }

    // Setup scheduled cleanup
    this.setupScheduledCleanup();

    // Setup cleanup handlers
    this.setupCleanupHandlers();

    this.logger.info('Cleanup service initialized');
  }

  /**
   * Perform comprehensive cleanup
   */
  async performCleanup(options = {}) {
    const startTime = Date.now();
    const cleanupId = this.generateCleanupId();

    const cleanupSession = {
      id: cleanupId,
      startTime,
      type: options.type || 'comprehensive',
      targets: options.targets || ['all'],
      dryRun: options.dryRun || false,
      results: {
        filesRemoved: 0,
        directoriesRemoved: 0,
        bytesFreed: 0,
        processesTerminated: 0,
        errors: [],
        warnings: []
      }
    };

    try {
      this.logger.info(`Starting cleanup session ${cleanupId}`);

      // Clean temporary files
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('temp-files')) {
        await this.cleanupTemporaryFiles(cleanupSession);
      }

      // Clean old test results
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('test-results')) {
        await this.cleanupTestResults(cleanupSession);
      }

      // Clean environment directories
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('environments')) {
        await this.cleanupEnvironments(cleanupSession);
      }

      // Clean log files
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('logs')) {
        await this.cleanupLogFiles(cleanupSession);
      }

      // Clean cache files
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('cache')) {
        await this.cleanupCacheFiles(cleanupSession);
      }

      // Terminate zombie processes
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('processes')) {
        await this.cleanupZombieProcesses(cleanupSession);
      }

      // Optimize storage
      if (cleanupSession.targets.includes('all') || cleanupSession.targets.includes('storage')) {
        await this.optimizeStorage(cleanupSession);
      }

      // Update metrics
      cleanupSession.endTime = Date.now();
      cleanupSession.duration = cleanupSession.endTime - cleanupSession.startTime;
      this.updateCleanupMetrics(cleanupSession);

      // Store cleanup history
      this.cleanupHistory.push(cleanupSession);

      this.logger.info(`Cleanup session ${cleanupId} completed successfully`);
      return cleanupSession;
    } catch (error) {
      cleanupSession.endTime = Date.now();
      cleanupSession.duration = cleanupSession.endTime - startTime;
      cleanupSession.error = error.message;
      cleanupSession.results.errors.push(error.message);

      this.logger.error(`Cleanup session ${cleanupId} failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cleanup temporary files
   */
  async cleanupTemporaryFiles(cleanupSession) {
    try {
      const tempDir = path.join(this.baseDirectory, 'temp');
      const cutoffTime = Date.now() - this.retentionPeriod;

      const removed = await this.cleanupDirectory(tempDir, cutoffTime, cleanupSession.dryRun);
      cleanupSession.results.filesRemoved += removed.files;
      cleanupSession.results.directoriesRemoved += removed.directories;
      cleanupSession.results.bytesFreed += removed.bytes;

      this.logger.info(`Cleaned ${removed.files} temporary files (${this.formatBytes(removed.bytes)})`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to cleanup temporary files: ${error.message}`);
    }
  }

  /**
   * Cleanup test results
   */
  async cleanupTestResults(cleanupSession) {
    try {
      const resultsDir = path.join(this.baseDirectory, 'results');
      const cutoffTime = Date.now() - (this.retentionPeriod * 7); // Keep results longer

      const removed = await this.cleanupDirectory(resultsDir, cutoffTime, cleanupSession.dryRun);
      cleanupSession.results.filesRemoved += removed.files;
      cleanupSession.results.directoriesRemoved += removed.directories;
      cleanupSession.results.bytesFreed += removed.bytes;

      this.logger.info(`Cleaned ${removed.files} test result files (${this.formatBytes(removed.bytes)})`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to cleanup test results: ${error.message}`);
    }
  }

  /**
   * Cleanup environment directories
   */
  async cleanupEnvironments(cleanupSession) {
    try {
      const envDir = path.join(this.baseDirectory, 'environments');
      const environments = await this.findEnvironmentDirectories(envDir);

      let removedEnvs = 0;
      for (const envDir of environments) {
        if (await this.isEnvironmentExpired(envDir)) {
          if (!cleanupSession.dryRun) {
            await this.removeDirectory(envDir);
          }
          removedEnvs++;
        }
      }

      cleanupSession.results.directoriesRemoved += removedEnvs;
      this.logger.info(`Cleaned ${removedEnvs} expired environment directories`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to cleanup environments: ${error.message}`);
    }
  }

  /**
   * Cleanup log files
   */
  async cleanupLogFiles(cleanupSession) {
    try {
      const logDir = path.join(this.baseDirectory, 'logs');
      const cutoffTime = Date.now() - (this.retentionPeriod * 3); // Keep logs for 3 days

      const removed = await this.cleanupDirectory(logDir, cutoffTime, cleanupSession.dryRun);
      cleanupSession.results.filesRemoved += removed.files;
      cleanupSession.results.bytesFreed += removed.bytes;

      this.logger.info(`Cleaned ${removed.files} log files (${this.formatBytes(removed.bytes)})`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to cleanup log files: ${error.message}`);
    }
  }

  /**
   * Cleanup cache files
   */
  async cleanupCacheFiles(cleanupSession) {
    try {
      const cacheDir = path.join(this.baseDirectory, 'cache');
      const cutoffTime = Date.now() - (this.retentionPeriod / 2); // Cache expires faster

      const removed = await this.cleanupDirectory(cacheDir, cutoffTime, cleanupSession.dryRun);
      cleanupSession.results.filesRemoved += removed.files;
      cleanupSession.results.bytesFreed += removed.bytes;

      this.logger.info(`Cleaned ${removed.files} cache files (${this.formatBytes(removed.bytes)})`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to cleanup cache files: ${error.message}`);
    }
  }

  /**
   * Cleanup zombie processes
   */
  async cleanupZombieProcesses(cleanupSession) {
    try {
      const zombieProcesses = await this.findZombieProcesses();
      let terminated = 0;

      for (const process of zombieProcesses) {
        try {
          if (!cleanupSession.dryRun) {
            await this.terminateProcess(process.pid);
          }
          terminated++;
        } catch (error) {
          cleanupSession.results.warnings.push(`Failed to terminate process ${process.pid}: ${error.message}`);
        }
      }

      cleanupSession.results.processesTerminated = terminated;
      this.logger.info(`Terminated ${terminated} zombie processes`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to cleanup zombie processes: ${error.message}`);
    }
  }

  /**
   * Optimize storage
   */
  async optimizeStorage(cleanupSession) {
    try {
      const totalSize = await this.getDirectorySize(this.baseDirectory);
      const usagePercent = (totalSize / this.maxStorageSize) * 100;

      if (usagePercent > 80) {
        this.logger.warn(`Storage usage is ${usagePercent.toFixed(1)}%. Performing aggressive cleanup.`);

        // Clean additional files if storage is critical
        if (usagePercent > 90) {
          await this.performAggressiveCleanup(cleanupSession);
        }

        // Compress old files
        await this.compressOldFiles(cleanupSession);

        // Generate cleanup report
        await this.generateStorageReport(cleanupSession);
      }
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to optimize storage: ${error.message}`);
    }
  }

  /**
   * Perform aggressive cleanup
   */
  async performAggressiveCleanup(cleanupSession) {
    try {
      const aggressiveCutoff = Date.now() - (this.retentionPeriod / 4); // Very short retention

      // Clean all directories with aggressive cutoff
      const directories = ['temp', 'logs', 'cache', 'results'];
      for (const dirName of directories) {
        const dirPath = path.join(this.baseDirectory, dirName);
        const removed = await this.cleanupDirectory(dirPath, aggressiveCutoff, cleanupSession.dryRun);

        cleanupSession.results.filesRemoved += removed.files;
        cleanupSession.results.directoriesRemoved += removed.directories;
        cleanupSession.results.bytesFreed += removed.bytes;
      }

      this.logger.info('Aggressive cleanup completed');
    } catch (error) {
      cleanupSession.results.errors.push(`Aggressive cleanup failed: ${error.message}`);
    }
  }

  /**
   * Compress old files
   */
  async compressOldFiles(cleanupSession) {
    try {
      const cutoffTime = Date.now() - (this.retentionPeriod * 2);
      const oldFiles = await this.findOldFiles(this.baseDirectory, cutoffTime);

      let compressed = 0;
      for (const file of oldFiles) {
        try {
          if (!cleanupSession.dryRun) {
            await this.compressFile(file);
          }
          compressed++;
        } catch (error) {
          cleanupSession.results.warnings.push(`Failed to compress ${file}: ${error.message}`);
        }
      }

      this.logger.info(`Compressed ${compressed} old files`);
    } catch (error) {
      cleanupSession.results.errors.push(`Failed to compress old files: ${error.message}`);
    }
  }

  /**
   * Monitor system resources
   */
  async startMonitoring() {
    // Monitor disk usage
    setInterval(async () => {
      try {
        const diskUsage = await this.getDiskUsage();
        const memoryUsage = await this.getMemoryUsage();

        this.monitoredResources.set('disk', diskUsage);
        this.monitoredResources.set('memory', memoryUsage);

        // Trigger cleanup if resources are critical
        if (diskUsage.usedPercent > 95 || memoryUsage.usedPercent > 90) {
          this.logger.warn('Resource usage critical, triggering emergency cleanup');
          await this.performCleanup({ type: 'emergency', dryRun: false });
        }
      } catch (error) {
        this.logger.error(`Resource monitoring failed: ${error.message}`);
      }
    }, 60000); // Monitor every minute
  }

  /**
   * Setup scheduled cleanup
   */
  setupScheduledCleanup() {
    // Simple interval-based scheduling (in production, use a proper cron library)
    const scheduleInterval = 24 * 60 * 60 * 1000; // 24 hours

    setInterval(async () => {
      try {
        await this.performCleanup({ type: 'scheduled', dryRun: false });
      } catch (error) {
        this.logger.error(`Scheduled cleanup failed: ${error.message}`);
      }
    }, scheduleInterval);
  }

  /**
   * Setup cleanup handlers
   */
  setupCleanupHandlers() {
    const cleanup = async () => {
      try {
        await this.performCleanup({ type: 'shutdown', dryRun: false });
      } catch (error) {
        this.logger.error(`Shutdown cleanup failed: ${error.message}`);
      }
    };

    process.on('exit', cleanup);
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
  }

  /**
   * Get cleanup statistics
   */
  async getStatistics() {
    const currentUsage = await this.getDirectorySize(this.baseDirectory);
    const diskUsage = await this.getDiskUsage();

    return {
      ...this.cleanupMetrics,
      currentStorageUsage: currentUsage,
      storageUsagePercent: (currentUsage / this.maxStorageSize) * 100,
      diskUsage,
      totalCleanups: this.cleanupHistory.length,
      averageCleanupTime: this.cleanupHistory.length > 0
        ? this.cleanupHistory.reduce((sum, session) => sum + (session.duration || 0), 0) / this.cleanupHistory.length
        : 0
    };
  }

  /**
   * Get cleanup history
   */
  async getCleanupHistory(filters = {}) {
    let history = [...this.cleanupHistory];

    if (filters.type) {
      history = history.filter(session => session.type === filters.type);
    }

    if (filters.since) {
      history = history.filter(session => new Date(session.startTime) >= filters.since);
    }

    return history.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
  }

  /**
   * Generate cleanup report
   */
  async generateReport(cleanupSession) {
    const report = {
      id: cleanupSession.id,
      type: cleanupSession.type,
      startTime: cleanupSession.startTime,
      endTime: cleanupSession.endTime,
      duration: cleanupSession.duration,
      results: cleanupSession.results,
      storageBefore: await this.getDirectorySize(this.baseDirectory),
      systemInfo: {
        diskUsage: await this.getDiskUsage(),
        memoryUsage: await this.getMemoryUsage()
      }
    };

    return report;
  }

  /**
   * Add custom cleanup task
   */
  addCleanupTask(name, taskFunction, config = {}) {
    this.cleanupTasks.set(name, {
      function: taskFunction,
      config,
      lastRun: null,
      runCount: 0
    });
  }

  /**
   * Run custom cleanup task
   */
  async runCleanupTask(name) {
    const task = this.cleanupTasks.get(name);
    if (!task) {
      throw new Error(`Cleanup task not found: ${name}`);
    }

    try {
      await task.function(task.config);
      task.lastRun = new Date();
      task.runCount++;

      this.logger.info(`Cleanup task '${name}' completed successfully`);
    } catch (error) {
      this.logger.error(`Cleanup task '${name}' failed: ${error.message}`);
      throw error;
    }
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
   * Cleanup directory
   */
  async cleanupDirectory(directoryPath, cutoffTime, dryRun = false) {
    const results = { files: 0, directories: 0, bytes: 0 };

    try {
      const entries = await fs.readdir(directoryPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(directoryPath, entry.name);
        const stats = await fs.stat(fullPath);

        if (stats.mtime.getTime() < cutoffTime) {
          if (entry.isFile()) {
            if (!dryRun) {
              await fs.unlink(fullPath);
            }
            results.files++;
            results.bytes += stats.size;
          } else if (entry.isDirectory()) {
            const subResults = await this.cleanupDirectory(fullPath, cutoffTime, dryRun);
            results.files += subResults.files;
            results.directories += subResults.directories;
            results.bytes += subResults.bytes;

            // Remove directory if empty
            try {
              if (!dryRun) {
                await fs.rmdir(fullPath);
              }
              results.directories++;
            } catch {
              // Directory not empty, skip
            }
          }
        }
      }
    } catch (error) {
      // Directory might not exist, that's okay
    }

    return results;
  }

  /**
   * Remove directory
   */
  async removeDirectory(directoryPath) {
    await fs.rm(directoryPath, { recursive: true, force: true });
  }

  /**
   * Find environment directories
   */
  async findEnvironmentDirectories(basePath) {
    const environments = [];

    try {
      const entries = await fs.readdir(basePath, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const fullPath = path.join(basePath, entry.name);
          environments.push(fullPath);
        }
      }
    } catch (error) {
      // Directory might not exist
    }

    return environments;
  }

  /**
   * Check if environment is expired
   */
  async isEnvironmentExpired(envPath) {
    try {
      const envFile = path.join(envPath, 'environment.json');
      const stats = await fs.stat(envFile);
      const age = Date.now() - stats.mtime.getTime();
      return age > this.retentionPeriod;
    } catch {
      return true; // If we can't check the environment file, consider it expired
    }
  }

  /**
   * Find zombie processes
   */
  async findZombieProcesses() {
    try {
      const result = await this.executeCommand('ps aux | grep "webkit" | grep -v grep');
      const lines = result.stdout.trim().split('\n');
      const processes = [];

      for (const line of lines) {
        if (line.trim()) {
          const parts = line.trim().split(/\s+/);
          if (parts.length >= 2) {
            processes.push({
              pid: parseInt(parts[1]),
              command: parts.slice(10).join(' ')
            });
          }
        }
      }

      return processes;
    } catch (error) {
      return [];
    }
  }

  /**
   * Terminate process
   */
  async terminateProcess(pid) {
    return new Promise((resolve, reject) => {
      const process = spawn('kill', ['-9', pid.toString()]);

      process.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Failed to terminate process ${pid}`));
        }
      });

      process.on('error', reject);
    });
  }

  /**
   * Get directory size
   */
  async getDirectorySize(directoryPath) {
    let totalSize = 0;

    try {
      const entries = await fs.readdir(directoryPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(directoryPath, entry.name);
        const stats = await fs.stat(fullPath);

        if (entry.isFile()) {
          totalSize += stats.size;
        } else if (entry.isDirectory()) {
          totalSize += await this.getDirectorySize(fullPath);
        }
      }
    } catch (error) {
      // Directory might not exist
    }

    return totalSize;
  }

  /**
   * Get disk usage
   */
  async getDiskUsage() {
    try {
      const result = await this.executeCommand(`df -h ${this.baseDirectory}`);
      const lines = result.stdout.trim().split('\n');
      if (lines.length > 1) {
        const parts = lines[1].split(/\s+/);
        return {
          total: parts[1],
          used: parts[2],
          available: parts[3],
          usedPercent: parseInt(parts[4]),
          mount: parts[5]
        };
      }
    } catch (error) {
      // Fallback values
      return {
        total: 'unknown',
        used: 'unknown',
        available: 'unknown',
        usedPercent: 0,
        mount: this.baseDirectory
      };
    }
  }

  /**
   * Get memory usage
   */
  async getMemoryUsage() {
    try {
      const result = await this.executeCommand('free -m');
      const lines = result.stdout.trim().split('\n');
      if (lines.length > 1) {
        const parts = lines[1].split(/\s+/);
        const total = parseInt(parts[1]);
        const used = parseInt(parts[2]);
        return {
          totalMB: total,
          usedMB: used,
          availableMB: total - used,
          usedPercent: (used / total) * 100
        };
      }
    } catch (error) {
      // Fallback values
      return {
        totalMB: 0,
        usedMB: 0,
        availableMB: 0,
        usedPercent: 0
      };
    }
  }

  /**
   * Find old files
   */
  async findOldFiles(directoryPath, cutoffTime) {
    const oldFiles = [];

    try {
      const entries = await fs.readdir(directoryPath, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.isFile()) {
          const fullPath = path.join(directoryPath, entry.name);
          const stats = await fs.stat(fullPath);

          if (stats.mtime.getTime() < cutoffTime) {
            oldFiles.push(fullPath);
          }
        }
      }
    } catch (error) {
      // Directory might not exist
    }

    return oldFiles;
  }

  /**
   * Compress file
   */
  async compressFile(filePath) {
    return new Promise((resolve, reject) => {
      const process = spawn('gzip', [filePath]);

      process.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Failed to compress ${filePath}`));
        }
      });

      process.on('error', reject);
    });
  }

  /**
   * Execute command
   */
  async executeCommand(command) {
    return new Promise((resolve, reject) => {
      const process = spawn(command, { shell: true, stdio: 'pipe' });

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
   * Generate storage report
   */
  async generateStorageReport(cleanupSession) {
    const report = {
      timestamp: new Date().toISOString(),
      baseDirectory: this.baseDirectory,
      totalSize: await this.getDirectorySize(this.baseDirectory),
      maxSize: this.maxStorageSize,
      usagePercent: (await this.getDirectorySize(this.baseDirectory) / this.maxStorageSize) * 100,
      cleanupSession: cleanupSession.id,
      recommendations: []
    };

    if (report.usagePercent > 90) {
      report.recommendations.push('Consider increasing storage allocation');
    }

    if (cleanupSession.results.filesRemoved > 100) {
      report.recommendations.push('High file cleanup frequency detected, review retention policies');
    }

    // Save report
    const reportPath = path.join(this.baseDirectory, 'reports', `storage-${Date.now()}.json`);
    await this.ensureDirectory(path.dirname(reportPath));
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    return report;
  }

  /**
   * Update cleanup metrics
   */
  updateCleanupMetrics(cleanupSession) {
    this.cleanupMetrics.totalCleanups++;
    this.cleanupMetrics.filesRemoved += cleanupSession.results.filesRemoved;
    this.cleanupMetrics.directoriesRemoved += cleanupSession.results.directoriesRemoved;
    this.cleanupMetrics.bytesFreed += cleanupSession.results.bytesFreed;
    this.cleanupMetrics.processesTerminated += cleanupSession.results.processesTerminated;
    this.cleanupMetrics.lastCleanupTime = cleanupSession.endTime;

    // Update average cleanup time
    const totalTime = this.cleanupMetrics.totalCleanups * this.cleanupMetrics.averageCleanupTime + cleanupSession.duration;
    this.cleanupMetrics.averageCleanupTime = totalTime / this.cleanupMetrics.totalCleanups;
  }

  /**
   * Format bytes
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Generate cleanup ID
   */
  generateCleanupId() {
    return `cleanup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}