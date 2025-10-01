/**
 * Test Cleanup Management System
 * Phase 3.12 - Task T072
 *
 * Provides comprehensive test cleanup procedures for safe and efficient
 * removal of test artifacts, temporary files, and test environments.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';
import { glob } from 'glob';
import { TestEnvironmentManager } from '../setup/test-environment.js';
import { TestConfigManager } from '../config/test-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Cleanup Types
 */
export const CleanupType = {
  ENVIRONMENTS: 'environments',
  TEMPORARY_FILES: 'temporary_files',
  DATABASES: 'databases',
  CACHE: 'cache',
  LOGS: 'logs',
  COVERAGE: 'coverage',
  REPORTS: 'reports',
  SCREENSHOTS: 'screenshots',
  VIDEOS: 'videos',
  PROCESSES: 'processes',
  NETWORK: 'network',
  CUSTOM: 'custom'
};

/**
 * Cleanup Strategies
 */
export const CleanupStrategy = {
  IMMEDIATE: 'immediate',
  DELAYED: 'delayed',
  SCHEDULED: 'scheduled',
  MANUAL: 'manual',
  ON_FAILURE: 'on_failure',
  ON_SUCCESS: 'on_success',
  ALWAYS: 'always',
  NEVER: 'never'
};

/**
 * Cleanup Priorities
 */
export const CleanupPriority = {
  LOW: 1,
  NORMAL: 2,
  HIGH: 3,
  CRITICAL: 4
};

/**
 * Cleanup Status
 */
export const CleanupStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed',
  SKIPPED: 'skipped',
  RETRYING: 'retrying'
};

/**
 * Test Cleanup Manager
 */
export class TestCleanupManager {
  constructor(options = {}) {
    this.options = {
      baseDir: options.baseDir || './test-cleanup',
      sessionDir: options.sessionDir || './cleanup-sessions',
      enableBackup: options.enableBackup !== false,
      enableValidation: options.enableValidation !== false,
      enableLogging: options.enableLogging !== false,
      enableParallel: options.enableParallel !== false,
      maxRetries: options.maxRetries || 3,
      retryDelay: options.retryDelay || 1000,
      environmentManager: options.environmentManager || new TestEnvironmentManager(),
      configManager: options.configManager || new TestConfigManager(),
      ...options
    };

    this.cleanupTasks = new Map();
    this.cleanupSessions = new Map();
    this.cleanupHooks = new Map();
    this.cleanupHistory = [];
    this.activeCleanups = new Set();

    this.initializeCleanupStrategies();
    this.initializeCleanupRules();
  }

  initializeCleanupStrategies() {
    this.cleanupStrategies = {
      [CleanupStrategy.IMMEDIATE]: this.executeImmediateCleanup.bind(this),
      [CleanupStrategy.DELAYED]: this.executeDelayedCleanup.bind(this),
      [CleanupStrategy.SCHEDULED]: this.executeScheduledCleanup.bind(this),
      [CleanupStrategy.MANUAL]: this.executeManualCleanup.bind(this),
      [CleanupStrategy.ON_FAILURE]: this.executeOnFailureCleanup.bind(this),
      [CleanupStrategy.ON_SUCCESS]: this.executeOnSuccessCleanup.bind(this),
      [CleanupStrategy.ALWAYS]: this.executeAlwaysCleanup.bind(this),
      [CleanupStrategy.NEVER]: this.executeNeverCleanup.bind(this)
    };
  }

