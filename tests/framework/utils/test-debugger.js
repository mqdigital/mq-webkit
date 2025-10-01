/**
 * Test Debugging Utilities
 * Phase 3.13 - Task T073
 *
 * Provides comprehensive debugging utilities for test development,
 * troubleshooting, and performance analysis.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';
import { spawn, execSync } from 'child_process';
import { TestEnvironmentManager } from '../setup/test-environment.js';
import { TestConfigManager } from '../config/test-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Debug Levels
 */
export const DebugLevel = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
  VERBOSE: 4,
  TRACE: 5
};

/**
 * Debug Categories
 */
export const DebugCategory = {
  GENERAL: 'general',
  ENVIRONMENT: 'environment',
  EXECUTION: 'execution',
  PERFORMANCE: 'performance',
  NETWORK: 'network',
  DATABASE: 'database',
  MEMORY: 'memory',
  ASYNC: 'async',
  TIMING: 'timing',
  CUSTOM: 'custom'
};

/**
 * Breakpoint Types
 */
export const BreakpointType = {
  CONDITIONAL: 'conditional',
  COUNT: 'count',
  TIME: 'time',
  EXCEPTION: 'exception',
  LOG_POINT: 'log_point',
  FUNCTION: 'function',
  LINE: 'line'
};

/**
 * Debug Action Types
 */
export const DebugAction = {
  PAUSE: 'pause',
  LOG: 'log',
  EVALUATE: 'evaluate',
  STEP_OVER: 'step_over',
  STEP_INTO: 'step_into',
  STEP_OUT: 'step_out',
  CONTINUE: 'continue',
  INSPECT: 'inspect',
  WATCH: 'watch'
};

/**
 * Test Debugger
 */
export class TestDebugger {
  constructor(options = {}) {
    this.options = {
      logLevel: options.logLevel || DebugLevel.INFO,
      logFile: options.logFile || './test-debug.log',
      enableConsole: options.enableConsole !== false,
      enableFile: options.enableFile !== false,
      enableNetwork: options.enableNetwork !== false,
      enableProfiling: options.enableProfiling !== false,
      enableTracing: options.enableTracing !== false,
      enableMemoryTracking: options.enableMemoryTracking !== false,
      maxLogEntries: options.maxLogEntries || 10000,
      environmentManager: options.environmentManager || new TestEnvironmentManager(),
      configManager: options.configManager || new TestConfigManager(),
      ...options
    };

    this.debugLogs = [];
    this.breakpoints = new Map();
    this.watchExpressions = new Map();
    this.callStack = [];
    this.variables = new Map();
    this.profiles = new Map();
    this.traces = [];
    this.networkInterceptors = [];
    this.memorySnapshots = [];

    this.initializeDebugFormatters();
    this.initializeNetworkInterceptor();
    this.initializeMemoryTracker();
  }

  initializeDebugFormatters() {
    this.formatters = {
      object: (obj) => {
        if (obj === null) return 'null';
        if (obj === undefined) return 'undefined';

        const type = typeof obj;
        if (type === 'string') return `"${obj}"`;
        if (type === 'number') return obj.toString();
        if (type === 'boolean') return obj.toString();
        if (type === 'function') return `[Function: ${obj.name || 'anonymous'}]`;
        if (Array.isArray(obj)) return `[Array(${obj.length})]`;
        if (obj instanceof Error) return `[Error: ${obj.message}]`;
        if (obj instanceof Date) return `[Date: ${obj.toISOString()}]`;

        return `[Object: ${obj.constructor?.name || 'Object'}]`;
      },

      timestamp: () => {
        return new Date().toISOString();
      },

      duration: (start) => {
        return `${(Date.now() - start).toFixed(2)}ms`;
      },

      memory: () => {
        const usage = process.memoryUsage();
        return `RSS: ${this.formatBytes(usage.rss)}, Heap: ${this.formatBytes(usage.heapUsed)}/${this.formatBytes(usage.heapTotal)}`;
      },

      stack: (depth = 5) => {
        const stack = new Error().stack;
        if (!stack) return '';

        const lines = stack.split('\n').slice(1, depth + 1);
        return lines.map(line => line.trim()).join('\n');
      }
    };
  }

  initializeNetworkInterceptor() {
    if (this.options.enableNetwork) {
      this.setupNetworkInterceptor();
    }
  }

  initializeMemoryTracker() {
    if (this.options.enableMemoryTracking) {
      this.setupMemoryTracker();
    }
  }

