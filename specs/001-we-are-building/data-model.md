# Data Model

## Core Entities

### 1. WebKitProject
Represents a client website project created with WebKit.

**Fields**:
- `id`: string (UUID) - Unique project identifier
- `name`: string - Project name
- `description`: string - Project description
- `version`: string - WebKit version used
- `createdAt`: DateTime - Project creation timestamp
- `updatedAt`: DateTime - Last update timestamp
- `config`: ProjectConfig - Project configuration
- `components`: Component[] - Installed components
- `template`: TemplateRef - Used template reference
- `dependencies`: ProjectDependency[] - Project dependencies
- `codeQuality`: CodeQualityConfig - Code quality configuration

**Validation**:
- `name`: Required, min 3 chars, alphanumeric + hyphens
- `version`: Required, semantic version format
- `config`: Must pass schema validation

### 2. Component
Represents a reusable website feature (blog, contact form, etc.).

**Fields**:
- `id`: string (UUID) - Component identifier
- `name`: string - Component name (e.g., "blog", "contact-form")
- `version`: string - Component version
- `category`: ComponentCategory - Component category
- `description`: string - Component description
- `dependencies`: string[] - Required dependencies
- `files`: ComponentFile[] - Files included in component
- `configSchema`: JSONSchema - Configuration schema
- `installDate`: DateTime - Installation timestamp
- `lastUpdate`: DateTime - Last update timestamp
- `customizations`: Customization[] - User customizations

**Validation**:
- `name`: Required, lowercase, alphanumeric + hyphens
- `version`: Required, semantic version format
- `files`: At least one file required

### 3. Template
Represents a complete website structure with predefined pages and components.

**Fields**:
- `id`: string (UUID) - Template identifier
- `name`: string - Template name (e.g., "modern", "business")
- `version`: string - Template version
- `description`: string - Template description
- `pages`: Page[] - Included pages
- `components`: ComponentRef[] - Pre-installed components
- `config`: TemplateConfig - Template configuration
- `screenshot`: string - Template screenshot URL
- `previewUrl`: string - Live preview URL

**Validation**:
- `name`: Required, lowercase, alphanumeric + hyphens
- `pages`: At least homepage required
- `components`: Must include core components

### 4. ProjectConfig
Configuration for a WebKit project.

**Fields**:
- `theme`: ThemeConfig - Theme configuration
- `cms`: CMSConfig - CMS configuration
- `deployment`: DeploymentConfig - Deployment configuration
- `analytics`: AnalyticsConfig - Analytics configuration
- `performance`: PerformanceConfig - Performance settings
- `packageManager`: PackageManagerConfig - Package manager configuration

### 5. ThemeConfig
Theme configuration using Daisy UI.

**Fields**:
- `primary`: string - Primary color
- `secondary`: string - Secondary color
- `accent`: string - Accent color
- `base`: string - Base theme ("light" | "dark" | "auto")
- `radius`: string - Border radius
- `customColors`: Record<string, string> - Custom color definitions
- `fonts`: FontConfig - Font configuration

### 6. CMSConfig
Payload CMS configuration.

**Fields**:
- `enabled`: boolean - CMS enabled
- `collections`: CollectionConfig[] - Content collections
- `admin`: AdminConfig - Admin panel configuration
- `apiUrl`: string - API URL
- `database`: DatabaseConfig - Database configuration

## New Entities for Enhanced Features

### 7. ProjectDependency
Represents a dependency in a WebKit project.

**Fields**:
- `id`: string (UUID) - Dependency identifier
- `name`: string - Package name
- `version`: string - Current version
- `type`: DependencyType - Dependency type
- `source`: DependencySource - Where dependency came from
- `required`: boolean - Whether dependency is required
- `lastChecked`: DateTime - Last update check
- `updateAvailable`: boolean - New version available
- `vulnerabilities`: Vulnerability[] - Known security issues

**Validation**:
- `name`: Required, valid npm package name
- `version`: Required, semantic version format
- `type`: Required, must be valid dependency type

### 8. DependencyUpdate
Represents a dependency update operation.

**Fields**:
- `id`: string (UUID) - Update identifier
- `projectId`: string - Associated project
- `dependencies`: DependencyUpdateItem[] - Dependencies to update
- `status`: UpdateStatus - Update status
- `createdAt`: DateTime - Update creation timestamp
- `completedAt`: DateTime - Update completion timestamp
- `rollbackPoint`: string - Rollback commit hash
- `conflicts`: DependencyConflict[] - Conflicts encountered