  initializeCleanupRules() {
    this.cleanupRules = {
      [CleanupType.ENVIRONMENTS]: {
        priority: CleanupPriority.HIGH,
        strategy: CleanupStrategy.ALWAYS,
        validation: true,
        backup: true,
        patterns: [
          './test-environments/**/*',
          './tmp/test-*/**/*'
        ],
        exclude: [
          '**/.gitkeep',
          '**/README.md'
        ]
      },
      [CleanupType.TEMPORARY_FILES]: {
        priority: CleanupPriority.NORMAL,
        strategy: CleanupStrategy.ALWAYS,
        validation: false,
        backup: false,
        patterns: [
          './tmp/**/*',
          './temp/**/*',
          './*.tmp',
          './*.temp'
        ],
        exclude: [
          '**/.gitkeep',
          '**/important-file.tmp'
        ]
      },
      [CleanupType.DATABASES]: {
        priority: CleanupPriority.HIGH,
        strategy: CleanupStrategy.ALWAYS,
        validation: true,
        backup: true,
        patterns: [
          './test-databases/**/*.db',
          './test-databases/**/*.sqlite',
          './*.test.db'
        ],
        exclude: []
      },
      [CleanupType.CACHE]: {
        priority: CleanupPriority.LOW,
        strategy: CleanupStrategy.DELAYED,
        validation: false,
        backup: false,
        patterns: [
          './.cache/**/*',
          './cache/**/*',
          './node_modules/.cache/**/*'
        ],
        exclude: []
      },
      [CleanupType.LOGS]: {
        priority: CleanupPriority.NORMAL,
        strategy: CleanupStrategy.DELAYED,
        validation: false,
        backup: true,
        patterns: [
          './logs/**/*.log',
          './test-logs/**/*.log',
          './*.log'
        ],
        exclude: [
          '**/important.log'
        ]
      },
      [CleanupType.COVERAGE]: {
        priority: CleanupPriority.LOW,
        strategy: CleanupStrategy.ON_SUCCESS,
        validation: false,
        backup: true,
        patterns: [
          './coverage/**/*',
          './.nyc_output/**/*',
          './test-results/**/*'
        ],
        exclude: []
      },
      [CleanupType.REPORTS]: {
        priority: CleanupPriority.NORMAL,
        strategy: CleanupStrategy.ALWAYS,
        validation: false,
        backup: true,
        patterns: [
          './test-reports/**/*',
          './reports/**/*',
          './junit-results.xml'
        ],
        exclude: [
          '**/final-report.html'
        ]
      },
      [CleanupType.SCREENSHOTS]: {
        priority: CleanupPriority.LOW,
        strategy: CleanupStrategy.DELAYED,
        validation: false,
        backup: true,
        patterns: [
          './screenshots/**/*',
          './test-screenshots/**/*',
          './e2e/screenshots/**/*'
        ],
        exclude: []
      },
      [CleanupType.VIDEOS]: {
        priority: CleanupPriority.LOW,
        strategy: CleanupStrategy.DELAYED,
        validation: false,
        backup: false,
        patterns: [
          './videos/**/*',
          './test-videos/**/*',
          './e2e/videos/**/*'
        ],
        exclude: []
      },
      [CleanupType.PROCESSES]: {
        priority: CleanupPriority.CRITICAL,
        strategy: CleanupStrategy.IMMEDIATE,
        validation: true,
        backup: false,
        patterns: [],
        exclude: []
      },
      [CleanupType.NETWORK]: {
        priority: CleanupPriority.NORMAL,
        strategy: CleanupStrategy.IMMEDIATE,
        validation: false,
        backup: false,
        patterns: [],
        exclude: []
      }
    };
  }

  async createCleanupSession(name, options = {}) {
    const sessionId = this.generateSessionId(name);

    const session = {
      id: sessionId,
      name,
      status: CleanupStatus.PENDING,
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
      tasks: [],
      results: [],
      summary: {
        totalTasks: 0,
        completedTasks: 0,
        failedTasks: 0,
        skippedTasks: 0,
        totalFiles: 0,
        cleanedFiles: 0,
        totalSize: 0,
        cleanedSize: 0
      },
      options: {
        dryRun: options.dryRun || false,
        force: options.force || false,
        backup: options.backup !== false,
        validate: options.validate !== false,
        types: options.types || Object.keys(CleanupType),
        ...options
      }
    };

    this.cleanupSessions.set(sessionId, session);
    return session;
  }

  async addCleanupTask(sessionId, cleanupType, options = {}) {
    const session = this.cleanupSessions.get(sessionId);
    if (!session) {
      throw new Error(`Cleanup session ${sessionId} not found`);
    }

    const taskId = this.generateTaskId();
    const rule = this.cleanupRules[cleanupType];

    if (!rule) {
      throw new Error(`Unknown cleanup type: ${cleanupType}`);
    }

    const task = {
      id: taskId,
      type: cleanupType,
      status: CleanupStatus.PENDING,
      priority: rule.priority,
      strategy: rule.strategy,
      patterns: options.patterns || rule.patterns,
      exclude: options.exclude || rule.exclude,
      options: {
        backup: options.backup !== false && rule.backup,
        validate: options.validate !== false && rule.validation,
        ...options
      },
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
      error: null,
      result: null,
      retries: 0
    };

    session.tasks.push(task);
    session.summary.totalTasks++;

    return task;
  }

