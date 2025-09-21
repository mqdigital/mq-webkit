# Data Model: CLI Refactor and Documentation Overhaul

## Core Entities

### WebsiteProject
Represents a client website project created by the CLI.

**Fields**:
- `id: string` - Unique identifier
- `name: string` - Project name
- `description: string` - Project description
- `version: string` - Project version
- `createdAt: Date` - Creation timestamp
- `updatedAt: Date` - Last update timestamp
- `modules: Module[]` - Installed modules
- `config: ProjectConfig` - Project configuration

**Validation Rules**:
- `name` must be 3-50 characters, alphanumeric with hyphens
- `description` must be 10-500 characters
- `version` must follow semantic versioning

### Module
Represents a pluggable functionality module that can be added to websites.

**Fields**:
- `id: string` - Unique module identifier
- `name: string` - Display name
- `version: string` - Module version
- `description: string` - Module description
- `type: ModuleType` - Module type (blog, case-studies, projects, testimonials)
- `dependencies: string[]` - Required modules
- `config: ModuleConfig` - Module-specific configuration
- `templates: Template[]` - Module templates
- `apiEndpoints: ApiEndpoint[]` - Module API endpoints

**Validation Rules**:
- `id` must be lowercase alphanumeric with hyphens
- `name` must be 3-50 characters
- `version` must follow semantic versioning
- `type` must be one of predefined module types

### ModuleType
Enum defining supported module types.

**Values**:
- `blog` - Blog functionality with markdown support
- `case-studies` - Case study showcase functionality
- `projects` - Project portfolio functionality
- `testimonials` - Client testimonial functionality

### ProjectConfig
General project configuration.

**Fields**:
- `siteName: string` - Website name
- `siteDescription: string` - Website description
- `siteUrl: string` - Website URL
- `author: string` - Site author
- `theme: ThemeConfig` - Theme configuration
- `seo: SeoConfig` - SEO configuration
- `navigation: NavigationConfig` - Navigation configuration

### ThemeConfig
Theme and styling configuration.

**Fields**:
- `primaryColor: string` - Primary color hex code
- `secondaryColor: string` - Secondary color hex code
- `fontFamily: string` - Font family
- `darkMode: boolean` - Dark mode support enabled
- `daisyTheme: string` - Daisy UI theme name

### SeoConfig
SEO configuration.

**Fields**:
- `title: string` - Default title
- `description: string` - Default description
- `keywords: string[]` - Default keywords
- `ogImage: string` - Default OG image URL
- `twitterHandle: string` - Twitter handle

### NavigationConfig
Navigation structure configuration.

**Fields**:
- `header: NavigationItem[]` - Header navigation items
- `footer: NavigationItem[]` - Footer navigation items
- `mobile: NavigationItem[]` - Mobile navigation items

### NavigationItem
Single navigation item.

**Fields**:
- `id: string` - Unique identifier
- `label: string` - Display label
- `href: string` - Link URL
- `icon: string` - Icon name
- `children: NavigationItem[]` - Child items (for dropdowns/mega menus)
- `order: number` - Display order

### ModuleConfig
Module-specific configuration.

**Fields**:
- `enabled: boolean` - Whether module is enabled
- `settings: Record<string, any>` - Module-specific settings
- `customizations: Record<string, any>` - User customizations

## Content Entities

### BlogPost
Blog post entity.

**Fields**:
- `id: string` - Unique identifier
- `slug: string` - URL slug
- `title: string` - Post title
- `content: string` - Post content (markdown)
- `excerpt: string` - Post excerpt
- `author: string` - Author name
- `publishedAt: Date` - Publication date
- `updatedAt: Date` - Last update date
- `featured: boolean` - Whether post is featured
- `category: string` - Post category
- `tags: string[]` - Post tags
- `image: string` - Featured image URL
- `status: PostStatus` - Post status

### PostStatus
Enum defining post statuses.

**Values**:
- `draft` - Draft post
- `published` - Published post
- `archived` - Archived post

### CaseStudy
Case study entity.

**Fields**:
- `id: string` - Unique identifier
- `slug: string` - URL slug
- `title: string` - Case study title
- `client: string` - Client name
- `industry: string` - Industry
- `challenge: string` - Challenge description
- `solution: string` - Solution description
- `results: string` - Results description
- `technologies: string[]` - Technologies used
- `duration: string` - Project duration
- `image: string` - Featured image URL
- `featured: boolean` - Whether case study is featured
- `publishedAt: Date` - Publication date
- `status: PostStatus` - Publication status

### Project
Project entity.

**Fields**:
- `id: string` - Unique identifier
- `slug: string` - URL slug
- `title: string` - Project title
- `description: string` - Project description
- `technologies: string[]` - Technologies used
- `githubUrl: string` - GitHub repository URL
- `liveUrl: string` - Live demo URL
- `image: string` - Project image URL
- `featured: boolean` - Whether project is featured
- `completedAt: Date` - Completion date
- `status: ProjectStatus` - Project status

### ProjectStatus
Enum defining project statuses.

**Values**:
- `in-progress` - Project in progress
- `completed` - Project completed
- `on-hold` - Project on hold

### Testimonial
Testimonial entity.

**Fields**:
- `id: string` - Unique identifier
- `clientName: string` - Client name
- `clientCompany: string` - Client company
- `clientRole: string` - Client role
- `content: string` - Testimonial content
- `rating: number` - Rating (1-5)
- `featured: boolean` - Whether testimonial is featured
- `approved: boolean` - Whether testimonial is approved
- `createdAt: Date` - Creation date

### TeamMember
Team member entity.

