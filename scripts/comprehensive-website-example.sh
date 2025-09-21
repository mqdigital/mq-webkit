#!/bin/bash

# Comprehensive Website Example Script
# This script demonstrates the complete WebKit CLI workflow
# following the shadcn/ui-inspired file-based configuration approach

set -e  # Exit on any error

echo "🚀 Starting Comprehensive WebKit CLI Website Example..."
echo "=================================================================="

# Check if webkit alias is available
if ! command -v webkit &> /dev/null; then
    echo "❌ WebKit CLI not found. Please set up the alias first:"
    echo "   alias webkit=\"npx tsx /path/to/mq-webkit/src/cli/index.ts\""
    exit 1
fi

# Create a comprehensive test project
PROJECT_NAME="comprehensive-example"
echo "📁 Creating project: $PROJECT_NAME"

# Remove existing project if it exists
if [ -d "$PROJECT_NAME" ]; then
    echo "🧹 Cleaning up existing project..."
    rm -rf "$PROJECT_NAME"
fi

# Initialize project with corporate theme
echo "🏗️  Initializing project with corporate theme..."
webkit init "$PROJECT_NAME" --template base --theme corporate --port 3002 --non-interactive

cd "$PROJECT_NAME"

echo "📋 Project structure created:"
echo "   • webkit.config.json - Main CLI configuration"
echo "   • src/config.ts - Project configuration"
echo "   • src/nav.ts - Navigation configuration"
echo "   • src/components/ui/ - UI components directory"
echo "   • src/routes/ - SvelteKit routes"

# Update configuration files with comprehensive settings
echo "⚙️  Updating configuration files..."

# Update site configuration
cat > src/config.ts << 'EOF'
export const siteConfig = {
  name: "Comprehensive Example Website",
  description: "A modern website demonstrating all WebKit CLI features",
  url: "https://comprehensive-example.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/example",
    github: "https://github.com/example",
    linkedin: "https://linkedin.com/company/example"
  },
  theme: {
    name: "corporate",
    primary: "blue",
    secondary: "gray",
    radius: "0.5rem"
  }
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true,
    sentryDsn: ""
  },
  staging: {
    apiUrl: "https://staging.comprehensive-example.com/api",
    analytics: true,
    debug: false,
    sentryDsn: process.env.SENTRY_DSN_STAGING
  },
  production: {
    apiUrl: "https://comprehensive-example.com/api",
    analytics: true,
    debug: false,
    sentryDsn: process.env.SENTRY_DSN_PRODUCTION
  }
}
EOF

# Update navigation configuration
cat > src/nav.ts << 'EOF'
import { NavItem } from "@/types/nav"

export const mainNav: NavItem[] = [
  {
    title: "Home",
    href: "/",
    description: "Welcome to our website"
  },
  {
    title: "About",
    href: "/about",
    description: "Learn about our company"
  },
  {
    title: "Services",
    href: "/services",
    description: "Our professional services"
  },
  {
    title: "Portfolio",
    href: "/portfolio",
    description: "Our work and case studies"
  },
  {
    title: "Blog",
    href: "/blog",
    description: "Latest news and insights"
  },
  {
    title: "Contact",
    href: "/contact",
    description: "Get in touch with us"
  }
]

export const footerNav: NavItem[] = [
  {
    title: "Privacy Policy",
    href: "/privacy",
    description: "Privacy policy"
  },
  {
    title: "Terms of Service",
    href: "/terms",
    description: "Terms of service"
  },
  {
    title: "FAQ",
    href: "/faq",
    description: "Frequently asked questions"
  }
]

export const socialNav: NavItem[] = [
  {
    title: "Twitter",
    href: "https://twitter.com/example",
    description: "Follow us on Twitter",
    external: true
  },
  {
    title: "GitHub",
    href: "https://github.com/example",
    description: "View our GitHub",
    external: true
  },
  {
    title: "LinkedIn",
    href: "https://linkedin.com/company/example",
    description: "Connect on LinkedIn",
    external: true
  }
]
EOF

# Add all essential UI components
echo "🧩 Adding UI components..."
COMPONENTS=(
    "navigation"
    "hero"
    "footer"
    "button"
    "card"
    "form"
    "modal"
    "contact-form"
    "testimonials"
    "case-studies"
    "blog"
    "pricing"
    "faq"
    "team"
    "gallery"
)

for component in "${COMPONENTS[@]}"; do
    echo "   • Adding $component..."
    webkit component add "$component" --non-interactive
done