### 9. CodeQualityConfig
Code quality configuration using ultracite.

**Fields**:
- `enabled`: boolean - Code quality checks enabled
- `formatter`: FormatterConfig - Code formatting rules
- `linter`: LinterConfig - Linting rules
- `preCommit`: PreCommitConfig - Pre-commit hooks
- `ciIntegration`: CIIntegrationConfig - CI/CD integration
- `repositoryScope`: string[] - Repository scope for consistency

### 10. FormatterConfig
Code formatter configuration.

**Fields**:
- `rules`: FormatterRule[] - Formatting rules
- `ignorePatterns`: string[] - Files to ignore
- `fileTypes`: string[] - File types to format
- `enforceOnCommit`: boolean - Enforce formatting on commit
- `autoFix`: boolean - Automatically fix issues

### 11. LinterConfig
Code linter configuration.

**Fields**:
- `rules`: LinterRule[] - Linting rules
- `severity`: SeverityLevel - Default severity level
- `ignorePatterns`: string[] - Files to ignore
- `fileTypes`: string[] - File types to lint
- `failOnError`: boolean - Fail build on errors

### 12. ComponentUpgrade
Represents a component upgrade operation.

**Fields**:
- `id`: string (UUID) - Upgrade identifier
- `componentId`: string - Component to upgrade
- `fromVersion`: string - Source version
- `toVersion`: string - Target version
- `status`: UpgradeStatus - Upgrade status
- `strategy`: UpgradeStrategy - Upgrade strategy
- `preservedCustomizations`: Customization[] - Preserved customizations
- `createdAt`: DateTime - Upgrade creation timestamp
- `completedAt`: DateTime - Upgrade completion timestamp

## Supporting Entities

### 13. ComponentFile
File included in a component.

**Fields**:
- `path`: string - File path relative to project root
- `content`: string - File content
- `type`: FileType - File type (component, page, style, config)
- `overwrite`: boolean - Whether to overwrite on update
- `immutable`: boolean - Whether file should remain untouched during upgrades

### 14. PackageManagerConfig
Package manager configuration for the project.

**Fields**:
- `type`: PackageManagerType - Package manager type (always "bun")
- `lockFile`: boolean - Whether to generate lock file
- `registry`: string - Package registry URL
- `scripts`: Record<string, string> - Custom scripts
- `devDependencies`: string[] - Development dependencies
- `installOptions`: PackageManagerOptions - Installation options

**Validation**:
- `type`: Required, must be "bun"
- `lockFile`: Required, default true

### 15. Vulnerability
Security vulnerability information.

**Fields**:
- `id`: string - Vulnerability identifier
- `severity`: SeverityLevel - Severity level
- `description`: string - Vulnerability description
- `affectedVersions`: string[] - Affected version ranges
- `fixedVersion`: string - Fixed version
- `cveId`: string - CVE identifier
- `publishedAt`: DateTime - Publication date

### 16. DependencyConflict
Dependency conflict information.

**Fields**:
- `package`: string - Package name
- `currentVersion`: string - Current version
- `requestedVersion`: string - Requested version
- `conflictingPackage`: string - Conflicting package
- `resolution`: ConflictResolution - Resolution strategy

### 17. DependencyUpdateItem
Individual dependency update item.

**Fields**:
- `name`: string - Package name
- `fromVersion`: string - Current version
- `toVersion`: string - Target version
- `type`: DependencyType - Dependency type
- `resolution`: UpdateResolution - Update resolution

### 18. FormatterRule
Code formatting rule.

**Fields**:
- `name`: string - Rule name
- `enabled`: boolean - Whether rule is enabled
- `config`: Record<string, any> - Rule configuration
- `severity`: SeverityLevel - Rule severity

### 19. LinterRule
Code linting rule.

**Fields**:
- `name`: string - Rule name
- `enabled`: boolean - Whether rule is enabled
- `config`: Record<string, any> - Rule configuration
- `severity`: SeverityLevel - Rule severity

### 20. Page
Website page definition.

**Fields**:
- `id`: string (UUID) - Page identifier
- `name`: string - Page name
- `path`: string - URL path
- `title`: string - Page title
- `description`: string - Page description
- `template`: string - Template file
- `components`: ComponentRef[] - Page components
- `meta`: PageMeta - Meta tags and SEO data

### 21. Customization
User customization applied to a component.

**Fields**:
- `id`: string (UUID) - Customization identifier
- `componentId`: string - Associated component
- `type`: CustomizationType - Customization type
- `path`: string - Customized file path
- `original`: string - Original content
- `modified`: string - Modified content
- `protected`: boolean - Whether to preserve during updates
- `upgradeStrategy`: UpgradeStrategy - How to handle during upgrades

