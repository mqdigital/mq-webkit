# Webkit CLI - Claude Code Context

## Recent Changes
- 2025-09-21: Added codebase cleanup tool (Feature 016) - Safe file analysis and removal system
- 2025-09-21: Implemented cleanup API with backup/rollback functionality
- 2025-09-21: Added reference checking and validation system
- 2024-09-21: Started CLI refactor and documentation overhaul (Feature 015)
- 2024-09-21: Added comprehensive data model for all entities
- 2024-09-21: Designed API contracts for all modules
- 2024-09-21: Created detailed quickstart guide

## Project Overview
The Webkit CLI is a streamlined system for scaffolding and maintaining consistent, modular client websites. It uses modern web technologies to provide a rapid development experience.

## Technology Stack
- **CLI Framework**: Commander.js with Inquirer for interactive prompts
- **Web Framework**: SvelteKit 2.x with Svelte 5.x
- **Styling**: Tailwind CSS with Daisy UI component library
- **Language**: TypeScript 5.x
- **Package Manager**: Bun (recommended) or npm
- **Testing**: Vitest for unit tests, Playwright for E2E tests
- **Markdown Processing**: mdsvex for SvelteKit

## Key Features
- **Modular Architecture**: Pluggable modules (blog, case studies, projects, testimonials)
- **Standardized Structure**: Consistent file organization across projects
- **API Endpoints**: RESTful APIs for all content types
- **RSS Feeds**: Automatic RSS feed generation
- **Theme System**: Daisy UI with light/dark mode support
- **CLI Commands**: Comprehensive CLI for all operations
- **Documentation**: Simple, maintainable documentation structure

## Project Structure
```
src/
├── cli/                 # CLI command implementations
├── templates/           # Website templates and scaffolding
├── utils/               # Utility functions
├── modules/             # Pluggable modules (blog, case studies, etc.)
└── types/               # TypeScript type definitions

tests/
├── unit/
├── integration/
└── e2e/
```

## Generated Website Structure
```
src/
├── lib/
│   ├── ui/
│   │   ├── components/     # Reusable UI components
│   │   └── sections/       # Page sections/ layouts
│   └── utils/              # Utility functions
├── data/
│   ├── navigation.ts       # Navigation structure
│   ├── config.ts           # General configuration
│   ├── seo.ts              # SEO defaults
│   └── faq/                # FAQ data files
└── routes/                 # SvelteKit routes
```

## Core Commands
- `webkit init` - Initialize a new website project
- `webkit add <module>` - Add a functionality module
- `webkit remove <module>` - Remove a module
- `webkit create <type>` - Create new content
- `webkit build` - Build the website
- `webkit dev` - Start development server
- `webkit uninstall` - Remove CLI from project

## Cleanup Commands (Feature 016)
- `webkit cleanup analyze` - Analyze codebase for cleanup candidates
- `webkit cleanup validate` - Validate safety of removal candidates
- `webkit cleanup execute` - Execute cleanup operations safely
- `webkit cleanup rollback` - Rollback cleanup operations if needed
- `webkit cleanup list-sessions` - List cleanup sessions
- `webkit cleanup session-details` - View session details

## Modules Available
- **Blog**: Complete blog functionality with markdown support
- **Case Studies**: Showcase client work and success stories
- **Projects**: Portfolio project showcase
- **Testimonials**: Client testimonials and reviews

## Data Organization
All non-markdown data is stored in `src/data/`:
- `navigation.ts` - Navigation structure with mega menu support
- `config.ts` - Site configuration and theme settings
- `seo.ts` - SEO defaults and metadata
- `faq/` - FAQ data by category (general, services, contact)
- `team.ts` - Team member information with hierarchy
- `services.ts` - Service offerings with pricing
- `socials.ts` - Social media links and icons

## API Patterns
All APIs follow RESTful conventions:
- `GET /api/v1/{resource}` - List resources with filtering
- `GET /api/v1/{resource}/{id}` - Get specific resource
- `POST /api/v1/{resource}` - Create new resource
- `PUT /api/v1/{resource}/{id}` - Update resource
- `DELETE /api/v1/{resource}/{id}` - Delete resource

## Helper Functions
Common helper functions available:
- `getFeaturedContent()` - Get featured items by type
- `getRecentContent()` - Get recent items by category
- `searchContent()` - Global search functionality
- `getByCategory()` - Filter content by category
- `generateRSS()` - RSS feed generation

## Development Commands
```bash
bun install        # Install dependencies
bun run dev        # Start development server
bun run build      # Build for production
bun run test       # Run tests
bun run typecheck  # Check TypeScript types
```

## Important Files
- `svelte.config.js` - SvelteKit configuration
- `tailwind.config.js` - Tailwind CSS and Daisy UI config
- `tsconfig.json` - TypeScript configuration
- `package.json` - Project dependencies and scripts

## CLI Philosophy
- **Drop-in**: Can be installed, used, and removed without traces
- **Non-intrusive**: Doesn't change how websites work
- **Standard-based**: Follows SvelteKit and web standards
- **Modular**: Functionality can be added/removed as needed
- **Maintainable**: Clean separation of concerns

## Testing Approach
- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test API endpoints and data flow
- **E2E Tests**: Test complete user workflows
- **Contract Tests**: Test API contracts and schemas

## Current Status
- Feature specification complete (015-lets-refactor-the)
- Implementation plan in progress
- Ready for task generation and implementation
- All major design decisions made
- Data model and API contracts defined

## Next Steps
1. Generate implementation tasks
2. Implement CLI commands
3. Create module templates
4. Build API endpoints
5. Write comprehensive tests
6. Create documentation
7. Validate end-to-end workflows