# WebKit CLI Guide

## Installation

```bash
npm install -g @webkit/cli
```

## Basic Usage

```bash
# Initialize a new project
webkit init my-website

# Start development server
webkit dev

# Build for production
webkit build
```

## Common Commands

- `webkit init` - Create new project
- `webkit add component` - Add components
- `webkit add module` - Install modules
- `webkit build` - Build project
- `webkit dev` - Start development server

## Development Workflow

1. **Initialize Project**: `webkit init project-name`
2. **Add Components**: `webkit add component navigation`
3. **Install Modules**: `webkit add module blog`
4. **Configure**: `webkit config key value`
5. **Develop**: `webkit dev`
6. **Build**: `webkit build`

## Configuration

WebKit CLI uses a configuration file to manage project settings:

```bash
# Set configuration values
webkit config site.title "My Website"
webkit config blog.enabled true
```

## Next Steps

- See [Quickstart](QUICKSTART.md) for a complete tutorial
- Explore [Modules](MODULES.md) for available functionality
- Check [Commands](COMMANDS.md) for detailed command reference
- Learn about [Project Structure](PROJECT-STRUCTURE.md) for codebase organization
- Configure your project with [Configuration](CONFIGURATION.md) guide
- Troubleshoot issues with [Troubleshooting](TROUBLESHOOTING.md)