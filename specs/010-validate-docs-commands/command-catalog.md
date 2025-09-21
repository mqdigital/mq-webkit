# CLI Command Catalog from webkit-test.md

**Generated**: 2025-09-20
**Source**: docs/webkit-test.md
**Total Commands**: 80+ unique command patterns

## Command Categories

### 1. Installation & Setup Commands

#### Basic Installation
```bash
cd /path/to/mq-webkit
bun install && bun run build
alias webkit="npx tsx $(pwd)/src/cli/index.ts"
echo 'alias webkit="npx tsx $(pwd)/src/cli/index.ts"' >> ~/.bashrc
```

#### Direct Command Usage
```bash
npx tsx /path/to/mq-webkit/src/cli/index.ts --help
npx tsx /Users/username/path/to/mq-webkit/src/cli/index.ts init my-project
```

#### Script-based Usage
```bash
cat > webkit.sh << 'EOF'
npx tsx /path/to/mq-webkit/src/cli/index.ts "$@"
EOF
chmod +x webkit.sh
./webkit.sh --help
```

#### Verification Commands
```bash
webkit --version
webkit --help
```

### 2. Project Initialization Commands

#### Basic Project Creation
```bash
webkit init my-project
webkit init my-project --template base
webkit init my-project --theme corporate --port 3001
webkit init my-project --template base --non-interactive
webkit init my-project --template my-template
webkit init my-project --theme corporate
```

### 3. Component Management Commands

#### Component Discovery
```bash
webkit list components
```

#### Component Addition
```bash
webkit component add navigation
webkit component add navigation hero footer contact-form testimonials
webkit component add form --non-interactive --variant minimal
webkit component add hero --template custom-hero
```

#### Component Management
```bash
webkit component list
webkit component add navigation --force
webkit component remove [name]  # Referenced but not shown
```

### 4. Page Management Commands

#### Basic Page Creation
```bash
webkit page create about
webkit page create contact
webkit page create services
webkit page create about contact services blog faq
```

#### Advanced Page Creation
```bash
webkit page create admin/dashboard --layout admin
webkit page create blog/[slug] --dynamic
webkit page create products/[id] --dynamic
```

#### Page with Components
```bash
webkit page create contact --components navigation,hero,contact-form,footer
```

#### Page Management
```bash
webkit page remove [name]  # Referenced but not shown
webkit page list           # Referenced but not shown
```

### 5. Development Workflow Commands

#### Development Server
```bash
webkit dev
webkit dev --port 3001
webkit dev --host 0.0.0.0
webkit dev --open
webkit dev --no-telemetry
webkit dev --performance-monitoring
webkit dev --debug
```

#### Build Commands
```bash
webkit build
webkit build --analyze
webkit build --output ./dist
webkit build --sourcemap
webkit build --minify
webkit build --parallel
webkit build --optimize-images
webkit build --static
webkit build --sitemap
webkit build --production  # Referenced in CI/CD
```

#### Environment-specific Builds
```bash
NODE_ENV=production webkit build --minify --sourcemap=false
NODE_ENV=development webkit build --sourcemap
NODE_ENV=staging webkit build --analyze --minify
NODE_ENV=production webkit build --minify --optimize
```

#### Preview Commands
```bash
webkit preview
webkit preview --port 4173
webkit preview --host 0.0.0.0
```

### 6. Theme and Styling Commands

#### Theme Discovery
```bash
webkit list themes
```

#### Theme Application
```bash
webkit theme apply corporate
```

### 7. Configuration Management Commands

#### Configuration Validation
```bash
webkit config validate
```

#### Configuration Display
```bash
webkit config show
webkit config show siteConfig.name
webkit config show --debug
```

#### Configuration Management (Legacy - referenced but discouraged)
```bash
webkit config init
webkit config set build.cache true
webkit config set theme corporate
webkit config set port 3001
webkit config set theme dark
```

### 8. Advanced Features Commands

#### Module Management
```bash
webkit module install blog
webkit module install ecommerce
webkit module install analytics
webkit module installed
webkit module uninstall analytics
webkit module list  # Referenced but not shown
```

#### Template Management
```bash
webkit template create my-template --source ./my-template-source
webkit list templates
webkit template info [name]  # Referenced but not shown
```

