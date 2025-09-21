# CLI Commands Documentation

## Overview

The enhanced CLI provides comprehensive commands for managing web development projects, with both interactive and non-interactive options. This documentation covers all available commands, their parameters, and usage examples.

## Command Structure

Commands follow the pattern: `webkit <command> [subcommand] [options]`

### Global Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--help` | `-h` | Show help information | - |
| `--version` | `-v` | Show version information | - |
| `--verbose` | `-V` | Enable verbose output | false |
| `--config` | `-c` | Specify config file path | `~/.webkit/config.json` |
| `--no-color` | | Disable colored output | false |
| `--json` | `-j` | Output in JSON format | false |

## Core Commands

### parameter

Manage CLI parameters and configuration.

#### parameter list

List all available parameters.

```bash
webkit parameter list
```

**Options:**

| Option | Description |
|--------|-------------|
| `--format` | Output format (table, json) | table |
| `--filter` | Filter parameters by category | - |
| `--search` | Search in parameter descriptions | - |

**Examples:**

```bash
# List all parameters
webkit parameter list

# List parameters in JSON format
webkit parameter list --format json

# Filter by category
webkit parameter list --filter "site"

# Search parameters
webkit parameter list --search "title"
```

#### parameter set

Set a parameter value.

```bash
webkit parameter set <parameter> <value>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `parameter` | Parameter name to set |
| `value` | Value to set |

**Options:**

| Option | Description |
|--------|-------------|
| `--validate` | Validate the value before setting | true |
| `--persist` | Save to configuration file | true |
| `--type` | Force type (string, number, boolean) | auto |

**Examples:**

```bash
# Set site title
webkit parameter set site.title "My Awesome Site"

# Set numeric value
webkit parameter set site.port 3000

# Set boolean value
webkit parameter set debug.enabled true

# Set without validation
webkit parameter set custom.value "some value" --no-validate
```

#### parameter get

Get a parameter value.

```bash
webkit parameter get <parameter>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `parameter` | Parameter name to get |

**Options:**

| Option | Description |
|--------|-------------|
| `--default` | Default value if not found | - |
| `--format` | Output format (raw, json, pretty) | raw |
| `--source` | Show parameter source | false |

**Examples:**

```bash
# Get parameter value
webkit parameter get site.title

# Get with default
webkit parameter get site.theme --default "default"

# Get in JSON format
webkit parameter get site.title --format json

# Show source
webkit parameter get site.title --source
```

#### parameter validate

Validate a parameter value.

```bash
webkit parameter validate <parameter> <value>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `parameter` | Parameter name to validate |
| `value` | Value to validate |

**Options:**

| Option | Description |
|--------|-------------|
| `--strict` | Use strict validation | false |
| `--schema` | Validate against schema | true |
| `--format` | Output format (simple, detailed) | simple |

**Examples:**

```bash
# Validate a value
webkit parameter validate site.title "My Site"

# Strict validation
webkit parameter validate site.port 3000 --strict

# Detailed output
webkit parameter validate site.email "test@example.com" --format detailed
```

#### parameter delete

Delete a parameter.

```bash
webkit parameter delete <parameter>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `parameter` | Parameter name to delete |

**Options:**

| Option | Description |
|--------|-------------|
| `--confirm` | Skip confirmation prompt | false |
| `--backup` | Create backup before deletion | true |

**Examples:**

```bash
# Delete parameter
webkit parameter delete old.setting

# Delete without confirmation
webkit parameter delete temp.setting --confirm

# Delete without backup
webkit parameter delete old.config --no-backup
```

### workflow

Execute complex workflows for page creation and management.

#### workflow page-creation

Create a new page with components.

```bash
webkit workflow page-creation <options>
```

**Required Options:**

| Option | Description |
|--------|-------------|
| `--page-name` | Name of the page to create |

**Optional Options:**

| Option | Description | Default |
|--------|-------------|---------|
| `--title` | Page title | Derived from page name |
| `--description` | Page description | - |
| `--components` | Comma-separated component list | header,footer |
| `--template` | Template to use | default |
| `--output-dir` | Output directory | ./pages |
| `--interactive` | Interactive mode | false |
| `--constraints` | Component constraints file | - |

**Examples:**

```bash
# Create basic page
webkit workflow page-creation --page-name home

# Create with specific components
webkit workflow page-creation --page-name about --components "header,content,footer"

# Create with title and description
webkit workflow page-creation --page-name contact \
  --title "Contact Us" \
  --description "Get in touch with our team"

# Interactive mode
webkit workflow page-creation --page-name blog --interactive

# With constraints
webkit workflow page-creation --page-name portfolio \
  --components "nav,hero,projects,footer" \
  --constraints constraints.json
```

#### workflow interactive

Start interactive page building session.

```bash
webkit workflow interactive <options>
```

**Options:**

| Option | Description | Default |
|--------|-------------|---------|
| `--page-name` | Initial page name | - |
| `--template` | Starting template | default |
| `--session-id` | Resume existing session | - |
| `--auto-save` | Auto-save progress | true |
| `--save-interval` | Auto-save interval (seconds) | 30 |