  setupNetworkInterceptor() {
    // Placeholder for network interceptor setup
    // In a real implementation, this would intercept HTTP requests

    this.networkInterceptors.push({
      type: 'request',
      callback: (request) => {
        this.log(DebugLevel.DEBUG, DebugCategory.NETWORK, 'HTTP Request', {
          method: request.method,
          url: request.url,
          headers: request.headers
        });
      }
    });
  }

  setupMemoryTracker() {
    // Track memory usage periodically
    setInterval(() => {
      const memoryUsage = process.memoryUsage();
      this.memorySnapshots.push({
        timestamp: Date.now(),
        rss: memoryUsage.rss,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
        external: memoryUsage.external
      });

      // Keep only last 100 snapshots
      if (this.memorySnapshots.length > 100) {
        this.memorySnapshots = this.memorySnapshots.slice(-100);
      }
    }, 5000);
  }

  log(level, category, message, data = null) {
    if (level > this.options.logLevel) return;

    const logEntry = {
      timestamp: Date.now(),
      level,
      category,
      message,
      data,
      stack: this.formatters.stack(3),
      memory: this.options.enableMemoryTracking ? this.formatters.memory() : null
    };

    this.debugLogs.push(logEntry);

    // Keep only recent logs
    if (this.debugLogs.length > this.options.maxLogEntries) {
      this.debugLogs = this.debugLogs.slice(-this.options.maxLogEntries);
    }

    // Format and output
    const formattedMessage = this.formatLogEntry(logEntry);

    if (this.options.enableConsole) {
      console.log(formattedMessage);
    }

    if (this.options.enableFile) {
      this.writeToLogFile(formattedMessage);
    }

    return logEntry;
  }

  formatLogEntry(entry) {
    const timestamp = new Date(entry.timestamp).toISOString();
    const levelName = Object.keys(DebugLevel)[entry.level];
    const category = `[${entry.category.toUpperCase()}]`;

    let message = `${timestamp} [${levelName}] ${category} ${entry.message}`;

    if (entry.data) {
      message += ` ${JSON.stringify(entry.data, null, 2)}`;
    }

    if (entry.memory) {
      message += ` | Memory: ${entry.memory}`;
    }

    return message;
  }

  async writeToLogFile(message) {
    try {
      await fs.appendFile(this.options.logFile, message + '\n');
    } catch (error) {
      console.error('Failed to write to debug log file:', error);
    }
  }

  setBreakpoint(id, type, condition, action = DebugAction.PAUSE) {
    const breakpoint = {
      id,
      type,
      condition,
      action,
      hitCount: 0,
      createdAt: Date.now(),
      enabled: true
    };

    this.breakpoints.set(id, breakpoint);
    return breakpoint;
  }

  removeBreakpoint(id) {
    return this.breakpoints.delete(id);
  }

  enableBreakpoint(id) {
    const breakpoint = this.breakpoints.get(id);
    if (breakpoint) {
      breakpoint.enabled = true;
    }
    return breakpoint;
  }

  disableBreakpoint(id) {
    const breakpoint = this.breakpoints.get(id);
    if (breakpoint) {
      breakpoint.enabled = false;
    }
    return breakpoint;
  }

  checkBreakpoints(context = {}) {
    const triggeredBreakpoints = [];

    for (const [id, breakpoint] of this.breakpoints) {
      if (!breakpoint.enabled) continue;

      let shouldTrigger = false;

      switch (breakpoint.type) {
        case BreakpointType.CONDITIONAL:
          shouldTrigger = this.evaluateCondition(breakpoint.condition, context);
          break;

        case BreakpointType.COUNT:
          breakpoint.hitCount++;
          shouldTrigger = breakpoint.hitCount >= breakpoint.condition;
          break;

        case BreakpointType.TIME:
          const elapsed = Date.now() - breakpoint.createdAt;
          shouldTrigger = elapsed >= breakpoint.condition;
          break;

        case BreakpointType.EXCEPTION:
          shouldTrigger = context.error !== undefined;
          break;

        case BreakpointType.FUNCTION:
          shouldTrigger = context.functionName === breakpoint.condition;
          break;

        case BreakpointType.LINE:
          shouldTrigger = context.lineNumber === breakpoint.condition;
          break;
      }

      if (shouldTrigger) {
        triggeredBreakpoints.push(breakpoint);
        this.executeBreakpointAction(breakpoint, context);
      }
    }

    return triggeredBreakpoints;
  }