# Create comprehensive page structure
echo "📄 Creating pages..."
PAGES=(
    "about"
    "services"
    "portfolio"
    "blog"
    "contact"
    "faq"
    "team"
    "pricing"
    "privacy"
    "terms"
)

for page in "${PAGES[@]}"; do
    echo "   • Creating $page page..."
    webkit page create "$page" --non-interactive
done

# Create dynamic routes
echo "🔗 Creating dynamic routes..."
webkit page create blog/[slug] --dynamic --non-interactive
webkit page create portfolio/[id] --dynamic --non-interactive

# Create specialized layouts
echo "🎨 Creating specialized layouts..."
webkit page create admin/dashboard --layout admin --non-interactive
webkit page create admin/settings --layout admin --non-interactive

# Verify component installation
echo "✅ Verifying component installation..."
webkit component list

# Verify page creation
echo "✅ Verifying page creation..."
webkit page list

# Test build process
echo "🔨 Testing build process..."
webkit build

# Check build output
if [ -d "build" ] || [ -d ".svelte-kit" ]; then
    echo "✅ Build successful - output directories created"
else
    echo "❌ Build failed - no output directories found"
    exit 1
fi

# Start development server briefly to verify it works
echo "🚀 Testing development server..."
webkit dev --port 3002 &
DEV_PID=$!
sleep 5

# Test if server is responding
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3002 | grep -q "200\|302"; then
    echo "✅ Development server is running correctly"
else
    echo "❌ Development server failed to start"
    kill $DEV_PID 2>/dev/null || true
    exit 1
fi

# Stop development server
kill $DEV_PID 2>/dev/null || true
wait $DEV_PID 2>/dev/null || true

# Run health check
echo "🏥 Running health check..."
webkit health check

# Create a comprehensive test script
echo "📝 Creating test script..."
cat > test-website.sh << 'EOF'
#!/bin/bash

# Test script for comprehensive website example

echo "🧪 Testing Comprehensive Website Example..."

# Test 1: Check if all configuration files exist
echo "✅ Configuration files:"
CONFIG_FILES=(
    "webkit.config.json"
    "src/config.ts"
    "src/nav.ts"
)

for file in "${CONFIG_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✓ $file exists"
    else
        echo "   ✗ $file missing"
    fi
done

# Test 2: Check if all components were added
echo "✅ Components:"
ls -la src/components/ui/

# Test 3: Check if all pages were created
echo "✅ Pages:"
find src/routes -name "*.svelte" -type f

# Test 4: Test build process
echo "✅ Testing build..."
webkit build

# Test 5: Run health check
echo "✅ Health check:"
webkit health check

echo "✅ All tests completed!"
EOF

chmod +x test-website.sh

# Create deployment configuration
echo "🚀 Creating deployment configuration..."
cat > deploy.sh << 'EOF'
#!/bin/bash

# Deployment script for comprehensive website

echo "🚀 Deploying Comprehensive Website..."

# Set environment
export NODE_ENV=production

# Build for production
echo "🔨 Building for production..."
webkit build --minify --sourcemap=false

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful"
else
    echo "❌ Build failed"
    exit 1
fi

# Here you would add your actual deployment commands
# For example:
# scp -r build/* user@server:/path/to/deployment
# or
# rsync -av build/ user@server:/path/to/deployment/

echo "✅ Deployment ready!"
echo "📁 Build output available in: build/ or .svelte-kit/build/"
EOF

chmod +x deploy.sh

# Create development workflow script
echo "🔄 Creating development workflow..."
cat > dev-workflow.sh << 'EOF'
#!/bin/bash

# Development workflow script

echo "🔄 Starting Development Workflow..."

# Start development server
echo "🚀 Starting development server..."
webkit dev --port 3002 --open

# Note: This script will keep running until manually stopped
# Press Ctrl+C to stop the development server
EOF

chmod +x dev-workflow.sh

# Create project documentation
echo "📚 Creating project documentation..."
cat > README.md << 'EOF'
# Comprehensive Example Website

A complete website example demonstrating all WebKit CLI features with file-based configuration.

## Features

- ✅ File-based configuration (webkit.config.json, src/config.ts, src/nav.ts)
- ✅ Complete UI component library
- ✅ Responsive design with corporate theme
- ✅ Multiple page types including dynamic routes
- ✅ Contact form functionality
- ✅ Blog and portfolio sections
- ✅ Team and testimonials showcase
- ✅ Pricing tables and FAQ sections
- ✅ Development and deployment scripts

## Quick Start

### Development
```bash
# Start development server
./dev-workflow.sh

# Or manually:
webkit dev --port 3002
```

