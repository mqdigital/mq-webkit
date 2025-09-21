import { writeFileSync, existsSync, mkdirSync, appendFileSync, readFileSync, unlinkSync, readdirSync } from 'fs';
import { join, dirname, basename } from 'path';
import { homedir } from 'os';

export enum LogCategory {
  COMMAND = 'command',
  WORKFLOW = 'workflow',
  PERFORMANCE = 'performance',
  SECURITY = 'security',
  USER_ACTION = 'user_action',
  API = 'api',
  DATABASE = 'database',
  FILE_SYSTEM = 'file_system',
  NETWORK = 'network',
  PLUGIN = 'plugin',
  CONFIG = 'config',
  DEPLOYMENT = 'deployment',
  CACHE = 'cache',
  SESSION = 'session',
  AUDIT = 'audit',
  METRICS = 'metrics',
  HEALTH = 'health'
}

export type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'verbose';

export interface DebugContext {
  correlationId: string;
  sessionId?: string;
  userId?: string;
  command?: string;
  workflowId?: string;
  componentId?: string;
  environment: string;
  version: string;
  timestamp: Date;
  stackTrace?: string;
  memoryUsage?: NodeJS.MemoryUsage;
  cpuUsage?: NodeJS.CpuUsage;
}

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  category: LogCategory;
  metadata?: Record<string, any>;
  trace?: string;
  user?: string;
  session?: string;
  command?: string;
  context: DebugContext;
  source?: {
    file: string;
    line: number;
    function: string;
  };
  tags?: string[];
  duration?: number;
  parentId?: string;
  spanId?: string;
}

export interface LoggerOptions {
  level?: LogLevel;
  file?: string;
  maxSize?: string; // e.g., '10MB'
  maxFiles?: number;
  enableConsole?: boolean;
  enableColors?: boolean;
  enableTimestamps?: boolean;
  enableStructured?: boolean;
  environment?: string;
  enablePerformanceTracking?: boolean;
  enableSourceLocation?: boolean;
  enableContextEnrichment?: boolean;
  samplingRate?: number; // 0-1 for log sampling
  externalServices?: {
    elasticsearch?: boolean;
    cloudWatch?: boolean;
    datadog?: boolean;
  };
  compression?: boolean;
  retentionDays?: number;
}

export interface LogFilter {
  level?: LogLevel;
  command?: string;
  user?: string;
  session?: string;
  startTime?: Date;
  endTime?: Date;
  message?: string;
  category?: LogCategory;
  tags?: string[];
  correlationId?: string;
  sourceFile?: string;
  hasError?: boolean;
  performanceThreshold?: number;
}

export interface LogStats {
  totalEntries: number;
  entriesByLevel: Record<LogLevel, number>;
  entriesByCategory: Record<LogCategory, number>;
  entriesByCommand: Record<string, number>;
  entriesByUser: Record<string, number>;
  entriesByCorrelationId: Record<string, number>;
  oldestEntry?: Date;
  newestEntry?: Date;
  fileSize: number;
  averageResponseTime?: number;
  errorRate?: number;
  performanceMetrics?: {
    p50: number;
    p95: number;
    p99: number;
  };
}

export class LoggingService {
  private options: LoggerOptions;
  private logFile: string;
  private logBuffer: LogEntry[] = [];
  private flushInterval: NodeJS.Timeout | null = null;

  constructor(options: LoggerOptions = {}) {
    this.options = {
      level: 'info',
      file: join(homedir(), '.webkit', 'logs', 'webkit.log'),
      maxSize: '10MB',
      maxFiles: 5,
      enableConsole: true,
      enableColors: true,
      enableTimestamps: true,
      enableStructured: false,
      environment: process.env.NODE_ENV || 'development',
      ...options,
    };

    this.logFile = this.options.file!;
    this.initializeLogging();
  }

  /**
   * Log error message
   */
  error(message: string, metadata?: Record<string, any>, error?: Error): void {
    this.log('error', message, metadata, error?.stack);
  }

  /**
   * Log warning message
   */
  warn(message: string, metadata?: Record<string, any>): void {
    this.log('warn', message, metadata);
  }

