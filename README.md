# WebKit CLI

A powerful CLI-based toolkit for rapidly building and maintaining standardized, templated client websites with modern web technologies.

## Features

- 🚀 **Rapid Project Setup**: Initialize complete websites with `webkit init`
- 🎨 **Template System**: Choose from professional website templates
- 🔧 **Modular Components**: Add features with `webkit add blog`, `webkit add projects`, etc.
- 📱 **Mobile-First**: Responsive designs with perfect Lighthouse scores
- 🎯 **SEO-Optimized**: Built-in SEO best practices and sitemap generation
- ♿ **Accessible**: WCAG-compliant components and layouts
- 🌙 **Theming**: Complete theming system with light/dark mode support
- 📊 **Analytics**: Umami integration (self-hosted compatible)
- 🗄️ **CMS Integration**: Payload CMS for content management
- 🚀 **Deployment**: Cloudflare Workers + D1 + Terraform deployment

## Technology Stack

- **Framework**: SvelteKit 2.x with Svelte 5.x
- **Styling**: Tailwind CSS + Daisy UI
- **Language**: TypeScript 5.x
- **Package Manager**: Bun
- **CMS**: Payload CMS
- **Hosting**: Cloudflare Workers + D1
- **Deployment**: Terraform
- **Code Quality**: Ultracite for consistency

## Quick Start

```bash
# Install WebKit CLI globally
bun install -g @webkit/cli

# Initialize a new project
webkit init my-project

# Choose a template and follow the interactive setup

# Add modules as needed
webkit add blog
webkit add projects
webkit add testimonials

# Start development server
webkit dev

# Build for production
webkit build --production
```

## Available Commands

### Project Management
- `webkit init <project>` - Initialize new project
- `webkit add <module>` - Add functionality module
- `webkit remove <module>` - Remove module
- `webkit configure` - Configure project settings

### Content Creation
- `webkit create <type>` - Create new content (posts, pages, etc.)
- `webkit edit <type>` - Edit existing content
- `webkit list <type>` - List content items

### Development
- `webkit dev` - Start development server
- `webkit build` - Build project
- `webkit test` - Run tests
- `webkit deploy` - Deploy to production

### Templates & Themes
- `webkit template list` - List available templates
- `webkit template info <name>` - Get template details
- `webkit theme apply <name>` - Apply theme

### Utility Commands
- `webkit help` - Show help information
- `webkit version` - Show version info
- `webkit cleanup` - Clean up project files
- `webkit validate` - Validate project configuration

## Available Modules

- **blog**: Complete blog functionality with categories, tags, and RSS
- **projects**: Portfolio/project showcase
- **testimonials**: Client testimonials and reviews
- **case-studies**: Detailed case study presentations
- **contact**: Contact forms with email integration
- **analytics**: Umami analytics integration
- **seo**: Advanced SEO features and metadata

## Testing

WebKit CLI includes a comprehensive testing framework. Run tests with:

```bash
# Run all tests
bun test

# Run specific test categories
bun test --unit          # Unit tests
bun test --integration   # Integration tests
bun test --e2e           # End-to-end tests

# Run with coverage
bun test --coverage

# Run specific test files
bun test tests/framework/**/*.js
bun test tests/contract/**/*.js
bun test tests/integration/**/*.js
```

### Test Framework Features

- **Contract Testing**: API contract validation
- **Integration Testing**: Full CLI workflow testing
- **Performance Testing**: Benchmarking and optimization
- **Reporting**: HTML, JSON, and dashboard reports
- **Validation**: Comprehensive validation and certification

## Project Structure

```
my-project/
├── src/
│   ├── lib/
│   │   ├── components/     # Reusable UI components
│   │   ├── utils/          # Utility functions
│   │   └── server/        # Server-side code
│   ├── routes/            # SvelteKit routes
│   └── data/              # Data files and configuration
├── static/                # Static assets
├── tests/                 # Test files
├── webkit.config.js       # WebKit configuration
└── package.json          # Dependencies and scripts
```

## Configuration

Create a `webkit.config.js` file in your project root:

```javascript
export default {
  theme: 'modern',
  modules: ['blog', 'projects'],
  settings: {
    seo: {
      title: 'My Website',
      description: 'A modern website built with WebKit'
    },
    analytics: {
      umami: {
        enabled: true,
        websiteId: 'your-website-id'
      }
    }
  }
};
```

## Templates

Choose from professionally designed templates:

- **modern**: Clean, minimalist design
- **business**: Corporate/business website
- **portfolio**: Creative portfolio showcase
- **blog**: Content-focused blog design
- **ecommerce**: Online store template

## Deployment

WebKit CLI projects are ready for deployment to Cloudflare Workers:

```bash
# Configure deployment
webkit configure --deployment

# Deploy to production
webkit deploy

# Deploy with custom settings
webkit deploy --env staging --dry-run
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Join our community discussions