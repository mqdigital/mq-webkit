# Plugin Development Guide

## Overview

The WebKit CLI supports a powerful plugin system that allows developers to extend functionality, add custom commands, integrate with external tools, and customize behavior. This guide covers everything you need to know about developing plugins for the WebKit CLI.

## Plugin Architecture

### Core Concepts

- **Plugins**: Self-contained modules that extend CLI functionality
- **Commands**: Custom CLI operations added by plugins
- **Hooks**: Event listeners that respond to system events
- **Context**: Provides access to system services and utilities
- **Lifecycle**: Plugin initialization, execution, and cleanup

### Plugin Structure

```
my-plugin/
├── package.json          # Plugin manifest
├── index.js              # Main plugin file
├── commands/             # Command implementations
│   └── my-command.js
├── hooks/                # Hook implementations
│   └── page-created.js
├── lib/                  # Supporting libraries
│   └── utils.js
└── README.md             # Plugin documentation
```

## Getting Started

### Prerequisites

- Node.js 14.0 or higher
- Basic JavaScript/TypeScript knowledge
- Understanding of CLI concepts
- Familiarity with async/await patterns

### Creating Your First Plugin

#### 1. Create Plugin Directory

```bash
mkdir my-first-plugin
cd my-first-plugin
```

#### 2. Create Package Manifest

**package.json**
```json
{
  "name": "my-first-plugin",
  "version": "1.0.0",
  "description": "My first WebKit CLI plugin",
  "author": "Your Name",
  "license": "MIT",
  "main": "index.js",
  "apiVersion": "1.0.0",
  "engines": {
    "node": ">=14.0.0",
    "webkit": ">=1.0.0"
  },
  "keywords": ["webkit", "cli", "plugin"],
  "commands": [
    {
      "name": "hello",
      "description": "Say hello with your plugin",
      "usage": "webkit hello [name]",
      "handler": "commands.hello",
      "category": "utility"
    }
  ],
  "hooks": [
    {
      "event": "page:created",
      "handler": "hooks.onPageCreated",
      "priority": 10
    }
  ],
  "dependencies": {
    "chalk": "^4.1.2"
  }
}
```

#### 3. Create Main Plugin File

**index.js**
```javascript
const chalk = require('chalk');

/**
 * Main plugin exports
 */
module.exports = {
  // Plugin metadata
  name: 'my-first-plugin',
  version: '1.0.0',

  // Plugin lifecycle
  async load(context) {
    context.logger.info('Loading my-first-plugin');
    return { success: true };
  },

  async unload(context) {
    context.logger.info('Unloading my-first-plugin');
    return { success: true };
  },

  // Commands
  commands: {
    /**
     * Hello command implementation
     */
    hello: async (args, context) => {
      const name = args.name || 'World';
      const message = chalk.green(`Hello, ${name}!`);

      context.logger.info(`Hello command executed for: ${name}`);

      return {
        success: true,
        message,
        data: { name, timestamp: new Date().toISOString() }
      };
    }
  },

  // Hooks
  hooks: {
    /**
     * Handle page creation event
     */
    onPageCreated: async (data, context) => {
      context.logger.info(`Page created: ${data.pageName}`);

      // Add custom processing
      if (data.components) {
        context.logger.info(`Page has ${data.components.length} components`);
      }

      return data; // Return modified data
    }
  }
};
```

#### 4. Install and Test

```bash
# Install plugin
webkit plugin install ./my-first-plugin

# Test your command
webkit hello "Developer"

# List plugins to verify installation
webkit plugin list --verbose
```

## Plugin Manifest (package.json)

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Unique plugin name |
| `version` | string | Semantic version (x.y.z) |
| `description` | string | Plugin description |
| `main` | string | Entry point file |
| `apiVersion` | string | WebKit API version (currently "1.0.0") |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `author` | string | Plugin author |
| `license` | string | License type |
| `engines` | object | Version requirements |
| `keywords` | string[] | Search keywords |
| `commands` | array | Command definitions |
| `hooks` | array | Hook definitions |
| `dependencies` | object | npm dependencies |
| `config` | object | Default configuration |

### Command Definition

```json
{
  "commands": [
    {
      "name": "command-name",
      "description": "Command description",
      "usage": "webkit command-name [options]",
      "handler": "path.to.handler",
      "category": "utility",
      "options": [
        {
          "name": "output",
          "description": "Output format",
          "type": "string",
          "required": false,
          "default": "json"
        }
      ]
    }
  ]
}
```

### Hook Definition

