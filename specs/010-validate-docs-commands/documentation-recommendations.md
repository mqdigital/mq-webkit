# Documentation Update Recommendations

**Generated**: 2025-09-20
**Based on**: CLI Command Validation Results
**Priority**: CRITICAL - Documentation is misleading and non-functional

## Summary of Required Changes

The validation testing revealed that `docs/webkit-test.md` contains significant inaccuracies that prevent users from successfully using the WebKit CLI. The documentation must be updated to reflect the actual CLI behavior and working commands.

## Critical Issues to Address

### 1. Command Syntax Corrections

#### Issue: Missing `<action>` Parameter
**Current Documentation**:
```bash
webkit component add navigation
webkit page create about
```

**Actual Required Syntax**:
```bash
webkit component add navigation
webkit page create about
```

**Note**: The actual CLI requires the `<action>` parameter (add/create) which IS correctly documented, but the validation shows this works. The main issue is the dependency validation bug.

#### Issue: Missing Command Options
**Current Documentation**: Shows basic commands without options
**Missing Documentation**: Many available options are not documented

**Recommended Addition**:
```bash
# Project initialization with all options
webkit init my-project --template base --theme corporate --port 3001 --non-interactive

# Component addition with options
webkit component add navigation --non-interactive --variant minimal
webkit component add hero --template custom-hero

# Page creation with options
webkit page create admin/dashboard --layout admin
webkit page create blog/[slug] --dynamic
```

### 2. Installation Section Updates

#### Issue: Incomplete Setup Instructions
**Current**: Assumes users know how to handle build failures
**Missing**: Error handling and troubleshooting

**Recommended Update**:
```markdown
## Installation

### Prerequisites
- **Node.js**: 18.0 or higher
- **Package Manager**: bun (recommended), npm, yarn, or pnpm
- **Git**: For version control (optional but recommended)

### Local Source Installation (Recommended)

1. **Navigate to WebKit Source**
   ```bash
   cd /path/to/mq-webkit
   ```

2. **Install Dependencies and Build CLI**
   ```bash
   bun install && bun run build
   # or with npm:
   npm install && npm run build
   ```

3. **Create CLI Alias**
   ```bash
   # For bash/zsh:
   alias webkit="npx tsx $(pwd)/src/cli/index.ts"
   echo 'alias webkit="npx tsx $(pwd)/src/cli/index.ts"' >> ~/.bashrc

   # For Windows PowerShell:
   echo 'Set-Alias webkit "npx tsx (pwd)/src/cli/index.ts"' >> $PROFILE
   ```

4. **Verify Installation**
   ```bash
   webkit --version
   webkit --help
   ```

### Troubleshooting Installation

#### If Build Fails:
1. Ensure Node.js 18+ is installed: `node --version`
2. Clear package cache: `bun cache clean` or `npm cache clean --force`
3. Delete node_modules and reinstall: `rm -rf node_modules && bun install`

#### If Alias Doesn't Work:
1. Restart your terminal/shell
2. Verify alias was added correctly: `alias | grep webkit`
3. Use direct command: `npx tsx /path/to/mq-webkit/src/cli/index.ts --help`
```

### 3. Quick Start Section Overhaul

#### Issue: Quick Start Doesn't Work
**Current**: Simple steps that fail due to dependency validation
**Needed**: Working example with troubleshooting

**Recommended Update**:
```markdown
## Quick Start

### Basic Project Setup

1. **Create a New Project**
   ```bash
   webkit init my-project --template base --non-interactive
   ```

   **If this fails with "Incompatible dependency" error:**
   ```bash
   # Try without template validation
   webkit init my-project --non-interactive
   # Or force creation (if available)
   webkit init my-project --template base --force --non-interactive
   ```

2. **Navigate to Project**
   ```bash
   cd my-project
   ```

3. **Add Essential Components**
   ```bash
   webkit component add navigation hero footer
   ```

4. **Create Pages**
   ```bash
   webkit page create about contact services
   ```

5. **Start Development**
   ```bash
   webkit dev --open
   ```

### Alternative Setup (If CLI Fails)

If the CLI approach doesn't work, you can create a SvelteKit project manually:

1. **Create SvelteKit Project**
   ```bash
   npm create svelte@latest my-project
   cd my-project
   npm install
   ```

2. **Add WebKit Dependencies**
   ```bash
   npm install -D tailwindcss daisyui postcss autoprefixer
   npm install @sveltejs/adapter-auto
   ```

3. **Configure WebKit Manually**
   (Manual configuration steps would go here)
```

### 4. Error Handling and Troubleshooting Section

#### Issue: No Error Documentation
**Missing**: What to do when commands fail

**Recommended Addition**:
```markdown
## Troubleshooting

### Common Errors and Solutions

#### "Incompatible dependency: @types/react"
This error occurs during project initialization.

**Cause**: The CLI incorrectly validates dependencies for SvelteKit projects.

**Solutions**:
1. **Try without template specification**:
   ```bash
   webkit init my-project --non-interactive
   ```

2. **Use a different template**:
   ```bash
   webkit init my-project --template minimal --non-interactive
   ```

3. **Manual project setup** (see Alternative Setup above)

#### "Command not found: webkit"
**Cause**: CLI alias not set up correctly.

**Solutions**:
1. **Use direct path**:
   ```bash
   npx tsx /path/to/mq-webkit/src/cli/index.ts --help
   ```

2. **Set up alias correctly**:
   ```bash
   # Add to your shell config file:
   alias webkit="npx tsx /path/to/mq-webkit/src/cli/index.ts"
   ```

3. **Restart your terminal** after adding alias.

#### "Port already in use"
**Cause**: Development server port is occupied.

**Solutions**:
1. **Use different port**:
   ```bash
   webkit dev --port 3001
   ```

2. **Kill existing process**:
   ```bash
   # Find process using port 3000
   lsof -ti:3000 | xargs kill -9
   ```

### Getting Help

#### CLI Help
```bash
webkit --help              # Main help
webkit init --help         # Help with init command
webkit component --help    # Help with component commands
webkit page --help         # Help with page commands
```

#### Debug Mode
```bash
webkit --debug init my-project    # Enable debug output
webkit --verbose dev              # Verbose logging
```

#### Community Support
- GitHub Issues: Report bugs and request features
- Documentation: Check for latest updates
- Discord/Slack: Community support channels
```

