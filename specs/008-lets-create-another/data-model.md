# Data Model: Marketing Business Website CLI Testing

## Core Entities

### MarketingWebsite
**Represents**: The complete website project created via CLI commands

**Attributes**:
- **name**: string (required) - Website/project name
- **template**: string (required) - Template type used (marketing, base, etc.)
- **theme**: string (required) - Selected theme for styling
- **port**: number - Development server port
- **createdAt**: timestamp - Project creation timestamp
- **updatedAt**: timestamp - Last modification timestamp
- **status**: enum (active, archived, draft) - Current project status

**Relationships**:
- Has many: Page, Component, Configuration
- Belongs to: User (implicit via CLI user)

### Page
**Represents**: Individual pages within the marketing website

**Attributes**:
- **id**: string (unique identifier)
- **name**: string (required) - Page name (e.g., "home", "about", "contact")
- **title**: string - Page title for SEO
- **description**: string - Page description for SEO
- **route**: string (required) - URL route path
- **template**: string - Page template/layout
- **status**: enum (published, draft, archived) - Publication status
- **createdAt**: timestamp - Page creation timestamp
- **updatedAt**: timestamp - Last modification timestamp

**Relationships**:
- Belongs to: MarketingWebsite
- Has many: Component, Content

### Component
**Represents**: Reusable UI components added via CLI commands

**Attributes**:
- **id**: string (unique identifier)
- **name**: string (required) - Component name (e.g., "ContactForm", "Testimonials")
- **type**: enum (form, display, layout, navigation) - Component category
- **version**: string - Component version
- **config**: object - Component-specific configuration
- **isInstalled**: boolean - Installation status
- **installDate**: timestamp - When component was installed
- **lastUpdated**: timestamp - Last update timestamp

**Relationships**:
- Belongs to: MarketingWebsite
- Used in: Page (many-to-many)

### Configuration
**Represents**: Website and CLI configuration settings

**Attributes**:
- **id**: string (unique identifier)
- **key**: string (required) - Configuration key
- **value**: any (required) - Configuration value
- **type**: enum (string, number, boolean, object) - Value type
- **category**: enum (cli, website, theme, components) - Configuration category
- **isDefault**: boolean - Whether this is a default value
- **description**: string - Human-readable description

**Relationships**:
- Belongs to: MarketingWebsite

### Content
**Represents**: Page content and marketing materials

**Attributes**:
- **id**: string (unique identifier)
- **pageId**: string (foreign key to Page)
- **type**: enum (text, image, video, form, testimonial) - Content type
- **title**: string - Content title/headline
- **body**: string - Main content text
- **metadata**: object - Additional content metadata
- **order**: number - Display order on page
- **isVisible**: boolean - Content visibility status

**Relationships**:
- Belongs to: Page

### CLICommand
**Represents**: CLI commands executed during the process

**Attributes**:
- **id**: string (unique identifier)
- **command**: string (required) - Command name (e.g., "init", "component add")
- **args**: array - Command arguments
- **options**: object - Command options
- **executionTime**: number - Time taken to execute (ms)
- **status**: enum (success, failed, timeout) - Execution status
- **output**: string - Command output
- **error**: string - Error message if failed
- **timestamp**: timestamp - When command was executed

**Relationships**:
- Associated with: MarketingWebsite (via project context)

### EnhancementOpportunity
**Represents**: Identified CLI improvements and enhancements

**Attributes**:
- **id**: string (unique identifier)
- **title**: string (required) - Enhancement title
- **description**: string - Detailed description of the enhancement
- **category**: enum (feature, bugfix, performance, usability) - Enhancement type
- **priority**: enum (low, medium, high, critical) - Implementation priority
- **impact**: enum (low, medium, high) - Impact on user experience
- **effort**: enum (low, medium, high) - Implementation effort
- **status**: enum (identified, validated, planned, implemented) - Current status
- **identifiedAt**: timestamp - When enhancement was identified

**Relationships**:
- Associated with: CLICommand, MarketingWebsite

## Data Relationships

### Primary Key Relationships
```
MarketingWebsite (1) → (N) Page
MarketingWebsite (1) → (N) Component
MarketingWebsite (1) → (N) Configuration
Page (1) → (N) Content
Page (N) ↔ (M) Component (through join table)
```

### Data Flow
1. **CLI Command Execution** → Creates/Updates MarketingWebsite
2. **MarketingWebsite** → Contains Pages and Components
3. **Pages** → Hold Content and reference Components
4. **Components** → Provide reusable functionality
5. **Configuration** → Drives behavior across all entities
6. **Enhancement Opportunities** → Identified throughout the process

## Validation Rules

### MarketingWebsite
- Name must be alphanumeric with hyphens (no spaces)
- Template must be valid (base, marketing, minimal, full)
- Theme must be available in theme registry
- Port must be between 1-65535

### Page
- Name must be unique within website
- Route must be unique within website
- Route must start with '/'
- Title and description required for published pages

### Component
- Name must be valid component type
- Type must match component registry
- Version must be compatible with CLI version

### Configuration
- Key must be unique within category
- Value must match type specification
- Default configurations cannot be deleted

## Usage Patterns

### Website Creation Flow
1. Execute `webkit init` → Create MarketingWebsite
2. Add pages → Create Page records
3. Add components → Create Component records
4. Configure → Create/Update Configuration records
5. Add content → Create Content records

### Enhancement Discovery
1. Execute CLI commands → Log CLICommand records
2. Analyze command results → Identify issues/opportunities
3. Create EnhancementOpportunity records
4. Categorize and prioritize enhancements

## Security Considerations

- CLI commands should be executed with appropriate permissions
- Configuration files should be validated before application
- Component installation should verify package integrity
- User input should be sanitized before processing