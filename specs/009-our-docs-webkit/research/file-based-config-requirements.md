# File-Based Configuration Requirements Documentation

## Overview
This document outlines the requirements and best practices for WebKit CLI's file-based configuration approach, inspired by shadcn/ui's successful patterns.

## Core Configuration Files

### 1. **webkit.config.json** (Primary Configuration)
**Purpose**: Main WebKit CLI configuration file that defines project settings and CLI behavior.

**Location**: Project root directory
**Schema**: `https://webkit.dev/schema.json`

**Required Structure**:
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
    "utils": "@/lib/utils"
  }
}
```

**Configuration Properties**:
- **`$schema`**: JSON Schema URL for validation and auto-completion
- **`style`**: UI style theme (`default`, `new-york`, etc.)
- **`rsc`**: React Server Components support (boolean)
- **`tsx`**: TypeScript JSX support (boolean)
- **`tailwind`**: Tailwind CSS configuration object
  - **`config`**: Path to Tailwind config file
  - **`css`**: Path to main CSS file
  - **`baseColor`**: Base color theme (`slate`, `zinc`, `neutral`, etc.)
  - **`cssVariables`**: Enable CSS variables for theming (boolean)
- **`aliases`**: Path alias mappings for imports
  - **`components`**: Alias for components directory
  - **`utils`**: Alias for utilities directory

**Optional Properties**:
```json
{
  "iconLibrary": "lucide",
  "registries": {
    "@webkit": "https://webkit.dev/r/{name}.json"
  },
  "theme": {
    "primary": "blue",
    "secondary": "gray"
  }
}
```

### 2. **src/config.ts** (Project Configuration)
**Purpose**: Type-safe project configuration for site metadata, environment settings, and application behavior.

**Location**: `src/config.ts`
**TypeScript Support**: Full TypeScript with interface definitions

**Required Structure**:
```typescript
export const siteConfig = {
  name: "My Website",
  description: "A modern website built with WebKit CLI",
  url: "https://mywebsite.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/mywebsite",
    github: "https://github.com/mywebsite"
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

**Configuration Properties**:
- **`siteConfig`**: Website metadata and branding
  - **`name`**: Website name (string)
  - **`description`**: Website description (string)
  - **`url`**: Website URL (string)
  - **`ogImage`**: Open Graph image path (string)
  - **`links`**: Social media and external links (object)
- **`envConfig`**: Environment-specific settings
  - **`development`**: Development environment settings
  - **`production`**: Production environment settings
  - **`apiUrl`**: API endpoint URL (string)
  - **`analytics`**: Analytics enabled (boolean)
  - **`debug`**: Debug mode (boolean)

### 3. **src/nav.ts** (Navigation Configuration)
**Purpose**: Define navigation structure and routing for the application.

**Location**: `src/nav.ts`
**Dependency**: Requires `@/types/nav` interface

**Required Structure**:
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
    title: "Contact",
    href: "/contact",
    description: "Contact us"
  }
]

export const sidebarNav: NavItem[] = [
  // Sidebar navigation items
]
```

**NavItem Interface**:
```typescript
interface NavItem {
  title: string;
  href: string;
  description?: string;
  icon?: string;
  children?: NavItem[];
  external?: boolean;
}
```

**Configuration Properties**:
- **`mainNav`**: Primary navigation menu items
- **`sidebarNav`**: Sidebar navigation menu items
- **`NavItem`**: Individual navigation item properties
  - **`title`**: Display text (string)
  - **`href`**: Link URL (string)
  - **`description`**: Accessibility description (string, optional)
  - **`icon`**: Icon identifier (string, optional)
  - **`children`**: Sub-navigation items (array, optional)
  - **`external`**: External link flag (boolean, optional)

## Configuration File Precedence

### Priority Order (Highest to Lowest)
1. **Environment Variables** - Runtime overrides
2. **src/config.ts** - Project-specific configuration
3. **webkit.config.json** - CLI and build configuration
4. **Default Values** - Fallback values

### Override Rules
- Environment variables take precedence over file-based configuration
- Project-specific settings override CLI defaults
- File-based configuration is merged with defaults

## Configuration Validation

### Schema Validation
- **webkit.config.json**: Validates against `https://webkit.dev/schema.json`
- **src/config.ts**: TypeScript compiler validation
- **src/nav.ts**: TypeScript interface validation

### Runtime Validation
```typescript
// Configuration validation example
const validateConfig = (config: any) => {
  if (!config.siteConfig?.name) {
    throw new Error('siteConfig.name is required');
  }
  if (!config.siteConfig?.url) {
    throw new Error('siteConfig.url is required');
  }
  return true;
};
```