```json
{
  "hooks": [
    {
      "event": "event:name",
      "handler": "path.to.handler",
      "priority": 10,
      "filter": "optional-filter"
    }
  ]
}
```

## Plugin Context

The context object provides access to system services and utilities:

```javascript
// Available context properties
{
  // Logging
  logger: {
    info: (message, metadata?) => void,
    warn: (message, metadata?) => void,
    error: (message, metadata?) => void,
    debug: (message, metadata?) => void
  },

  // Configuration
  config: {
    get: (key: string) => any,
    set: (key: string, value: any) => void,
    has: (key: string) => boolean
  },

  // Services
  services: {
    logging: LoggingService,
    performance: PerformanceService,
    config: ConfigurationService,
    plugins: PluginService
  },

  // Utilities
  utils: {
    format: {
      success: (message) => string,
      error: (message) => string,
      warning: (message) => string,
      info: (message) => string
    },
    validation: {
      validate: (value, schema) => ValidationResult,
      sanitize: (value) => any
    },
    helpers: {
      camelize: (string) => string,
      underscore: (string) => string,
      pluralize: (string) => string
    }
  }
}
```

## Command Development

### Basic Command Structure

```javascript
module.exports = {
  commands: {
    myCommand: async (args, context) => {
      try {
        // 1. Validate arguments
        if (!args.required) {
          throw new Error('Required argument missing');
        }

        // 2. Process command logic
        const result = await processCommand(args);

        // 3. Log execution
        context.logger.info('Command executed successfully', { args });

        // 4. Return result
        return {
          success: true,
          data: result,
          message: 'Command completed successfully'
        };
      } catch (error) {
        context.logger.error('Command failed', { error: error.message, args });

        return {
          success: false,
          error: error.message
        };
      }
    }
  }
};
```

### Advanced Command with Options

```javascript
module.exports = {
  commands: {
    advancedCommand: async (args, context) => {
      const {
        input,
        output = 'output.json',
        format = 'json',
        verbose = false,
        force = false
      } = args;

      // Validation
      if (!input) {
        return {
          success: false,
          error: 'Input file is required'
        };
      }

      // Check if output exists
      if (!force && context.utils.fileExists(output)) {
        return {
          success: false,
          error: 'Output file already exists. Use --force to overwrite'
        };
      }

      // Process data
      try {
        const data = await context.utils.file.read(input);
        const processed = processData(data, format);

        await context.utils.file.write(output, processed);

        if (verbose) {
          context.logger.info('Processing completed', {
            input,
            output,
            size: processed.length
          });
        }

        return {
          success: true,
          data: { input, output, size: processed.length },
          message: `Processed ${input} and saved to ${output}`
        };
      } catch (error) {
        return {
          success: false,
          error: `Processing failed: ${error.message}`
        };
      }
    }
  }
};
```

### Command Options and Validation

```javascript
// Define command with comprehensive options
{
  "name": "process-file",
  "description": "Process files with various options",
  "usage": "webkit process-file <input> [options]",
  "handler": "commands.processFile",
  "options": [
    {
      "name": "input",
      "description": "Input file path",
      "type": "string",
      "required": true,
      "validation": [
        {
          "type": "custom",
          "message": "File must exist",
          "handler": "validation.fileExists"
        }
      ]
    },
    {
      "name": "output",
      "description": "Output file path",
      "type": "string",
      "required": false,
      "default": "output.json"
    },
    {
      "name": "format",
      "description": "Output format",
      "type": "select",
      "required": false,
      "default": "json",
      "options": ["json", "yaml", "xml", "csv"]
    },
    {
      "name": "verbose",
      "description": "Verbose output",
      "type": "boolean",
      "required": false,
      "default": false
    },
    {
      "name": "timeout",
      "description": "Processing timeout in seconds",
      "type": "number",
      "required": false,
      "default": 60,
      "validation": [
        {
          "type": "min",
          "value": 1,
          "message": "Timeout must be at least 1 second"
        },
        {
          "type": "max",
          "value": 3600,
          "message": "Timeout cannot exceed 1 hour"
        }
      ]
    }
  ]
}
```

## Hook Development

### Available Hook Events

| Event | Description | Data |
|-------|-------------|------|
| `system:start` | System initialization | { version, environment } |
| `system:shutdown` | System shutdown | { reason } |
| `command:execute` | Before command execution | { command, args, flags } |
| `command:complete` | After command execution | { command, result, duration } |
| `page:create` | Before page creation | { pageName, components } |
| `page:created` | After page creation | { pageName, components, outputPath } |
| `parameter:set` | When parameter is set | { key, value } |
| `parameter:validate` | During parameter validation | { key, value, result } |
| `plugin:load` | When plugin is loaded | { pluginName, version } |
| `plugin:unload` | When plugin is unloaded | { pluginName } |

