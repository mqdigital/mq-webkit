import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname, extname, basename } from 'path';
import { homedir } from 'os';

export interface PluginManifest {
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
  main: string;
  dependencies?: Record<string, string>;
  engines?: {
    node?: string;
    webkit?: string;
  };
  keywords?: string[];
  commands?: PluginCommand[];
  hooks?: PluginHook[];
  config?: Record<string, any>;
  apiVersion: string;
}

export interface PluginCommand {
  name: string;
  description: string;
  usage: string;
  options?: PluginOption[];
  handler: string;
  category?: string;
  enabled?: boolean;
}

export interface PluginOption {
  name: string;
  description: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required?: boolean;
  default?: any;
  validation?: PluginValidation[];
}

export interface PluginValidation {
  type: 'min' | 'max' | 'pattern' | 'enum' | 'custom';
  value?: any;
  message: string;
  handler?: string;
}

export interface PluginHook {
  event: string;
  handler: string;
  priority?: number;
  filter?: string;
}

export interface PluginContext {
  logger: any;
  config: any;
  services: any;
  utils: any;
}

export interface PluginResult {
  success: boolean;
  data?: any;
  error?: string;
  warnings?: string[];
}

export class PluginService {
  private plugins: Map<string, LoadedPlugin> = new Map();
  private hooks: Map<string, PluginHookRegistration[]> = new Map();
  private commands: Map<string, PluginCommandRegistration> = new Map();
  private pluginDir: string;
  private context: PluginContext;

  constructor(pluginDir?: string, context?: Partial<PluginContext>) {
    this.pluginDir = pluginDir || join(homedir(), '.webkit', 'plugins');
    this.context = this.createContext(context);
    this.initializePluginDirectory();
  }

  /**
   * Load a plugin from directory or file
   */
  async loadPlugin(pluginPath: string): Promise<{ success: boolean; error?: string; plugin?: string }> {
    try {
      const manifestPath = this.getManifestPath(pluginPath);
      if (!existsSync(manifestPath)) {
        return {
          success: false,
          error: `Plugin manifest not found at ${manifestPath}`,
        };
      }

      const manifestContent = readFileSync(manifestPath, 'utf8');
      const manifest: PluginManifest = JSON.parse(manifestContent);

      // Validate manifest
      const validation = this.validateManifest(manifest);
      if (!validation.valid) {
        return {
          success: false,
          error: `Invalid plugin manifest: ${validation.errors.join(', ')}`,
        };
      }

      // Check if plugin is already loaded
      if (this.plugins.has(manifest.name)) {
        return {
          success: false,
          error: `Plugin "${manifest.name}" is already loaded`,
        };
      }

      // Load plugin code
      const pluginCode = await this.loadPluginCode(pluginPath, manifest);
      const loadedPlugin: LoadedPlugin = {
        manifest,
        code: pluginCode,
        path: pluginPath,
        loadedAt: new Date(),
        enabled: true,
      };

      // Initialize plugin
      const initResult = await this.initializePlugin(loadedPlugin);
      if (!initResult.success) {
        return {
          success: false,
          error: `Failed to initialize plugin "${manifest.name}": ${initResult.error}`,
        };
      }

      // Register plugin
      this.plugins.set(manifest.name, loadedPlugin);
      this.registerPluginCommands(loadedPlugin);
      this.registerPluginHooks(loadedPlugin);

      this.context.logger.info(`Plugin "${manifest.name}" loaded successfully`, {
        version: manifest.version,
        path: pluginPath,
      });

      return {
        success: true,
        plugin: manifest.name,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load plugin',
      };
    }
  }