  async executeCleanup(sessionId) {
    const session = this.cleanupSessions.get(sessionId);
    if (!session) {
      throw new Error(`Cleanup session ${sessionId} not found`);
    }

    if (session.status === CleanupStatus.IN_PROGRESS) {
      throw new Error(`Cleanup session ${sessionId} is already in progress`);
    }

    session.status = CleanupStatus.IN_PROGRESS;
    session.startedAt = Date.now();

    try {
      // Group tasks by priority
      const tasksByPriority = this.groupTasksByPriority(session.tasks);

      // Execute tasks in priority order
      for (const priority of [CleanupPriority.CRITICAL, CleanupPriority.HIGH, CleanupPriority.NORMAL, CleanupPriority.LOW]) {
        const tasks = tasksByPriority[priority] || [];

        if (this.options.enableParallel) {
          // Execute tasks in parallel
          await Promise.all(tasks.map(task => this.executeTask(sessionId, task.id)));
        } else {
          // Execute tasks sequentially
          for (const task of tasks) {
            await this.executeTask(sessionId, task.id);
          }
        }
      }

      session.status = CleanupStatus.COMPLETED;
      session.completedAt = Date.now();

    } catch (error) {
      session.status = CleanupStatus.FAILED;
      session.error = error.message;
      throw error;
    } finally {
      this.cleanupHistory.push({
        sessionId,
        name: session.name,
        status: session.status,
        startedAt: session.startedAt,
        completedAt: session.completedAt,
        summary: session.summary
      });
    }

    return session;
  }

  async executeTask(sessionId, taskId) {
    const session = this.cleanupSessions.get(sessionId);
    if (!session) {
      throw new Error(`Cleanup session ${sessionId} not found`);
    }

    const task = session.tasks.find(t => t.id === taskId);
    if (!task) {
      throw new Error(`Cleanup task ${taskId} not found`);
    }

    if (task.status === CleanupStatus.COMPLETED) {
      return task;
    }

    task.status = CleanupStatus.IN_PROGRESS;
    task.startedAt = Date.now();
    this.activeCleanups.add(taskId);

    try {
      // Execute cleanup strategy
      const strategy = this.cleanupStrategies[task.strategy];
      if (!strategy) {
        throw new Error(`Unknown cleanup strategy: ${task.strategy}`);
      }

      const result = await strategy(task, session);

      task.result = result;
      task.status = CleanupStatus.COMPLETED;
      task.completedAt = Date.now();

      // Update session summary
      session.summary.completedTasks++;
      if (result) {
        session.summary.cleanedFiles += result.filesCount || 0;
        session.summary.cleanedSize += result.totalSize || 0;
      }

    } catch (error) {
      task.error = error.message;

      if (task.retries < this.options.maxRetries) {
        task.retries++;
        task.status = CleanupStatus.RETRYING;

        // Retry after delay
        await new Promise(resolve => setTimeout(resolve, this.options.retryDelay));
        return await this.executeTask(sessionId, taskId);
      } else {
        task.status = CleanupStatus.FAILED;
        session.summary.failedTasks++;
      }
    } finally {
      this.activeCleanups.delete(taskId);
    }

    return task;
  }

  async executeImmediateCleanup(task, session) {
    if (session.options.dryRun) {
      return await this.simulateCleanup(task);
    }

    switch (task.type) {
      case CleanupType.ENVIRONMENTS:
        return await this.cleanupEnvironments(task);
      case CleanupType.PROCESSES:
        return await this.cleanupProcesses(task);
      case CleanupType.NETWORK:
        return await this.cleanupNetwork(task);
      default:
        return await this.cleanupFiles(task);
    }
  }

  async executeDelayedCleanup(task, session) {
    // Delay cleanup by 30 seconds
    await new Promise(resolve => setTimeout(resolve, 30000));
    return await this.executeImmediateCleanup(task, session);
  }

