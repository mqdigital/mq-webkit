import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

export class ErrorHandlingImprovements {
  constructor(options = {}) {
    this.rootDir = options.rootDir || process.cwd();
    this.logFile = options.logFile || path.join(this.rootDir, 'error-handling.log');
    this.errorPatterns = options.errorPatterns || this.getDefaultErrorPatterns();
    this.recoveryStrategies = options.recoveryStrategies || this.getDefaultRecoveryStrategies();
    this.circuitBreakers = new Map();
    this.retryQueues = new Map();
    this.errorHistory = [];
    this.recoveryHistory = [];
    this.maxErrorHistory = options.maxErrorHistory || 1000;
    this.maxRecoveryHistory = options.maxRecoveryHistory || 500;
    this.verbose = options.verbose || false;
    this.circuitBreakerTimeout = options.circuitBreakerTimeout || 30000;
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.exponentialBackoff = options.exponentialBackoff || true;
    this.errorThreshold = options.errorThreshold || 5;
    this.recoveryTimeout = options.recoveryTimeout || 60000;
    this.healthCheckInterval = options.healthCheckInterval || 5000;
    this.resilienceMetrics = {
      totalErrors: 0,
      recoveredErrors: 0,
      failedRecoveries: 0,
      circuitBreakerTrips: 0,
      retryAttempts: 0,
      averageRecoveryTime: 0,
      errorRate: 0,
      recoveryRate: 0,
      resilienceScore: 100
    };
  }

  getDefaultErrorPatterns() {
    return {
      // CLI Command Errors
      'command_not_found': {
        pattern: /command not found|command not recognized|unknown command/i,
        severity: 'critical',
        category: 'cli',
        recovery: 'install_dependency'
      },
      'permission_denied': {
        pattern: /permission denied|access denied|eacces|eperm/i,
        severity: 'critical',
        category: 'filesystem',
        recovery: 'fix_permissions'
      },
      'file_not_found': {
        pattern: /no such file or directory|file not found|enoent/i,
        severity: 'high',
        category: 'filesystem',
        recovery: 'create_missing_file'
      },
      'network_error': {
        pattern: /network error|connection refused|timeout|econnrefused|etimedout/i,
        severity: 'high',
        category: 'network',
        recovery: 'retry_with_backoff'
      },
      'dependency_error': {
        pattern: /dependency not found|module not found|cannot find module/i,
        severity: 'high',
        category: 'dependency',
        recovery: 'install_missing_dependency'
      },
      'validation_error': {
        pattern: /validation error|invalid input|schema validation/i,
        severity: 'medium',
        category: 'validation',
        recovery: 'correct_input'
      },
      'memory_error': {
        pattern: /out of memory|memory allocation|heap out of memory/i,
        severity: 'critical',
        category: 'memory',
        recovery: 'increase_memory_limit'
      },
      'disk_space_error': {
        pattern: /no space left|disk full|enospc/i,
        severity: 'critical',
        category: 'filesystem',
        recovery: 'cleanup_disk_space'
      },
      'process_error': {
        pattern: /process exited|child process|spawn error/i,
        severity: 'high',
        category: 'process',
        recovery: 'restart_process'
      },
      'configuration_error': {
        pattern: /configuration error|config not found|invalid config/i,
        severity: 'medium',
        category: 'configuration',
        recovery: 'fix_configuration'
      }
    };
  }