### Basic Hook Implementation

```javascript
module.exports = {
  hooks: {
    /**
     * Hook for page creation
     */
    onPageCreated: async (data, context) => {
      const { pageName, components, outputPath } = data;

      // Log the event
      context.logger.info(`Page created: ${pageName}`, {
        components: components.length,
        outputPath
      });

      // Add custom processing
      if (components.some(c => c.type === 'hero')) {
        context.logger.info('Page contains hero component');
      }

      // Return modified data
      return {
        ...data,
        processedBy: 'my-plugin',
        processedAt: new Date().toISOString()
      };
    },

    /**
     * Hook for command execution
     */
    onCommandExecute: async (data, context) => {
      const { command, args } = data;

      // Log command starts
      context.logger.info(`Command started: ${command}`, args);

      // Add timing
      data.startTime = Date.now();

      return data;
    },

    /**
     * Hook for command completion
     */
    onCommandComplete: async (data, context) => {
      const { command, result, startTime } = data;
      const duration = Date.now() - startTime;

      // Log completion
      context.logger.info(`Command completed: ${command}`, {
        success: result.success,
        duration
      });

      // Send to external monitoring
      if (context.config.get('monitoring.enabled')) {
        await sendMetrics({
          command,
          success: result.success,
          duration,
          timestamp: new Date().toISOString()
        });
      }

      return data;
    }
  }
};
```

### Advanced Hook with Filtering and Priority

```javascript
module.exports = {
  hooks: {
    /**
     * High-priority hook for parameter validation
     */
    onParameterValidate: async (data, context) => {
      const { key, value, result } = data;

      // Only process specific parameters
      if (key.startsWith('security.')) {
        // Additional security validation
        if (typeof value === 'string' && value.length > 1000) {
          return {
            ...data,
            result: {
              ...result,
              valid: false,
              errors: [...(result.errors || []), 'Security parameter too long']
            }
          };
        }
      }

      return data;
    },

    /**
     * Hook with conditional execution
     */
    onPageCreate: async (data, context) => {
      const { pageName } = data;

      // Only process certain pages
      if (pageName.startsWith('admin-')) {
        // Add admin-specific processing
        return {
          ...data,
          adminPage: true,
          components: [
            ...data.components,
            {
              id: 'admin-sidebar',
              type: 'sidebar',
              properties: { admin: true }
            }
          ]
        };
      }

      return data;
    }
  }
};
```

## Plugin Lifecycle

### Load Sequence

1. **Manifest Validation**: Plugin package.json is validated
2. **Dependency Resolution**: npm dependencies are resolved
3. **Plugin Loading**: Main module is loaded
4. **Load Hook**: Plugin's load() method is called
5. **Command Registration**: Commands are registered
6. **Hook Registration**: Hooks are registered
7. **Enable Hook**: Plugin's enable() method is called

### Runtime

1. **Command Execution**: Commands are executed when invoked
2. **Event Handling**: Hooks are triggered for system events
3. **Configuration**: Plugin can access and modify configuration
4. **State Management**: Plugin maintains its own state

### Unload Sequence

1. **Disable Hook**: Plugin's disable() method is called
2. **Command Unregistration**: Commands are unregistered
3. **Hook Unregistration**: Hooks are unregistered
4. **Unload Hook**: Plugin's unload() method is called
5. **Cleanup**: Resources are cleaned up

## Advanced Plugin Features

### Configuration Management

```javascript
module.exports = {
  // Plugin configuration schema
  config: {
    apiKey: {
      type: 'string',
      required: true,
      description: 'API key for external service'
    },
    timeout: {
      type: 'number',
      default: 30,
      description: 'Request timeout in seconds'
    },
    retries: {
      type: 'number',
      default: 3,
      description: 'Number of retry attempts'
    }
  },

  async load(context) {
    // Get plugin configuration
    const config = context.config.get('plugins.my-first-plugin') || {};

    // Validate required configuration
    if (!config.apiKey) {
      throw new Error('API key is required in plugin configuration');
    }

    // Set defaults
    this.config = {
      timeout: 30,
      retries: 3,
      ...config
    };

    return { success: true };
  },

  commands: {
    makeRequest: async (args, context) => {
      const { url, method = 'GET' } = args;
      const { apiKey, timeout, retries } = this.config;

      // Make API request with plugin configuration
      const result = await makeApiRequest(url, {
        method,
        headers: { 'Authorization': `Bearer ${apiKey}` },
        timeout: timeout * 1000,
        retries
      });

      return result;
    }
  }
};
```

