# WebKit CLI Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
bun install
```

### 2. Build the CLI
```bash
bun run build
```

### 3. Test the CLI
```bash
# Test directly
npx tsx src/cli/index.ts --help

# Or create an alias
alias webkit='npx tsx src/cli/index.ts'
webkit --help
```

### 4. Create a Test Project
```bash
cd test-websites/marketing-website-test
node test-cli.js
```

## Automated Setup

Choose your preferred setup method:

### macOS/Linux (Bash)
```bash
# Simple setup
node scripts/setup-simple.js

# Comprehensive setup with global installation
chmod +x scripts/setup-webkit.sh
./scripts/setup-webkit.sh
```

### Windows (PowerShell)
```powershell
# Run setup script
.\scripts\setup-webkit.ps1
```

### Node.js (Cross-platform)
```bash
# Cross-platform setup
node scripts/setup-webkit.js
```

## Available Commands

### Core Commands
- `webkit init <project-name>` - Initialize a new project
- `webkit bootstrap [options]` - Bootstrap CLI configuration
- `webkit config [subcommand]` - Manage configuration
- `webkit health check` - Check CLI health status

### Component Management
- `webkit component list` - List available components
- `webkit component add <name>` - Add a component
- `webkit component remove <name>` - Remove a component

### Page Management
- `webkit page list` - List available pages
- `webkit page create <name>` - Create a page
- `webkit page remove <name>` - Remove a page

### Project Management
- `webkit build` - Build the project
- `webkit dev` - Start development server
- `webkit upgrade` - Upgrade dependencies
- `webkit format` - Format code
- `webkit lint` - Run linting

### Information Commands
- `webkit list templates` - List available templates
- `webkit list themes` - List available themes
- `webkit list components` - List available components
- `webkit --version` - Show CLI version
- `webkit --help` - Show help information

## Templates Available

- `base` - Basic project structure
- `cms` - Content management system
- `blog` - Blog website template
- `ecommerce` - E-commerce website template
- `portfolio` - Portfolio website template
- `marketing` - Marketing website template (coming soon)

## Configuration Options

### CLI Configuration
The CLI can be configured with the following options:
- **Project Name**: Your project identifier
- **Template**: Choose from available templates
- **Theme**: Select UI theme (light, dark, corporate, synthwave, retro, cyberpunk, valentine, halloween)
- **Components**: Add pre-built components
- **Modules**: Enable additional functionality modules
- **Port**: Development server port (default: 3000)

### Environment Variables
- `WEBKIT_DEBUG`: Enable debug logging
- `WEBKIT_CONFIG_PATH`: Custom configuration file path
- `WEBKIT_CACHE_DIR`: Custom cache directory

## Performance Optimization

### Command Performance
- **Fast Commands** (< 500ms): Help, Version, Health Check, List Commands
- **Moderate Commands** (500-1000ms): Config Show, Bootstrap
- **Slow Commands** (> 1000ms): Component List, Page List (requires optimization)

### Optimization Tips
1. Use the `--non-interactive` flag for automated workflows
2. Cache configuration files where possible
3. Use `bun` instead of `npm` for faster dependency installation
4. Consider using global installation for frequent use

## Testing

### Running Tests
```bash
# Unit tests
bun test tests/unit/

# Integration tests
bun test tests/integration/

# Performance tests
node scripts/performance-test.js

# All tests
bun test
```

### Test Coverage
The CLI includes comprehensive test coverage:
- Unit tests for core functionality
- Integration tests for CLI commands
- Performance tests for command execution
- Contract tests for API behavior

## Troubleshooting

### Common Issues

#### Installation Problems
1. **Node.js not found**: Install Node.js 18+ from nodejs.org
2. **Package manager issues**: Ensure bun, npm, yarn, or pnpm is installed
3. **Build failures**: Clean build directory and run `bun install` again

#### Command Not Found
1. **Global installation**: Run setup script or manually add alias to shell config
2. **PATH issues**: Ensure Node.js and package manager are in PATH
3. **Permission issues**: Check file permissions for CLI files

#### Performance Issues
1. **Slow commands**: Some commands (component list, page list) are slower and need optimization
2. **Memory usage**: Monitor memory usage during long-running operations
3. **Timeout issues**: Increase timeout for slow network operations

### Debug Mode
Enable debug logging for troubleshooting:
```bash
export WEBKIT_DEBUG=1
webkit --help
```

### Getting Help

1. **Documentation**: Check this setup guide and inline help
2. **Debug mode**: Use `WEBKIT_DEBUG=1` for detailed logging
3. **Community**: Check project repository for issues and discussions
4. **Logs**: Check console output for error messages and suggestions

## Development

### Contributing
1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

### Development Setup
```bash
# Install dependencies
bun install

# Build project
bun run build

# Run tests
bun test

# Start development mode
bun run dev
```

### Code Style
- Use TypeScript for all new code
- Follow existing code patterns and conventions
- Add comprehensive tests for new features
- Update documentation for API changes

## Performance Benchmarks

Based on performance testing results:
- **Average Command Duration**: 2.3s
- **Fastest Command**: Version (320ms)
- **Slowest Command**: Component List (10.1s)
- **Memory Usage**: < 1MB per command
- **Success Rate**: 80% (2/10 commands need optimization)

## Release Notes

### Current Version: 1.0.0
- Enhanced CLI with comprehensive command structure
- Added configuration management and validation
- Implemented health checking and diagnostics
- Added performance monitoring and optimization
- Created cross-platform setup scripts
- Comprehensive test coverage and documentation

### Known Issues
- Component and page list commands are slow (requires optimization)
- Some commands may timeout on slow networks
- Limited Windows support for some features

Created by WebKit CLI Setup Script
Last Updated: 2024