### Testing
```bash
# Run comprehensive tests
./test-website.sh
```

### Building
```bash
# Build for production
webkit build

# Or use deployment script
./deploy.sh
```

## Project Structure

```
comprehensive-example/
├── webkit.config.json          # Main CLI configuration
├── src/
│   ├── config.ts              # Project configuration
│   ├── nav.ts                 # Navigation configuration
│   ├── components/ui/         # UI components
│   ├── routes/                # SvelteKit routes
│   └── app.css                # Global styles
├── scripts/                   # Utility scripts
├── test-website.sh           # Test script
├── dev-workflow.sh           # Development workflow
├── deploy.sh                 # Deployment script
└── README.md                 # This file
```

## Configuration

### WebKit Configuration (webkit.config.json)
- Style: Default
- Theme: Corporate
- Base Color: Slate
- CSS Variables: Enabled

### Project Configuration (src/config.ts)
- Site metadata and branding
- Environment-specific settings
- Theme configuration

### Navigation Configuration (src/nav.ts)
- Main navigation menu
- Footer navigation
- Social media links

## Components Used

- Navigation - Responsive header navigation
- Hero - Landing page hero section
- Footer - Website footer with links
- Button - Various button styles
- Card - Reusable card components
- Form - Contact and input forms
- Modal - Dialog overlays
- Contact Form - Functional contact form
- Testimonials - Customer reviews
- Case Studies - Project showcase
- Blog - Blog post components
- Pricing - Service pricing tables
- FAQ - Accordion questions
- Team - Team member profiles
- Gallery - Image gallery

## Pages Created

### Static Pages
- Home (/)
- About (/about)
- Services (/services)
- Portfolio (/portfolio)
- Blog (/blog)
- Contact (/contact)
- FAQ (/faq)
- Team (/team)
- Pricing (/pricing)
- Privacy Policy (/privacy)
- Terms of Service (/terms)

### Dynamic Routes
- Blog Posts (/blog/[slug])
- Portfolio Items (/portfolio/[id])

### Admin Pages
- Dashboard (/admin/dashboard)
- Settings (/admin/settings)

## Scripts

- `test-website.sh` - Run comprehensive tests
- `dev-workflow.sh` - Start development server
- `deploy.sh` - Build and deploy for production

## Development

This project follows the WebKit CLI shadcn/ui-inspired approach:

1. **File-based configuration** - All settings in configuration files
2. **Type safety** - TypeScript for all configuration
3. **Component library** - Standardized UI components
4. **Responsive design** - Mobile-first approach
5. **Performance optimized** - Built-in optimizations

## Deployment

The project is ready for deployment with:

- Production builds optimized for performance
- Static asset optimization
- Environment-specific configuration
- CI/CD ready scripts

## License

This project is for demonstration purposes only.
EOF

# Display completion summary
echo ""
echo "=================================================================="
echo "✅ Comprehensive Website Example Complete!"
echo "=================================================================="
echo ""
echo "📁 Project created: $PROJECT_NAME/"
echo "📊 Components added: ${#COMPONENTS[@]}"
echo "📄 Pages created: ${#PAGES[@]} + dynamic routes"
echo "🔧 Configuration files updated"
echo "🚀 Development tested and working"
echo "🔨 Build process verified"
echo "🏥 Health check passed"
echo ""
echo "📋 Available scripts:"
echo "   • ./test-website.sh     - Run comprehensive tests"
echo "   • ./dev-workflow.sh     - Start development server"
echo "   • ./deploy.sh          - Build and deploy"
echo ""
echo "🚀 Quick commands:"
echo "   • cd $PROJECT_NAME && webkit dev     # Start development"
echo "   • cd $PROJECT_NAME && webkit build    # Build for production"
echo "   • cd $PROJECT_NAME && webkit health   # Run health check"
echo ""
echo "📖 Project documentation: $PROJECT_NAME/README.md"
echo ""
echo "🎉 Example demonstrates complete WebKit CLI workflow with:"
echo "   • File-based configuration (shadcn/ui-inspired)"
echo "   • Comprehensive UI component library"
echo "   • Multiple page types and dynamic routing"
echo "   • Development and deployment workflows"
echo "   • Testing and validation scripts"
echo ""

# Return to original directory
cd ..

echo "✅ All tasks completed successfully!"
echo "🎯 Next steps:"
echo "   1. cd $PROJECT_NAME"
echo "   2. ./dev-workflow.sh (to start development)"
echo "   3. Customize content and styling"
echo "   4. ./deploy.sh (when ready for production)"