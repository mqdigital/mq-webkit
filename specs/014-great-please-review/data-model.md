# Data Model: Complete Consulting Website Scaffolding with WebKit CLI

**Feature**: `014-great-please-review` | **Date**: 2024-09-20

## Overview
This data model defines the entities and structure for a consulting website built using the WebKit CLI. Since this is a static website implementation, all data will be stored in configuration files rather than a database.

## Entity Definitions

### 1. SiteConfiguration
**Purpose**: Main website configuration and settings
**Source**: `src/config.ts`

```typescript
interface SiteConfiguration {
  name: string                    // Company name
  description: string             // Company description
  url: string                     // Website URL
  ogImage: string                 // Open Graph image path
  theme: {
    name: string                  // Theme name (e.g., "corporate")
    primary: string               // Primary color
    secondary: string             // Secondary color
    accent: string                // Accent color
    radius: string                // Border radius
  }
  seo: {
    title: string                 // Default page title
    description: string           // Meta description
    keywords: string[]            // SEO keywords
  }
  contact: {
    email: string                 // Contact email
    phone: string                 // Contact phone
    address: string               // Physical address
    social: {
      twitter?: string           // Twitter URL
      linkedin?: string          // LinkedIn URL
      github?: string            // GitHub URL
    }
  }
  features: {
    analytics: boolean           // Enable analytics
    newsletter: boolean          // Enable newsletter signup
    contactForm: boolean         // Enable contact form
  }
}
```

### 2. NavigationItem
**Purpose**: Navigation structure for header and footer
**Source**: `src/nav.ts`

```typescript
interface NavigationItem {
  title: string                  // Display title
  href: string                    // URL path
  description: string             // Screen reader description
  children?: NavigationItem[]     // Nested navigation items
  isActive?: boolean              // Current page state
  order: number                   // Display order
  section: 'header' | 'footer'    // Navigation section
}
```

### 3. Service
**Purpose**: Consulting services offered by the company
**Source**: `src/data/services.ts`

```typescript
interface Service {
  id: string                      // Unique identifier
  title: string                   // Service name
  description: string             // Service description
  longDescription: string         // Detailed description
  icon: string                    // Icon name or path
  features: string[]              // Key features
  process: string[]               // Service process steps
  pricing: {
    type: 'fixed' | 'hourly' | 'custom'
    amount?: number               // Price amount
    currency: string              // Currency code
    unit?: string                 // Unit (e.g., 'hour', 'project')
  }
  category: string                // Service category
  isActive: boolean               // Whether service is currently offered
  order: number                   // Display order
}
```

### 4. TeamMember
**Purpose**: Team member information
**Source**: `src/data/team.ts`

```typescript
interface TeamMember {
  id: string                      // Unique identifier
  name: string                    // Full name
  title: string                   // Job title
  bio: string                     // Professional biography
  photo: string                   // Photo path
  email: string                   // Contact email
  linkedin?: string              // LinkedIn profile
  twitter?: string               // Twitter profile
  expertise: string[]             // Areas of expertise
  department: string              // Department/team
  isLeadership: boolean           // Leadership team member
  order: number                   // Display order
}
```

### 5. CaseStudy
**Purpose**: Client success stories and case studies
**Source**: `src/data/case-studies.ts`

```typescript
interface CaseStudy {
  id: string                      // Unique identifier
  title: string                   // Case study title
  client: string                  // Client name
  industry: string                // Client industry
  challenge: string               // Client's challenge
  solution: string                // Provided solution
  results: string[]               // Achieved results
  services: string[]              // Services provided
  duration: string                // Project duration
  teamSize: number                // Team size
  images: {
    hero: string                  // Hero image path
    gallery: string[]            // Additional images
  }
  tags: string[]                  // Case study tags
  featured: boolean               // Featured case study
  publishedAt: string             // Publication date
  order: number                   // Display order
}
```

### 6. Testimonial
**Purpose**: Client testimonials and reviews
**Source**: `src/data/testimonials.ts`

```typescript
interface Testimonial {
  id: string                      // Unique identifier
  clientName: string              // Client name
  clientTitle: string             // Client job title
  clientCompany: string           // Client company
  content: string                 // Testimonial text
  rating: number                  // Rating (1-5)
  service: string                 // Service provided
  project: string                 // Project name
  videoUrl?: string              // Video testimonial URL
  featured: boolean               // Featured testimonial
  verified: boolean               // Verified testimonial
  order: number                   // Display order
}
```

