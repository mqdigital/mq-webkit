# Quick Start Guide: Complete Consulting Website Scaffolding with WebKit CLI

**Feature**: `014-great-please-review` | **Date**: 2024-09-20

This guide demonstrates how to create a complete consulting website using only the WebKit CLI and configuration files.

## Prerequisites

- Node.js 18+ installed
- WebKit CLI installed and configured
- Basic familiarity with command line interface

## Step 1: Initialize Project

```bash
# Create a new consulting website project
webkit init consulting-website --template base --theme corporate

# Navigate to the project directory
cd consulting-website

# Verify project structure
ls -la
```

**Expected Output**:
```
consulting-website/
├── webkit.config.json
├── src/
│   ├── config.ts
│   ├── nav.ts
│   ├── app.css
│   ├── components/ui/
│   └── routes/
├── static/
└── package.json
```

## Step 2: Install Required Components

```bash
# Install all necessary components for a consulting website
webkit component add navigation hero footer contact-form testimonials case-studies pricing team faq blog card button

# Verify components are installed
ls -la src/components/ui/
```

**Expected Output**:
```
src/components/ui/
├── navigation/
├── hero/
├── footer/
├── contact-form/
├── testimonials/
├── case-studies/
├── pricing/
├── team/
├── faq/
├── blog/
├── card/
└── button/
```

## Step 3: Create Website Pages

```bash
# Create all standard consulting website pages
webkit page create about services case-studies team blog contact

# Verify pages are created
ls -la src/routes/
```

**Expected Output**:
```
src/routes/
├── about/
│   └── +page.svelte
├── services/
│   └── +page.svelte
├── case-studies/
│   └── +page.svelte
├── team/
│   └── +page.svelte
├── blog/
│   └── +page.svelte
├── contact/
│   └── +page.svelte
├── +page.svelte         # Homepage
└── +layout.svelte       # Root layout
```

## Step 4: Configure Website Settings

Edit `src/config.ts`:
```typescript
export const siteConfig = {
  name: "Consulting Pro",
  description: "Professional consulting services for businesses",
  url: "https://consulting-pro.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/consultingpro",
    linkedin: "https://linkedin.com/company/consultingpro"
  },
  theme: {
    name: "corporate",
    primary: "blue",
    secondary: "gray",
    accent: "teal",
    radius: "0.5rem"
  }
}
```

## Step 5: Configure Navigation

Edit `src/nav.ts`:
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
    description: "About our company"
  },
  {
    title: "Services",
    href: "/services",
    description: "Our consulting services"
  },
  {
    title: "Case Studies",
    href: "/case-studies",
    description: "Client success stories"
  },
  {
    title: "Team",
    href: "/team",
    description: "Meet our team"
  },
  {
    title: "Blog",
    href: "/blog",
    description: "Latest insights"
  },
  {
    title: "Contact",
    href: "/contact",
    description: "Get in touch"
  }
]

export const footerNav: NavItem[] = [
  {
    title: "Services",
    href: "/services",
    description: "Our services"
  },
  {
    title: "Case Studies",
    href: "/case-studies",
    description: "Success stories"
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
```

## Step 6: Create Content Data Files

Create `src/data/services.ts`:
```typescript
export const services = [
  {
    id: "strategy",
    title: "Business Strategy",
    description: "Strategic planning and business transformation",
    features: ["Market Analysis", "Competitive Research", "Growth Planning"],
    pricing: { type: "custom" }
  },
  {
    id: "digital",
    title: "Digital Transformation",
    description: "Modernize your business with technology",
    features: ["Process Automation", "System Integration", "Cloud Migration"],
    pricing: { type: "hourly", amount: 150, currency: "USD", unit: "hour" }
  }
]
```

## Step 7: Update Homepage

Edit `src/routes/+page.svelte`:
```svelte
<script>
  import { Navigation, Hero, Footer } from '@/components/ui'
  import { siteConfig } from '@/config'
  import { services } from '@/data/services'
</script>

<Navigation />
<Hero
  title={siteConfig.name}
  description={siteConfig.description}
  callToAction="Get Started"
  callToActionLink="/contact"
/>
<main>
  <section>
    <h2>Our Services</h2>
    <div class="services-grid">
      {#each services as service}
        <div class="service-card">
          <h3>{service.title}</h3>
          <p>{service.description}</p>
        </div>
      {/each}
    </div>
  </section>
</main>
<Footer />
```

## Step 8: Start Development Server

```bash
# Start the development server
webkit dev --open

# The website should open in your browser at http://localhost:3000
```

## Step 9: Test Website Functionality

### Test Navigation
1. Click each navigation link in the header
2. Verify all pages load correctly
3. Test mobile responsiveness

### Test Contact Form
1. Navigate to the Contact page
2. Fill out the contact form
3. Verify form validation works

### Test Theme
1. Verify corporate theme is applied
2. Check color scheme and typography
3. Test on different screen sizes

## Step 10: Build for Production

```bash
# Build the website for production
webkit build

# Preview the production build
webkit preview

# The optimized website is ready for deployment
```

## Troubleshooting

### Common Issues

**Issue**: Components not loading
```bash
# Reinstall components
webkit component add navigation hero footer --force
```

**Issue**: Navigation not working
```bash
# Validate navigation configuration
webkit config validate
```

**Issue**: Build errors
```bash
# Clean build
webkit clean --all
webkit build
```

### Getting Help

```bash
# Check WebKit CLI version
webkit --version

# Get help with commands
webkit --help

# Check project health
webkit health check
```

## Next Steps

1. **Customize Content**: Add your company's specific content to all pages
2. **Add Images**: Update placeholder images with actual company assets
3. **Configure SEO**: Update meta tags and descriptions for better search ranking
4. **Deploy**: Upload the built website to your hosting provider
5. **Monitor**: Set up analytics and monitoring for your website

## CLI Commands Reference

```bash
# Essential commands used in this guide
webkit init [project] --template [template] --theme [theme]
webkit component add [component1] [component2] ...
webkit page create [page1] [page2] ...
webkit dev --open
webkit build
webkit preview
webkit health check
```

## Expected Final Structure

```
consulting-website/
├── webkit.config.json
├── src/
│   ├── config.ts              # Site configuration
│   ├── nav.ts                 # Navigation structure
│   ├── app.css                # Global styles
│   ├── components/ui/         # All components
│   ├── routes/                # All pages
│   ├── data/                  # Content data
│   └── types/                 # TypeScript types
├── static/                    # Static assets
├── package.json
└── build/                     # Production build
```

This complete website scaffold provides a professional consulting website presence using only the WebKit CLI and configuration files, without any custom code required.