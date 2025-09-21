# CLI Enhancements Documentation

## Overview

The WebKit CLI has been significantly enhanced with new features for project initialization, configuration management, and performance optimization. This document covers all the new capabilities and how to use them effectively.

## Table of Contents

1. [New CLI Commands](#new-cli-commands)
2. [Enhanced Init Command](#enhanced-init-command)
3. [Configuration Management](#configuration-management)
4. [Daisy UI Integration](#daisy-ui-integration)
5. [Performance Optimizations](#performance-optimizations)
6. [Health Monitoring](#health-monitoring)
7. [Migration Guide](#migration-guide)
8. [Best Practices](#best-practices)

## New CLI Commands

### 1. `webkit init` - Enhanced Project Initialization

The init command has been enhanced with non-interactive support and comprehensive configuration options.

**Basic Usage:**
```bash
webkit init [project-name] [options]
```

**New Options:**
```bash
# Non-interactive mode with explicit configuration
webkit init my-project \
  --template base \
  --theme light \
  --components navigation,hero,footer \
  --port 3000 \
  --non-interactive \
  --force

# Quick start with defaults
webkit init quick-project --non-interactive

# Override specific defaults
webkit init custom-project --theme dark --components navigation,card
```

**Available Options:**
- `--template <template>`: Project template (base, modern, cms)
- `--theme <theme>`: Daisy UI theme (light, dark, corporate, modern, etc.)
- `--components <components>`: Comma-separated list of components
- `--port <port>`: Development server port (default: 3000)
- `--non-interactive`: Run without prompts
- `--force`: Overwrite existing directory
- `--show-performance`: Show performance metrics after initialization

**Examples:**
```bash
# Create a modern project with dark theme
webkit init my-modern-app --template modern --theme dark --non-interactive

# Create a minimal project with specific components
webkit init minimal-app --components navigation,footer --non-interactive

# Create a full-featured project
webkit init full-app --template cms --theme corporate --components navigation,hero,footer,card,modal --non-interactive
```

### 2. `webkit config` - Configuration Management

New command for managing project configuration.

**Basic Usage:**
```bash
webkit config <action> [key] [value] [options]
```

**Actions:**
- `show`: Display configuration values
- `set`: Set configuration values
- `reset`: Reset configuration to defaults
- `validate`: Validate current configuration
- `sync`: Sync configuration with project files

**Examples:**
```bash
# Show all configuration
webkit config show

# Show specific configuration
webkit config show theme

# Set configuration values
webkit config set theme dark
webkit config set components navigation,hero,footer
webkit config set port 5173

# Reset specific configuration
webkit config reset theme

# Reset all configuration
webkit config reset

# Validate configuration
webkit config validate

# Sync configuration with project files
webkit config sync

# Validate with health checks
webkit config validate --health --theme --components
```

**Configuration Options:**
```bash
# Show theme-specific configuration
webkit config show --theme

# Show components configuration
webkit config show --components

# Show port configuration
webkit config show --port

# Skip validation during sync
webkit config sync --skip-validation
```

### 3. `webkit bootstrap` - Quick Project Setup

Bootstrap command for rapid project setup with WebKit CLI integration.

**Basic Usage:**
```bash
webkit bootstrap [project-name] [options]
```

**Examples:**
```bash
# Bootstrap with interactive prompts
webkit bootstrap

# Bootstrap with specific configuration
webkit bootstrap my-app --template modern --theme dark

# Bootstrap non-interactively
webkit bootstrap quick-start --non-interactive --force

# Bootstrap with custom package manager
webkit bootstrap my-app --package-manager npm
```

## Enhanced Init Command

### Non-Interactive Mode

The init command now supports complete non-interactive operation, making it ideal for:

- **CI/CD pipelines**
- **Automated project creation**
- **Scripted deployments**
- **Development environment setup**

**Configuration Priority:**
1. Command line options (highest priority)
2. Environment variables
3. Assumed defaults (lowest priority)

**Environment Variables:**
```bash
export WEBKIT_DEFAULT_TEMPLATE=modern
export WEBKIT_DEFAULT_THEME=dark
export WEBKIT_DEFAULT_COMPONENTS=navigation,hero,footer
export WEBKIT_DEFAULT_PORT=5173
```

### Assumed Defaults

The system now includes comprehensive assumed defaults for all configuration options:

**Default Template:** `base`
**Default Theme:** `light`
**Default Components:** `['navigation', 'hero', 'footer']`
**Default Port:** `3000`
**Default Package Manager:** `bun`

**Customize Defaults:**
```javascript
// In your project configuration
{
  "assumedDefaults": {
    "template": "modern",
    "theme": "dark",
    "components": ["navigation", "hero", "footer", "card"],
    "port": 5173
  }
}
```

## Configuration Management

### Configuration File Structure

The system uses a comprehensive configuration file structure:

```json
{
  "version": "1.0.0",
  "project": {
    "name": "my-project",
    "template": "base",
    "theme": "light",
    "components": ["navigation", "hero", "footer"],
    "port": 3000
  },
  "cli": {
    "defaultFormat": "json",
    "defaultExecutionMode": "strict",
    "enableColors": true,
    "enableProgress": true
  },
  "validation": {
    "strictMode": true,
    "enableSuggestions": true,
    "maxErrors": 10
  },
  "daisyui": {
    "enabled": true,
    "themes": ["light", "dark"],
    "components": ["navigation", "hero", "footer"]
  }
}
```

### Configuration Validation

The system includes comprehensive validation with detailed error reporting:

**Validation Features:**
- **Schema validation** with Zod
- **Type checking** for all configuration values
- **Range validation** for numeric values
- **Enum validation** for predefined options
- **Custom validation rules** support

**Error Reporting:**
```bash
$ webkit config validate

❌ Configuration validation failed:
   - Theme 'invalid-theme' not found. Available themes: light, dark, corporate, modern
   - Port must be between 1 and 65535
   - Components contain unknown values: invalid-component

💡 Suggestions:
   - Use 'webkit config show --theme' to see available themes
   - Check port range: 1-65535
   - Use 'webkit config show --components' to see available components
```

## Daisy UI Integration

### Theme Management

**Available Themes:**
- `light`, `dark` - Basic themes
- `corporate`, `modern` - Professional themes
- `cupcake`, `bumblebee`, `emerald` - Colorful themes
- `synthwave`, `cyberpunk` - Modern themes
- `garden`, `forest`, `aqua` - Nature themes
- And 20+ more themes

**Theme Operations:**
```bash
# Apply theme
webkit theme apply dark

# List available themes
webkit theme list

# Validate theme
webkit theme validate my-custom-theme

# Generate theme switcher
webkit theme switcher --themes light,dark --default light
```

### Component Management

**Available Components:**
- **Layout**: `navigation`, `hero`, `footer`
- **UI Elements**: `card`, `modal`, `form`, `button`, `alert`
- **Interactive**: `dropdown`, `tabs`, `accordion`, `join`
- **Media**: `avatar`, `mask`, `progress`, `radial`
- **Forms**: `input`, `select`, `textarea`, `checkbox`, `radio`
- **Utilities**: `divider`, `link`, `menu`, `mockup`

**Component Configuration:**
```bash
# Configure components
webkit config set components navigation,hero,footer,card

# Generate component configurations
webkit daisyui components --output src/components.json

# Validate component setup
webkit daisyui validate --components
```

## Performance Optimizations

### Caching System

The system includes intelligent caching to improve performance:

**Cache Types:**
- **Configuration Cache**: Stores validated configurations
- **Theme Cache**: Caches theme configurations and defaults
- **Component Cache**: Stores component configurations
- **Validation Cache**: Caches validation results
- **Health Check Cache**: Caches health check results

**Cache Management:**
```bash
# Clear all caches
webkit cache clear

# Show cache statistics
webkit cache stats

# Configure cache timeout
webkit config set cache.timeout 300000  # 5 minutes
```

### Concurrent Processing

Operations are executed in parallel where possible:

**Concurrent Operations:**
- **Service initialization**: Configuration, Daisy UI, and Health services start concurrently
- **Health checks**: All health checks run in parallel
- **File operations**: Directory creation and file writing are concurrent
- **Configuration generation**: Theme and component configs are generated concurrently

**Performance Monitoring:**
```bash
# Show performance metrics
webkit init my-project --show-performance

# Performance report example:
📈 Performance Metrics:
  Total operations: 15
  Average duration: 45ms
  Success rate: 100%
  Memory usage: 45MB
  Cache hits: 12
```

### Async File Operations

All file operations have been converted to asynchronous:

**Benefits:**
- **Non-blocking**: CLI remains responsive during operations
- **Faster execution**: Multiple operations can run concurrently
- **Better error handling**: Graceful handling of file system errors
- **Improved scalability**: Handles large projects efficiently

## Health Monitoring

### Health Check Categories

The system includes comprehensive health monitoring:

**1. Configuration Health:**
- Validates project configuration
- Checks for required fields
- Validates data types and ranges
- Provides suggestions for fixes

**2. Dependencies Health:**
- Checks for required dependencies
- Validates version compatibility
- Identifies missing packages
- Suggests installation commands

**3. Daisy UI Health:**
- Validates theme configurations
- Checks component compatibility
- Validates CSS generation
- Provides theme recommendations

**4. File System Health:**
- Checks directory structure
- Validates required files
- Checks file permissions
- Identifies missing configuration files

**5. Performance Health:**
- Analyzes configuration size
- Checks component count
- Identifies performance bottlenecks
- Provides optimization suggestions

**6. Security Health:**
- Checks for sensitive information
- Validates port configurations
- Identifies security risks
- Provides security recommendations

**7. Compatibility Health:**
- Checks Node.js version compatibility
- Validates template-theme compatibility
- Checks system requirements
- Provides upgrade recommendations

### Health Reports

```bash
$ webkit health check

🏥 Project Health Report
========================
Overall: healthy (92%)
Score: 0.92

✅ Configuration: healthy
✅ Dependencies: healthy
✅ Daisy UI: healthy
✅ File System: healthy
⚠️ Performance: warning - Large component count (>20)
✅ Security: healthy
✅ Compatibility: healthy

💡 Recommendations:
  - Consider lazy loading for large component sets
  - Implement code splitting for better performance
  - Use dynamic imports for heavy components
```

## Migration Guide

### For Existing Projects

**1. Update CLI:**
```bash
npm install -g @webkit/cli@latest
```

**2. Initialize Configuration:**
```bash
cd your-project
webkit config init
```

**3. Validate Setup:**
```bash
webkit health check
```

**4. Apply Optimizations:**
```bash
webkit config sync
```

### For New Projects

**1. Create Project:**
```bash
webkit init my-new-project --template modern --theme dark
```

**2. Configure:**
```bash
cd my-new-project
webkit config set components navigation,hero,footer,card
```

**3. Validate:**
```bash
webkit config validate
```

## Best Practices

### Configuration Management

1. **Use Configuration Files:**
   ```json
   {
     "project": {
       "name": "my-project",
       "template": "modern",
       "theme": "dark"
     }
   }
   ```

2. **Validate Regularly:**
   ```bash
   webkit config validate
   ```

3. **Use Environment Variables for CI/CD:**
   ```bash
   export WEBKIT_NON_INTERACTIVE=true
   export WEBKIT_TEMPLATE=modern
   export WEBKIT_THEME=dark
   ```

### Performance Optimization

1. **Enable Caching:**
   ```bash
   webkit config set cache.enabled true
   webkit config set cache.timeout 300000
   ```

2. **Use Concurrent Operations:**
   ```bash
   webkit config set concurrency.enabled true
   webkit config set concurrency.maxOperations 5
   ```

3. **Monitor Performance:**
   ```bash
   webkit init my-project --show-performance
   ```

### Theme and Component Management

1. **Choose Appropriate Themes:**
   - Use `light` or `dark` for most projects
   - Use `corporate` for business applications
   - Use `modern` for contemporary designs

2. **Optimize Component Usage:**
   - Start with essential components: `navigation`, `hero`, `footer`
   - Add components as needed
   - Use lazy loading for large component sets

3. **Validate Configurations:**
   ```bash
   webkit theme validate my-theme
   webkit daisyui validate --components
   ```

### Health Monitoring

1. **Run Regular Health Checks:**
   ```bash
   webkit health check
   ```

2. **Address Warnings:**
   - Fix configuration issues promptly
   - Follow optimization recommendations
   - Monitor performance metrics

3. **Use in CI/CD:**
   ```bash
   webkit health check --non-interactive
   webkit config validate --non-interactive
   ```

## Troubleshooting

### Common Issues

**1. Configuration Validation Fails:**
```bash
# Check configuration
webkit config show

# Reset to defaults
webkit config reset

# Validate specific sections
webkit config validate --theme --components
```

**2. Performance Issues:**
```bash
# Clear cache
webkit cache clear

# Check performance metrics
webkit health check --performance

# Reduce component count
webkit config set components navigation,hero,footer
```

**3. Theme Issues:**
```bash
# List available themes
webkit theme list

# Validate theme
webkit theme validate my-theme

# Reset theme
webkit config reset theme
```

### Getting Help

**Documentation:**
- `webkit --help` - CLI help
- `webkit init --help` - Init command help
- `webkit config --help` - Config command help

**Community:**
- GitHub Issues: Report bugs and request features
- Discussions: Ask questions and share experiences
- Documentation: Comprehensive guides and examples

## API Reference

### Configuration API

**ConfigurationService:**
```typescript
const configService = new ConfigurationManager();

// Get configuration
const config = await configService.getConfig();
const theme = await configService.get('project.theme');

// Set configuration
await configService.set('project.theme', 'dark');
await configService.update({
  'project.theme': 'dark',
  'project.components': ['navigation', 'hero']
});

// Validate configuration
const validation = await configService.validate();
```

**DaisyUIService:**
```typescript
const daisyUIService = new DaisyUIService(configService);

// Generate configuration
const config = await daisyUIService.generateConfiguration({
  projectName: 'my-project',
  theme: 'dark',
  components: ['navigation', 'hero']
});

// Validate theme
await daisyUIService.validateTheme('dark');

// Get available themes
const themes = daisyUIService.getAvailableThemes();
```

**HealthService:**
```typescript
const healthService = new HealthService(configService, daisyUIService);

// Check project health
const report = await healthService.checkProjectHealth({
  projectName: 'my-project',
  theme: 'dark',
  components: ['navigation', 'hero']
});

// Get health score
const score = report.score; // 0.0 to 1.0
```

### Performance API

**PerformanceOptimizer:**
```typescript
const optimizer = new PerformanceOptimizer({
  enableCaching: true,
  enableConcurrency: true,
  enableLazyLoading: true
});

// Measure performance
const result = await optimizer.measure('operation', async () => {
  // Your operation here
  return 'result';
});

// Use caching
const cachedResult = await optimizer.withCache('key', async () => {
  // Expensive operation
  return 'cached-result';
});

// Execute concurrently
const results = await optimizer.concurrent([
  () => operation1(),
  () => operation2(),
  () => operation3()
]);
```

## Conclusion

The enhanced WebKit CLI provides a comprehensive solution for project initialization, configuration management, and performance optimization. With its intuitive commands, powerful features, and extensive documentation, developers can quickly create and manage WebKit projects with confidence.

Key benefits include:
- **Faster project initialization** with concurrent operations
- **Intelligent configuration management** with validation and suggestions
- **Seamless Daisy UI integration** with theme and component management
- **Performance optimizations** with caching and monitoring
- **Comprehensive health monitoring** with actionable recommendations

For the latest updates and detailed examples, refer to the official documentation and community resources.