  /**
   * Unload a plugin
   */
  async unloadPlugin(pluginName: string): Promise<{ success: boolean; error?: string }> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      return {
        success: false,
        error: `Plugin "${pluginName}" is not loaded`,
      };
    }

    try {
      // Unregister hooks
      this.unregisterPluginHooks(plugin);

      // Unregister commands
      this.unregisterPluginCommands(plugin);

      // Call unload hook if it exists
      await this.executePluginHook(plugin, 'unload');

      // Remove from loaded plugins
      this.plugins.delete(pluginName);

      this.context.logger.info(`Plugin "${pluginName}" unloaded successfully`);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to unload plugin',
      };
    }
  }

  /**
   * Enable a plugin
   */
  async enablePlugin(pluginName: string): Promise<{ success: boolean; error?: string }> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      return {
        success: false,
        error: `Plugin "${pluginName}" is not loaded`,
      };
    }

    if (plugin.enabled) {
      return { success: true };
    }

    try {
      await this.executePluginHook(plugin, 'enable');
      plugin.enabled = true;

      this.context.logger.info(`Plugin "${pluginName}" enabled`);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to enable plugin',
      };
    }
  }

  /**
   * Disable a plugin
   */
  async disablePlugin(pluginName: string): Promise<{ success: boolean; error?: string }> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      return {
        success: false,
        error: `Plugin "${pluginName}" is not loaded`,
      };
    }

    if (!plugin.enabled) {
      return { success: true };
    }

    try {
      await this.executePluginHook(plugin, 'disable');
      plugin.enabled = false;

      this.context.logger.info(`Plugin "${pluginName}" disabled`);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to disable plugin',
      };
    }
  }

  /**
   * Load all plugins from plugin directory
   */
  async loadAllPlugins(): Promise<{ loaded: string[]; failed: Array<{ plugin: string; error: string }> }> {
    const loaded: string[] = [];
    const failed: Array<{ plugin: string; error: string }> = [];

    if (!existsSync(this.pluginDir)) {
      return { loaded: [], failed: [] };
    }

    const pluginDirs = this.getPluginDirectories();
    for (const pluginDir of pluginDirs) {
      const result = await this.loadPlugin(pluginDir);
      if (result.success) {
        loaded.push(result.plugin!);
      } else {
        failed.push({
          plugin: basename(pluginDir),
          error: result.error!,
        });
      }
    }

    this.context.logger.info(`Loaded ${loaded.length} plugins, ${failed.length} failed`, {
      loaded,
      failed,
    });

    return { loaded, failed };
  }

  /**
   * Execute a plugin command
   */
  async executeCommand(commandName: string, args: any): Promise<PluginResult> {
    const registration = this.commands.get(commandName);
    if (!registration) {
      return {
        success: false,
        error: `Command "${commandName}" not found`,
      };
    }

    const plugin = registration.plugin;
    if (!plugin.enabled) {
      return {
        success: false,
        error: `Plugin "${plugin.manifest.name}" is disabled`,
      };
    }

    try {
      const result = await this.executePluginFunction(plugin, registration.command.handler, {
        command: commandName,
        args,
        context: this.context,
      });

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Command execution failed',
      };
    }
  }

  /**
   * Trigger a hook event
   */
  async triggerHook(event: string, data: any): Promise<any> {
    const registrations = this.hooks.get(event) || [];
    const sortedRegistrations = registrations.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    let result = data;
    for (const registration of sortedRegistrations) {
      const plugin = registration.plugin;
      if (!plugin.enabled) {
        continue;
      }

      try {
        const hookResult = await this.executePluginFunction(plugin, registration.hook.handler, {
          event,
          data: result,
          context: this.context,
        });

        if (hookResult !== undefined) {
          result = hookResult;
        }
      } catch (error) {
        this.context.logger.error(`Plugin hook failed for event "${event}"`, {
          plugin: plugin.manifest.name,
          error: error instanceof Error ? error.message : 'Hook execution failed',
        });
      }
    }

    return result;
  }

  /**
   * Get loaded plugins
   */
  getLoadedPlugins(): Array<{
    name: string;
    version: string;
    description: string;
    enabled: boolean;
    loadedAt: Date;
    commands: string[];
    hooks: string[];
  }> {
    return Array.from(this.plugins.values()).map(plugin => ({
      name: plugin.manifest.name,
      version: plugin.manifest.version,
      description: plugin.manifest.description,
      enabled: plugin.enabled,
      loadedAt: plugin.loadedAt,
      commands: plugin.manifest.commands?.map(cmd => cmd.name) || [],
      hooks: plugin.manifest.hooks?.map(hook => hook.event) || [],
    }));
  }

  /**
   * Get available commands
   */
  getAvailableCommands(): Array<{
    name: string;
    description: string;
    usage: string;
    plugin: string;
    category?: string;
    options?: PluginOption[];
  }> {
    return Array.from(this.commands.values()).map(registration => ({
      name: registration.command.name,
      description: registration.command.description,
      usage: registration.command.usage,
      plugin: registration.plugin.manifest.name,
      category: registration.command.category,
      options: registration.command.options,
    }));
  }

  /**
   * Get plugin information
   */
  getPluginInfo(pluginName: string): {
    manifest?: PluginManifest;
    enabled: boolean;
    loadedAt: Date;
    commands: PluginCommand[];
    hooks: PluginHook[];
  } | null {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      return null;
    }

    return {
      manifest: plugin.manifest,
      enabled: plugin.enabled,
      loadedAt: plugin.loadedAt,
      commands: plugin.manifest.commands || [],
      hooks: plugin.manifest.hooks || [],
    };
  }

  /**
   * Validate plugin manifest
   */
  private validateManifest(manifest: PluginManifest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields
    if (!manifest.name) errors.push('Plugin name is required');
    if (!manifest.version) errors.push('Plugin version is required');
    if (!manifest.description) errors.push('Plugin description is required');
    if (!manifest.main) errors.push('Plugin main file is required');
    if (!manifest.apiVersion) errors.push('API version is required');

    // Version format validation
    if (manifest.version && !/^\d+\.\d+\.\d+$/.test(manifest.version)) {
      errors.push('Plugin version must be in format x.y.z');
    }

    // API version compatibility
    if (manifest.apiVersion && manifest.apiVersion !== '1.0.0') {
      errors.push(`Plugin API version ${manifest.apiVersion} is not supported`);
    }

    // Command validation
    if (manifest.commands) {
      manifest.commands.forEach((command, index) => {
        if (!command.name) errors.push(`Command ${index + 1}: name is required`);
        if (!command.description) errors.push(`Command ${index + 1}: description is required`);
        if (!command.handler) errors.push(`Command ${index + 1}: handler is required`);
      });
    }

    // Hook validation
    if (manifest.hooks) {
      manifest.hooks.forEach((hook, index) => {
        if (!hook.event) errors.push(`Hook ${index + 1}: event is required`);
        if (!hook.handler) errors.push(`Hook ${index + 1}: handler is required`);
      });
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get plugin manifest path
   */
  private getManifestPath(pluginPath: string): string {
    return join(pluginPath, 'package.json');
  }

  /**
   * Load plugin code
   */
  private async loadPluginCode(pluginPath: string, manifest: PluginManifest): Promise<any> {
    const mainFile = join(pluginPath, manifest.main);

    if (!existsSync(mainFile)) {
      throw new Error(`Plugin main file not found: ${mainFile}`);
    }

    // In a real implementation, this would use dynamic imports or require()
    // For now, return a mock plugin module
    return {
      name: manifest.name,
      version: manifest.version,
      // Plugin implementation would be here
    };
  }

  /**
   * Initialize plugin
   */
  private async initializePlugin(plugin: LoadedPlugin): Promise<{ success: boolean; error?: string }> {
    try {
      await this.executePluginHook(plugin, 'load');
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Plugin initialization failed',
      };
    }
  }

  /**
   * Execute plugin hook
   */
  private async executePluginHook(plugin: LoadedPlugin, hookName: string, data?: any): Promise<any> {
    const hookFunction = plugin.code[hookName];
    if (typeof hookFunction === 'function') {
      return await hookFunction({
        ...data,
        context: this.context,
        manifest: plugin.manifest,
      });
    }
    return data;
  }

  /**
   * Execute plugin function
   */
  private async executePluginFunction(plugin: LoadedPlugin, functionName: string, args: any): Promise<any> {
    const functionParts = functionName.split('.');
    let target = plugin.code;

    for (const part of functionParts) {
      if (target && typeof target === 'object') {
        target = target[part];
      } else {
        throw new Error(`Function "${functionName}" not found in plugin`);
      }
    }

    if (typeof target !== 'function') {
      throw new Error(`"${functionName}" is not a function`);
    }

    return await target(args);
  }

  /**
   * Register plugin commands
   */
  private registerPluginCommands(plugin: LoadedPlugin): void {
    if (!plugin.manifest.commands) {
      return;
    }

    for (const command of plugin.manifest.commands) {
      if (command.enabled !== false) {
        this.commands.set(command.name, {
          plugin,
          command,
        });
      }
    }
  }

  /**
   * Register plugin hooks
   */
  private registerPluginHooks(plugin: LoadedPlugin): void {
    if (!plugin.manifest.hooks) {
      return;
    }

    for (const hook of plugin.manifest.hooks) {
      if (!this.hooks.has(hook.event)) {
        this.hooks.set(hook.event, []);
      }

      this.hooks.get(hook.event)!.push({
        plugin,
        hook,
        priority: hook.priority || 0,
      });
    }
  }

  /**
   * Unregister plugin commands
   */
  private unregisterPluginCommands(plugin: LoadedPlugin): void {
    const commandsToRemove = Array.from(this.commands.entries())
      .filter(([, registration]) => registration.plugin === plugin)
      .map(([name]) => name);

    for (const commandName of commandsToRemove) {
      this.commands.delete(commandName);
    }
  }

  /**
   * Unregister plugin hooks
   */
  private unregisterPluginHooks(plugin: LoadedPlugin): void {
    for (const [event, registrations] of this.hooks.entries()) {
      const filteredRegistrations = registrations.filter(reg => reg.plugin !== plugin);
      if (filteredRegistrations.length === 0) {
        this.hooks.delete(event);
      } else {
        this.hooks.set(event, filteredRegistrations);
      }
    }
  }

  /**
   * Initialize plugin directory
   */
  private initializePluginDirectory(): void {
    if (!existsSync(this.pluginDir)) {
      mkdirSync(this.pluginDir, { recursive: true });
    }
  }

  /**
   * Get plugin directories
   */
  private getPluginDirectories(): string[] {
    // This would scan the plugin directory for plugin directories
    // For now, return empty array
    return [];
  }

  /**
   * Create plugin context
   */
  private createContext(partialContext?: Partial<PluginContext>): PluginContext {
    return {
      logger: {
        info: (message: string, metadata?: any) => console.log(`[Plugin] ${message}`, metadata),
        warn: (message: string, metadata?: any) => console.warn(`[Plugin] ${message}`, metadata),
        error: (message: string, metadata?: any) => console.error(`[Plugin] ${message}`, metadata),
        debug: (message: string, metadata?: any) => console.debug(`[Plugin] ${message}`, metadata),
        ...partialContext?.logger,
      },
      config: partialContext?.config || {},
      services: partialContext?.services || {},
      utils: this.createPluginUtils(),
    };
  }

  /**
   * Create plugin utilities
   */
  private createPluginUtils(): any {
    return {
      format: {
        success: (message: string) => `✓ ${message}`,
        error: (message: string) => `✗ ${message}`,
        warning: (message: string) => `⚠ ${message}`,
        info: (message: string) => `ℹ ${message}`,
      },
      validation: {
        validate: (value: any, schema: any) => {
          // Basic validation implementation
          return { valid: true, errors: [] };
        },
      },
      helpers: {
        camelize: (str: string) => str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()),
        underscore: (str: string) => str.replace(/([A-Z])/g, '_$1').toLowerCase(),
      },
    };
  }
}

interface LoadedPlugin {
  manifest: PluginManifest;
  code: any;
  path: string;
  loadedAt: Date;
  enabled: boolean;
}

interface PluginCommandRegistration {
  plugin: LoadedPlugin;
  command: PluginCommand;
}

interface PluginHookRegistration {
  plugin: LoadedPlugin;
  hook: PluginHook;
  priority: number;
}