  evaluateCondition(condition, context) {
    try {
      // Simple condition evaluation
      // In a real implementation, this would use a proper expression evaluator

      if (typeof condition === 'function') {
        return condition(context);
      }

      if (typeof condition === 'string') {
        // Basic variable substitution
        let evaluated = condition;
        for (const [key, value] of Object.entries(context)) {
          evaluated = evaluated.replace(new RegExp(`\\{${key}\\}`, 'g'), JSON.stringify(value));
        }
        return eval(evaluated);
      }

      return Boolean(condition);
    } catch (error) {
      this.log(DebugLevel.ERROR, DebugCategory.GENERAL, 'Condition evaluation failed', { error: error.message });
      return false;
    }
  }

  executeBreakpointAction(breakpoint, context) {
    switch (breakpoint.action) {
      case DebugAction.PAUSE:
        this.pauseExecution(breakpoint, context);
        break;

      case DebugAction.LOG:
        this.log(DebugLevel.INFO, DebugCategory.GENERAL, `Breakpoint hit: ${breakpoint.id}`, context);
        break;

      case DebugAction.EVALUATE:
        this.evaluateExpression(breakpoint.condition, context);
        break;

      case DebugAction.INSPECT:
        this.inspectVariables(context);
        break;

      case DebugAction.WATCH:
        this.addWatchExpression(breakpoint.condition, context);
        break;
    }
  }

  pauseExecution(breakpoint, context) {
    this.log(DebugLevel.INFO, DebugCategory.GENERAL, `Execution paused at breakpoint: ${breakpoint.id}`, context);

    // In a real implementation, this would pause execution and show a debugger
    // For now, we'll just log the information
    this.showDebuggerPrompt(breakpoint, context);
  }

  showDebuggerPrompt(breakpoint, context) {
    console.log('\n=== DEBUGGER BREAKPOINT ===');
    console.log(`Breakpoint ID: ${breakpoint.id}`);
    console.log(`Type: ${breakpoint.type}`);
    console.log(`Context:`, context);
    console.log('Available commands: continue, step, inspect <var>, eval <expr>, backtrace');
    console.log('===========================\n');
  }

  addWatchExpression(expression, context = {}) {
    try {
      const value = this.evaluateExpression(expression, context);
      this.watchExpressions.set(expression, {
        expression,
        value,
        lastEvaluated: Date.now()
      });

      this.log(DebugLevel.DEBUG, DebugCategory.GENERAL, `Watch expression added: ${expression}`, { value });
    } catch (error) {
      this.log(DebugLevel.ERROR, DebugCategory.GENERAL, `Failed to add watch expression: ${expression}`, { error: error.message });
    }
  }

  removeWatchExpression(expression) {
    return this.watchExpressions.delete(expression);
  }

  evaluateWatchExpressions(context = {}) {
    const results = new Map();

    for (const [expression, watch] of this.watchExpressions) {
      try {
        const value = this.evaluateExpression(expression, context);
        watch.value = value;
        watch.lastEvaluated = Date.now();
        results.set(expression, value);
      } catch (error) {
        this.log(DebugLevel.ERROR, DebugCategory.GENERAL, `Watch expression evaluation failed: ${expression}`, { error: error.message });
      }
    }

    return results;
  }

  evaluateExpression(expression, context = {}) {
    try {
      // Create a safe evaluation context
      const evalContext = {
        ...context,
        console,
        process,
        require,
        Buffer,
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
        Date,
        Math,
        JSON,
        JSON: JSON
      };

      // Evaluate the expression
      const func = new Function(...Object.keys(evalContext), `return ${expression}`);
      return func(...Object.values(evalContext));
    } catch (error) {
      this.log(DebugLevel.ERROR, DebugCategory.GENERAL, `Expression evaluation failed: ${expression}`, { error: error.message });
      throw error;
    }
  }

  inspectVariables(context = {}) {
    const variables = {};

    for (const [key, value] of Object.entries(context)) {
      variables[key] = {
        value,
        type: typeof value,
        inspect: this.formatters.object(value)
      };
    }

    this.log(DebugLevel.DEBUG, DebugCategory.GENERAL, 'Variable inspection', variables);
    return variables;
  }

  startProfiling(name) {
    const profile = {
      name,
      startTime: Date.now(),
      samples: [],
      memory: [],
      callStack: []
    };

    this.profiles.set(name, profile);
    this.log(DebugLevel.INFO, DebugCategory.PERFORMANCE, `Profiling started: ${name}`);
    return profile;
  }