## Configuration Management Best Practices

### 1. **Version Control**
- ✅ Commit all configuration files to version control
- ✅ Use environment-specific branches for different configs
- ❌ Don't commit environment-specific secrets or API keys

### 2. **Environment Management**
```typescript
// Environment-specific configuration loading
const loadConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  return {
    ...baseConfig,
    ...envConfig[env]
  };
};
```

### 3. **Type Safety**
- ✅ Use TypeScript interfaces for all configuration objects
- ✅ Provide default values for optional properties
- ✅ Use Zod or similar for runtime validation

### 4. **Configuration Organization**
- ✅ Separate concerns by configuration file
- ✅ Use logical grouping of related settings
- ✅ Provide clear documentation for each configuration option

## Configuration Examples

### Basic Website Configuration
```json
// webkit.config.json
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
    "utils": "@/lib/utils"
  }
}
```

```typescript
// src/config.ts
export const siteConfig = {
  name: "My Portfolio",
  description: "Personal portfolio website",
  url: "https://myportfolio.com",
  ogImage: "/og.jpg"
};

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false
  },
  production: {
    apiUrl: "https://myportfolio.com/api",
    analytics: true
  }
};
```

### E-commerce Website Configuration
```json
// webkit.config.json
{
  "$schema": "https://webkit.dev/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": false,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/app.css",
    "baseColor": "neutral",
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

```typescript
// src/config.ts
export const siteConfig = {
  name: "My Store",
  description: "E-commerce website selling products",
  url: "https://mystore.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/mystore",
    github: "https://github.com/mystore",
    support: "https://support.mystore.com"
  }
};

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    stripeKey: "pk_test_...",
    analytics: false
  },
  production: {
    apiUrl: "https://api.mystore.com",
    stripeKey: process.env.STRIPE_PUBLISHABLE_KEY,
    analytics: true
  }
};
```

## Configuration Migration Guide

### From Old CLI Configuration to File-Based

#### Step 1: Create webkit.config.json
```bash
# Generate basic configuration
webkit config show > webkit.config.json
```

#### Step 2: Migrate Settings
- Move theme settings to `webkit.config.json`
- Move build settings to `webkit.config.json`
- Move component settings to `webkit.config.json`

#### Step 3: Create src/config.ts
```typescript
// Create project configuration
export const siteConfig = {
  name: "My Website",
  description: "Migrated from CLI config"
};
```

#### Step 4: Update Navigation
```typescript
// Create navigation configuration
export const mainNav: NavItem[] = [
  // Define navigation structure
];
```

#### Step 5: Validate Configuration
```bash
# Validate all configuration files
webkit config validate
```

## Configuration Troubleshooting

### Common Issues

#### 1. Schema Validation Errors
```bash
# Check schema validation
npx ajv validate -s https://webkit.dev/schema.json -d webkit.config.json
```

#### 2. TypeScript Errors
```bash
# Check TypeScript compilation
npx tsc --noEmit src/config.ts
npx tsc --noEmit src/nav.ts
```

#### 3. Missing Configuration Files
```bash
# Show current configuration status
webkit config show
```

### Debug Commands
```bash
# Show all configuration files
webkit config show

# Validate configuration files
webkit config validate

# Check specific configuration value
webkit config show siteConfig.name
```

## Configuration Security

### Environment Variables
```typescript
// Use environment variables for sensitive data
export const envConfig = {
  production: {
    apiKey: process.env.API_KEY,
    databaseUrl: process.env.DATABASE_URL
  }
};
```

### Best Practices
- ✅ Use environment variables for sensitive data
- ✅ Don't commit secrets to version control
- ✅ Use `.env` files for local development
- ✅ Provide example configuration files

## Configuration Performance

### Optimization Tips
1. **Lazy Loading**: Load configuration only when needed
2. **Caching**: Cache configuration values in memory
3. **Validation**: Validate configuration at startup
4. **Hot Reload**: Support configuration reloading in development

### Example Implementation
```typescript
// Cached configuration loader
let cachedConfig: any = null;

export const getConfig = () => {
  if (!cachedConfig) {
    cachedConfig = loadConfig();
  }
  return cachedConfig;
};
```

## Conclusion

The file-based configuration approach provides:
- **Better maintainability** through declarative configuration
- **Type safety** with TypeScript interfaces
- **Version control friendly** settings management
- **Environment-specific** configuration support
- **Validation and debugging** capabilities

This approach aligns with modern development practices and provides a solid foundation for building maintainable web applications with WebKit CLI.