### External Service Integration

```javascript
const axios = require('axios');

module.exports = {
  commands: {
    deploy: async (args, context) => {
      const { environment = 'staging', files } = args;

      try {
        // Get deployment configuration
        const deployConfig = context.config.get(`deploy.${environment}`);
        if (!deployConfig) {
          throw new Error(`No configuration for environment: ${environment}`);
        }

        // Authenticate
        const auth = await authenticate(deployConfig);

        // Upload files
        const results = [];
        for (const file of files) {
          const result = await uploadFile(file, {
            endpoint: deployConfig.endpoint,
            token: auth.token,
            environment
          });
          results.push(result);
        }

        // Trigger deployment
        const deployment = await triggerDeployment({
          environment,
          files: results.map(r => r.id)
        });

        context.logger.info('Deployment completed', {
          environment,
          deploymentId: deployment.id,
          files: files.length
        });

        return {
          success: true,
          data: deployment,
          message: `Deployed ${files.length} files to ${environment}`
        };
      } catch (error) {
        context.logger.error('Deployment failed', { error: error.message });
        return {
          success: false,
          error: error.message
        };
      }
    }
  }
};
```

### File System Operations

```javascript
const fs = require('fs').promises;
const path = require('path');

module.exports = {
  commands: {
    generateReport: async (args, context) => {
      const { source, output = 'report.html', template = 'default' } = args;

      try {
        // Read source data
        const data = await fs.readFile(source, 'utf8');
        const parsed = JSON.parse(data);

        // Load template
        const templatePath = path.join(__dirname, 'templates', `${template}.html`);
        const templateContent = await fs.readFile(templatePath, 'utf8');

        // Generate report
        const report = generateReport(parsed, templateContent);

        // Ensure output directory exists
        const outputDir = path.dirname(output);
        await fs.mkdir(outputDir, { recursive: true });

        // Write report
        await fs.writeFile(output, report);

        context.logger.info('Report generated', {
          source,
          output,
          size: report.length
        });

        return {
          success: true,
          data: { source, output, size: report.length },
          message: `Report generated: ${output}`
        };
      } catch (error) {
        return {
          success: false,
          error: `Report generation failed: ${error.message}`
        };
      }
    }
  }
};
```

### Plugin Communication

```javascript
module.exports = {
  commands: {
    shareData: async (args, context) => {
      const { key, value, targetPlugin } = args;

      try {
        // Store data in shared space
        await context.services.plugins.setSharedData(key, {
          value,
          source: 'my-first-plugin',
          timestamp: new Date().toISOString()
        });

        // Notify target plugin if specified
        if (targetPlugin) {
          await context.services.plugins.triggerHook(targetPlugin, 'data:shared', {
            key,
            value,
            source: 'my-first-plugin'
          });
        }

        return {
          success: true,
          message: `Data shared with key: ${key}`
        };
      } catch (error) {
        return {
          success: false,
          error: `Failed to share data: ${error.message}`
        };
      }
    },

    getSharedData: async (args, context) => {
      const { key } = args;

      try {
        const data = await context.services.plugins.getSharedData(key);

        return {
          success: true,
          data,
          message: `Retrieved data for key: ${key}`
        };
      } catch (error) {
        return {
          success: false,
          error: `Failed to get shared data: ${error.message}`
        };
      }
    }
  }
};
```

## Testing Plugins

### Unit Testing

```javascript
// tests/my-plugin.test.js
const { expect } = require('chai');
const sinon = require('sinon');
const myPlugin = require('../index');

describe('My First Plugin', () => {
  let mockContext;

  beforeEach(() => {
    mockContext = {
      logger: {
        info: sinon.stub(),
        error: sinon.stub()
      },
      config: {
        get: sinon.stub()
      },
      utils: {
        format: {
          success: sinon.stub()
        }
      }
    };
  });

  describe('hello command', () => {
    it('should greet with provided name', async () => {
      const args = { name: 'Test User' };
      const result = await myPlugin.commands.hello(args, mockContext);

      expect(result.success).to.be.true;
      expect(result.message).to.include('Test User');
    });

    it('should use default name when not provided', async () => {
      const args = {};
      const result = await myPlugin.commands.hello(args, mockContext);

      expect(result.success).to.be.true;
      expect(result.message).to.include('World');
    });
  });

  describe('hooks', () => {
    it('should process page creation events', async () => {
      const data = {
        pageName: 'test-page',
        components: [{ id: 'header', type: 'header' }]
      };

      const result = await myPlugin.hooks.onPageCreated(data, mockContext);

      expect(result.processedBy).to.equal('my-first-plugin');
      expect(result.processedAt).to.be.a('string');
    });
  });
});
```

