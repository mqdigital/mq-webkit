# Quickstart Guide: Webkit CLI

## Installation

### Prerequisites
- Node.js 18.x or higher
- Bun package manager (recommended) or npm
- Git

### Install Webkit CLI
```bash
# Using Bun (recommended)
bun add -g @webkit/cli

# Using npm
npm install -g @webkit/cli

# Verify installation
webkit --version
```

## Creating Your First Website

### 1. Initialize a New Project
```bash
# Create a new directory for your website
mkdir my-awesome-website
cd my-awesome-website

# Initialize the project
webkit init

# Follow the interactive prompts:
# - Project name: My Awesome Website
# - Description: A showcase of my work
# - Theme: Select a Daisy UI theme
# - Features: Choose which modules to install
```

### 2. Start Development
```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Open http://localhost:5173 in your browser
```

## Basic Project Structure

After initialization, your project will have this structure:

```
my-awesome-website/
├── src/
│   ├── lib/
│   │   ├── ui/
│   │   │   ├── components/     # Reusable UI components
│   │   │   └── sections/       # Page sections
│   │   └── utils/              # Utility functions
│   ├── data/
│   │   ├── config.ts           # Site configuration
│   │   ├── navigation.ts       # Navigation structure
│   │   ├── seo.ts              # SEO defaults
│   │   └── faq/                # FAQ data
│   └── routes/                 # SvelteKit routes
├── static/                     # Static assets
├── tests/                      # Test files
├── package.json
├── svelte.config.js
├── tailwind.config.js
└── tsconfig.json
```

## Adding Modules

### Blog Module
```bash
# Add blog functionality
webkit add blog

# This will add:
# - Blog routes and pages
# - Markdown processing
# - API endpoints for blog posts
# - Helper functions for filtering and searching
# - RSS feed generation
```

### Case Studies Module
```bash
# Add case studies functionality
webkit add case-studies

# This will add:
# - Case study pages and templates
# - API endpoints for case studies
# - Filtering and search capabilities
```

### Portfolio Projects Module
```bash
# Add project portfolio functionality
webkit add projects

# This will add:
# - Project showcase pages
# - Project filtering by technologies
# - GitHub integration capabilities
```

### Testimonials Module
```bash
# Add testimonials functionality
webkit add testimonials

# This will add:
# - Testimonial display components
# - Testimonial management
# - Approval workflow
```

## Managing Content

### Blog Posts
```bash
# Create a new blog post
webkit create post

# This will:
# - Create a new markdown file in src/content/blog/
# - Add frontmatter with metadata
# - Open the file in your editor
```

**Example blog post frontmatter:**
```markdown
---
title: "Getting Started with Webkit CLI"
slug: "getting-started-with-webkit-cli"
author: "John Doe"
publishedAt: "2024-01-15"
category: "tutorial"
tags: ["webkit", "cli", "sveltekit"]
featured: true
image: "/images/featured.jpg"
---

# Getting Started with Webkit CLI

This is the content of your blog post...
```

### Case Studies
```bash
# Create a new case study
webkit create case-study

# This will create a markdown file in src/content/case-studies/
```

### Projects
```bash
# Create a new project
webkit create project

# This will create a markdown file in src/content/projects/
```

### Testimonials
```bash
# Create a new testimonial
webkit create testimonial

# This will prompt for testimonial details and create a data file
```

## Configuration

### Site Configuration
Edit `src/data/config.ts`:
```typescript
export const config = {
  siteName: "My Awesome Website",
  siteDescription: "A showcase of my work and expertise",
  siteUrl: "https://myawesome.website",
  author: "John Doe",
  theme: {
    primaryColor: "#3b82f6",
    secondaryColor: "#10b981",
    fontFamily: "Inter",
    darkMode: true,
    daisyTheme: "business"
  }
}
```