  /**
   * Log info message
   */
  info(message: string, metadata?: Record<string, any>): void {
    this.log('info', message, metadata);
  }

  /**
   * Log debug message
   */
  debug(message: string, metadata?: Record<string, any>): void {
    this.log('debug', message, metadata);
  }

  /**
   * Log command execution
   */
  logCommand(command: string, success: boolean, duration?: number, metadata?: Record<string, any>): void {
    const level = success ? 'info' : 'error';
    const message = `Command "${command}" ${success ? 'succeeded' : 'failed'}${duration ? ` in ${duration}ms` : ''}`;

    this.log(level, message, {
      ...metadata,
      command,
      success,
      duration,
      type: 'command',
    });
  }

  /**
   * Log workflow step
   */
  logWorkflowStep(workflowId: string, step: string, status: 'started' | 'completed' | 'failed', metadata?: Record<string, any>): void {
    const level = status === 'failed' ? 'error' : 'info';
    const message = `Workflow "${workflowId}" step "${step}" ${status}`;

    this.log(level, message, {
      ...metadata,
      workflowId,
      step,
      status,
      type: 'workflow',
    });
  }

  /**
   * Log performance metrics
   */
  logPerformance(operation: string, duration: number, metadata?: Record<string, any>): void {
    this.log('info', `Performance: ${operation} took ${duration}ms`, {
      ...metadata,
      operation,
      duration,
      type: 'performance',
    });
  }

  /**
   * Log security event
   */
  logSecurity(event: string, severity: 'low' | 'medium' | 'high', metadata?: Record<string, any>): void {
    const level = severity === 'high' ? 'error' : severity === 'medium' ? 'warn' : 'info';
    this.log(level, `Security: ${event}`, {
      ...metadata,
      event,
      severity,
      type: 'security',
    });
  }

  /**
   * Log user action
   */
  logUserAction(user: string, action: string, metadata?: Record<string, any>): void {
    this.log('info', `User "${user}" performed action: ${action}`, {
      ...metadata,
      user,
      action,
      type: 'user_action',
    });
  }

  /**
   * Get log entries with filtering
   */
  getLogEntries(filter: LogFilter = {}): LogEntry[] {
    try {
      if (!existsSync(this.logFile)) {
        return [];
      }

      const content = readFileSync(this.logFile, 'utf8');
      const lines = content.split('\n').filter(line => line.trim());
      const entries: LogEntry[] = [];

      for (const line of lines) {
        try {
          const entry = JSON.parse(line) as LogEntry;
          if (this.matchesFilter(entry, filter)) {
            entries.push(entry);
          }
        } catch {
          // Skip invalid log entries
        }
      }

      return entries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    } catch (error) {
      this.error('Failed to read log file', { error: error?.message });
      return [];
    }
  }

  /**
   * Get log statistics
   */
  getLogStats(filter: LogFilter = {}): LogStats {
    const entries = this.getLogEntries(filter);
    const stats: LogStats = {
      totalEntries: entries.length,
      entriesByLevel: { error: 0, warn: 0, info: 0, debug: 0 },
      entriesByCommand: {},
      entriesByUser: {},
      fileSize: this.getLogFileSize(),
    };

    if (entries.length > 0) {
      stats.oldestEntry = entries[entries.length - 1].timestamp;
      stats.newestEntry = entries[0].timestamp;

      for (const entry of entries) {
        stats.entriesByLevel[entry.level]++;

        if (entry.command) {
          stats.entriesByCommand[entry.command] = (stats.entriesByCommand[entry.command] || 0) + 1;
        }

        if (entry.user) {
          stats.entriesByUser[entry.user] = (stats.entriesByUser[entry.user] || 0) + 1;
        }
      }
    }

    return stats;
  }

  /**
   * Search log entries
   */
  searchLogs(query: string, filter: LogFilter = {}): LogEntry[] {
    const entries = this.getLogEntries(filter);
    const lowerQuery = query.toLowerCase();

    return entries.filter(entry => {
      if (entry.message.toLowerCase().includes(lowerQuery)) {
        return true;
      }

      if (entry.metadata) {
        const metadataStr = JSON.stringify(entry.metadata).toLowerCase();
        if (metadataStr.includes(lowerQuery)) {
          return true;
        }
      }

      return false;
    });
  }

