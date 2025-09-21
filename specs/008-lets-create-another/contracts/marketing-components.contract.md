# Contract: Marketing Components

## Overview
This contract defines the expected behavior and interface for marketing-specific components that should be available through the WebKit CLI.

## Component Specifications

### 1. Contact Form Component

**Component Name**: `contact-form`

**Purpose**: Capture leads and customer inquiries

**Required Props**:
- `title` (string): Form headline
- `description` (string): Form description
- `submitButtonText` (string): Submit button text

**Optional Props**:
- `fields` (array): Custom form fields
- `successMessage` (string): Success confirmation message
- `errorMessage` (string): Error display message
- `recaptchaEnabled` (boolean): Enable reCAPTCHA protection

**Data Handling**:
- Validates form inputs
- Sends data to configured endpoint
- Stores submissions locally for backup
- Provides success/error feedback

**Validation Rules**:
- Email format validation
- Required field validation
- Character limits on text fields
- Phone number format validation

**Styling**:
- Responsive layout
- Daisy UI styling
- Custom CSS support
- Theme integration

### 2. Testimonials Component

**Component Name**: `testimonials`

**Purpose**: Display customer testimonials and reviews

**Required Props**:
- `title` (string): Section title
- `testimonials` (array): Array of testimonial objects

**Testimonial Object Structure**:
```typescript
interface Testimonial {
  id: string;
  customerName: string;
  customerTitle: string;
  company: string;
  content: string;
  rating: number; // 1-5
  avatar?: string;
  date: string;
}
```

**Optional Props**:
- `layout` (string): Layout style (grid, carousel, list)
- `showRating` (boolean): Display star ratings
- `maxItems` (number): Maximum testimonials to display
- `sortBy` (string): Sort criteria (date, rating, random)

**Behavior**:
- Responsive grid/carousel layout
- Pagination for large datasets
- Filtering and sorting capabilities
- Click-to-expand for long content

### 3. Services Component

**Component Name**: `services`

**Purpose**: Display marketing services offered

**Required Props**:
- `title` (string): Section title
- `services` (array): Array of service objects

**Service Object Structure**:
```typescript
interface Service {
  id: string;
  name: string;
  description: string;
  price?: string;
  duration?: string;
  features: string[];
  category: string;
  featured: boolean;
}
```

**Optional Props**:
- `layout` (string): Layout style (cards, list, grid)
- `filterByCategory` (boolean): Enable category filtering
- `showPricing` (boolean): Display pricing information
- `featuredOnly` (boolean): Show only featured services

**Behavior**:
- Category-based filtering
- Hover effects and animations
- Modal popups for detailed information
- Call-to-action integration

### 4. Portfolio Component

**Component Name**: `portfolio`

**Purpose**: Showcase marketing projects and case studies

**Required Props**:
- `title` (string): Section title
- `projects` (array): Array of project objects

**Project Object Structure**:
```typescript
interface Project {
  id: string;
  title: string;
  description: string;
  client: string;
  industry: string;
  technologies: string[];
  results: {
    metric: string;
    value: string;
    improvement: string;
  }[];
  images: string[];
  url?: string;
  featured: boolean;
}
```

**Optional Props**:
- `layout` (string): Layout style (grid, masonry, carousel)
- `filterByIndustry` (boolean): Enable industry filtering
- `showResults` (boolean): Display project results
- `lightboxEnabled` (boolean): Enable image lightbox

**Behavior**:
- Filtering and search capabilities
- Lightbox for image galleries
- Detailed project modals
- Results visualization

### 5. Newsletter Signup Component

**Component Name**: `newsletter-signup`

**Purpose**: Capture email newsletter subscriptions

**Required Props**:
- `title` (string): Signup form title
- `description` (string): Description of newsletter benefits

**Optional Props**:
- `placeholder` (string): Email input placeholder
- `submitButtonText` (string): Submit button text
- `successMessage` (string): Confirmation message
- `requireName` (boolean): Collect name along with email
- `privacyPolicy` (string): Privacy policy URL

**Data Handling**:
- Email validation
- Integration with email service providers
- Double opt-in support
- Subscription confirmation

**Validation**:
- Email format validation
- Duplicate subscription prevention
- Bot protection (reCAPTCHA)
- GDPR compliance support