### 5. Command Reference Accuracy

#### Issue: Help Shows Different Commands Than Documentation
**Problem**: CLI `--help` output doesn't match documentation

**Recommended Action**: Synchronize documentation with actual CLI help output.

**Documented Commands That Need Verification**:
- `webkit list components` - Check if this works
- `webkit theme apply corporate` - Verify syntax
- `webkit module install blog` - Confirm if implemented
- `webkit deps add lodash` - Check availability
- `webkit test performance` - Verify implementation

#### Recommended Command Reference Format:
```markdown
## Command Reference

### Project Commands

#### `webkit init [options] [project-name]`
Initialize a new WebKit project.

**Options**:
- `--template <name>`: Project template (base, minimal, advanced)
- `--theme <name>`: Default theme (light, dark, corporate)
- `--port <number>`: Development server port (default: 5173)
- `--non-interactive`: Skip prompts, use defaults
- `--dir <path>`: Target directory (default: current)

**Examples**:
```bash
webkit init my-project
webkit init my-project --template base --theme corporate
webkit init my-project --non-interactive
```

### Component Commands

#### `webkit component [options] <action> [component-name]`
Manage project components.

**Actions**:
- `add`: Add a new component
- `remove`: Remove an existing component
- `list`: List available components
- `update`: Update existing components

**Options**:
- `--non-interactive`: Skip prompts
- `--variant <name>`: Component variant
- `--template <name>`: Custom template

**Examples**:
```bash
webkit component add navigation
webkit component add hero --variant minimal
webkit component remove outdated-component
webkit component list
```

### Page Commands

#### `webkit page [options] <action> [page-name]`
Create and manage pages.

**Actions**:
- `create`: Create a new page
- `remove`: Remove an existing page
- `list`: List created pages

**Options**:
- `--layout <name>`: Page layout
- `--components <list>`: Comma-separated component list
- `--dynamic`: Create dynamic route

**Examples**:
```bash
webkit page create about
webkit page create blog/[slug] --dynamic
webkit page create contact --components navigation,hero,footer
```

### Development Commands

#### `webkit dev [options]`
Start development server.

**Options**:
- `--port <number>`: Server port (default: 5173)
- `--host <address>`: Bind address (default: localhost)
- `--open`: Open browser automatically
- `--no-telemetry`: Disable telemetry

#### `webkit build [options]`
Build for production.

**Options**:
- `--analyze`: Generate bundle analysis
- `--output <path>`: Output directory
- `--sourcemap`: Generate source maps
- `--minify`: Minify output

#### `webkit preview [options]`
Preview production build.

**Options**:
- `--port <number>`: Preview port (default: 4173)
- `--host <address>`: Bind address
```

### 6. Environment-Specific Configuration

#### Issue: No Documentation for Different Environments
**Missing**: How to configure for development, staging, production

**Recommended Addition**:
```markdown
## Environment Configuration

### Development Environment
```bash
# Development with hot reload
webkit dev --open

# Development with custom settings
NODE_ENV=development webkit dev --port 3001
```

### Staging Environment
```bash
# Build for staging
NODE_ENV=staging webkit build --analyze --minify

# Preview staging build
webkit preview --port 4173
```

### Production Environment
```bash
# Production build
NODE_ENV=production webkit build --minify --sourcemap=false

# Static site generation
webkit build --static --sitemap
```

### Environment-Specific Configuration
Create environment-specific config files:

```javascript
// src/config.ts
export const config = {
  development: {
    siteConfig: {
      name: "My Site (Dev)",
      url: "http://localhost:5173"
    }
  },
  production: {
    siteConfig: {
      name: "My Site",
      url: "https://mysite.com"
    }
  }
}
```
```

## Implementation Priority

### Phase 1: Critical Fixes (Immediate)
1. Fix project initialization documentation
2. Add troubleshooting section
3. Update installation instructions
4. Correct Quick Start section

### Phase 2: Command Reference (1-2 days)
1. Synchronize with actual CLI help output
2. Add comprehensive examples
3. Document all available options
4. Verify each command works as documented

### Phase 3: Enhanced Documentation (1 week)
1. Add environment configuration
2. Create advanced workflows section
3. Add deployment guides
4. Include performance optimization tips

## Success Criteria

### Documentation Accuracy
- [ ] All documented commands work as specified
- [ ] Examples produce expected results
- [ ] Error messages match documentation
- [ ] Options and flags are correctly documented

### User Experience
- [ ] New users can complete Quick Start successfully
- [ ] Troubleshooting section resolves common issues
- [ ] Command reference is comprehensive and accurate
- [ ] Installation works on first try for 90% of users

### Maintenance
- [ ] Documentation generation from CLI help
- [ ] Automated testing of documentation examples
- [ ] Version-specific documentation
- [ ] Community contribution guidelines

## Conclusion

The documentation requires significant updates to accurately reflect the current CLI implementation and provide working examples for users. The primary focus should be on fixing the critical project initialization workflow and adding comprehensive troubleshooting guidance.

Once the core CLI functionality is fixed (particularly the dependency validation issue), the documentation should be systematically validated against the actual CLI behavior to ensure accuracy and completeness.
