# WebKit Quickstart Guide

## Prerequisites

- Node.js 18+
- npm or yarn
- Git account for repository management
- Cloudflare account for deployment (optional)

## Installation

### Global Installation
```bash
npm install -g @webkit/cli
```

### Local Development
```bash
git clone https://github.com/your-org/webkit.git
cd webkit
npm install
npm link
```

## Creating Your First Project

### 1. Initialize a New Project
```bash
webkit init
```

Follow the interactive prompts:
- **Project name**: `my-client-site`
- **Template**: `modern` (or choose from available templates)
- **CMS**: Enable Payload CMS (recommended for content sites)
- **Analytics**: Enable Umami analytics
- **Deployment**: Cloudflare Workers

### 2. Navigate to Project Directory
```bash
cd my-client-site
```

### 3. Start Development Server
```bash
webkit dev
```

Your site is now running at `http://localhost:5173`

## Working with Templates

### List Available Templates
```bash
webkit template list
```

### Apply a Template to Existing Project
```bash
webkit template business --update-config
```

### Preview Templates
```bash
webkit template preview modern
```

## Managing Components

### Add Components to Your Project

#### Blog Component
```bash
webkit add blog
```

#### Contact Form
```bash
webkit add contact-form
```

#### Testimonials
```bash
webkit add testimonials
```

#### Case Studies
```bash
webkit add case-studies
```

### List Installed Components
```bash
webkit component list
```

### Update a Component
```bash
webkit component update blog
```

### Remove a Component
```bash
webkit component remove contact-form
```

## Configuration

### Project Configuration
Edit `webkit.config.json`:
```json
{
  "name": "my-client-site",
  "theme": {
    "primary": "blue",
    "secondary": "gray",
    "base": "light"
  },
  "cms": {
    "enabled": true,
    "collections": ["blog", "testimonials"]
  },
  "analytics": {
    "enabled": true,
    "provider": "umami"
  }
}
```

### Theme Customization
Edit `src/app.css`:
```css
:root {
  --wk-primary: #3b82f6;
  --wk-secondary: #6b7280;
  --wk-accent: #10b981;
}
```

## Development Workflow

### 1. Development
```bash
webkit dev
```
- Hot reload enabled
- TypeScript support
- Component development
- CMS admin panel at `/admin`

### 2. Testing
```bash
webkit test
```

### 3. Build
```bash
webkit build
```

### 4. Preview Build
```bash
webkit preview
```

## Deployment

### Cloudflare Workers (Recommended)
```bash
webkit deploy
```

### Manual Deployment
```bash
webkit build
# Upload dist/ folder to your hosting provider
```

### Environment Variables
Create `.env`:
```env
CLOUDFLARE_API_TOKEN=your_token
CLOUDFLARE_ACCOUNT_ID=your_account_id
DATABASE_URL=your_database_url
UMAMI_TRACKING_ID=your_tracking_id
```

## Working with CMS

### Access Admin Panel
Navigate to `/admin` in your development server

### Configure Collections
Edit `src/payload.config.ts`:
```typescript
export default buildConfig({
  collections: [
    BlogCollection,
    TestimonialCollection,
    CaseStudyCollection,
  ],
});
```

### Content Management
- Create blog posts
- Manage testimonials
- Add case studies
- Upload images and files

## Component Development

### Create Custom Component
```bash
webkit component create my-component
```

### Component Structure
```
src/
├── components/
│   ├── ui/
│   │   └── my-component.svelte
│   └── my-component/
│       ├── index.ts
│       └── types.ts
├── lib/
│   └── my-component/
│       ├── utils.ts
│       └── config.ts
```

### Component Configuration
Create `src/components/my-component/config.json`:
```json
{
  "name": "my-component",
  "version": "1.0.0",
  "category": "ui",
  "description": "My custom component",
  "dependencies": [],
  "configSchema": {
    "type": "object",
    "properties": {
      "title": {
        "type": "string",
        "default": "Hello World"
      }
    }
  }
}
```

## Performance Optimization

### Enable Image Optimization
```json
{
  "performance": {
    "optimizeImages": true,
    "enableCache": true,
    "minifyCss": true,
    "minifyJs": true
  }
}
```

### Lighthouse Scores
WebKit projects are optimized for:
- **Performance**: 90+
- **Accessibility**: 90+
- **Best Practices**: 90+
- **SEO**: 90+

Run Lighthouse audit:
```bash
webkit audit
```

## Theming and Branding

### Daisy UI Themes
Edit `tailwind.config.js`:
```javascript
module.exports = {
  daisyui: {
    themes: [
      'light',
      'dark',
      'corporate',
      'business'
    ]
  }
}
```

### Custom Themes
Create `src/themes/my-theme.js`:
```javascript
export default {
  primary: '#3b82f6',
  secondary: '#6b7280',
  accent: '#10b981',
  neutral: '#f3f4f6',
  'base-100': '#ffffff',
  '--rounded-box': '0.5rem',
}
```

## Analytics Integration

### Umami Analytics
```bash
webkit add analytics
```

Configure in `webkit.config.json`:
```json
{
  "analytics": {
    "enabled": true,
    "provider": "umami",
    "trackingId": "your-tracking-id",
    "selfHosted": false
  }
}
```

### Google Analytics
```json
{
  "analytics": {
    "enabled": true,
    "provider": "google",
    "trackingId": "GA-XXXXXXXXX"
  }
}
```

## Troubleshooting

### Common Issues

#### Build Errors
```bash
webkit clean
webkit install
webkit build
```

#### Component Conflicts
```bash
webkit component list
webkit component update --force
```

#### CMS Issues
```bash
webkit migrate
webkit seed
```

### Get Help
- Documentation: [docs.webkit.dev](https://docs.webkit.dev)
- Issues: [GitHub Issues](https://github.com/your-org/webkit/issues)
- Community: [Discord](https://discord.gg/webkit)

## Best Practices

### Performance
- Use CSS animations over JavaScript
- Optimize images before upload
- Enable caching
- Minimize bundle size

### Accessibility
- Use semantic HTML
- Provide alt text for images
- Ensure keyboard navigation
- Test with screen readers

### SEO
- Use proper meta tags
- Create sitemap.xml
- Generate RSS feeds
- Optimize page speed

### Code Quality
- Follow TypeScript best practices
- Write component tests
- Use consistent naming conventions
- Document your code

## Next Steps

1. **Explore Templates**: Try different templates for various use cases
2. **Build Components**: Create custom components for your needs
3. **Deploy to Production**: Use Cloudflare Workers for optimal performance
4. **Monitor Performance**: Use analytics to track user behavior
5. **Join Community**: Contribute to the WebKit ecosystem

## Resources

- [Official Documentation](https://docs.webkit.dev)
- [Component Library](https://components.webkit.dev)
- [Template Gallery](https://templates.webkit.dev)
- [Examples](https://examples.webkit.dev)