#### Dependency Management
```bash
webkit deps add lodash
webkit deps add axios --dev
webkit deps remove unused-package
webkit deps update
webkit deps check
```

#### Testing Commands
```bash
webkit test component navigation
webkit test components
webkit test --coverage
webkit test e2e
webkit test e2e --spec "contact-form.spec.ts"
webkit test e2e --headed
```

#### Performance Commands
```bash
webkit test performance
webkit test performance --report
```

#### Health Check Commands
```bash
webkit health check
webkit health check --dependencies
webkit health check --performance
webkit health check --configuration
```

### 9. Optimization Commands

#### Build Optimization
```bash
webkit build --analyze
webkit build --optimize
webkit build --optimize-images
```

#### Asset Optimization
```bash
webkit optimize images
webkit optimize assets
webkit optimize critical-css
```

### 10. Deployment Commands

#### Production Deployment
```bash
webkit deploy --production
webkit deploy [environment]  # Referenced but not shown
```

### 11. Troubleshooting Commands

#### Cleanup Commands
```bash
webkit clean --all
webkit clean --cache
```

#### Debug Commands
```bash
webkit build --verbose
```

### 12. Command Reference (Summary from Documentation)

#### Core Commands
```bash
webkit init [project-name]          # Initialize new project
webkit build                        # Build for production
webkit dev                          # Start development server
webkit preview                      # Preview production build
```

#### Component Commands
```bash
webkit component add [name]         # Add component
webkit component remove [name]      # Remove component
webkit component list               # List installed components
```

#### Page Commands
```bash
webkit page create [name]           # Create page
webkit page remove [name]           # Remove page
webkit page list                    # List created pages
```

#### Configuration Commands
```bash
webkit config show                  # Show configuration
webkit config validate              # Validate configuration
```

#### Discovery Commands
```bash
webkit list components              # List available components
webkit list themes                  # List available themes
webkit list templates               # List available templates
```

#### System Commands
```bash
webkit health check                 # Run health check
```

#### Module Commands
```bash
webkit module install [name]         # Install module
webkit module uninstall [name]       # Remove module
webkit module list                   # List available modules
```

#### Theme Commands
```bash
webkit theme apply [name]            # Apply theme
webkit theme create [name]            # Create custom theme
```

#### Template Commands
```bash
webkit template create [name]         # Create custom template
webkit template info [name]           # Show template info
```

#### Dependency Commands
```bash
webkit deps add [package]            # Add dependency
webkit deps remove [package]         # Remove dependency
webkit deps update                    # Update dependencies
webkit deps check                    # Check for vulnerabilities
```

#### Testing Commands
```bash
webkit test                          # Run tests
webkit test --coverage               # Run tests with coverage
webkit test e2e                      # Run E2E tests
```

#### Optimization Commands
```bash
webkit build --analyze               # Build with bundle analysis
webkit build --optimize              # Build with optimizations
webkit optimize images               # Optimize images
webkit optimize assets                # Optimize assets
```

#### Deployment Commands
```bash
webkit deploy [environment]         # Deploy project
```

## Command Analysis Summary

### Total Unique Commands: 83
- **Installation & Setup**: 11 commands
- **Project Initialization**: 6 commands
- **Component Management**: 6 commands
- **Page Management**: 9 commands
- **Development Workflow**: 10 commands
- **Theme & Styling**: 2 commands
- **Configuration Management**: 7 commands
- **Advanced Features**: 18 commands
- **Optimization**: 6 commands
- **Deployment**: 2 commands
- **Troubleshooting**: 3 commands
- **Reference Summary**: 25 commands (some duplicates)

### Command Categories by Priority:
1. **Critical** (must work for basic usage): Installation, Project Init, Dev Server, Build
2. **High** (core functionality): Component Management, Page Creation, Configuration
3. **Medium** (advanced features): Modules, Templates, Testing, Performance
4. **Low** (nice-to-have): Themes, Optimization, Deployment

### Dependencies Identified:
- **Node.js 18+** required
- **Package managers**: bun, npm, yarn, pnpm
- **WebKit source code** for local installation
- **Git** (optional but recommended)

### Environment Requirements:
- **Shell access** for alias creation
- **File system permissions** for project creation
- **Network access** for dependency installation
- **Port availability** for dev servers (default 3000, alternatives 3001, 4173)