### 6. Call-to-Action Component

**Component Name**: `call-to-action`

**Purpose**: Prominent call-to-action sections

**Required Props**:
- `title` (string): CTA headline
- `description` (string): Supporting text
- `buttonText` (string): Button text
- `buttonLink` (string): Destination URL

**Optional Props**:
- `style` (string): Visual style (primary, secondary, outline)
- `size` (string): Size variant (small, medium, large)
- `alignment` (string): Text alignment (left, center, right)
- `backgroundColor` (string): Custom background color

**Behavior**:
- Click tracking and analytics
- A/B testing support
- Responsive styling
- Hover effects

### 7. Hero Section Component

**Component Name**: `hero`

**Purpose**: Main landing page hero section

**Required Props**:
- `title` (string): Main headline
- `description` (string): Supporting text

**Optional Props**:
- `backgroundImage` (string): Hero background image
- `primaryButton` (object): Primary CTA button
- `secondaryButton` (object): Secondary CTA button
- `videoUrl` (string): Background video URL
- `overlayOpacity` (number): Background overlay opacity

**Behavior**:
- Parallax scrolling effects
- Video background support
- Responsive text sizing
- Scroll indicator

### 8. Stats Component

**Component Name**: `stats`

**Purpose**: Display business statistics and metrics

**Required Props**:
- `stats` (array): Array of statistic objects

**Stat Object Structure**:
```typescript
interface Stat {
  id: string;
  label: string;
  value: string;
  description: string;
  icon?: string;
  trend?: {
    direction: 'up' | 'down' | 'stable';
    value: string;
  };
}
```

**Optional Props**:
- `layout` (string): Layout style (grid, list, counter)
- `animationEnabled` (boolean): Animate numbers on scroll
- `showTrends` (boolean): Display trend indicators

**Behavior**:
- Animated counters
- Trend visualization
- Responsive layout
- Icon integration

## Component Installation

### Installation Process
1. **Component Discovery**: CLI queries component registry
2. **Dependency Check**: Validates required dependencies
3. **File Creation**: Creates component files in project
4. **Configuration Update**: Updates project configuration
5. **Route Integration**: Adds necessary routes if applicable

### Configuration Structure
```typescript
interface ComponentConfig {
  name: string;
  version: string;
  installedAt: string;
  props: Record<string, any>;
  dependencies: string[];
  routes?: string[];
  stylesheets?: string[];
  scripts?: string[];
}
```

## Styling Requirements

### Daisy UI Integration
- All components must use Daisy UI classes
- Support for multiple Daisy UI themes
- Custom CSS support via scoped styles
- Responsive design principles

### Responsive Behavior
- Mobile-first approach
- Breakpoint support for all screen sizes
- Touch-friendly interactions
- Accessible navigation patterns

## Data Management

### Local Data Storage
- Components should support local JSON data files
- Data should be structured and validated
- Support for dynamic data updates
- Backup and recovery mechanisms

### API Integration
- Components should support external API data
- Loading states and error handling
- Data caching strategies
- Offline support where applicable

## Performance Requirements

### Load Times
- Individual components: < 1 second
- Component bundles: < 100KB gzipped
- Images: Optimized and lazy-loaded
- Third-party scripts: Async loading

### Runtime Performance
- 60fps animations
- Efficient event handling
- Memory leak prevention
- Smooth scrolling and interactions

## Accessibility Requirements

### WCAG 2.1 Compliance
- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- Color contrast compliance

### Semantic HTML
- Proper heading hierarchy
- Semantic element usage
- Form labeling requirements
- Landmark regions

## Testing Requirements

### Unit Tests
- Component rendering tests
- Props validation tests
- Event handling tests
- Accessibility tests

### Integration Tests
- Data flow tests
- API integration tests
- Cross-component tests
- User journey tests

### Visual Regression Tests
- Layout consistency tests
- Cross-browser compatibility
- Theme integration tests
- Responsive design tests

## Security Requirements

### Input Validation
- Sanitize all user inputs
- Prevent XSS attacks
- Validate file uploads
- Secure API communications

### Data Protection
- GDPR compliance for forms
- Secure data storage
- Privacy policy integration
- Cookie consent support