# WebKit CLI Configuration

## Configuration File

WebKit CLI uses a `webkit.config.json` file to manage project settings. This file is automatically created when you initialize a project.

## Configuration Structure

```json
{
  "site": {
    "title": "My Website",
    "description": "Website description",
    "url": "https://mywebsite.com",
    "author": "Your Name"
  },
  "modules": {
    "blog": {
      "enabled": true,
      "title": "My Blog",
      "postsPerPage": 10,
      "enableComments": true
    },
    "portfolio": {
      "enabled": false,
      "showSkills": true
    }
  },
  "build": {
    "optimize": true,
    "analyze": false,
    "sourceMaps": true
  },
  "dev": {
    "port": 3000,
    "host": "localhost",
    "https": false
  }
}
```

## Configuration Commands

### Get Configuration Value
```bash
webkit config get [key]
```

**Examples:**
```bash
webkit config get site.title
webkit config get modules.blog.enabled
```

### Set Configuration Value
```bash
webkit config set [key] [value]
```

**Examples:**
```bash
webkit config set site.title "My Awesome Website"
webkit config set modules.blog.enabled true
webkit config set dev.port 8080
```

### List All Configuration
```bash
webkit config list
```

### Remove Configuration Key
```bash
webkit config remove [key]
```

## Configuration Sections

### Site Configuration
Controls basic website information:

```json
{
  "site": {
    "title": "Website title",
    "description": "Site description",
    "url": "Site URL",
    "author": "Site author",
    "keywords": ["keyword1", "keyword2"]
  }
}
```

### Module Configuration
Each module has its own configuration section:

```json
{
  "modules": {
    "blog": {
      "enabled": true,
      "title": "Blog Title",
      "postsPerPage": 10,
      "enableComments": true,
      "rssEnabled": true
    },
    "portfolio": {
      "enabled": false,
      "showSkills": true,
      "showContact": true
    }
  }
}
```

### Build Configuration
Controls build process:

```json
{
  "build": {
    "optimize": true,
    "analyze": false,
    "sourceMaps": true,
    "minify": true
  }
}
```

### Development Configuration
Controls development server:

```json
{
  "dev": {
    "port": 3000,
    "host": "localhost",
    "https": false,
    "open": true
  }
}
```

## Environment Variables

WebKit CLI supports environment variables for configuration:

```bash
# Set environment variables
export WEBKIT_DEV_PORT=8080
export WEBKIT_SITE_TITLE="My Site"

# Or use .env file
echo "WEBKIT_DEV_PORT=8080" >> .env
echo "WEBKIT_SITE_TITLE=My Site" >> .env
```

## Configuration Validation

WebKit CLI automatically validates configuration:

- **Type Checking**: Ensures values are correct type
- **Required Fields**: Validates required configuration
- **Module Dependencies**: Checks module compatibility
- **Range Validation**: Validates numeric ranges

## Configuration Best Practices

1. **Use Descriptive Names**: Clear, meaningful configuration keys
2. **Group Related Settings**: Organize configuration logically
3. **Document Changes**: Keep track of configuration changes
4. **Version Control**: Include configuration in version control
5. **Environment Specific**: Use environment-specific settings

## Configuration Templates

Default configurations are provided for each template:

- **Base Template**: Basic site configuration
- **Blog Template**: Blog-specific settings
- **Portfolio Template**: Portfolio-specific settings
- **Business Template**: Business-specific settings

## Troubleshooting

### Configuration Errors
If you encounter configuration errors:

1. Check syntax: `webkit config list`
2. Validate types: Ensure values are correct type
3. Check dependencies: Verify module dependencies
4. Reset configuration: Delete config file and reinitialize

### Configuration Not Applied
If configuration changes don't take effect:

1. Restart development server: Stop and restart `webkit dev`
2. Clear cache: `webkit clean`
3. Check for syntax errors: `webkit config list`
4. Verify file permissions: Ensure config file is writable

For more help, see the [Troubleshooting](TROUBLESHOOTING.md) guide.

## Related Documentation

- [CLI Guide](CLI-GUIDE.md) - Configuration commands and usage
- [Commands](COMMANDS.md) - Config command reference
- [Modules](MODULES.md) - Module-specific configuration
- [Templates](TEMPLATES.md) - Template configuration
- [Project Structure](PROJECT-STRUCTURE.md) - Configuration file location
- [Advanced Topics](ADVANCED.md) - Advanced configuration patterns