### Integration Testing

```javascript
// tests/integration.test.js
const { expect } = require('chai');
const { spawn } = require('child_process');
const path = require('path');

describe('Plugin Integration', () => {
  it('should install and execute plugin command', (done) => {
    const cli = spawn('webkit', ['hello', 'Integration Test'], {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';

    cli.stdout.on('data', (data) => {
      output += data.toString();
    });

    cli.stderr.on('data', (data) => {
      console.error('Error:', data.toString());
    });

    cli.on('close', (code) => {
      expect(code).to.equal(0);
      expect(output).to.include('Hello, Integration Test!');
      done();
    });
  });

  it('should respond to system hooks', (done) => {
    // This would require setting up a test environment
    // to verify hook execution
    done();
  });
});
```

## Best Practices

### 1. Error Handling

```javascript
// Good error handling
async safeCommand(args, context) {
  try {
    const result = await riskyOperation(args);
    return { success: true, data: result };
  } catch (error) {
    context.logger.error('Operation failed', {
      error: error.message,
      stack: error.stack,
      args
    });

    return {
      success: false,
      error: this.formatUserError(error)
    };
  }
}

formatUserError(error) {
  // Convert technical errors to user-friendly messages
  if (error.code === 'ENOENT') {
    return 'File not found. Please check the file path.';
  }
  if (error.code === 'EACCES') {
    return 'Permission denied. Please check file permissions.';
  }
  return error.message;
}
```

### 2. Performance Optimization

```javascript
// Cache expensive operations
class Cache {
  constructor(ttl = 60000) {
    this.cache = new Map();
    this.ttl = ttl;
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now()
    });
  }
}

// Use cache in commands
const cache = new Cache();

async cachedOperation(args, context) {
  const cacheKey = JSON.stringify(args);
  const cached = cache.get(cacheKey);

  if (cached) {
    context.logger.debug('Cache hit', { cacheKey });
    return { success: true, data: cached, cached: true };
  }

  const result = await expensiveOperation(args);
  cache.set(cacheKey, result);

  return { success: true, data: result, cached: false };
}
```

### 3. Security Considerations

```javascript
// Validate and sanitize all inputs
function sanitizeInput(input, type = 'string') {
  if (typeof input !== 'string') {
    throw new Error('Input must be a string');
  }

  switch (type) {
    case 'filename':
      // Remove path traversal attempts
      return input.replace(/\.\./g, '').replace(/[\/\\]/g, '_');

    case 'html':
      // Escape HTML entities
      return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    default:
      return input.trim();
  }
}

// Use safe file operations
async safeWriteFile(filePath, content, context) {
  const safePath = sanitizeInput(filePath, 'filename');
  const fullPath = path.resolve(process.cwd(), safePath);

  // Verify path is within allowed directory
  if (!fullPath.startsWith(process.cwd())) {
    throw new Error('Invalid file path');
  }

  await fs.writeFile(fullPath, content);
  return fullPath;
}
```

### 4. Logging and Debugging

```javascript
// Structured logging
function createLogger(context, component) {
  return {
    info: (message, metadata = {}) => {
      context.logger.info(message, {
        component,
        ...metadata,
        timestamp: new Date().toISOString()
      });
    },

    debug: (message, metadata = {}) => {
      if (context.config.get('debug')) {
        context.logger.debug(message, {
          component,
          ...metadata,
          timestamp: new Date().toISOString()
        });
      }
    },

    error: (message, error = null, metadata = {}) => {
      context.logger.error(message, {
        component,
        error: error?.message,
        stack: error?.stack,
        ...metadata,
        timestamp: new Date().toISOString()
      });
    }
  };
}

// Usage in commands
const logger = createLogger(context, 'my-plugin');

async myCommand(args, context) {
  logger.info('Starting command', { args });

  try {
    const result = await processCommand(args);
    logger.info('Command completed', { success: true });
    return result;
  } catch (error) {
    logger.error('Command failed', error, { args });
    throw error;
  }
}
```