  async executeScheduledCleanup(task, session) {
    // Schedule cleanup for next available time slot
    const delay = Math.random() * 60000; // Random delay up to 1 minute
    await new Promise(resolve => setTimeout(resolve, delay));
    return await this.executeImmediateCleanup(task, session);
  }

  async executeManualCleanup(task, session) {
    // Manual cleanup requires explicit confirmation
    if (!session.options.force) {
      throw new Error(`Manual cleanup requires force flag to be set`);
    }
    return await this.executeImmediateCleanup(task, session);
  }

  async executeOnFailureCleanup(task, session) {
    // Only execute if there were failed tasks in the session
    const hasFailures = session.tasks.some(t => t.status === CleanupStatus.FAILED);
    if (hasFailures) {
      return await this.executeImmediateCleanup(task, session);
    }
    return null;
  }

  async executeOnSuccessCleanup(task, session) {
    // Only execute if all tasks completed successfully
    const allSuccessful = session.tasks.every(t =>
      t.status === CleanupStatus.COMPLETED || t.status === CleanupStatus.PENDING
    );
    if (allSuccessful) {
      return await this.executeImmediateCleanup(task, session);
    }
    return null;
  }

  async executeAlwaysCleanup(task, session) {
    return await this.executeImmediateCleanup(task, session);
  }

  async executeNeverCleanup(task, session) {
    task.status = CleanupStatus.SKIPPED;
    session.summary.skippedTasks++;
    return null;
  }

  async cleanupEnvironments(task) {
    let environmentsCount = 0;
    let filesCount = 0;
    let totalSize = 0;

    try {
      // Get all test environments
      const environments = await this.options.environmentManager.listEnvironments();

      for (const environment of environments) {
        try {
          // Backup environment if required
          if (task.options.backup) {
            const backupPath = path.join(this.options.sessionDir, 'backups', environment.id);
            await this.options.environmentManager.backupEnvironment(environment.id, backupPath);
          }

          // Cleanup environment
          await this.options.environmentManager.cleanupEnvironment(environment.id);
          environmentsCount++;
        } catch (error) {
          console.warn(`Failed to cleanup environment ${environment.id}:`, error);
        }
      }

      return {
        environmentsCount,
        filesCount,
        totalSize,
        success: true
      };

    } catch (error) {
      throw new Error(`Environment cleanup failed: ${error.message}`);
    }
  }

  async cleanupProcesses(task) {
    let processesCount = 0;

    try {
      // Find and terminate test-related processes
      const testProcesses = await this.findTestProcesses();

      for (const process of testProcesses) {
        try {
          process.kill('SIGTERM');

          // Force kill if still running after timeout
          setTimeout(() => {
            try {
              process.kill('SIGKILL');
            } catch (e) {
              // Process already terminated
            }
          }, 5000);

          processesCount++;
        } catch (error) {
          console.warn(`Failed to terminate process ${process.pid}:`, error);
        }
      }

      return {
        processesCount,
        success: true
      };

    } catch (error) {
      throw new Error(`Process cleanup failed: ${error.message}`);
    }
  }

  async cleanupNetwork(task) {
    // Cleanup network connections, ports, etc.
    // This is a placeholder for network cleanup implementation

    return {
      connectionsCount: 0,
      portsReleased: 0,
      success: true
    };
  }

  async cleanupFiles(task) {
    let filesCount = 0;
    let totalSize = 0;

    try {
      // Find files matching patterns
      const files = await this.findCleanupFiles(task.patterns, task.exclude);

      // Validate files if required
      if (task.options.validate) {
        await this.validateCleanupFiles(files);
      }

      // Backup files if required
      if (task.options.backup) {
        await this.backupCleanupFiles(files, task.type);
      }

      // Delete files
      for (const file of files) {
        try {
          const stats = await fs.stat(file);
          totalSize += stats.size;

          await fs.rm(file, { recursive: true, force: true });
          filesCount++;
        } catch (error) {
          console.warn(`Failed to delete file ${file}:`, error);
        }
      }

      return {
        filesCount,
        totalSize,
        success: true
      };

    } catch (error) {
      throw new Error(`File cleanup failed: ${error.message}`);
    }
  }

