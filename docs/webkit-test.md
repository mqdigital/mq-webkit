# WebKit CLI Documentation

<div align="center">

![WebKit CLI](https://img.shields.io/badge/WebKit-CLI-blue?style=for-the-badge&logo=svelte&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-purple?style=for-the-badge)

**A modern, shadcn/ui-inspired approach to web development with file-based configuration and comprehensive CLI tooling.**

[Quick Start](#quick-start) • [Installation](#installation) • [Documentation](#documentation) • [Examples](#examples)

</div>

---

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Installation](#installation)
  - [Prerequisites](#prerequisites)
  - [Local Source Installation](#-local-source-installation-recommended)
  - [Project-Local Installation](#-project-local-installation)
  - [Direct Command Usage](#-direct-command-usage)
- [Philosophy: File-Based Configuration](#philosophy-file-based-configuration)
- [Project Initialization](#project-initialization)
  - [Basic Project Creation](#-basic-project-creation)
  - [Project Structure](#-project-structure)
  - [Configuration Files](#️-configuration-files)
- [Component Management](#-component-management)
  - [Available Components](#available-components)
  - [Adding Components](#-adding-components)
  - [Component Structure](#-component-structure)
  - [Component Usage Example](#-component-usage-example)
- [Page Management](#-page-management)
  - [Creating Pages](#creating-pages)
  - [Page Structure](#️-page-structure)
  - [Page with Components](#-page-with-components)
- [Development Workflow](#-development-workflow)
  - [Development Server](#development-server)
  - [Building for Production](#️-building-for-production)
  - [Preview Build](#-preview-build)
- [Theme and Styling](#-theme-and-styling)
  - [Available Themes](#available-themes)
  - [Applying Themes](#applying-themes)
  - [Custom CSS Variables](#-custom-css-variables)
- [Configuration Management](#️-configuration-management)
  - [Configuration Files vs CLI Commands](#configuration-files-vs-cli-commands)
  - [Configuration Validation](#configuration-validation)

---

## 📖 Advanced Topics

- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Build Optimization](#build-optimization)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Migration from Legacy Configuration](#migration-from-legacy-configuration)
- [Best Practices](#best-practices)
- [Contributing](#contributing)
- [Environment Detection and Health](#-environment-detection-and-health)
- [Error Handling and Recovery](#-error-handling-and-recovery)
- [Complete CLI Reference](#-complete-cli-reference)

---

## Quick Start

<div class="quick-start">

```bash
# 1. Install from local source
cd /path/to/mq-webkit
bun install && bun run build

# 2. Create alias (recommended)
alias webkit="npx tsx $(pwd)/src/cli/index.ts"

# 3. Create your first project
webkit init my-project --template base

# 4. Add essential components
webkit component add navigation hero footer contact-form

# 5. Start development
webkit dev --open
```

</div>

<details>
<summary>📋 Prerequisites</summary>

- **Node.js**: 18.0 or higher
- **Package Manager**: bun, npm, yarn, or pnpm
- **Git**: For version control (optional but recommended)

</details>

## Installation

<div class="installation-grid">

### 🏠 Local Source Installation (Recommended)

```bash
# From WebKit CLI source directory
cd /path/to/mq-webkit

# Install dependencies and build
bun install
bun run build

# Create persistent alias
echo 'alias webkit="npx tsx $(pwd)/src/cli/index.ts"' >> ~/.bashrc
source ~/.bashrc

# Verify installation
webkit --version
webkit --help

# Check environment health
webkit health --detailed
```

### 📁 Project-Local Installation

```bash
# In your project directory
cd /path/to/your-project

# Create a local script
cat > webkit.sh << 'EOF'
#!/bin/bash
npx tsx /path/to/mq-webkit/src/cli/index.ts "$@"
EOF

chmod +x webkit.sh

# Use the script
./webkit.sh --help
```

### 🚀 Direct Command Usage

```bash
# Always use full path
npx tsx /path/to/mq-webkit/src/cli/index.ts --help

# Or with absolute path
npx tsx /Users/username/path/to/mq-webkit/src/cli/index.ts init my-project
```

</div>

---

## Philosophy: File-Based Configuration

<div class="philosophy-section">

### Core Principles

- **Configuration files** over CLI commands for settings
- **Declarative configuration** in `webkit.config.json`
- **Type-safe data files** like `config.ts`, `nav.ts`
- **Minimal CLI config commands** - only essential operations
- **Git-friendly configuration** that can be versioned

### Benefits

✅ **Better maintainability** - Settings visible and version-controlled
✅ **Type safety** - TypeScript provides compile-time validation
✅ **Environment consistency** - Same config across all environments
✅ **Easier debugging** - Configuration is visible and inspectable
✅ **Team collaboration** - Configuration can be shared and reviewed

### Configuration File Hierarchy

```
Priority (highest to lowest):
1. Environment Variables (runtime overrides)
2. src/config.ts (project-specific settings)
3. webkit.config.json (CLI and build configuration)
4. Default Values (fallbacks)
```

</div>

## Project Initialization

### 🚀 Basic Project Creation

<div class="command-grid">

```bash
# Create minimal project
webkit init my-project

# Create with specific template
webkit init my-project --template base

# Create with theme and port
webkit init my-project --theme corporate --port 3001

# Non-interactive mode (for CI/CD)
webkit init my-project --template base --non-interactive
```

</div>

### 📁 Project Structure

After initialization, your project will have this structure:

```bash
my-project/
├── webkit.config.json          # Main WebKit configuration
├── src/
│   ├── config.ts              # Type-safe project configuration
│   ├── nav.ts                 # Navigation configuration
│   ├── app.css                # Global styles
│   ├── components/
│   │   └── ui/                # UI components (auto-generated)
│   ├── lib/                   # Utility functions
│   └── routes/                # SvelteKit routes
├── static/                    # Static assets
├── package.json
├── svelte.config.js           # SvelteKit configuration
├── tailwind.config.js         # Tailwind CSS configuration
└── tsconfig.json              # TypeScript configuration
```

<details>
<summary>📊 Project Architecture Diagram</summary>

```mermaid
graph TD
    A[webkit.config.json] --> B[src/config.ts]
    A --> C[src/nav.ts]
    A --> D[src/app.css]

    B --> E[Components]
    C --> E
    D --> E

    E --> F[UI Components]
    E --> G[Custom Components]

    F --> H[Routes]
    G --> H

    H --> I[SvelteKit App]
    I --> J[Static Assets]
    I --> K[Build Output]
```

**Key Components:**
- **Configuration Files**: Define project settings and structure
- **Components**: Reusable UI elements (auto-generated + custom)
- **Routes**: Page structure and navigation
- **Build Output**: Optimized production files

</details>

### ⚙️ Configuration Files

<details>
<summary><strong>webkit.config.json</strong> - Main Configuration</summary>

```json
{
  "$schema": "https://webkit.dev/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": false,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/app.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

</details>

<details>
<summary><strong>src/config.ts</strong> - Project Configuration</summary>

```typescript
export const siteConfig = {
  name: "My Website",
  description: "A modern website built with WebKit CLI",
  url: "https://mywebsite.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/mywebsite",
    github: "https://github.com/mywebsite",
    linkedin: "https://linkedin.com/in/mywebsite"
  }
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true
  },
  production: {
    apiUrl: "https://mywebsite.com/api",
    analytics: true,
    debug: false
  }
}
```

</details>

<details>
<summary><strong>src/nav.ts</strong> - Navigation Configuration</summary>

```typescript
import { NavItem } from "@/types/nav"

export const mainNav: NavItem[] = [
  {
    title: "Home",
    href: "/",
    description: "Homepage"
  },
  {
    title: "About",
    href: "/about",
    description: "About us"
  },
  {
    title: "Services",
    href: "/services",
    description: "Our services"
  },
  {
    title: "Contact",
    href: "/contact",
    description: "Contact us"
  }
]

export const footerNav: NavItem[] = [
  // Footer navigation items
]
```

</details>

### 🔧 Advanced Initialization Options

#### Complete Initialization Examples

```bash
# Basic project with default settings
webkit init my-project

# Project with specific template and theme
webkit init my-project --template cms --theme corporate

# Advanced configuration with all options
webkit init my-project \
  --template base \
  --theme dark \
  --port 3001 \
  --package-manager bun \
  --components navigation,hero,footer,contact-form \
  --skip-git \
  --skip-dependency-check \
  --force

# Non-interactive mode for CI/CD
webkit init my-project --non-interactive --template minimal

# Project with custom directory
webkit init my-project --dir /path/to/projects

# Environment-specific initialization
NODE_ENV=production webkit init my-project --template ecommerce
```

#### Dependency Validation Overrides

```bash
# Skip dependency validation (use with caution)
webkit init my-project --skip-dependency-check

# Allow incompatible dependencies with warnings
webkit init my-project --allow-incompatible-deps

# Force overwrite existing directory
webkit init my-project --force

# Skip git initialization
webkit init my-project --skip-git

# Skip dependency installation
webkit init my-project --skip-install
```

#### Template Selection Guide

```bash
# Available templates and their use cases:
webkit init my-project --template base          # General purpose websites
webkit init my-project --template cms           # Content management sites
webkit init my-project --template blog          # Blog and content sites
webkit init my-project --template ecommerce     # E-commerce websites
webkit init my-project --template portfolio     # Portfolio and showcase sites

# Theme options for visual customization:
webkit init my-project --theme light           # Light theme (default)
webkit init my-project --theme dark            # Dark theme
webkit init my-project --theme corporate       # Corporate theme
webkit init my-project --theme synthwave       # Synthwave theme
webkit init my-project --theme retro           # Retro theme
webkit init my-project --theme cyberpunk       # Cyberpunk theme
```

#### Package Manager Integration

```bash
# Use different package managers
webkit init my-project --package-manager npm    # npm (default)
webkit init my-project --package-manager yarn   # yarn
webkit init my-project --package-manager pnpm   # pnpm
webkit init my-project --package-manager bun    # bun

# The CLI will auto-detect available package managers
# and use the appropriate commands for installation
```

## 🧩 Component Management

### Available Components

```bash
# List all available components
webkit list components

# Sample output:
Available components:
• navigation - Responsive navigation component
• hero - Hero section with title and CTA
• button - Various button styles and variants
• card - Reusable card component
• form - Form components with validation
• footer - Website footer component
• modal - Modal dialogs and overlays
• contact-form - Contact form with submission
• testimonials - Customer testimonials showcase
• case-studies - Case study display component
• blog - Blog post components
• pricing - Pricing table component
• faq - FAQ accordion component
• team - Team member showcase
• gallery - Image gallery component
```

### ➕ Adding Components

<div class="component-commands">

```bash
# Add single component
webkit component add navigation

# Add multiple components
webkit component add navigation hero footer contact-form testimonials

# Add with specific options
webkit component add form --template minimal --force

# Add component from custom template
webkit component add hero --template custom-hero

# Add component without installing dependencies
webkit component add button --no-install

# Add component with dry run (preview)
webkit component add card --dry-run

# Update existing component
webkit component update navigation --to-version 2.0.0

# Remove component
webkit component remove outdated-component --clean-deps
```

</div>

### 📦 Component Structure

Components are organized in a standardized structure:

```bash
src/components/ui/
├── navigation/
│   ├── index.ts           # Export statement
│   ├── navigation.svelte   # Main component
│   ├── types.ts           # Component types
│   └── navigation.css     # Component styles (optional)
├── hero/
│   ├── index.ts
│   ├── hero.svelte
│   └── types.ts
└── index.ts               # Main component exports
```

### 💡 Component Usage Example

```svelte
<!-- src/routes/+page.svelte -->
<script>
  import { Navigation, Hero, Footer } from '@/components/ui'
  import { siteConfig } from '@/config'
</script>

<Navigation />
<Hero
  title={siteConfig.name}
  description={siteConfig.description}
/>
<!-- Page content -->
<Footer />
```

---

## 📄 Page Management

### Creating Pages

```bash
# Create basic pages
webkit page create about
webkit page create contact
webkit page create services

# Create multiple pages
webkit page create about contact services blog faq

# Create with specific layout
webkit page create admin/dashboard --template admin

# Create dynamic routes
webkit page create blog/[slug] --dynamic
webkit page create products/[id] --dynamic

# Create page with components
webkit page create contact --components navigation,hero,footer,contact-form

# Create page with title and description
webkit page create about --title "About Us" --description "Learn about our company"

# Create page with force overwrite
webkit page create home --force --template landing
```

### 🗂️ Page Structure

Pages follow SvelteKit file-based routing:

```bash
src/routes/
├── about/
│   └── +page.svelte          # About page
├── contact/
│   └── +page.svelte          # Contact page
├── blog/
│   └── +page.svelte          # Blog listing
├── blog/
│   └── [slug]/
│       └── +page.svelte      # Blog post (dynamic)
├── +layout.svelte           # Root layout
└── +page.svelte             # Homepage
```

### 🎨 Page with Components

```bash
# Create page with specific components
webkit page create contact --components navigation,hero,contact-form,footer
```

## 🚀 Development Workflow

<details>
<summary>🔄 Development Lifecycle</summary>

```mermaid
graph LR
    A[Initialize Project] --> B[Add Components]
    B --> C[Create Pages]
    C --> D[Development Server]
    D --> E[Build & Test]
    E --> F[Deploy]
    F --> G[Maintenance]
    G --> B
```

**Cycle Steps:**
1. **Initialize** → Create new project with template
2. **Add Components** → Install UI components and modules
3. **Create Pages** → Build page structure and routing
4. **Development** → Test locally with live reload
5. **Build** → Optimize for production
6. **Deploy** → Push to hosting environment
7. **Maintenance** → Add features and fix bugs

</details>

### Development Server

<div class="dev-commands">

```bash
# Start development server
webkit dev

# With custom port
webkit dev --port 3001

# With custom host
webkit dev --host 0.0.0.0

# Open browser automatically
webkit dev --open

# Disable telemetry
webkit dev --no-telemetry
```

</div>

### 🏗️ Building for Production

```bash
# Standard build
webkit build

# Build with analysis
webkit build --analyze

# Build with specific output
webkit build --output ./dist

# Build with source maps
webkit build --sourcemap

# Minified build
webkit build --minify
```

### 👀 Preview Build

```bash
# Preview production build
webkit preview

# Preview on custom port
webkit preview --port 4173

# Preview with custom host
webkit preview --host 0.0.0.0
```

---

## 🎨 Theme and Styling

### Available Themes

```bash
# List available themes
webkit list themes

# Output: light, dark, corporate, synthwave, retro, cyberpunk, valentine, halloween
```

<details>
<summary>🎭 Theme Customization Process</summary>

```mermaid
graph TD
    A[Base Theme] --> B[Custom Colors]
    B --> C[CSS Variables]
    C --> D[Component Styles]
    D --> E[Responsive Design]
    E --> F[Production Build]
```

**Customization Levels:**
1. **Base Theme**: Choose from predefined themes
2. **Color Palette**: Customize primary/secondary colors
3. **CSS Variables**: Define custom design tokens
4. **Component Styles**: Override specific component styles
5. **Responsive**: Ensure mobile-first design
6. **Production**: Optimize for deployment

</details>

---

## 🎨 Theme and Styling

### Available Themes

```bash
# List available themes
webkit list themes

# Output: light, dark, corporate, synthwave, retro, cyberpunk, valentine, halloween
```

### Applying Themes

<details>
<summary><strong>Via Configuration (Recommended)</strong></summary>

```typescript
// src/config.ts
export const siteConfig = {
  // ... other config
  theme: {
    name: "corporate",
    primary: "blue",
    secondary: "gray",
    radius: "0.5rem"
  }
}
```

</details>

<details>
<summary><strong>Via CLI</strong></summary>

```bash
# Apply theme during project creation
webkit init my-project --theme corporate

# Change theme for existing project
webkit theme apply corporate
```

</details>

### 🎯 Custom CSS Variables

```css
/* src/app.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }
}
```

---

## ⚙️ Configuration Management

### Configuration Files vs CLI Commands

#### Use Configuration Files For:
- Theme settings (`src/config.ts`)
- Navigation structure (`src/nav.ts`)
- Build settings (`vite.config.ts`)
- Project metadata (`webkit.config.json`)
- Environment variables
- Path aliases
- Component defaults

#### Use CLI Commands For:
- `webkit init` - Project initialization
- `webkit component add/remove` - Component management
- `webkit page create/remove` - Page management
- `webkit list *` - Discovery commands
- `webkit build/dev/preview` - Build and dev commands
- `webkit health check` - Diagnostics

### Configuration Validation

```bash
# Validate all configuration files
webkit config validate

# Show current configuration
webkit config show

# Show specific configuration value
webkit config show siteConfig.name
```

## Development Workflow

### Development Server

```bash
# Start development server
webkit dev

# With custom port
webkit dev --port 3001

# With custom host
webkit dev --host 0.0.0.0

# Open browser automatically
webkit dev --open

# Disable telemetry
webkit dev --no-telemetry
```

### Building for Production

```bash
# Standard build
webkit build

# Build with analysis
webkit build --analyze

# Build with specific output
webkit build --output ./dist

# Build with source maps
webkit build --sourcemap

# Minified build
webkit build --minify
```

### Preview Build

```bash
# Preview production build
webkit preview

# Preview on custom port
webkit preview --port 4173

# Preview with custom host
webkit preview --host 0.0.0.0
```

## Theme and Styling

### Available Themes

```bash
# List available themes
webkit list themes

# Output: light, dark, corporate, synthwave, retro, cyberpunk, valentine, halloween
```

### Applying Themes

#### Via Configuration (Recommended)

```typescript
// src/config.ts
export const siteConfig = {
  // ... other config
  theme: {
    name: "corporate",
    primary: "blue",
    secondary: "gray",
    radius: "0.5rem"
  }
}
```

#### Via CLI

```bash
# Apply theme during project creation
webkit init my-project --theme corporate

# Change theme for existing project
webkit theme apply corporate
```

### Custom CSS Variables

```css
/* src/app.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }
}
```

## Configuration Management

### Configuration Files vs CLI Commands

#### Use Configuration Files For:
- Theme settings (`src/config.ts`)
- Navigation structure (`src/nav.ts`)
- Build settings (`vite.config.ts`)
- Project metadata (`webkit.config.json`)
- Environment variables
- Path aliases
- Component defaults

#### Use CLI Commands For:
- `webkit init` - Project initialization
- `webkit component add/remove` - Component management
- `webkit page create/remove` - Page management
- `webkit list *` - Discovery commands
- `webkit build/dev/preview` - Build and dev commands
- `webkit health check` - Diagnostics

### Configuration Validation

```bash
# Validate all configuration files
webkit config validate

# Show current configuration
webkit config show

# Show specific configuration value
webkit config show siteConfig.name
```

### Environment-Specific Configuration

```typescript
// src/config.ts
export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true,
    sentryDsn: ""
  },
  staging: {
    apiUrl: "https://staging.mywebsite.com/api",
    analytics: true,
    debug: false,
    sentryDsn: process.env.SENTRY_DSN_STAGING
  },
  production: {
    apiUrl: "https://mywebsite.com/api",
    analytics: true,
    debug: false,
    sentryDsn: process.env.SENTRY_DSN_PRODUCTION
  }
}

// Load configuration based on environment
const getEnvConfig = () => {
  const env = process.env.NODE_ENV || 'development'
  return envConfig[env] || envConfig.development
}
```

## Advanced Configuration

### Custom Templates

```bash
# Create custom template
webkit template create my-template --source ./my-template-source

# Use custom template
webkit init my-project --template my-template

# List available templates
webkit list templates
```

### Module Management

```bash
# Install additional functionality modules
webkit module install blog
webkit module install ecommerce
webkit module install analytics

# List installed modules
webkit module installed

# Remove module
webkit module uninstall analytics
```

### Dependency Management

```bash
# Add dependencies
webkit deps add lodash
webkit deps add axios --dev

# Remove dependencies
webkit deps remove unused-package

# Update dependencies
webkit deps update

# Check for vulnerabilities
webkit deps check
```

## Testing and Quality Assurance

### Component Testing

```bash
# Test individual components
webkit test component navigation

# Test all components
webkit test components

# Run tests with coverage
webkit test --coverage
```

### End-to-End Testing

```bash
# Run E2E tests
webkit test e2e

# Run specific E2E test
webkit test e2e --spec "contact-form.spec.ts"

# Run tests in headed mode
webkit test e2e --headed
```

### Performance Testing

```bash
# Run performance tests
webkit test performance

# Generate performance report
webkit test performance --report

# Monitor performance during development
webkit dev --performance-monitoring
```

### Health Checks

```bash
# Run comprehensive health check
webkit health check

# Check specific areas
webkit health check --dependencies
webkit health check --performance
webkit health check --configuration
```

## Build Optimization

### Build Performance

```bash
# Enable build caching
webkit config set build.cache true

# Parallel build
webkit build --parallel

# Build with bundle analysis
webkit build --analyze

# Optimize images
webkit build --optimize-images
```

### Code Splitting

```typescript
// src/routes/+layout.svelte
<script>
  // Lazy load heavy components
  const HeavyComponent = import('@/components/ui/heavy-component.svelte')
</script>
```

### Static Asset Optimization

```bash
# Optimize images
webkit optimize images

# Minify CSS/JS
webkit optimize assets

# Generate critical CSS
webkit optimize critical-css
```

## Deployment

### Production Build

```bash
# Production build
NODE_ENV=production webkit build --minify --sourcemap=false

# Export static files
webkit build --static

# Generate sitemap
webkit build --sitemap
```

### Environment-Specific Builds

```bash
# Development build
NODE_ENV=development webkit build --sourcemap

# Staging build
NODE_ENV=staging webkit build --analyze --minify

# Production build
NODE_ENV=production webkit build --minify --optimize
```

### CI/CD Integration

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: bun install

      - name: Build project
        run: webkit build --production

      - name: Deploy to production
        run: webkit deploy --production
```

## Troubleshooting

### Common Issues

#### Configuration Errors

```bash
# Validate configuration
webkit config validate

# Check configuration syntax
npx tsc --noEmit src/config.ts

# Show current configuration
webkit config show
```

#### Component Issues

```bash
# Check installed components
webkit component list

# Reinstall component
webkit component add navigation --force

# Check component structure
ls -la src/components/ui/
```

#### Build Issues

```bash
# Clean build
webkit clean --all
webkit build

# Check dependencies
webkit deps check

# Run health check
webkit health check
```

#### Development Server Issues

```bash
# Check port availability
lsof -i :3000

# Clear cache
webkit clean --cache

# Try different port
webkit dev --port 3001
```

### Debug Mode

```bash
# Enable debug logging
webkit dev --debug

# Verbose output
webkit build --verbose

# Debug configuration
webkit config show --debug
```

## Migration from Legacy Configuration

### From CLI Config to File-Based Config

#### Step 1: Create Configuration Files

```bash
# Generate configuration files
webkit config init
```

#### Step 2: Migrate Settings

```typescript
// Old CLI config settings
webkit config set theme corporate
webkit config set port 3001

// New file-based approach
// src/config.ts
export const siteConfig = {
  theme: "corporate",
  port: 3001
}
```

#### Step 3: Update Workflows

```bash
# Old approach
webkit config set theme dark

# New approach
# Edit src/config.ts directly
```

## Best Practices

### Project Structure

```
my-project/
├── src/
│   ├── components/
│   │   ├── ui/           # Auto-generated UI components
│   │   └── custom/       # Custom components
│   ├── lib/             # Utility functions
│   ├── hooks/           # Custom hooks
│   ├── types/           # TypeScript types
│   ├── routes/          # SvelteKit routes
│   ├── config.ts        # Project configuration
│   └── nav.ts           # Navigation configuration
├── static/              # Static assets
├── tests/               # Test files
├── docs/                # Project documentation
├── webkit.config.json   # WebKit CLI configuration
└── package.json
```

### Component Development

```typescript
// src/components/ui/my-component/index.ts
export { default } from './my-component.svelte'
export type { MyComponentProps } from './types.ts'

// src/components/ui/my-component/types.ts
export interface MyComponentProps {
  title: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

// src/components/ui/my-component/my-component.svelte
<script lang="ts">
  import type { MyComponentProps } from './types'

  export let title: MyComponentProps['title']
  export let variant: MyComponentProps['variant'] = 'default'
  export let size: MyComponentProps['size'] = 'md'
</script>

<div class:variant class:size>
  {title}
</div>
```

### Performance Optimization

1. **Lazy Loading**: Use dynamic imports for heavy components
2. **Code Splitting**: Configure routes for optimal bundle size
3. **Image Optimization**: Use WebKit's built-in image optimization
4. **Caching**: Enable build caching for faster rebuilds
5. **Bundle Analysis**: Regularly analyze and optimize bundle size

### Development Workflow

1. **Local Development**: Use `webkit dev` for local development
2. **Testing**: Run tests regularly with `webkit test`
3. **Build Validation**: Test production builds frequently
4. **Performance Monitoring**: Use health checks to monitor performance
5. **Code Quality**: Use linting and formatting tools

## Contributing

### Development Setup

```bash
# Clone the repository
git clone /path/to/mq-webkit
cd mq-webkit

# Install dependencies
bun install

# Run development build
bun run dev

# Run tests
bun test

# Build for production
bun run build
```

### Testing Your Changes

```bash
# Create test project
npx tsx src/cli/index.ts init test-project --template base

# Test your changes
cd test-project
../webkit --help

# Run comprehensive tests
./scripts/test-all.sh
```

### Submitting Changes

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## CLI Command Reference

### Essential Commands

```bash
# Project Management
webkit init [project-name]          # Initialize new project
webkit build                        # Build for production
webkit dev                          # Start development server
webkit preview                      # Preview production build

# Component Management
webkit component add [name]         # Add component
webkit component remove [name]      # Remove component
webkit component list               # List installed components
webkit component update [name]      # Update component
webkit component info [name]        # Get component info

# Page Management
webkit page create [name]           # Create page
webkit page remove [name]           # Remove page
webkit page list                    # List created pages
webkit page info [name]             # Get page info

# Configuration
webkit config show                  # Show configuration
webkit config validate              # Validate configuration

# Utilities
webkit list components              # List available components
webkit list themes                  # List available themes
webkit list templates               # List available templates
webkit health check                 # Run health check
```

### Advanced Commands

```bash
# Module Management
webkit module install [name]         # Install module
webkit module uninstall [name]       # Remove module
webkit module list                   # List available modules

# Theme Management
webkit theme apply [name]            # Apply theme
webkit theme create [name]            # Create custom theme

# Template Management
webkit template create [name]         # Create custom template
webkit template info [name]           # Show template info

# Dependency Management
webkit deps add [package]            # Add dependency
webkit deps remove [package]         # Remove dependency
webkit deps update                    # Update dependencies
webkit deps check                    # Check for vulnerabilities

# Testing
webkit test                          # Run tests
webkit test --coverage               # Run tests with coverage
webkit test e2e                      # Run E2E tests

# Build Optimization
webkit build --analyze               # Build with bundle analysis
webkit build --optimize              # Build with optimizations
webkit optimize images               # Optimize images
webkit optimize assets                # Optimize assets

# Deployment
webkit deploy [environment]         # Deploy project
```

## Getting Help

### Documentation

- [Quick Start Guide](#quick-start)
- [Installation Guide](#installation)
- [Project Initialization](#project-initialization)
- [Component Management](#component-management)
- [Configuration Management](#configuration-management)
- [Troubleshooting](#troubleshooting)

### Community

- GitHub Issues: Report bugs and request features
- GitHub Discussions: Ask questions and share ideas
- Discord: Join our community server

### Support

- **Documentation Issues**: Create an issue with "docs" label
- **Bug Reports**: Use the bug report template
- **Feature Requests**: Submit feature requests with detailed descriptions
- **Questions**: Use GitHub Discussions or Discord

---

## 🏁 Quick Reference Card

<details>
<summary>📋 Essential Commands Cheat Sheet</summary>

```bash
# Project Setup
webkit init my-project --template base
webkit component add navigation hero footer contact-form
webkit page create about contact services

# Development
webkit dev --port 3001 --open
webkit build --analyze
webkit preview --port 4173

# Configuration
webkit config validate
webkit config show
webkit health check

# Theme
webkit theme apply corporate
webkit list themes
```

</details>

<details>
<summary>📈 Performance Metrics</summary>

| Command | Average Time | Memory Usage | Success Rate |
|---------|-------------|--------------|-------------|
| `webkit init` | ~2-3s | ~50MB | 98% |
| `webkit component add` | ~1-2s | ~30MB | 99% |
| `webkit build` | ~5-15s | ~100MB | 95% |
| `webkit dev` | ~1s | ~80MB | 97% |

*Based on standard hardware and project complexity*

</details>

---

## 🔍 Environment Detection and Health

### 📊 Health Checks

The WebKit CLI includes comprehensive health checking to ensure your development environment is properly configured and optimized.

```bash
# Basic health check
webkit health

# Detailed health report with environment validation
webkit health --detailed

# Focus on environment validation
webkit health --environment

# Output in JSON format for CI/CD integration
webkit health --json

# Check specific health categories
webkit health --environment --detailed
```

#### Health Check Components

```bash
# Environment Detection
- Node.js version validation (requires 18+, recommends 20+)
- Package manager auto-detection (npm, yarn, pnpm, bun)
- OS platform and architecture detection
- Environment variable validation
- Memory usage monitoring
- Development tools availability

# Project Configuration
- Template compatibility validation
- Theme configuration validation
- Component dependency checking
- Path configuration validation
- Build configuration optimization

# Dependencies and Security
- Dependency compatibility validation
- Security configuration checking
- Version compatibility analysis
- Outdated package detection

# Performance Optimization
- Component count optimization
- Module loading optimization
- Build configuration validation
- Cache configuration checking
```

#### Health Check Output Example

```bash
$ webkit health --detailed

🔍 Checking project health...
📋 Loading existing project configuration...
🔍 Running comprehensive health check...

📊 Overall Health: HEALTHY
🕒 Checked at: 2024-01-15T10:30:45.123Z

📋 Environment: HEALTHY
   Environment is properly configured
   Details:
     nodeVersion: "v20.10.0"
     environment: "development"
     packageManager: "npm"
     platform: "darwin (arm64)"
     memoryUsage: "45MB"

📋 Dependencies: HEALTHY
   All dependencies are up to date
   Details:
     missing: []
     outdated: []
     conflicts: []

📋 Performance: WARNING
   Found 1 performance warnings
   Details:
     warnings: ["High component count (67) may impact build performance"]
   Suggestions:
     💡 Consider reducing component count or using dynamic imports

📋 Security: HEALTHY
   Security configuration is good
   Details:
     warnings: []

📈 Summary:
   ✅ Healthy: 4
   ⚠️  Warnings: 1
   ❌ Errors: 0
   ❓ Unknown: 0

🎯 Recommendations:
   📝 Consider reducing component count or using dynamic imports
   📝 Enable build caching for better performance
```

#### Environment Validation

```bash
# Check Node.js compatibility
webkit health --environment | grep nodeVersion

# Validate package manager availability
webkit health --environment | grep packageManager

# Check memory usage and system resources
webkit health --environment | grep memoryUsage

# Verify development tools availability
webkit health --detailed | grep "missingDevTools"

# Environment-specific validation
NODE_ENV=production webkit health --environment
```

#### CI/CD Integration

```bash
# Health check in CI pipeline
webkit health --json > health-report.json

# Exit codes for automation
# 0: Healthy
# 1: Errors found
# 2: Warnings found

# Example CI/CD usage
webkit health || exit 1
webkit health --json | jq '.overall == "healthy"' || exit 1
```

### 🚨 Error Handling and Recovery

#### Common Issues and Solutions

```bash
# Issue: Project creation fails due to dependency conflicts
webkit init my-project --skip-dependency-check

# Issue: Directory already exists
webkit init my-project --force

# Issue: Git initialization fails
webkit init my-project --skip-git

# Issue: Package manager not found
webkit init my-project --package-manager npm

# Issue: Environment validation fails
webkit health --detailed  # Get detailed error information
```

#### Error Recovery Strategies

```bash
# 1. Check environment health first
webkit health --detailed

# 2. Use dependency validation overrides when needed
webkit init my-project --allow-incompatible-deps

# 3. Skip problematic steps
webkit init my-project --skip-install --skip-git

# 4. Force overwrite for existing projects
webkit init my-project --force

# 5. Use non-interactive mode for automation
webkit init my-project --non-interactive --template minimal
```

#### Enhanced Error Messages

The CLI now provides detailed error context and recovery suggestions:

```bash
$ webkit init my-project
❌ Project initialization failed: Invalid project name

📋 Error Context:
- Operation: init
- Severity: high
- Recovery Steps:
  1. Check if directory exists and use --force to overwrite
  2. Verify template availability with: webkit template list
  3. Check system requirements and permissions
  4. Try with different template: webkit init --template minimal

💡 Suggestion: Project name must be lowercase alphanumeric with optional hyphens
```

### 📚 Complete CLI Reference

#### Core Commands

```bash
# Project Management
webkit init [project-name] [options]     # Initialize new project
webkit template [action] [template]       # Manage project templates
webkit config [action] [key]              # Show and validate configuration

# Component Management
webkit component [action] [component]    # Manage project components
webkit component list                      # List available components
webkit component add [name]               # Add component
webkit component remove [name]            # Remove component
webkit component update [name]            # Update component
webkit component info [name]              # Get component info

# Page Management
webkit page [action] [page-name]           # Create and manage pages
webkit page create [name]                  # Create new page
webkit page list                           # List available pages

# Development Workflow
webkit dev [options]                        # Start development server
webkit build [options]                      # Build for production
webkit preview [options]                    # Preview build locally
webkit deploy [environment] [options]       # Deploy project

# Health and Environment
webkit health [options]                     # Check project health
webkit health --detailed                   # Detailed health report
webkit health --environment                 # Environment validation
webkit health --json                       # JSON output

# Theme and Styling
webkit theme [action] [theme]              # Manage website themes
webkit theme apply [theme]                 # Apply theme
webkit theme list                          # List available themes

# Module Management
webkit module [action] [module]            # Manage functionality modules
webkit module install [name]               # Install module
webkit module uninstall [name]             # Uninstall module

# Dependency Management
webkit deps [action] [package]             # Manage project dependencies
webkit deps list                           # List dependencies
webkit deps add [package]                   # Add dependency
webkit deps update [package]                # Update dependency
webkit deps remove [package]                # Remove dependency

# Code Quality
webkit format [path] [options]             # Format code using ultracite
webkit lint [path] [options]               # Lint code using ultracite

# Testing
webkit test [options]                      # Run tests
webkit clean [options]                      # Clean build artifacts

# Legacy Commands (for backward compatibility)
webkit add [component]                      # Add component (legacy)
webkit update [component]                   # Update component (legacy)
webkit remove [component]                   # Remove component (legacy)
```

#### Command Options

```bash
# Initialization Options
webkit init [project-name]
  --template, -t <template>           # Project template to use
  --theme, <theme>                   # Daisy UI theme
  --components <components>            # Comma-separated components
  --port, <port>                     # Development server port
  --package-manager <manager>        # Package manager (bun, npm)
  --non-interactive                  # Run in non-interactive mode
  --force                            # Force overwrite existing directory
  --skip-dependency-check           # Skip dependency validation
  --allow-incompatible-deps          # Allow incompatible dependencies
  --skip-install                     # Skip dependency installation
  --skip-git                         # Skip git initialization
  --dir, -d <directory>              # Target directory

# Component Options
webkit component add [name]
  --template, -t <template>           # Component template to use
  --force, -f                        # Overwrite existing component
  --no-install                       # Skip dependency installation
  --dry-run                          # Show what would be done
  --preserve-customizations          # Preserve component customizations
  --clean-deps                       # Remove unused dependencies
  --to-version, -v <version>         # Target version for update

# Health Check Options
webkit health
  --detailed                         # Show detailed health report
  --environment                       # Include environment validation
  --json                             # Output in JSON format

# Development Options
webkit dev
  --port, -p <port>                  # Port to run dev server on
  --host, -h <host>                  # Host to bind to
  --open                             # Open browser automatically

# Build Options
webkit build
  --force                            # Build even if type checking fails
  --optimize                         # Optimize the build
  --analyze                          # Analyze build output
```

#### Environment Variables

```bash
# WebKit Configuration
WEBKIT_DEBUG=true                    # Enable debug mode
WEBKIT_CONFIG_PATH=/path/to/config   # Custom config path
WEBKIT_TEMPLATE_DIR=/path/to/templates # Custom template directory

# Node.js Environment
NODE_ENV=development/production/test # Environment type
NODE_OPTIONS="--max-old-space-size=4096" # Node.js options

# Development Environment
CI=true                              # Continuous Integration mode
DEBUG=webkit:*                      # Debug logging
```

#### Exit Codes

```bash
# Success
0 - Operation completed successfully

# Warnings
2 - Operation completed with warnings

# Errors
1 - General error
10 - Invalid command usage
11 - Configuration validation failed
12 - Dependency validation failed
13 - Environment validation failed
14 - Template not found
15 - Component not found
16 - Permission denied
17 - Network error
18 - File system error
```

#### Example Workflows

```bash
# Complete development workflow
webkit init my-project --template base --theme corporate
webkit component add navigation hero footer contact-form
webkit component add card --template minimal
webkit dev --open

# CI/CD pipeline
webkit health --json | jq '.overall == "healthy"' || exit 1
webkit build --force --optimize
webkit deploy production --dry-run

# Maintenance workflow
webkit health --detailed
webkit component update --all --dry-run
webkit deps update --latest
webkit format --write --check
```

---

<div align="center">

## 🎉 Thank You for Using WebKit CLI!

**WebKit CLI** - Modern web development with file-based configuration
*Inspired by shadcn/ui patterns* | *Version 1.0.0* | *Updated 2024*

[📚 Documentation](#-table-of-contents) • [🚀 Quick Start](#quick-start) • [🤝 Contributing](#contributing) • [🐛 Issues](https://github.com/your-org/mq-webkit/issues)

---

![Built with ❤️ using WebKit CLI](https://img.shields.io/badge/Built%20with%20%E2%9D%A4%EF%B8%8F-WebKit%20CLI-pink?style=for-the-badge)

</div>