## Troubleshooting

### Common Issues

1. **Plugin Not Loading**
   - Check package.json syntax
   - Verify apiVersion matches
   - Check for missing dependencies

2. **Command Not Found**
   - Verify command name in manifest
   - Check handler path is correct
   - Ensure plugin is enabled

3. **Hooks Not Triggering**
   - Verify event name is correct
   - Check hook priority
   - Ensure plugin is loaded

### Debug Mode

```bash
# Enable debug logging
webkit config set logging.level debug

# Install plugin with verbose output
webkit plugin install ./my-plugin --verbose

# Run command with debug info
webkit --verbose my-command

# Check plugin logs
tail -f ~/.webkit/logs/webkit.log | grep my-plugin
```

### Plugin Validation Tool

```javascript
// validate-plugin.js
const fs = require('fs');
const path = require('path');

function validatePlugin(pluginPath) {
  const manifestPath = path.join(pluginPath, 'package.json');

  if (!fs.existsSync(manifestPath)) {
    throw new Error('package.json not found');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  // Required fields
  const required = ['name', 'version', 'description', 'main', 'apiVersion'];
  for (const field of required) {
    if (!manifest[field]) {
      throw new Error(`Required field missing: ${field}`);
    }
  }

  // Version format
  if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) {
    throw new Error('Invalid version format (use x.y.z)');
  }

  // API version
  if (manifest.apiVersion !== '1.0.0') {
    throw new Error('Unsupported API version');
  }

  // Main file exists
  const mainPath = path.join(pluginPath, manifest.main);
  if (!fs.existsSync(mainPath)) {
    throw new Error(`Main file not found: ${manifest.main}`);
  }

  return { valid: true, manifest };
}

// Usage
try {
  const result = validatePlugin('./my-plugin');
  console.log('Plugin is valid:', result.manifest.name);
} catch (error) {
  console.error('Plugin validation failed:', error.message);
  process.exit(1);
}
```

## Publishing Plugins

### Package.json for Publishing

```json
{
  "name": "@webkit/plugin-my-plugin",
  "version": "1.0.0",
  "description": "My awesome WebKit CLI plugin",
  "main": "index.js",
  "files": [
    "index.js",
    "commands/",
    "hooks/",
    "lib/",
    "README.md"
  ],
  "keywords": [
    "webkit",
    "cli",
    "plugin",
    "build",
    "deploy"
  ],
  "repository": {
    "type": "git",
    "url": "https://github.com/user/webkit-plugin-my-plugin.git"
  },
  "bugs": {
    "url": "https://github.com/user/webkit-plugin-my-plugin/issues"
  },
  "homepage": "https://github.com/user/webkit-plugin-my-plugin#readme",
  "engines": {
    "node": ">=14.0.0",
    "webkit": ">=1.0.0"
  }
}
```

### Publishing Process

```bash
# 1. Update version
npm version patch

# 2. Run tests
npm test

# 3. Build if needed
npm run build

# 4. Publish to npm
npm publish --access public

# 5. Tag release
git tag v$(node -p "require('./package.json').version")
git push --tags
```

## API Reference

### Plugin Interface

```typescript
interface WebKitPlugin {
  name?: string;
  version?: string;

  // Lifecycle methods
  load?(context: PluginContext): Promise<PluginResult>;
  unload?(context: PluginContext): Promise<PluginResult>;
  enable?(context: PluginContext): Promise<PluginResult>;
  disable?(context: PluginContext): Promise<PluginResult>;

  // Commands
  commands?: {
    [commandName: string]: (args: any, context: PluginContext) => Promise<CommandResult>;
  };

  // Hooks
  hooks?: {
    [eventName: string]: (data: any, context: PluginContext) => Promise<any>;
  };

  // Configuration
  config?: PluginConfigSchema;
}

interface PluginContext {
  logger: Logger;
  config: Config;
  services: ServiceRegistry;
  utils: Utils;
}

interface CommandResult {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

interface PluginResult {
  success: boolean;
  error?: string;
  warnings?: string[];
}
```

### Service Registry

```typescript
interface ServiceRegistry {
  logging: LoggingService;
  performance: PerformanceService;
  config: ConfigurationService;
  plugins: PluginService;
  integration: IntegrationService;

  getService<T>(name: string): T;
}
```

This comprehensive guide should provide everything needed to develop robust, feature-rich plugins for the WebKit CLI. Remember to follow the best practices, implement proper error handling, and test your plugins thoroughly before publishing.