  getDefaultRecoveryStrategies() {
    return {
      install_dependency: {
        name: 'Install Missing Dependency',
        execute: async (error, context) => {
          const { command, args } = context;
          const match = error.message.match(/'([^']+)'/);
          if (match) {
            const dependency = match[1];
            return await this.executeCommand('npm', ['install', dependency]);
          }
          throw new Error('Cannot identify missing dependency');
        },
        validation: (result) => result.exitCode === 0
      },
      fix_permissions: {
        name: 'Fix File Permissions',
        execute: async (error, context) => {
          const { filePath } = context;
          if (filePath) {
            return await this.executeCommand('chmod', ['755', filePath]);
          }
          throw new Error('Cannot identify file to fix permissions');
        },
        validation: (result) => result.exitCode === 0
      },
      create_missing_file: {
        name: 'Create Missing File',
        execute: async (error, context) => {
          const { filePath } = context;
          if (filePath) {
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, '{}');
            return { exitCode: 0, stdout: 'File created successfully' };
          }
          throw new Error('Cannot identify missing file path');
        },
        validation: (result) => result.exitCode === 0
      },
      retry_with_backoff: {
        name: 'Retry with Exponential Backoff',
        execute: async (error, context) => {
          const { command, args, attempt = 1 } = context;
          const delay = this.calculateRetryDelay(attempt);
          await this.delay(delay);
          return await this.executeCommand(command, args);
        },
        validation: (result) => result.exitCode === 0
      },
      install_missing_dependency: {
        name: 'Install Missing Dependency',
        execute: async (error, context) => {
          const { dependency } = context;
          if (dependency) {
            return await this.executeCommand('npm', ['install', dependency]);
          }
          throw new Error('Cannot identify missing dependency');
        },
        validation: (result) => result.exitCode === 0
      },
      correct_input: {
        name: 'Correct Input Validation',
        execute: async (error, context) => {
          const { input, schema } = context;
          if (input && schema) {
            // Implement input correction logic
            const corrected = this.correctInput(input, schema);
            return { exitCode: 0, stdout: 'Input corrected successfully', corrected };
          }
          throw new Error('Cannot correct input without schema');
        },
        validation: (result) => result.exitCode === 0
      },
      increase_memory_limit: {
        name: 'Increase Memory Limit',
        execute: async (error, context) => {
          const { currentLimit } = context;
          const newLimit = currentLimit ? currentLimit * 2 : 4096;
          process.env.NODE_OPTIONS = `--max-old-space-size=${newLimit}`;
          return { exitCode: 0, stdout: `Memory limit increased to ${newLimit}MB` };
        },
        validation: (result) => result.exitCode === 0
      },
      cleanup_disk_space: {
        name: 'Cleanup Disk Space',
        execute: async (error, context) => {
          const { directory } = context;
          if (directory) {
            // Clean up temporary files
            const tempFiles = await this.findTempFiles(directory);
            for (const file of tempFiles) {
              await fs.unlink(file);
            }
            return { exitCode: 0, stdout: `Cleaned up ${tempFiles.length} temporary files` };
          }
          throw new Error('Cannot identify directory to cleanup');
        },
        validation: (result) => result.exitCode === 0
      },
      restart_process: {
        name: 'Restart Process',
        execute: async (error, context) => {
          const { processId, restartCommand } = context;
          if (processId) {
            // Kill existing process
            process.kill(processId, 'SIGTERM');
            await this.delay(1000);
            // Start new process
            if (restartCommand) {
              return await this.executeCommand(restartCommand.command, restartCommand.args);
            }
            return { exitCode: 0, stdout: 'Process restarted successfully' };
          }
          throw new Error('Cannot identify process to restart');
        },
        validation: (result) => result.exitCode === 0
      },
      fix_configuration: {
        name: 'Fix Configuration',
        execute: async (error, context) => {
          const { configPath, configIssues } = context;
          if (configPath && configIssues) {
            const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
            // Fix configuration issues
            for (const issue of configIssues) {
              this.fixConfigIssue(config, issue);
            }
            await fs.writeFile(configPath, JSON.stringify(config, null, 2));
            return { exitCode: 0, stdout: 'Configuration fixed successfully' };
          }
          throw new Error('Cannot identify configuration to fix');
        },
        validation: (result) => result.exitCode === 0
      }
    };
  }

  async executeCommand(command, args = [], options = {}) {
    const { spawn } = await import('child_process');
    const { promisify } = await import('util');

    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const child = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        ...options
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        resolve({
          command,
          args,
          exitCode: code,
          stdout,
          stderr,
          executionTime: Date.now() - startTime,
          timestamp: new Date().toISOString()
        });
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  async handleError(error, context = {}) {
    const errorId = uuidv4();
    const startTime = Date.now();

    this.log(`Handling error: ${error.message}`, 'error');

    // Analyze error
    const analysis = this.analyzeError(error, context);

    // Record error
    const errorRecord = {
      errorId,
      error: error.message,
      stack: error.stack,
      analysis,
      context,
      timestamp: new Date().toISOString(),
      handled: false
    };

    this.errorHistory.push(errorRecord);
    if (this.errorHistory.length > this.maxErrorHistory) {
      this.errorHistory.shift();
    }

    // Update metrics
    this.resilienceMetrics.totalErrors++;
    this.updateErrorRate();

    // Check circuit breaker
    const circuitBreakerKey = this.getCircuitBreakerKey(analysis);
    if (this.isCircuitBreakerTripped(circuitBreakerKey)) {
      this.log(`Circuit breaker tripped for: ${circuitBreakerKey}`, 'warn');
      this.resilienceMetrics.circuitBreakerTrips++;
      throw new Error(`Circuit breaker tripped: ${circuitBreakerKey}`);
    }

    // Attempt recovery
    let recoveryResult = null;
    let recoverySuccess = false;

    try {
      recoveryResult = await this.attemptRecovery(analysis, context);
      recoverySuccess = recoveryResult.success;

      if (recoverySuccess) {
        this.resilienceMetrics.recoveredErrors++;
        errorRecord.handled = true;
        this.log(`Error recovered successfully: ${errorId}`, 'info');
      } else {
        this.resilienceMetrics.failedRecoveries++;
        this.log(`Error recovery failed: ${errorId}`, 'error');
      }
    } catch (recoveryError) {
      this.resilienceMetrics.failedRecoveries++;
      this.log(`Error during recovery: ${recoveryError.message}`, 'error');
    }

    // Record recovery
    const recoveryRecord = {
      errorId,
      recoveryResult,
      success: recoverySuccess,
      timestamp: new Date().toISOString(),
      recoveryTime: Date.now() - startTime
    };

    this.recoveryHistory.push(recoveryRecord);
    if (this.recoveryHistory.length > this.maxRecoveryHistory) {
      this.recoveryHistory.shift();
    }

    // Update metrics
    this.updateRecoveryRate();
    this.updateResilienceScore();

    // Update circuit breaker
    this.updateCircuitBreaker(circuitBreakerKey, recoverySuccess);

    // Log error
    await this.logError(errorRecord, recoveryRecord);

    if (!recoverySuccess) {
      throw error;
    }

    return recoveryResult;
  }

  analyzeError(error, context) {
    const analysis = {
      type: 'unknown',
      severity: 'medium',
      category: 'general',
      recovery: 'none',
      patterns: [],
      suggestions: []
    };

    // Check error patterns
    for (const [patternName, pattern] of Object.entries(this.errorPatterns)) {
      if (pattern.pattern.test(error.message)) {
        analysis.patterns.push(patternName);
        analysis.type = patternName;
        analysis.severity = pattern.severity;
        analysis.category = pattern.category;
        analysis.recovery = pattern.recovery;

        // Add suggestions
        analysis.suggestions.push(this.getSuggestion(patternName, context));
      }
    }

    // Additional analysis based on error type
    if (error.code) {
      analysis.code = error.code;
      analysis.systemError = true;
    }

    if (error.syscall) {
      analysis.syscall = error.syscall;
      analysis.systemError = true;
    }

    return analysis;
  }

  async attemptRecovery(analysis, context) {
    const strategy = this.recoveryStrategies[analysis.recovery];

    if (!strategy) {
      return {
        success: false,
        message: 'No recovery strategy available',
        strategy: 'none'
      };
    }

    this.log(`Attempting recovery with strategy: ${strategy.name}`, 'info');

    try {
      const result = await strategy.execute(analysis, context);
      const isValid = strategy.validation(result);

      return {
        success: isValid,
        result,
        strategy: strategy.name,
        message: isValid ? 'Recovery successful' : 'Recovery validation failed'
      };
    } catch (recoveryError) {
      return {
        success: false,
        error: recoveryError.message,
        strategy: strategy.name,
        message: `Recovery execution failed: ${recoveryError.message}`
      };
    }
  }

  getCircuitBreakerKey(analysis) {
    return `${analysis.category}:${analysis.type}`;
  }

  isCircuitBreakerTripped(key) {
    const breaker = this.circuitBreakers.get(key);
    if (!breaker) return false;

    if (breaker.state === 'open') {
      if (Date.now() - breaker.tripTime > this.circuitBreakerTimeout) {
        // Move to half-open state
        breaker.state = 'half-open';
        breaker.consecutiveSuccesses = 0;
        return false;
      }
      return true;
    }

    return false;
  }

  updateCircuitBreaker(key, success) {
    let breaker = this.circuitBreakers.get(key);

    if (!breaker) {
      breaker = {
        state: 'closed',
        consecutiveFailures: 0,
        consecutiveSuccesses: 0,
        tripTime: null
      };
      this.circuitBreakers.set(key, breaker);
    }

    if (success) {
      breaker.consecutiveFailures = 0;
      breaker.consecutiveSuccesses++;

      if (breaker.state === 'half-open' && breaker.consecutiveSuccesses >= 3) {
        breaker.state = 'closed';
        this.log(`Circuit breaker closed for: ${key}`, 'info');
      }
    } else {
      breaker.consecutiveFailures++;
      breaker.consecutiveSuccesses = 0;

      if (breaker.consecutiveFailures >= this.errorThreshold) {
        breaker.state = 'open';
        breaker.tripTime = Date.now();
        this.log(`Circuit breaker tripped for: ${key}`, 'warn');
      }
    }
  }

  calculateRetryDelay(attempt) {
    if (!this.exponentialBackoff) {
      return this.retryDelay;
    }

    return this.retryDelay * Math.pow(2, attempt - 1);
  }

  getSuggestion(patternName, context) {
    const suggestions = {
      command_not_found: 'Check if the command is installed and available in PATH',
      permission_denied: 'Check file permissions and run with appropriate privileges',
      file_not_found: 'Ensure the file exists or create it with appropriate content',
      network_error: 'Check network connectivity and try again later',
      dependency_error: 'Install the missing dependency using package manager',
      validation_error: 'Validate input against schema and correct any issues',
      memory_error: 'Increase memory limit or optimize memory usage',
      disk_space_error: 'Free up disk space or clean up temporary files',
      process_error: 'Restart the process or check process health',
      configuration_error: 'Fix configuration issues and restart the application'
    };

    return suggestions[patternName] || 'Review error details and try again';
  }

  correctInput(input, schema) {
    // Implement input correction logic
    const corrected = { ...input };

    // Example: Fix missing required fields
    for (const field of schema.required || []) {
      if (!corrected[field]) {
        corrected[field] = this.getDefaultValue(field, schema);
      }
    }

    return corrected;
  }

  getDefaultValue(field, schema) {
    // Get default value for field based on schema
    const fieldSchema = schema.properties[field];
    if (fieldSchema && fieldSchema.default !== undefined) {
      return fieldSchema.default;
    }
    return null;
  }

  fixConfigIssue(config, issue) {
    // Fix configuration issue
    switch (issue.type) {
      case 'missing_field':
        config[issue.field] = issue.defaultValue;
        break;
      case 'invalid_value':
        config[issue.field] = issue.correctValue;
        break;
      case 'deprecated_field':
        delete config[issue.field];
        break;
    }
  }

  async findTempFiles(directory) {
    const tempFiles = [];
    const entries = await fs.readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        const subTempFiles = await this.findTempFiles(fullPath);
        tempFiles.push(...subTempFiles);
      } else if (entry.isFile() && this.isTempFile(entry.name)) {
        tempFiles.push(fullPath);
      }
    }

    return tempFiles;
  }

  isTempFile(filename) {
    const tempPatterns = [
      /\.tmp$/i,
      /\.temp$/i,
      /^~/,
      /\.swp$/i,
      /\.bak$/i,
      /\.cache$/i
    ];

    return tempPatterns.some(pattern => pattern.test(filename));
  }

  updateErrorRate() {
    const recentErrors = this.errorHistory.filter(
      error => Date.now() - new Date(error.timestamp).getTime() < 60000
    );
    this.resilienceMetrics.errorRate = recentErrors.length;
  }

  updateRecoveryRate() {
    const totalAttempts = this.resilienceMetrics.recoveredErrors + this.resilienceMetrics.failedRecoveries;
    if (totalAttempts > 0) {
      this.resilienceMetrics.recoveryRate = (this.resilienceMetrics.recoveredErrors / totalAttempts) * 100;
    }
  }

  updateResilienceScore() {
    const errorRateWeight = 0.3;
    const recoveryRateWeight = 0.4;
    const circuitBreakerWeight = 0.3;

    const errorRateScore = Math.max(0, 100 - (this.resilienceMetrics.errorRate * 10));
    const recoveryRateScore = this.resilienceMetrics.recoveryRate;
    const circuitBreakerScore = this.circuitBreakers.size === 0 ? 100 :
      Math.max(0, 100 - (this.resilienceMetrics.circuitBreakerTrips * 20));

    this.resilienceMetrics.resilienceScore =
      (errorRateScore * errorRateWeight) +
      (recoveryRateScore * recoveryRateWeight) +
      (circuitBreakerScore * circuitBreakerWeight);
  }

  async logError(errorRecord, recoveryRecord) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      error: errorRecord,
      recovery: recoveryRecord,
      metrics: { ...this.resilienceMetrics }
    };

    try {
      await fs.appendFile(this.logFile, JSON.stringify(logEntry) + '\n');
    } catch (logError) {
      console.error('Failed to log error:', logError);
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`);
    }
  }

  getResilienceMetrics() {
    return {
      ...this.resilienceMetrics,
      circuitBreakers: Array.from(this.circuitBreakers.entries()).map(([key, breaker]) => ({
        key,
        ...breaker
      })),
      errorHistorySize: this.errorHistory.length,
      recoveryHistorySize: this.recoveryHistory.length
    };
  }

  getErrorHistory(limit = 50) {
    return this.errorHistory.slice(-limit);
  }

  getRecoveryHistory(limit = 50) {
    return this.recoveryHistory.slice(-limit);
  }

  getCircuitBreakerStatus() {
    return Array.from(this.circuitBreakers.entries()).map(([key, breaker]) => ({
      key,
      ...breaker
    }));
  }

  async resetCircuitBreaker(key) {
    this.circuitBreakers.delete(key);
    this.log(`Circuit breaker reset for: ${key}`, 'info');
  }

  async resetAllCircuitBreakers() {
    this.circuitBreakers.clear();
    this.log('All circuit breakers reset', 'info');
  }

  async clearErrorHistory() {
    this.errorHistory = [];
    this.log('Error history cleared', 'info');
  }

  async clearRecoveryHistory() {
    this.recoveryHistory = [];
    this.log('Recovery history cleared', 'info');
  }

  async generateResilienceReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalErrors: this.resilienceMetrics.totalErrors,
        recoveredErrors: this.resilienceMetrics.recoveredErrors,
        failedRecoveries: this.resilienceMetrics.failedRecoveries,
        resilienceScore: this.resilienceMetrics.resilienceScore,
        recoveryRate: this.resilienceMetrics.recoveryRate,
        errorRate: this.resilienceMetrics.errorRate
      },
      circuitBreakers: this.getCircuitBreakerStatus(),
      recentErrors: this.getErrorHistory(10),
      recentRecoveries: this.getRecoveryHistory(10),
      recommendations: this.generateRecommendations()
    };

    return report;
  }

  generateRecommendations() {
    const recommendations = [];

    if (this.resilienceMetrics.errorRate > 10) {
      recommendations.push({
        priority: 'high',
        category: 'error_rate',
        message: 'High error rate detected. Consider reviewing error patterns and improving error handling.',
        action: 'review_error_patterns'
      });
    }

    if (this.resilienceMetrics.recoveryRate < 80) {
      recommendations.push({
        priority: 'high',
        category: 'recovery',
        message: 'Low recovery rate detected. Consider improving recovery strategies.',
        action: 'improve_recovery_strategies'
      });
    }

    if (this.resilienceMetrics.resilienceScore < 70) {
      recommendations.push({
        priority: 'medium',
        category: 'resilience',
        message: 'Low resilience score detected. Consider implementing additional error handling patterns.',
        action: 'enhance_error_handling'
      });
    }

    for (const [key, breaker] of this.circuitBreakers) {
      if (breaker.state === 'open') {
        recommendations.push({
          priority: 'high',
          category: 'circuit_breaker',
          message: `Circuit breaker tripped for ${key}. Investigate underlying issues.`,
          action: 'investigate_circuit_breaker',
          details: { key, breaker }
        });
      }
    }

    return recommendations;
  }
}

export default ErrorHandlingImprovements;