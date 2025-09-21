# WebKit CLI Commands

## init
Initialize a new WebKit project.

**Usage:**
```bash
webkit init [project-name] [options]
```

**Options:**
- `-t, --template <template>` - Project template
- `--theme <theme>` - Color theme
- `--package-manager <manager>` - Package manager

**Examples:**
```bash
# Basic project initialization
webkit init my-website

# Create a blog with specific template and theme
webkit init my-blog --template blog --theme dark

# Create a portfolio with npm as package manager
webkit init my-portfolio --template portfolio --package-manager npm

# Create a business website with all options
webkit init my-business --template business --theme corporate --package-manager yarn
```

## build
Build the application for production.

**Usage:**
```bash
webkit build [options]
```

**Options:**
- `--optimize` - Optimize build
- `--analyze` - Analyze bundle size

**Examples:**
```bash
# Standard production build
webkit build

# Build with optimization
webkit build --optimize

# Build with bundle analysis
webkit build --analyze

# Build for specific environment
webkit build --env production

# Build with custom configuration
webkit build --config custom-build.config.js
```

## dev
Start the development server.

**Usage:**
```bash
webkit dev [options]
```

**Options:**
- `--port <port>` - Port number
- `--host <host>` - Host address

**Examples:**
```bash
# Start development server on default port (3000)
webkit dev

# Start on custom port
webkit dev --port 8080

# Start on custom host
webkit dev --host 0.0.0.0

# Start with HTTPS
webkit dev --https

# Start with custom port and host
webkit dev --port 3001 --host localhost

# Start with file watching disabled
webkit dev --no-watch
```

## module
Manage functionality modules.

**Usage:**
```bash
webkit module [options] <action> [module-name]
```

**Actions:**
- `install` - Install a module
- `uninstall` - Remove a module
- `list` - List available modules
- `info` - Show module information
- `installed` - Show installed modules

**Examples:**
```bash
# List all available modules
webkit module list

# Install blog module
webkit module install blog

# Install contact module with force
webkit module install contact --force

# Show information about portfolio module
webkit module info portfolio

# List installed modules
webkit module installed

# Uninstall a module
webkit module uninstall blog

# Install multiple modules
webkit module install blog contact portfolio

# Skip dependencies during installation
webkit module install gallery --skip-dependencies
```

## component
Manage project components.

**Usage:**
```bash
webkit component [options] <action> [component-name]
```

**Actions:**
- `add` - Add a component
- `remove` - Remove a component
- `update` - Update a component
- `list` - List available components

**Examples:**
```bash
# Add a navigation component
webkit component add navigation

# Add multiple components
webkit component add navigation footer header

# Remove a component
webkit component remove old-component

# Update a component
webkit component update navigation

# List available components
webkit component list

# Add component with specific style
webkit component add button --style primary

# Force component replacement
webkit component add modal --force
```

## config
Manage project configuration.

**Usage:**
```bash
webkit config [options] <action> [key] [value]
```

**Actions:**
- `show` - Show configuration value
- `set` - Set configuration value
- `reset` - Reset configuration to defaults
- `validate` - Validate configuration
- `sync` - Sync configuration

**Examples:**
```bash
# Set site title
webkit config set site.title "My Awesome Website"

# Show configuration value
webkit config show site.title

# Show all configuration
webkit config show

# Set blog configuration
webkit config set blog.enabled true
webkit config set blog.postsPerPage 10

# Set multiple values for nested configuration
webkit config set site.author.name "John Doe"
webkit config set site.author.email "john@example.com"

# Reset configuration to defaults
webkit config reset

# Validate configuration
webkit config validate

# Sync configuration
webkit config sync

# Set environment-specific configuration
webkit config set dev.port 8080
webkit config set production.optimize true

# Use environment variables in configuration
webkit config set api.key "$API_KEY"
```

## template
Manage project templates.

**Usage:**
```bash
webkit template [options] <action> [template-name]
```

**Actions:**
- `list` - List available templates
- `info` - Show template information

## theme
Manage website themes.

**Usage:**
```bash
webkit theme <action> [theme-name]
```

**Actions:**
- `list` - List available themes
- `set` - Set current theme

## page
Create and manage pages with multiple components.

**Usage:**
```bash
webkit page [options] <action> [page-name]
```

**Actions:**
- `create` - Create a new page
- `remove` - Remove a page
- `list` - List existing pages

**Examples:**
```bash
# Create a new page
webkit page create about

# Create page with specific layout
webkit page create contact --layout contact

# Remove a page
webkit page remove old-page

# List all pages
webkit page list
```

## bootstrap
Bootstrap a new project with WebKit CLI.

**Usage:**
```bash
webkit bootstrap [options] [project-name]
```

**Options:**
- `-t, --template <template>` - Project template
- `--quick` - Quick setup with defaults