  async findCleanupFiles(patterns, exclude = []) {
    const files = new Set();

    for (const pattern of patterns) {
      try {
        const matchedFiles = await glob(pattern, {
          ignore: exclude,
          nodir: true,
          absolute: true
        });

        matchedFiles.forEach(file => files.add(file));
      } catch (error) {
        console.warn(`Failed to glob pattern ${pattern}:`, error);
      }
    }

    return Array.from(files);
  }

  async validateCleanupFiles(files) {
    for (const file of files) {
      try {
        // Check if file is safe to delete
        if (await this.isSystemFile(file)) {
          throw new Error(`Cannot delete system file: ${file}`);
        }

        if (await this.isImportantFile(file)) {
          throw new Error(`Cannot delete important file: ${file}`);
        }

        // Check file permissions
        await fs.access(file, fs.constants.W_OK);
      } catch (error) {
        throw new Error(`Validation failed for ${file}: ${error.message}`);
      }
    }
  }

  async backupCleanupFiles(files, cleanupType) {
    const backupDir = path.join(this.options.sessionDir, 'backups', cleanupType, Date.now().toString());
    await fs.mkdir(backupDir, { recursive: true });

    for (const file of files) {
      try {
        const relativePath = path.relative(process.cwd(), file);
        const backupPath = path.join(backupDir, relativePath);

        // Create directory structure
        await fs.mkdir(path.dirname(backupPath), { recursive: true });

        // Copy file
        await fs.copyFile(file, backupPath);
      } catch (error) {
        console.warn(`Failed to backup file ${file}:`, error);
      }
    }
  }

  async simulateCleanup(task) {
    // Simulate cleanup without actually deleting files
    const files = await this.findCleanupFiles(task.patterns, task.exclude);

    let totalSize = 0;
    for (const file of files) {
      try {
        const stats = await fs.stat(file);
        totalSize += stats.size;
      } catch (error) {
        // Ignore stat errors in simulation
      }
    }

    return {
      filesCount: files.length,
      totalSize,
      success: true,
      simulated: true
    };
  }

  async findTestProcesses() {
    // This is a simplified process detection
    // In a real implementation, you would use process management tools

    return [];
  }

  async isSystemFile(filePath) {
    const systemPaths = [
      '/etc',
      '/usr',
      '/bin',
      '/sbin',
      '/System',
      '/Windows',
      '/Program Files'
    ];

    return systemPaths.some(systemPath =>
      filePath.startsWith(systemPath)
    );
  }

  async isImportantFile(filePath) {
    const importantFiles = [
      'package.json',
      'package-lock.json',
      'yarn.lock',
      'bun.lockb',
      'tsconfig.json',
      'svelte.config.js',
      'tailwind.config.js',
      'vite.config.js'
    ];

    const fileName = path.basename(filePath);
    return importantFiles.includes(fileName);
  }

  groupTasksByPriority(tasks) {
    const grouped = {};

    for (const task of tasks) {
      if (!grouped[task.priority]) {
        grouped[task.priority] = [];
      }
      grouped[task.priority].push(task);
    }

    return grouped;
  }