### 7. BlogPost
**Purpose**: Blog articles and content
**Source**: `src/data/blog.ts`

```typescript
interface BlogPost {
  id: string                      // Unique identifier
  slug: string                    // URL slug
  title: string                   // Post title
  excerpt: string                 // Post excerpt
  content: string                 // Post content
  author: string                  // Author name
  authorId: string                // Author ID reference
  category: string                // Blog category
  tags: string[]                  // Post tags
  featuredImage: string           // Featured image path
  publishedAt: string             // Publication date
  updatedAt: string               // Last update date
  status: 'draft' | 'published' | 'archived'
  seo: {
    title: string                 // SEO title
    description: string           // Meta description
    keywords: string[]            // SEO keywords
  }
  readingTime: number             // Estimated reading time (minutes)
  views: number                   // View count
  order: number                   // Display order
}
```

### 8. PricingPlan
**Purpose**: Service pricing plans
**Source**: `src/data/pricing.ts`

```typescript
interface PricingPlan {
  id: string                      // Unique identifier
  name: string                    // Plan name
  description: string             // Plan description
  price: number                   // Monthly price
  currency: string                // Currency code
  period: 'monthly' | 'yearly'     // Billing period
  features: string[]              // Included features
  limits: {
    projects?: number            // Project limit
    users?: number               // User limit
    storage?: string             // Storage limit
    support: string               // Support level
  }
  popular: boolean                 // Popular plan indicator
  highlighted: boolean             // Highlighted plan
  order: number                   // Display order
}
```

### 9. FAQItem
**Purpose**: Frequently asked questions
**Source**: `src/data/faq.ts`

```typescript
interface FAQItem {
  id: string                      // Unique identifier
  question: string                // Question text
  answer: string                  // Answer text
  category: string                // FAQ category
  tags: string[]                  // FAQ tags
  order: number                   // Display order
  featured: boolean               // Featured FAQ
}
```

## Data Relationships

### Navigation Structure
```
SiteConfiguration
├── mainNav: NavigationItem[]
└── footerNav: NavigationItem[]
```

### Content Relationships
```
CaseStudy
├── services: Service[]
└── testimonials: Testimonial[]

BlogPost
└── author: TeamMember

TeamMember
├── expertise: Service[]
└── caseStudies: CaseStudy[]
```

## Validation Rules

### General Validation
- All IDs must be unique within their entity type
- All order fields must be positive integers
- All URLs must be valid paths or absolute URLs
- All email addresses must be valid format

### Content Validation
- All required fields must be non-empty strings
- Descriptions must be at least 10 characters
- All rating values must be between 1 and 5
- All date fields must be valid ISO 8601 format

### SEO Validation
- SEO titles must be 50-60 characters
- Meta descriptions must be 150-160 characters
- Keywords must be relevant to content
- All URLs must be SEO-friendly

## Data Storage Strategy

### File Structure
```
src/
├── config.ts                    # SiteConfiguration
├── nav.ts                       # NavigationItem[]
├── data/
│   ├── services.ts              # Service[]
│   ├── team.ts                  # TeamMember[]
│   ├── case-studies.ts          # CaseStudy[]
│   ├── testimonials.ts          # Testimonial[]
│   ├── blog.ts                  # BlogPost[]
│   ├── pricing.ts               # PricingPlan[]
│   └── faq.ts                   # FAQItem[]
└── types/
    ├── navigation.ts            # Navigation types
    ├── content.ts               # Content types
    └── seo.ts                   # SEO types
```

### Data Loading Strategy
```typescript
// Example data loading in SvelteKit
import { services } from '@/data/services'
import { teamMembers } from '@/data/team'

export async function load() {
  return {
    services,
    teamMembers
  }
}
```

## Static Data Generation
All data will be static and embedded in the application during build time. No runtime data fetching is required, ensuring fast loading and reliability.

## Security Considerations
- No sensitive data in configuration files
- All contact forms should use server-side validation
- No client-side secrets or API keys
- All user input must be sanitized and validated

## Performance Considerations
- Static data enables instant loading
- Data should be split into logical chunks
- Consider lazy loading for large content sets
- Use SvelteKit's built-in data loading optimization