  endProfiling(name) {
    const profile = this.profiles.get(name);
    if (!profile) {
      throw new Error(`Profile ${name} not found`);
    }

    profile.endTime = Date.now();
    profile.duration = profile.endTime - profile.startTime;

    this.log(DebugLevel.INFO, DebugCategory.PERFORMANCE, `Profiling ended: ${name}`, {
      duration: profile.duration,
      samples: profile.samples.length,
      memorySamples: profile.memory.length
    });

    return profile;
  }

  recordProfileSample(name, data = {}) {
    const profile = this.profiles.get(name);
    if (!profile) return;

    profile.samples.push({
      timestamp: Date.now(),
      ...data
    });
  }

  startTrace(name, category = DebugCategory.GENERAL) {
    if (!this.options.enableTracing) return null;

    const trace = {
      id: this.generateTraceId(),
      name,
      category,
      startTime: Date.now(),
      events: []
    };

    this.traces.push(trace);
    return trace;
  }

  endTrace(trace, data = {}) {
    if (!trace) return;

    trace.endTime = Date.now();
    trace.duration = trace.endTime - trace.startTime;
    trace.data = data;

    this.log(DebugLevel.VERBOSE, DebugCategory.TIMING, `Trace completed: ${trace.name}`, {
      duration: trace.duration,
      events: trace.events.length
    });
  }

  addTraceEvent(trace, type, data = {}) {
    if (!trace) return;

    trace.events.push({
      type,
      timestamp: Date.now(),
      data
    });
  }

  captureMemorySnapshot(label = '') {
    const usage = process.memoryUsage();
    const snapshot = {
      label,
      timestamp: Date.now(),
      rss: usage.rss,
      heapTotal: usage.heapTotal,
      heapUsed: usage.heapUsed,
      external: usage.external,
      arrayBuffers: usage.arrayBuffers
    };

    this.memorySnapshots.push(snapshot);

    // Keep only last 50 snapshots
    if (this.memorySnapshots.length > 50) {
      this.memorySnapshots = this.memorySnapshots.slice(-50);
    }

    return snapshot;
  }

  getMemoryUsage() {
    return {
      current: process.memoryUsage(),
      snapshots: this.memorySnapshots,
      trends: this.analyzeMemoryTrends()
    };
  }

  analyzeMemoryTrends() {
    if (this.memorySnapshots.length < 2) return null;

    const recent = this.memorySnapshots.slice(-10);
    const older = this.memorySnapshots.slice(-20, -10);

    if (older.length === 0) return null;

    const recentAvg = recent.reduce((sum, snap) => sum + snap.heapUsed, 0) / recent.length;
    const olderAvg = older.reduce((sum, snap) => sum + snap.heapUsed, 0) / older.length;

    return {
      current: recent[recent.length - 1].heapUsed,
      recentAverage: recentAvg,
      olderAverage: olderAvg,
      trend: recentAvg > olderAvg ? 'increasing' : 'decreasing',
      changePercentage: ((recentAvg - olderAvg) / olderAvg * 100).toFixed(2)
    };
  }

  async debugTestExecution(testFn, testName, context = {}) {
    const startTime = Date.now();
    const trace = this.startTrace(`test-${testName}`, DebugCategory.EXECUTION);

    try {
      this.log(DebugLevel.INFO, DebugCategory.EXECUTION, `Starting test: ${testName}`, context);

      // Check breakpoints before execution
      this.checkBreakpoints({ ...context, phase: 'before', testName });

      // Execute test with error handling
      const result = await this.executeWithErrorCapture(testFn, context);

      // Check breakpoints after execution
      this.checkBreakpoints({ ...context, phase: 'after', testName, result });

      this.log(DebugLevel.INFO, DebugCategory.EXECUTION, `Test completed: ${testName}`, {
        duration: this.formatters.duration(startTime),
        result
      });

      return result;

    } catch (error) {
      this.log(DebugLevel.ERROR, DebugCategory.EXECUTION, `Test failed: ${testName}`, {
        error: error.message,
        stack: error.stack,
        duration: this.formatters.duration(startTime)
      });

      // Check exception breakpoints
      this.checkBreakpoints({ ...context, phase: 'error', testName, error });

      throw error;
    } finally {
      if (trace) {
        this.endTrace(trace, { testName, duration: Date.now() - startTime });
      }
    }
  }