**Examples:**

```bash
# Start new interactive session
webkit workflow interactive

# Start with page name
webkit workflow interactive --page-name new-page

# Resume session
webkit workflow interactive --session-id abc123

# Disable auto-save
webkit workflow interactive --no-auto-save
```

#### workflow non-interactive

Execute workflow non-interactively.

```bash
webkit workflow non-interactive <command>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `command` | Command or script to execute |

**Options:**

| Option | Description |
|--------|-------------|
| `--file` | Read commands from file | - |
| `--env` | Environment variables | - |
| `--timeout` | Execution timeout (seconds) | 300 |
| `--dry-run` | Show what would be executed | false |

**Examples:**

```bash
# Execute single command
webkit workflow non-interactive "parameter list"

# Execute from file
webkit workflow non-interactive --file batch-commands.txt

# With environment variables
webkit workflow non-interactive "parameter set env.name production" --env NODE_ENV=production

# Dry run
webkit workflow non-interactive "workflow page-creation --page-name test" --dry-run
```

### config

Manage CLI configuration.

#### config show

Show current configuration.

```bash
webkit config show
```

**Options:**

| Option | Description |
|--------|-------------|
| `--format` | Output format (json, yaml, toml) | json |
| `--masked` | Mask sensitive values | true |
| `--source` | Show configuration sources | false |

**Examples:**

```bash
# Show configuration
webkit config show

# Show in YAML format
webkit config show --format yaml

# Show all values including sensitive
webkit config show --no-masked

# Show sources
webkit config show --source
```

#### config set

Set configuration value.

```bash
webkit config set <key> <value>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `key` | Configuration key |
| `value` | Configuration value |

**Options:**

| Option | Description |
|--------|-------------|
| `--scope` | Scope (global, project, user) | user |
| `--type` | Value type (auto, string, number, boolean) | auto |

**Examples:**

```bash
# Set configuration
webkit config set logging.level debug

# Set global configuration
webkit config set editor.vscode true --scope global

# Set number value
webkit config set timeout 30 --type number
```

#### config reset

Reset configuration to defaults.

```bash
webkit config reset [key]
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `key` | Specific key to reset (optional) |

**Options:**

| Option | Description |
|--------|-------------|
| `--scope` | Scope to reset | user |
| `--backup` | Create backup | true |

**Examples:**

```bash
# Reset all configuration
webkit config reset

# Reset specific key
webkit config reset logging.level

# Reset global configuration
webkit config reset --scope global
```

### plugin

Manage CLI plugins.

#### plugin list

List installed plugins.

```bash
webkit plugin list
```

**Options:**

| Option | Description |
|--------|-------------|
| `--format` | Output format (table, json) | table |
| `--enabled-only` | Show only enabled plugins | false |
| `--verbose` | Show detailed information | false |

**Examples:**

```bash
# List all plugins
webkit plugin list

# List enabled plugins only
webkit plugin list --enabled-only

# Detailed list
webkit plugin list --verbose
```

#### plugin install

Install a plugin.

```bash
webkit plugin install <plugin-path>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `plugin-path` | Path to plugin directory or package |

**Options:**

| Option | Description |
|--------|-------------|
| `--force` | Force overwrite existing | false |
| `--no-deps` | Skip dependency installation | false |
| `--global` | Install globally | false |

**Examples:**

```bash
# Install plugin from directory
webkit plugin install ./my-plugin

# Install from npm package
webkit plugin install @webkit/plugin-example

# Force install
webkit plugin install ./my-plugin --force
```

#### plugin remove

Remove a plugin.

```bash
webkit plugin remove <plugin-name>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `plugin-name` | Name of plugin to remove |

**Options:**

| Option | Description |
|--------|-------------|
| `--purge` | Remove all configuration | false |
| `--confirm` | Skip confirmation | false |

**Examples:**

```bash
# Remove plugin
webkit plugin remove my-plugin

# Remove with purge
webkit plugin remove old-plugin --purge

# Remove without confirmation
webkit plugin remove test-plugin --confirm
```

#### plugin enable

Enable a plugin.

```bash
webkit plugin enable <plugin-name>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `plugin-name` | Name of plugin to enable |

**Examples:**

```bash
# Enable plugin
webkit plugin enable my-plugin
```

#### plugin disable

Disable a plugin.

```bash
webkit plugin disable <plugin-name>
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `plugin-name` | Name of plugin to disable |

**Examples:**

```bash
# Disable plugin
webkit plugin disable my-plugin
```

### help

Show help information.

```bash
webkit help [command]
```

**Positional Arguments:**

| Argument | Description |
|----------|-------------|
| `command` | Command to get help for (optional) |

**Examples:**

```bash
# Show general help
webkit help

# Show help for specific command
webkit help parameter