  /**
   * Export logs to file
   */
  exportLogs(filePath: string, filter: LogFilter = {}, format: 'json' | 'csv' = 'json'): void {
    const entries = this.getLogEntries(filter);

    if (format === 'json') {
      const jsonData = JSON.stringify(entries, null, 2);
      writeFileSync(filePath, jsonData);
    } else if (format === 'csv') {
      const csvData = this.convertToCSV(entries);
      writeFileSync(filePath, csvData);
    } else {
      throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clear old log entries
   */
  clearOldLogs(maxAge: number = 30 * 24 * 60 * 60 * 1000): void {
    const cutoff = new Date(Date.now() - maxAge);
    const entries = this.getLogEntries();
    const recentEntries = entries.filter(entry => entry.timestamp > cutoff);

    this.rewriteLogFile(recentEntries);
  }

  /**
   * Clear all logs
   */
  clearAllLogs(): void {
    try {
      if (existsSync(this.logFile)) {
        unlinkSync(this.logFile);
      }
      this.info('All logs cleared');
    } catch (error) {
      this.error('Failed to clear logs', { error: error?.message });
    }
  }

  /**
   * Rotate log files when they get too large
   */
  rotateLogs(): void {
    try {
      if (!existsSync(this.logFile)) {
        return;
      }

      const maxSize = this.parseSize(this.options.maxSize!);
      const fileSize = this.getLogFileSize();

      if (fileSize > maxSize) {
        this.rotateLogFile();
      }
    } catch (error) {
      this.error('Failed to rotate logs', { error: error?.message });
    }
  }

  /**
   * Flush log buffer to file
   */
  flush(): void {
    if (this.logBuffer.length === 0) {
      return;
    }

    try {
      const logDir = dirname(this.logFile);
      if (!existsSync(logDir)) {
        mkdirSync(logDir, { recursive: true });
      }

      const lines = this.logBuffer.map(entry => this.formatLogEntry(entry));
      appendFileSync(this.logFile, lines.join('\n') + '\n');

      this.logBuffer = [];
    } catch (error) {
      console.error('Failed to flush log buffer:', error);
    }
  }

  /**
   * Close logger and cleanup resources
   */
  close(): void {
    this.flush();
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }
  }

  /**
   * Initialize logging system
   */
  private initializeLogging(): void {
    // Create log directory if it doesn't exist
    const logDir = dirname(this.logFile);
    if (!existsSync(logDir)) {
      mkdirSync(logDir, { recursive: true });
    }

    // Set up automatic flushing
    this.flushInterval = setInterval(() => {
      this.flush();
      this.rotateLogs();
    }, 5000); // Flush every 5 seconds

    // Handle process exit
    process.on('exit', () => this.close());
    process.on('SIGINT', () => this.close());
    process.on('SIGTERM', () => this.close());
  }

  /**
   * Core logging method
   */
  private log(level: LogLevel, message: string, metadata?: Record<string, any>, trace?: string): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      metadata,
      trace,
      user: process.env.USER,
      session: process.env.SESSION_ID,
    };

    // Add to buffer
    this.logBuffer.push(entry);

    // Console output
    if (this.options.enableConsole) {
      this.logToConsole(entry);
    }