**Fields**:
- `id: string` - Unique identifier
- `name: string` - Member name
- `role: string` - Member role
- `bio: string` - Member bio
- `photo: string` - Photo URL
- `email: string` - Email address
- `socials: SocialLinks` - Social media links
- `department: string` - Department
- `manager: string` - Manager ID
- `order: number` - Display order

### SocialLinks
Social media links.

**Fields**:
- `twitter: string` - Twitter URL
- `linkedin: string` - LinkedIn URL
- `github: string` - GitHub URL
- `website: string` - Website URL

### Service
Service entity.

**Fields**:
- `id: string` - Unique identifier
- `name: string` - Service name
- `description: string` - Service description
- `icon: string` - Icon name
- `featured: boolean` - Whether service is featured
- `order: number` - Display order
- `pricing: PricingInfo` - Pricing information

### PricingInfo
Pricing information.

**Fields**:
- `type: PricingType` - Pricing type
- `price: number` - Price amount
- `currency: string` - Currency code
- `interval: string` - Payment interval
- `features: string[]` - Included features

### PricingType
Enum defining pricing types.

**Values**:
- `fixed` - Fixed price
- `hourly` - Hourly rate
- `package` - Package pricing

### FAQItem
FAQ item entity.

**Fields**:
- `id: string` - Unique identifier
- `question: string` - Question text
- `answer: string` - Answer text
- `category: string` - FAQ category
- `order: number` - Display order

## API Entities

### ApiEndpoint
API endpoint definition.

**Fields**:
- `path: string` - Endpoint path
- `method: HttpMethod` - HTTP method
- `handler: string` - Handler function
- `schema: object` - Request/response schema
- `auth: boolean` - Authentication required

### HttpMethod
Enum defining HTTP methods.

**Values**:
- `GET` - GET method
- `POST` - POST method
- `PUT` - PUT method
- `DELETE` - DELETE method

### ApiRequest
API request structure.

**Fields**:
- `params: Record<string, any>` - URL parameters
- `query: Record<string, any>` - Query parameters
- `body: Record<string, any>` - Request body
- `headers: Record<string, string>` - Request headers

### ApiResponse
API response structure.

**Fields**:
- `data: any` - Response data
- `meta: ApiResponseMeta` - Response metadata
- `errors: ApiError[]` - Error information

### ApiResponseMeta
API response metadata.

**Fields**:
- `status: number` - HTTP status code
- `message: string` - Response message
- `timestamp: Date` - Response timestamp
- `pagination: PaginationInfo` - Pagination information

### PaginationInfo
Pagination information.

**Fields**:
- `page: number` - Current page
- `limit: number` - Items per page
- `total: number` - Total items
- `pages: number` - Total pages

### ApiError
API error information.

**Fields**:
- `code: string` - Error code
- `message: string` - Error message
- `details: Record<string, any>` - Error details

## Template Entities

### Template
Template definition.

**Fields**:
- `name: string` - Template name
- `type: string` - Template type
- `source: string` - Template source path
- `destination: string` - Destination path
- `variables: Record<string, any>` - Template variables
- `dependencies: string[]` - Required dependencies

## CLI Entities

### CliCommand
CLI command definition.

**Fields**:
- `name: string` - Command name
- `description: string` - Command description
- `handler: string` - Handler function
- `options: CliOption[]` - Command options
- `arguments: CliArgument[]` - Command arguments

### CliOption
CLI option definition.

**Fields**:
- `name: string` - Option name
- `description: string` - Option description
- `type: string` - Option type
- `required: boolean` - Whether option is required
- `default: any` - Default value

### CliArgument
CLI argument definition.

**Fields**:
- `name: string` - Argument name
- `description: string` - Argument description
- `type: string` - Argument type
- `required: boolean` - Whether argument is required

## Relationships

### Module Relationships
- `WebsiteProject` has many `Module`
- `Module` has many `Template`
- `Module` has many `ApiEndpoint`

### Content Relationships
- `BlogPost` belongs to `Module` (blog)
- `CaseStudy` belongs to `Module` (case-studies)
- `Project` belongs to `Module` (projects)
- `Testimonial` belongs to `Module` (testimonials)
- `TeamMember` belongs to `Department`
- `TeamMember` reports to `TeamMember` (manager)

### API Relationships
- `ApiEndpoint` belongs to `Module`
- `ApiRequest` used by `ApiEndpoint`
- `ApiResponse` returned by `ApiEndpoint`

### Template Relationships
- `Template` used by `Module`
- `Template` used by `CliCommand`

## State Transitions

### BlogPost State Transitions
- `draft` → `published` (when published)
- `published` → `draft` (when unpublished)
- `published` → `archived` (when archived)
- `archived` → `published` (when restored)

### Project State Transitions
- `in-progress` → `completed` (when completed)
- `completed` → `on-hold` (when put on hold)
- `on-hold` → `in-progress` (when resumed)

### Testimonial State Transitions
- `draft` → `approved` (when approved)
- `approved` → `draft` (when unapproved)

## Validation Constraints

### String Constraints
- `id`: 1-50 characters, alphanumeric with hyphens
- `name`: 3-50 characters
- `description`: 10-500 characters
- `slug`: 3-50 characters, lowercase alphanumeric with hyphens
- `email`: Valid email format
- `url`: Valid URL format

### Numeric Constraints
- `rating`: 1-5, integer
- `order`: 0-999, integer
- `price`: Must be positive number

### Date Constraints
- `createdAt`: Cannot be in the future
- `updatedAt`: Cannot be before `createdAt`
- `publishedAt`: Cannot be in the future for published items

### Array Constraints
- `tags`: Maximum 10 tags
- `technologies`: Maximum 10 technologies
- `features`: Maximum 20 features