**Examples:**
```bash
# Bootstrap a new project
webkit bootstrap my-project

# Bootstrap with specific template
webkit bootstrap my-blog --template blog

# Quick bootstrap with defaults
webkit bootstrap my-site --quick
```

## deploy
Deploy the project to various environments.

**Usage:**
```bash
webkit deploy [options] [environment]
```

**Options:**
- `--dry-run` - Show what would be deployed
- `--verbose` - Show detailed deployment output

**Examples:**
```bash
# Deploy to production
webkit deploy production

# Deploy to staging
webkit deploy staging

# Dry run deployment
webkit deploy production --dry-run

# Deploy with verbose output
webkit deploy staging --verbose
```

## deps
Manage project dependencies.

**Usage:**
```bash
webkit deps [options] <action> [package-name]
```

**Actions:**
- `add` - Add a dependency
- `remove` - Remove a dependency
- `update` - Update dependencies
- `list` - List dependencies

**Examples:**
```bash
# Add a dependency
webkit deps add lodash

# Remove a dependency
webkit deps remove unused-package

# Update all dependencies
webkit deps update

# List all dependencies
webkit deps list

# Update specific dependency
webkit deps update package-name
```

## test
Run tests for the project.

**Usage:**
```bash
webkit test [options]
```

**Options:**
- `--watch` - Watch mode for continuous testing
- `--coverage` - Generate test coverage report
- `--verbose` - Detailed test output

**Examples:**
```bash
# Run all tests
webkit test

# Run tests in watch mode
webkit test --watch

# Generate coverage report
webkit test --coverage

# Run with verbose output
webkit test --verbose
```

## preview
Preview build locally.

**Usage:**
```bash
webkit preview [options]
```

**Options:**
- `--port <port>` - Port number for preview server
- `--host <host>` - Host address for preview server

**Examples:**
```bash
# Start preview server
webkit preview

# Start on custom port
webkit preview --port 8080

# Start on custom host
webkit preview --host 0.0.0.0
```

## clean
Clean build artifacts and cache.

**Usage:**
```bash
webkit clean [options]
```

**Options:**
- `--all` - Clean all artifacts including node_modules
- `--cache` - Clean only cache files

**Examples:**
```bash
# Clean build artifacts
webkit clean

# Clean all artifacts including dependencies
webkit clean --all

# Clean only cache
webkit clean --cache
```

## format
Format code using ultracite.

**Usage:**
```bash
webkit format [options] [path]
```

**Options:**
- `--check` - Check if formatting is needed
- `--write` - Write formatting changes to files

**Examples:**
```bash
# Format all files
webkit format

# Format specific directory
webkit format src/components

# Check formatting without changes
webkit format --check

# Format with write changes
webkit format --write
```

## lint
Lint code using ultracite.

**Usage:**
```bash
webkit lint [options] [path]
```

**Options:**
- `--fix` - Automatically fix linting issues
- `--max-warnings <number>` - Maximum number of warnings

**Examples:**
```bash
# Lint all files
webkit lint

# Lint specific directory
webkit lint src/components

# Fix linting issues automatically
webkit lint --fix

# Set maximum warnings
webkit lint --max-warnings 0
```

## upgrade
Upgrade components with customization preservation.

**Usage:**
```bash
webkit upgrade [options] [component-name]
```

**Options:**
- `--preserve` - Preserve customizations
- `--force` - Force upgrade even if conflicts exist

**Examples:**
```bash
# Upgrade all components
webkit upgrade

# Upgrade specific component
webkit upgrade navigation

# Upgrade with customization preservation
webkit upgrade --preserve

# Force upgrade
webkit upgrade --force
```

## install
Install project dependencies.

**Usage:**
```bash
webkit install [options]
```

**Options:**
- `--frozen` - Install exact versions from lock file
- `--ignore-scripts` - Skip running install scripts

**Examples:**
```bash
# Install dependencies
webkit install

# Install exact versions
webkit install --frozen

# Skip install scripts
webkit install --ignore-scripts
```

## Legacy Commands

These commands are deprecated but still available for backward compatibility:

- `add` - Add components (legacy - use "component add" instead)
- `update` - Update components (legacy - use "component update" instead)
- `remove` - Remove components (legacy - use "component remove" instead)

For detailed help on any command, use:
```bash
webkit help [command]
```

## Related Documentation

- [CLI Guide](CLI-GUIDE.md) - Basic CLI usage and workflows
- [Quickstart](QUICKSTART.md) - Getting started tutorial
- [Configuration](CONFIGURATION.md) - Configuration management
- [Modules](MODULES.md) - Module management commands
- [Templates](TEMPLATES.md) - Template management
- [Project Structure](PROJECT-STRUCTURE.md) - Understanding project structure
- [Troubleshooting](TROUBLESHOOTING.md) - Common command issues
- [Advanced Topics](ADVANCED.md) - Advanced command usage