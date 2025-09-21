import { ConfigurationManager } from '../services/configuration.service.js';
import { DaisyUIService } from '../services/daisyui-service.js';
import { HealthService } from '../services/health-service.js';
import { TemplateService } from '../services/template-service.js';
import { LoggingService } from '../services/logging.service.js';
import { ErrorHandler } from '../utils/error-handler.js';

/**
 * Service factory for centralized service creation and dependency injection
 */
export class ServiceFactory {
  private static _instance: ServiceFactory;
  private _services: Map<string, any> = new Map();

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): ServiceFactory {
    if (!ServiceFactory._instance) {
      ServiceFactory._instance = new ServiceFactory();
    }
    return ServiceFactory._instance;
  }

  /**
   * Get or create configuration service
   */
  getConfigurationService(options?: any): ConfigurationManager {
    const cacheKey = 'config-service-' + JSON.stringify(options || {});

    if (!this._services.has(cacheKey)) {
      const service = new ConfigurationManager(options);
      this._services.set(cacheKey, service);
    }

    return this._services.get(cacheKey);
  }

  /**
   * Get or create Daisy UI service
   */
  getDaisyUIService(configService?: ConfigurationManager): DaisyUIService {
    const cacheKey = 'daisyui-service-' + (configService ? 'custom' : 'default');

    if (!this._services.has(cacheKey)) {
      const service = new DaisyUIService(
        configService || this.getConfigurationService()
      );
      this._services.set(cacheKey, service);
    }

    return this._services.get(cacheKey);
  }

  /**
   * Get or create health service
   */
  getHealthService(
    configService?: ConfigurationManager,
    daisyUIService?: DaisyUIService
  ): HealthService {
    const cacheKey = 'health-service-' +
      (configService ? 'custom-config' : 'default-config') + '-' +
      (daisyUIService ? 'custom-daisyui' : 'default-daisyui');

    if (!this._services.has(cacheKey)) {
      const service = new HealthService(
        configService || this.getConfigurationService(),
        daisyUIService || this.getDaisyUIService()
      );
      this._services.set(cacheKey, service);
    }

    return this._services.get(cacheKey);
  }

  /**
   * Get or create template service
   */
  getTemplateService(): TemplateService {
    const cacheKey = 'template-service';

    if (!this._services.has(cacheKey)) {
      const service = new TemplateService();
      this._services.set(cacheKey, service);
    }

    return this._services.get(cacheKey);
  }

  /**
   * Get or create logging service
   */
  getLoggingService(options?: any): LoggingService {
    const cacheKey = 'logging-service-' + JSON.stringify(options || {});

    if (!this._services.has(cacheKey)) {
      const service = new LoggingService(options);
      this._services.set(cacheKey, service);
    }

    return this._services.get(cacheKey);
  }

  /**
   * Get error handler
   */
  getErrorHandler(): ErrorHandler {
    const cacheKey = 'error-handler';

    if (!this._services.has(cacheKey)) {
      const service = new ErrorHandler();
      this._services.set(cacheKey, service);
    }

    return this._services.get(cacheKey);
  }

  /**
   * Create complete service set for CLI operations
   */
  createCLIServiceSet(options: {
    configOptions?: any;
    loggingOptions?: any;
    useSharedServices?: boolean;
  } = {}): {
    configService: ConfigurationManager;
    daisyUIService: DaisyUIService;
    healthService: HealthService;
    templateService: TemplateService;
    loggingService: LoggingService;
    errorHandler: ErrorHandler;
  } {
    const {
      configOptions,
      loggingOptions = { enableStructured: true, enablePerformanceTracking: true },
      useSharedServices = true
    } = options;

    // Get or create services
    const configService = useSharedServices
      ? this.getConfigurationService(configOptions)
      : new ConfigurationManager(configOptions);

    const daisyUIService = useSharedServices
      ? this.getDaisyUIService(configService)
      : new DaisyUIService(configService);

    const healthService = useSharedServices
      ? this.getHealthService(configService, daisyUIService)
      : new HealthService(configService, daisyUIService);

    const templateService = useSharedServices
      ? this.getTemplateService()
      : new TemplateService();

    const loggingService = useSharedServices
      ? this.getLoggingService(loggingOptions)
      : new LoggingService(loggingOptions);

    const errorHandler = useSharedServices
      ? this.getErrorHandler()
      : new ErrorHandler();

    return {
      configService,
      daisyUIService,
      healthService,
      templateService,
      loggingService,
      errorHandler
    };
  }

  /**
   * Clear all cached services
   */
  clearCache(): void {
    this._services.clear();
  }

  /**
   * Clear specific service cache
   */
  clearServiceCache(serviceName: string): void {
    const keysToDelete = Array.from(this._services.keys())
      .filter(key => key.startsWith(serviceName + '-'));

    keysToDelete.forEach(key => this._services.delete(key));
  }
}

/**
 * Convenience function for getting service factory instance
 */
export function getServiceFactory(): ServiceFactory {
  return ServiceFactory.getInstance();
}

/**
 * Convenience function for creating CLI service set
 */
export function createCLIServices(options?: {
  configOptions?: any;
  loggingOptions?: any;
  useSharedServices?: boolean;
}): ReturnType<ServiceFactory['createCLIServiceSet']> {
  return ServiceFactory.getInstance().createCLIServiceSet(options);
}