### Navigation Configuration
Edit `src/data/navigation.ts`:
```typescript
export const navigation = {
  header: [
    { id: "home", label: "Home", href: "/", icon: "home" },
    { id: "blog", label: "Blog", href: "/blog", icon: "file-text" },
    {
      id: "services",
      label: "Services",
      href: "/services",
      icon: "briefcase",
      children: [
        { id: "web-design", label: "Web Design", href: "/services/web-design" },
        { id: "development", label: "Development", href: "/services/development" }
      ]
    },
    { id: "contact", label: "Contact", href: "/contact", icon: "mail" }
  ],
  footer: [
    { id: "privacy", label: "Privacy Policy", href: "/privacy" },
    { id: "terms", label: "Terms of Service", href: "/terms" }
  ]
}
```

### SEO Configuration
Edit `src/data/seo.ts`:
```typescript
export const seo = {
  title: "My Awesome Website",
  description: "A showcase of my work and expertise",
  keywords: ["web development", "design", "portfolio"],
  ogImage: "/images/og-image.jpg",
  twitterHandle: "@johndoe"
}
```

## Development Workflow

### 1. Making Changes
```bash
# Start development server
bun run dev

# The server will:
# - Auto-reload on file changes
# - Show hot module replacement (HMR) updates
# - Provide TypeScript errors in the browser
```

### 2. Building for Production
```bash
# Build the site
bun run build

# This will create an optimized build in the .svelte-kit/build directory
```

### 3. Previewing Production Build
```bash
# Preview the production build
bun run preview

# This will serve the built site on http://localhost:4173
```

## Testing

### Running Tests
```bash
# Run all tests
bun test

# Run specific test file
bun test src/lib/utils/blog.test.ts

# Run tests with coverage
bun test --coverage
```

### E2E Testing
```bash
# Install Playwright browsers
bunx playwright install

# Run E2E tests
bun test:e2e
```

## Deployment

### Building for Deployment
```bash
# Build the site
bun run build

# The built site is in .svelte-kit/build/
```

### Static Site Deployment
```bash
# Build as static site
bun run build:static

# Deploy to any static hosting service (Netlify, Vercel, etc.)
```

### Node.js Deployment
```bash
# Build for Node.js server
bun run build

# Deploy to any Node.js hosting service
```

## Customization

### Adding Custom UI Components
```bash
# Create a new component
webkit create component

# This will create a new component in src/lib/ui/components/
```

### Adding Custom Pages
```bash
# Create a new page
webkit create page

# This will create a new page in src/routes/
```

### Adding Custom Styles
```bash
# Create custom styles
webkit create styles

# This will create a new CSS file in src/styles/
```

## Updating the CLI

### Check for Updates
```bash
webkit check-updates
```

### Update CLI
```bash
# Update to latest version
bun update -g @webkit/cli

# Update project dependencies
webkit update-project
```

## Removing the CLI

### Complete Removal
```bash
# Remove CLI globally
bun remove -g @webkit/cli

# Remove CLI from project (preserves functionality)
webkit uninstall

# This will remove:
# - CLI-specific configuration files
# - Development dependencies
# - Build scripts
# - But preserves all generated functionality
```

## Troubleshooting

### Common Issues

#### Build Errors
```bash
# Clear build cache
rm -rf .svelte-kit
bun run build
```

#### Dependency Issues
```bash
# Reinstall dependencies
rm -rf node_modules
bun install
```

#### TypeScript Errors
```bash
# Check TypeScript configuration
bun run typecheck

# Fix TypeScript issues
bun run format
```

### Getting Help

```bash
# Show CLI help
webkit --help

# Show help for specific command
webkit init --help

# Check CLI version
webkit --version

# Report issues
webkit bug-report
```

## Next Steps

1. **Customize Your Theme**: Modify the Daisy UI theme in `tailwind.config.js`
2. **Add Your Content**: Create blog posts, case studies, and projects
3. **Configure Navigation**: Set up your site navigation structure
4. **Deploy Your Site**: Choose a hosting provider and deploy
5. **Explore Advanced Features**: Learn about advanced CLI capabilities

## Resources

- [Documentation](https://webkit.dev/docs)
- [API Reference](https://webkit.dev/api)
- [Community](https://github.com/webkit/cli/discussions)
- [Issues](https://github.com/webkit/cli/issues)