# Show help for subcommand
webkit help parameter list
```

### version

Show version information.

```bash
webkit version
```

**Options:**

| Option | Description |
|--------|-------------|
| `--verbose` | Show detailed version info | false |
| `--check` | Check for updates | false |

**Examples:**

```bash
# Show version
webkit version

# Show detailed version
webkit version --verbose

# Check for updates
webkit version --check
```

## Configuration Files

### Default Configuration Locations

- **User config**: `~/.webkit/config.json`
- **Project config**: `./.webkit/config.json`
- **Global config**: `/etc/webkit/config.json`

### Configuration Schema

```json
{
  "version": "1.0.0",
  "environment": "development",
  "logging": {
    "level": "info",
    "file": "~/.webkit/logs/webkit.log",
    "maxSize": "10MB",
    "maxFiles": 5,
    "enableConsole": true,
    "enableColors": true
  },
  "cli": {
    "defaultFormat": "table",
    "confirmDestructive": true,
    "autoSave": true,
    "saveInterval": 30
  },
  "plugins": {
    "directory": "~/.webkit/plugins",
    "autoLoad": true,
    "enabled": []
  },
  "performance": {
    "enableMetrics": true,
    "maxMetrics": 1000,
    "logInterval": 60
  }
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `WEBKIT_CONFIG` | Path to config file | - |
| `WEBKIT_ENV` | Environment (development, production, test) | development |
| `WEBKIT_LOG_LEVEL` | Logging level | info |
| `WEBKIT_PLUGIN_DIR` | Plugin directory | ~/.webkit/plugins |
| `WEBKIT_NO_COLOR` | Disable colored output | false |
| `WEBKIT_VERBOSE` | Enable verbose output | false |

## Exit Codes

| Code | Description |
|------|-------------|
| 0 | Success |
| 1 | General error |
| 2 | Invalid usage |
| 3 | Configuration error |
| 4 | Permission denied |
| 5 | File not found |
| 6 | Plugin error |
| 7 | Validation error |
| 8 | Timeout |
| 9 | Interrupted |
| 10 | System error |

## Examples

### Basic Usage

```bash
# Show help
webkit help

# List parameters
webkit parameter list

# Set a parameter
webkit parameter set site.title "My Website"

# Create a page
webkit workflow page-creation --page-name home --components "header,hero,footer"
```

### Advanced Usage

```bash
# Batch operations
for page in home about contact; do
  webkit workflow page-creation --page-name $page --components "header,content,footer"
done

# Interactive session
webkit workflow interactive --page-name new-project

# Non-interactive script
webkit workflow non-interactive --file build-script.txt

# Configuration management
webkit config set logging.level debug
webkit config show --format yaml
```

### CI/CD Integration

```bash
#!/bin/bash
# build.sh - Example build script

set -e

# Configure for CI
webkit config set environment production
webkit config set logging.level warn

# Build pages
webkit workflow non-interactive "workflow page-creation --page-name index --components 'header,hero,features,footer'"
webkit workflow non-interactive "workflow page-creation --page-name about --components 'header,content,footer'"

# Validate build
webkit parameter validate build.timestamp $(date +%s)

echo "Build completed successfully"
```

## Troubleshooting

### Common Issues

1. **Permission Denied**
   ```bash
   # Check permissions
   ls -la ~/.webkit/

   # Fix permissions
   chmod 755 ~/.webkit/
   chmod 644 ~/.webkit/config.json
   ```

2. **Plugin Not Loading**
   ```bash
   # Check plugin directory
   ls -la ~/.webkit/plugins/

   # Validate plugin
   webkit plugin list --verbose

   # Check logs
   tail -f ~/.webkit/logs/webkit.log
   ```

3. **Configuration Issues**
   ```bash
   # Validate configuration
   webkit config show --source

   # Reset configuration
   webkit config reset

   # Check syntax
   cat ~/.webkit/config.json | python -m json.tool
   ```

### Debug Mode

```bash
# Enable debug logging
webkit config set logging.level debug

# Run with verbose output
webkit --verbose parameter list

# Check logs
tail -f ~/.webkit/logs/webkit.log
```

## API Reference

### Programmatic Usage

```javascript
import { SystemOrchestrator } from '@webkit/cli';

const orchestrator = new SystemOrchestrator({
  configPath: './config.json',
  environment: 'production'
});

// Initialize
await orchestrator.initialize();

// Execute command
const result = await orchestrator.executeCLICommand('parameter', ['list'], {});

// Execute workflow
const workflowResult = await orchestrator.executeWorkflow('page-creation', {
  pageName: 'test-page',
  components: ['header', 'footer']
});
```

### Error Handling

```javascript
try {
  const result = await orchestrator.executeCLICommand('parameter', ['validate'], {
    parameter: 'test',
    value: 'test-value'
  });

  if (!result.success) {
    console.error('Validation failed:', result.error);
    process.exit(1);
  }
} catch (error) {
  console.error('Command execution failed:', error.message);
  process.exit(1);
}
```

## Contributing

For information on contributing to the CLI or developing plugins, see the [Plugin Development Guide](./plugin-development.md).