  async executeWithErrorCapture(fn, context) {
    try {
      return await fn();
    } catch (error) {
      // Capture detailed error information
      const errorInfo = {
        message: error.message,
        stack: error.stack,
        name: error.name,
        code: error.code,
        context
      };

      this.log(DebugLevel.ERROR, DebugCategory.GENERAL, 'Error captured', errorInfo);
      throw error;
    }
  }

  async inspectEnvironment(environmentId) {
    try {
      const environment = await this.options.environmentManager.getEnvironment(environmentId);

      this.log(DebugLevel.INFO, DebugCategory.ENVIRONMENT, `Environment inspection: ${environmentId}`, {
        status: environment.status,
        type: environment.type,
        uptime: Date.now() - environment.createdAt,
        resources: environment.resources
      });

      return environment;
    } catch (error) {
      this.log(DebugLevel.ERROR, DebugCategory.ENVIRONMENT, `Environment inspection failed: ${environmentId}`, { error: error.message });
      throw error;
    }
  }

  async debugConfiguration(configType) {
    try {
      const config = await this.options.configManager.getConfiguration(configType);

      this.log(DebugLevel.INFO, DebugCategory.GENERAL, `Configuration debug: ${configType}`, {
        configType,
        hasConfig: config !== null,
        configKeys: config ? Object.keys(config) : []
      });

      return config;
    } catch (error) {
      this.log(DebugLevel.ERROR, DebugCategory.GENERAL, `Configuration debug failed: ${configType}`, { error: error.message });
      throw error;
    }
  }

  getDebugReport() {
    return {
      logs: this.debugLogs.slice(-100), // Last 100 logs
      breakpoints: Array.from(this.breakpoints.values()),
      watchExpressions: Array.from(this.watchExpressions.values()),
      profiles: Array.from(this.profiles.values()),
      traces: this.traces.slice(-20), // Last 20 traces
      memory: this.getMemoryUsage(),
      summary: {
        totalLogs: this.debugLogs.length,
        activeBreakpoints: Array.from(this.breakpoints.values()).filter(b => b.enabled).length,
        activeProfiles: this.profiles.size,
        memoryTrends: this.analyzeMemoryTrends()
      }
    };
  }

  clearLogs() {
    this.debugLogs = [];
    this.log(DebugLevel.INFO, DebugCategory.GENERAL, 'Debug logs cleared');
  }

  clearBreakpoints() {
    this.breakpoints.clear();
    this.log(DebugLevel.INFO, DebugCategory.GENERAL, 'Breakpoints cleared');
  }

  clearProfiles() {
    this.profiles.clear();
    this.log(DebugLevel.INFO, DebugCategory.GENERAL, 'Profiles cleared');
  }

  clearTraces() {
    this.traces = [];
    this.log(DebugLevel.INFO, DebugCategory.GENERAL, 'Traces cleared');
  }

  clearAll() {
    this.clearLogs();
    this.clearBreakpoints();
    this.clearProfiles();
    this.clearTraces();
    this.watchExpressions.clear();
    this.memorySnapshots = [];
    this.log(DebugLevel.INFO, DebugCategory.GENERAL, 'All debug data cleared');
  }

  generateTraceId() {
    return `trace-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  }

  formatBytes(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  exportDebugData(outputPath) {
    const debugData = {
      exportedAt: new Date().toISOString(),
      logs: this.debugLogs,
      breakpoints: Array.from(this.breakpoints.values()),
      watchExpressions: Array.from(this.watchExpressions.values()),
      profiles: Array.from(this.profiles.values()),
      traces: this.traces,
      memorySnapshots: this.memorySnapshots,
      summary: this.getSummary()
    };

    return fs.writeFile(outputPath, JSON.stringify(debugData, null, 2));
  }

  getSummary() {
    return {
      logLevel: Object.keys(DebugLevel)[this.options.logLevel],
      totalLogs: this.debugLogs.length,
      activeBreakpoints: Array.from(this.breakpoints.values()).filter(b => b.enabled).length,
      watchExpressions: this.watchExpressions.size,
      activeProfiles: this.profiles.size,
      totalTraces: this.traces.length,
      memorySnapshots: this.memorySnapshots.length,
      features: {
        console: this.options.enableConsole,
        file: this.options.enableFile,
        network: this.options.enableNetwork,
        profiling: this.options.enableProfiling,
        tracing: this.options.enableTracing,
        memoryTracking: this.options.enableMemoryTracking
      }
    };
  }
}

// Export default instance
export default new TestDebugger();