    // Flush immediately for error messages
    if (level === 'error') {
      this.flush();
    }
  }

  /**
   * Check if message should be logged based on level
   */
  private shouldLog(level: LogLevel): boolean {
    const levels = ['error', 'warn', 'info', 'debug'];
    const currentLevel = levels.indexOf(this.options.level!);
    const messageLevel = levels.indexOf(level);

    return messageLevel <= currentLevel;
  }

  /**
   * Format log entry for output
   */
  private formatLogEntry(entry: LogEntry): string {
    if (this.options.enableStructured) {
      return JSON.stringify(entry);
    }

    const timestamp = this.options.enableTimestamps ? entry.timestamp.toISOString() : '';
    const level = entry.level.toUpperCase();
    const message = entry.message;

    let formatted = '';
    if (timestamp) formatted += `[${timestamp}] `;
    formatted += `[${level}] ${message}`;

    if (entry.metadata && Object.keys(entry.metadata).length > 0) {
      formatted += ` ${JSON.stringify(entry.metadata)}`;
    }

    return formatted;
  }

  /**
   * Log to console with colors
   */
  private logToConsole(entry: LogEntry): void {
    const colors = {
      error: '\x1b[31m', // Red
      warn: '\x1b[33m',  // Yellow
      info: '\x1b[36m',  // Cyan
      debug: '\x1b[90m', // Gray
    };

    const reset = '\x1b[0m';
    const color = this.options.enableColors ? colors[entry.level] : '';
    const formatted = this.formatLogEntry(entry);

    console.log(`${color}${formatted}${reset}`);
  }

  /**
   * Check if log entry matches filter
   */
  private matchesFilter(entry: LogEntry, filter: LogFilter): boolean {
    if (filter.level && entry.level !== filter.level) {
      return false;
    }

    if (filter.command && entry.command !== filter.command) {
      return false;
    }

    if (filter.user && entry.user !== filter.user) {
      return false;
    }

    if (filter.session && entry.session !== filter.session) {
      return false;
    }

    if (filter.startTime && entry.timestamp < filter.startTime) {
      return false;
    }

    if (filter.endTime && entry.timestamp > filter.endTime) {
      return false;
    }

    if (filter.message && !entry.message.toLowerCase().includes(filter.message.toLowerCase())) {
      return false;
    }

    return true;
  }

  /**
   * Get log file size
   */
  private getLogFileSize(): number {
    try {
      if (!existsSync(this.logFile)) {
        return 0;
      }
      const stats = readFileSync(this.logFile);
      return stats.length;
    } catch {
      return 0;
    }
  }

  /**
   * Parse size string to bytes
   */
  private parseSize(size: string): number {
    const units = { B: 1, KB: 1024, MB: 1024 * 1024, GB: 1024 * 1024 * 1024 };
    const match = size.match(/^(\d+)(B|KB|MB|GB)$/i);

    if (!match) {
      throw new Error(`Invalid size format: ${size}`);
    }

    return parseInt(match[1]) * units[match[2].toUpperCase() as keyof typeof units];
  }

  /**
   * Rotate log file
   */
  private rotateLogFile(): void {
    const logDir = dirname(this.logFile);
    const baseName = basename(this.logFile, '.log');

    // Remove oldest log file if we have too many
    const files = readdirSync(logDir)
      .filter(file => file.startsWith(`${baseName}.`) && file.endsWith('.log'))
      .sort();

    while (files.length >= this.options.maxFiles!) {
      const oldestFile = files.shift();
      if (oldestFile) {
        unlinkSync(join(logDir, oldestFile));
      }
    }

    // Rename current log file
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = join(logDir, `${baseName}.${timestamp}.log`);

    if (existsSync(this.logFile)) {
      const content = readFileSync(this.logFile);
      writeFileSync(backupFile, content);
      unlinkSync(this.logFile);
    }
  }

  /**
   * Rewrite log file with filtered entries
   */
  private rewriteLogFile(entries: LogEntry[]): void {
    const lines = entries.map(entry => this.formatLogEntry(entry));
    writeFileSync(this.logFile, lines.join('\n') + '\n');
  }

  /**
   * Convert log entries to CSV format
   */
  private convertToCSV(entries: LogEntry[]): string {
    const headers = ['timestamp', 'level', 'message', 'user', 'session', 'command', 'metadata'];
    const rows = [headers.join(',')];

    for (const entry of entries) {
      const row = [
        entry.timestamp.toISOString(),
        entry.level,
        `"${entry.message.replace(/"/g, '""')}"`,
        entry.user || '',
        entry.session || '',
        entry.command || '',
        `"${JSON.stringify(entry.metadata || {}).replace(/"/g, '""')}"`,
      ];
      rows.push(row.join(','));
    }

    return rows.join('\n');
  }
}