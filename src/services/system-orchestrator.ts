import { ConfigurationService } from './configuration.service.js';
import { LoggingService } from './logging.service.js';
import { PluginService } from './plugin.service.js';
import { PerformanceService } from './performance.service.js';
import { IntegrationService } from './integration.service.js';
import { CLIAdapter } from '../cli/enhanced/cli-adapter.js';

export interface SystemOptions {
  configPath?: string;
  environment?: string;
  enablePlugins?: boolean;
  enablePerformance?: boolean;
  enableLogging?: boolean;
  pluginDir?: string;
  logLevel?: 'error' | 'warn' | 'info' | 'debug';
  performanceLog?: string;
  maxMetrics?: number;
}

export interface SystemStatus {
  initialized: boolean;
  healthy: boolean;
  startTime: Date;
  uptime: number;
  services: {
    config: { status: 'running' | 'stopped' | 'error'; error?: string };
    logging: { status: 'running' | 'stopped' | 'error'; error?: string };
    plugins: { status: 'running' | 'stopped' | 'error'; error?: string; loaded: number; failed: number };
    performance: { status: 'running' | 'stopped' | 'error'; error?: string };
    integration: { status: 'running' | 'stopped' | 'error'; error?: string };
    cli: { status: 'running' | 'stopped' | 'error'; error?: string };
  };
  version: string;
  environment: string;
}

export interface SystemMetrics {
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  cpu: {
    usage: number;
  };
  services: {
    config: { responseTime: number };
    logging: { responseTime: number };
    plugins: { loaded: number; failed: number; responseTime: number };
    performance: { metricsCount: number; responseTime: number };
    integration: { responseTime: number };
    cli: { responseTime: number };
  };
}

export class SystemOrchestrator {
  private configService: ConfigurationService;
  private loggingService: LoggingService;
  private pluginService: PluginService;
  private performanceService: PerformanceService;
  private integrationService: IntegrationService;
  private cliAdapter: CLIAdapter;

  private options: SystemOptions;
  private initialized: boolean = false;
  private startTime: Date;
  private healthChecks: Map<string, () => Promise<boolean>> = new Map();

  constructor(options: SystemOptions = {}) {
    this.startTime = new Date();
    this.options = {
      enablePlugins: true,
      enablePerformance: true,
      enableLogging: true,
      environment: process.env.NODE_ENV || 'development',
      ...options,
    };

    this.initializeServices();
    this.setupHealthChecks();
  }