  generateSessionId(name) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6);
    const sanitizedName = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    return `cleanup-${sanitizedName}-${timestamp}-${random}`;
  }

  generateTaskId() {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  }

  async getCleanupSession(sessionId) {
    const session = this.cleanupSessions.get(sessionId);
    if (!session) {
      throw new Error(`Cleanup session ${sessionId} not found`);
    }

    // Calculate progress
    const completedTasks = session.tasks.filter(t => t.status === CleanupStatus.COMPLETED).length;
    const totalTasks = session.tasks.length;
    session.progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return session;
  }

  async listCleanupSessions() {
    return Array.from(this.cleanupSessions.values()).map(session => ({
      id: session.id,
      name: session.name,
      status: session.status,
      createdAt: session.createdAt,
      startedAt: session.startedAt,
      completedAt: session.completedAt,
      progress: session.progress,
      summary: session.summary
    }));
  }

  async getCleanupHistory() {
    return this.cleanupHistory;
  }

  async rollbackCleanupSession(sessionId) {
    const session = this.cleanupSessions.get(sessionId);
    if (!session) {
      throw new Error(`Cleanup session ${sessionId} not found`);
    }

    // Find backup files and restore them
    const backupDir = path.join(this.options.sessionDir, 'backups');

    try {
      const backupDirs = await fs.readdir(backupDir);

      for (const backupDirName of backupDirs) {
        const backupPath = path.join(backupDir, backupDirName);
        const stats = await fs.stat(backupPath);

        if (stats.isDirectory() && stats.birthtime >= session.startedAt) {
          await this.restoreBackup(backupPath);
        }
      }

      return { success: true, restoredFiles: backupDirs.length };

    } catch (error) {
      throw new Error(`Rollback failed: ${error.message}`);
    }
  }

  async restoreBackup(backupPath) {
    // Restore files from backup
    const files = await glob('**/*', {
      cwd: backupPath,
      nodir: true,
      absolute: false
    });

    for (const file of files) {
      const sourcePath = path.join(backupPath, file);
      const targetPath = path.join(process.cwd(), file);

      try {
        await fs.mkdir(path.dirname(targetPath), { recursive: true });
        await fs.copyFile(sourcePath, targetPath);
      } catch (error) {
        console.warn(`Failed to restore ${file}:`, error);
      }
    }
  }

  async abortCleanupSession(sessionId) {
    const session = this.cleanupSessions.get(sessionId);
    if (!session) {
      throw new Error(`Cleanup session ${sessionId} not found`);
    }

    if (session.status !== CleanupStatus.IN_PROGRESS) {
      throw new Error(`Cannot abort session ${sessionId} with status ${session.status}`);
    }

    // Stop all active cleanups
    for (const taskId of this.activeCleanups) {
      // In a real implementation, you would need a way to abort ongoing operations
      // This is a simplified version
    }

    session.status = CleanupStatus.FAILED;
    session.completedAt = Date.now();

    return session;
  }

  registerCleanupHook(name, callback) {
    this.cleanupHooks.set(name, callback);
  }

  unregisterCleanupHook(name) {
    this.cleanupHooks.delete(name);
  }

  async executeCleanupHooks(session) {
    for (const [name, callback] of this.cleanupHooks) {
      try {
        await callback(session);
      } catch (error) {
        console.error(`Cleanup hook ${name} failed:`, error);
      }
    }
  }

  async scheduleAutoCleanup(cronExpression, types = Object.keys(CleanupType)) {
    // Schedule automatic cleanup using cron
    // This is a placeholder for cron scheduling implementation

    return {
      scheduled: true,
      cronExpression,
      types,
      nextRun: new Date().toISOString()
    };
  }

  async cleanupOldSessions(maxAge = 7 * 24 * 60 * 60 * 1000) { // 7 days
    const cutoffTime = Date.now() - maxAge;
    let cleanedCount = 0;

    for (const [sessionId, session] of this.cleanupSessions) {
      if (session.createdAt < cutoffTime && session.status === CleanupStatus.COMPLETED) {
        this.cleanupSessions.delete(sessionId);
        cleanedCount++;
      }
    }

    // Clean up old backup files
    const backupDir = path.join(this.options.sessionDir, 'backups');
    if (await this.fileExists(backupDir)) {
      const backupDirs = await fs.readdir(backupDir);

      for (const backupDirName of backupDirs) {
        const backupPath = path.join(backupDir, backupDirName);
        const stats = await fs.stat(backupPath);

        if (stats.birthtime < cutoffTime) {
          await fs.rm(backupPath, { recursive: true, force: true });
          cleanedCount++;
        }
      }
    }

    return { cleanedCount };
  }

  async fileExists(filePath) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  getSummary() {
    return {
      totalSessions: this.cleanupSessions.size,
      activeSessions: Array.from(this.cleanupSessions.values()).filter(s => s.status === CleanupStatus.IN_PROGRESS).length,
      completedSessions: Array.from(this.cleanupSessions.values()).filter(s => s.status === CleanupStatus.COMPLETED).length,
      activeCleanups: this.activeCleanups.size,
      cleanupHooks: this.cleanupHooks.size,
      historyEntries: this.cleanupHistory.length,
      backupEnabled: this.options.enableBackup,
      validationEnabled: this.options.enableValidation,
      parallelEnabled: this.options.enableParallel
    };
  }
}

// Export default instance
export default new TestCleanupManager();