## Enums and Types

### ComponentCategory
```typescript
enum ComponentCategory {
  CONTENT = 'content',
  UI = 'ui',
  UTILITY = 'utility',
  CMS = 'cms'
}
```

### FileType
```typescript
enum FileType {
  COMPONENT = 'component',
  PAGE = 'page',
  STYLE = 'style',
  CONFIG = 'config',
  SCRIPT = 'script'
}
```

### PackageManagerType
```typescript
enum PackageManagerType {
  BUN = 'bun'
}
```

### PackageManagerOptions
```typescript
interface PackageManagerOptions {
  production?: boolean;
  dev?: boolean;
  exact?: boolean;
  global?: boolean;
  force?: boolean;
  ignoreScripts?: boolean;
}
```

### CustomizationType
```typescript
enum CustomizationType {
  STYLING = 'styling',
  CONTENT = 'content',
  FUNCTIONALITY = 'functionality',
  CONFIGURATION = 'configuration'
}
```

### DependencyType
```typescript
enum DependencyType {
  PRODUCTION = 'production',
  DEVELOPMENT = 'development',
  PEER = 'peer',
  OPTIONAL = 'optional'
}
```

### DependencySource
```typescript
enum DependencySource {
  TEMPLATE = 'template',
  COMPONENT = 'component',
  USER = 'user',
  CLI = 'cli'
}
```

### UpdateStatus
```typescript
enum UpdateStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  ROLLED_BACK = 'rolled_back'
}
```

### UpgradeStatus
```typescript
enum UpgradeStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CONFLICTS = 'conflicts'
}
```

### UpgradeStrategy
```typescript
enum UpgradeStrategy {
  PRESERVE = 'preserve',
  MERGE = 'merge',
  OVERWRITE = 'overwrite',
  MANUAL = 'manual'
}
```

### SeverityLevel
```typescript
enum SeverityLevel {
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
  OFF = 'off'
}
```

### ConflictResolution
```typescript
enum ConflictResolution {
  SKIP = 'skip',
  FORCE = 'force',
  MANUAL = 'manual',
  ROLLBACK = 'rollback'
}
```

### UpdateResolution
```typescript
enum UpdateResolution {
  UPDATED = 'updated',
  SKIPPED = 'skipped',
  FAILED = 'failed',
  CONFLICT = 'conflict'
}
```

## Relationships

### Project Relationships
- `WebKitProject` has many `Component`
- `WebKitProject` has one `Template`
- `WebKitProject` has one `ProjectConfig`

### Component Relationships
- `Component` has many `ComponentFile`
- `Component` has many `Customization`

### Template Relationships
- `Template` has many `Page`
- `Template` has many `ComponentRef`

### Configuration Relationships
- `ProjectConfig` contains `ThemeConfig`, `CMSConfig`, `DeploymentConfig`, `AnalyticsConfig`, `PerformanceConfig`

## State Transitions

### Component Installation
1. **Available**: Component available for installation
2. **Installing**: Component being installed
3. **Installed**: Component successfully installed
4. **Updating**: Component being updated
5. **Error**: Installation/update failed

### Project Setup
1. **Initializing**: Project being created
2. **Configuring**: Dependencies being installed
3. **Templating**: Template being applied
4. **Ready**: Project ready for development

## Validation Rules

### Component Validation
- All required files must be present
- Dependencies must be available
- Configuration schema must be valid
- File paths must be unique within component

### Template Validation
- Must include at least homepage
- All referenced components must exist
- Configuration must be valid
- Page paths must be unique

### Project Validation
- Configuration must pass schema validation
- All component dependencies must be satisfied
- Template compatibility must be verified

## Data Storage

### Local Storage
- Project configuration: `webkit.config.json`
- Component registry: `webkit-components.json`
- Template cache: `webkit-templates/`

### Remote Storage
- Component registry: Central repository
- Template gallery: WebKit template service
- Version information: Package registry

## Migration Considerations

### Component Updates
- Version compatibility checking
- Customization preservation
- Dependency resolution
- Rollback mechanisms

### Project Migration
- Configuration format changes
- Component API changes
- Template updates
- Breaking change handling

## Performance Considerations

### Caching
- Component registry caching
- Template download caching
- Configuration validation caching
- Dependency resolution caching

### Optimization
- Lazy loading of components
- Incremental updates
- Parallel processing
- Memory-efficient operations