  /**
   * Initialize the system
   */
  async initialize(): Promise<{ success: boolean; error?: string; warnings?: string[] }> {
    try {
      const warnings: string[] = [];

      // Initialize configuration
      await this.initializeConfiguration();

      // Initialize logging
      await this.initializeLogging();

      // Initialize performance monitoring
      if (this.options.enablePerformance) {
        await this.initializePerformance();
      }

      // Initialize plugin system
      if (this.options.enablePlugins) {
        await this.initializePlugins();
      }

      // Initialize integration service
      await this.initializeIntegration();

      // Initialize CLI adapter
      await this.initializeCLI();

      // Setup event handlers
      this.setupEventHandlers();

      this.initialized = true;

      this.loggingService.info('System initialized successfully', {
        version: '1.0.0',
        environment: this.options.environment,
        uptime: Date.now() - this.startTime.getTime(),
      });

      return {
        success: true,
        warnings: warnings.length > 0 ? warnings : undefined,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'System initialization failed';

      if (this.loggingService) {
        this.loggingService.error('System initialization failed', { error: errorMessage });
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Get system status
   */
  getStatus(): SystemStatus {
    const services = {
      config: this.getServiceStatus(this.configService),
      logging: this.getServiceStatus(this.loggingService),
      plugins: this.getPluginServiceStatus(),
      performance: this.getServiceStatus(this.performanceService),
      integration: this.getServiceStatus(this.integrationService),
      cli: this.getServiceStatus(this.cliAdapter),
    };

    const healthy = Object.values(services).every(service => service.status === 'running');

    return {
      initialized: this.initialized,
      healthy,
      startTime: this.startTime,
      uptime: Date.now() - this.startTime.getTime(),
      services,
      version: '1.0.0',
      environment: this.options.environment!,
    };
  }

  /**
   * Get system metrics
   */
  async getMetrics(): Promise<SystemMetrics> {
    const memoryUsage = process.memoryUsage();
    const memory = {
      used: memoryUsage.heapUsed,
      total: memoryUsage.heapTotal,
      percentage: (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100,
    };

    const cpu = {
      usage: process.cpuUsage().user / 1000000, // Convert to seconds
    };

    const services = {
      config: { responseTime: await this.measureServiceResponse(this.configService) },
      logging: { responseTime: await this.measureServiceResponse(this.loggingService) },
      plugins: {
        loaded: this.pluginService.getLoadedPlugins().length,
        failed: 0, // Would track failed plugin loads
        responseTime: await this.measureServiceResponse(this.pluginService),
      },
      performance: {
        metricsCount: this.performanceService.getMetrics().length,
        responseTime: await this.measureServiceResponse(this.performanceService),
      },
      integration: { responseTime: await this.measureServiceResponse(this.integrationService) },
      cli: { responseTime: await this.measureServiceResponse(this.cliAdapter) },
    };

    return {
      memory,
      cpu,
      services,
    };
  }

  /**
   * Execute CLI command
   */
  async executeCLICommand(command: string, args: string[], flags: Record<string, any> = {}): Promise<any> {
    if (!this.initialized) {
      throw new Error('System not initialized');
    }

    const measurement = this.performanceService.startMeasurement('cli_command', 'command', {
      command,
      args,
    });

    try {
      const result = await this.cliAdapter.execute({
        command,
        args,
        flags,
        format: flags.format || this.configService.get('cli.defaultFormat'),
        environment: process.env,
        configFile: this.configService.getConfig(),
      });

      measurement.end(true);

      this.loggingService.logCommand(command, result.success, measurement.duration, {
        args,
        flags,
      });

      return result;
    } catch (error) {
      measurement.end(false, error instanceof Error ? error.message : 'CLI command failed');

      this.loggingService.error('CLI command execution failed', {
        command,
        args,
        flags,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      throw error;
    }
  }

  /**
   * Execute workflow
   */
  async executeWorkflow(
    workflowType: 'page-creation' | 'interactive' | 'non-interactive',
    options: any
  ): Promise<any> {
    if (!this.initialized) {
      throw new Error('System not initialized');
    }

    const measurement = this.performanceService.startMeasurement('workflow', 'workflow', {
      type: workflowType,
    });

    try {
      let result;

      switch (workflowType) {
        case 'page-creation':
          result = await this.integrationService.executePageCreationWorkflow(options);
          break;
        case 'interactive':
          result = await this.integrationService.executeInteractiveWorkflow(options);
          break;
        case 'non-interactive':
          result = await this.integrationService.executeNonInteractiveWorkflow('', [], options);
          break;
        default:
          throw new Error(`Unknown workflow type: ${workflowType}`);
      }

      measurement.end(true);

      this.loggingService.logWorkflowStep(workflowType, 'completed', result.success ? 'success' : 'failed', {
        duration: measurement.duration,
        options,
      });

      return result;
    } catch (error) {
      measurement.end(false, error instanceof Error ? error.message : 'Workflow failed');

      this.loggingService.error('Workflow execution failed', {
        type: workflowType,
        options,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      throw error;
    }
  }

  /**
   * Perform health check
   */
  async healthCheck(): Promise<{ healthy: boolean; details: Record<string, boolean> }> {
    const details: Record<string, boolean> = {};

    for (const [name, check] of this.healthChecks) {
      try {
        details[name] = await check();
      } catch (error) {
        details[name] = false;
        this.loggingService.error(`Health check failed for ${name}`, {
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    const healthy = Object.values(details).every(result => result);

    return { healthy, details };
  }

  /**
   * Shutdown system gracefully
   */
  async shutdown(): Promise<void> {
    try {
      this.loggingService.info('System shutdown initiated');

      // Trigger plugin shutdown hooks
      await this.pluginService.triggerHook('system:shutdown', {});

      // Close services
      this.performanceService.close();
      this.loggingService.close();

      this.initialized = false;

      this.loggingService.info('System shutdown completed');
    } catch (error) {
      console.error('System shutdown failed:', error);
    }
  }

  /**
   * Get service instance
   */
  getService<T>(serviceName: string): T {
    switch (serviceName) {
      case 'config':
        return this.configService as unknown as T;
      case 'logging':
        return this.loggingService as unknown as T;
      case 'plugins':
        return this.pluginService as unknown as T;
      case 'performance':
        return this.performanceService as unknown as T;
      case 'integration':
        return this.integrationService as unknown as T;
      case 'cli':
        return this.cliAdapter as unknown as T;
      default:
        throw new Error(`Unknown service: ${serviceName}`);
    }
  }

  /**
   * Reload configuration
   */
  async reloadConfiguration(): Promise<void> {
    try {
      this.loggingService.info('Reloading configuration');
      this.configService.loadConfig();

      // Update service configurations
      this.updateServiceConfigurations();

      this.loggingService.info('Configuration reloaded successfully');
    } catch (error) {
      this.loggingService.error('Failed to reload configuration', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Initialize services
   */
  private initializeServices(): void {
    this.configService = new ConfigurationService({
      configPath: this.options.configPath,
      environment: this.options.environment,
    });

    const logOptions: any = {
      level: this.options.logLevel,
      enableConsole: true,
    };

    if (this.configService) {
      const config = this.configService.getConfig();
      logOptions.file = config.logging.file;
      logOptions.maxSize = config.logging.maxSize;
      logOptions.maxFiles = config.logging.maxFiles;
      logOptions.enableConsole = config.logging.enableConsole;
    }

    this.loggingService = new LoggingService(logOptions);

    this.pluginService = new PluginService(this.options.pluginDir, {
      logger: this.loggingService,
      config: this.configService?.getConfig(),
    });

    this.performanceService = new PerformanceService({
      performanceLog: this.options.performanceLog,
      maxMetrics: this.options.maxMetrics,
    });

    this.integrationService = new IntegrationService();

    this.cliAdapter = new CLIAdapter();
  }

  /**
   * Initialize configuration
   */
  private async initializeConfiguration(): Promise<void> {
    try {
      this.configService.loadConfig();
      this.loggingService?.info('Configuration service initialized');
    } catch (error) {
      throw new Error(`Failed to initialize configuration: ${error}`);
    }
  }

  /**
   * Initialize logging
   */
  private async initializeLogging(): Promise<void> {
    try {
      this.loggingService.info('Logging service initialized');
    } catch (error) {
      throw new Error(`Failed to initialize logging: ${error}`);
    }
  }

  /**
   * Initialize performance monitoring
   */
  private async initializePerformance(): Promise<void> {
    try {
      this.loggingService.info('Performance monitoring initialized');
    } catch (error) {
      throw new Error(`Failed to initialize performance monitoring: ${error}`);
    }
  }

  /**
   * Initialize plugin system
   */
  private async initializePlugins(): Promise<void> {
    try {
      const result = await this.pluginService.loadAllPlugins();
      this.loggingService.info('Plugin system initialized', {
        loaded: result.loaded.length,
        failed: result.failed.length,
      });

      if (result.failed.length > 0) {
        this.loggingService.warn('Some plugins failed to load', {
          failed: result.failed,
        });
      }
    } catch (error) {
      throw new Error(`Failed to initialize plugin system: ${error}`);
    }
  }

  /**
   * Initialize integration service
   */
  private async initializeIntegration(): Promise<void> {
    try {
      this.loggingService.info('Integration service initialized');
    } catch (error) {
      throw new Error(`Failed to initialize integration service: ${error}`);
    }
  }

  /**
   * Initialize CLI adapter
   */
  private async initializeCLI(): Promise<void> {
    try {
      this.loggingService.info('CLI adapter initialized');
    } catch (error) {
      throw new Error(`Failed to initialize CLI adapter: ${error}`);
    }
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers(): void {
    // Handle process events
    process.on('SIGINT', () => this.gracefulShutdown());
    process.on('SIGTERM', () => this.gracefulShutdown());
    process.on('uncaughtException', (error) => {
      this.loggingService.error('Uncaught exception', {
        error: error.message,
        stack: error.stack,
      });
      this.gracefulShutdown();
    });
    process.on('unhandledRejection', (reason) => {
      this.loggingService.error('Unhandled promise rejection', {
        reason: reason instanceof Error ? reason.message : reason,
      });
    });
  }

  /**
   * Setup health checks
   */
  private setupHealthChecks(): void {
    this.healthChecks.set('config', async () => {
      try {
        this.configService.getConfig();
        return true;
      } catch {
        return false;
      }
    });

    this.healthChecks.set('logging', async () => {
      try {
        this.loggingService.info('Health check');
        return true;
      } catch {
        return false;
      }
    });

    this.healthChecks.set('plugins', async () => {
      try {
        this.pluginService.getLoadedPlugins();
        return true;
      } catch {
        return false;
      }
    });

    this.healthChecks.set('performance', async () => {
      try {
        this.performanceService.getStats();
        return true;
      } catch {
        return false;
      }
    });
  }

  /**
   * Get service status
   */
  private getServiceStatus(service: any): { status: 'running' | 'stopped' | 'error'; error?: string } {
    try {
      if (service && typeof service.getConfig === 'function') {
        return { status: 'running' };
      }
      return { status: 'stopped' };
    } catch (error) {
      return {
        status: 'error',
        error: error instanceof Error ? error.message : 'Service error',
      };
    }
  }

  /**
   * Get plugin service status
   */
  private getPluginServiceStatus(): { status: 'running' | 'stopped' | 'error'; error?: string; loaded: number; failed: number } {
    try {
      const loadedPlugins = this.pluginService.getLoadedPlugins();
      return {
        status: 'running',
        loaded: loadedPlugins.length,
        failed: 0, // Would need to track failed loads
      };
    } catch (error) {
      return {
        status: 'error',
        error: error instanceof Error ? error.message : 'Plugin service error',
        loaded: 0,
        failed: 0,
      };
    }
  }

  /**
   * Measure service response time
   */
  private async measureServiceResponse(service: any): Promise<number> {
    const start = Date.now();

    try {
      if (typeof service.getConfig === 'function') {
        service.getConfig();
      } else if (typeof service.getLoadedPlugins === 'function') {
        service.getLoadedPlugins();
      } else if (typeof service.getStats === 'function') {
        service.getStats();
      }

      return Date.now() - start;
    } catch {
      return Date.now() - start;
    }
  }

  /**
   * Update service configurations
   */
  private updateServiceConfigurations(): void {
    const config = this.configService.getConfig();

    // Update logging configuration
    if (this.loggingService) {
      // Would need to add configuration update method to logging service
    }

    // Update other services as needed
  }

  /**
   * Graceful shutdown
   */
  private async gracefulShutdown(): Promise<void> {
    try {
      await this.shutdown();
      process.exit(0);
    } catch (error) {
      console.error('Graceful shutdown failed:', error);
      process.exit(1);
    }
  }
}