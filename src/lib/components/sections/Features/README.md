# Features Component

A comprehensive features showcase component with multiple layout options, grid systems, and flexible styling for displaying product features, services, or capabilities.

## Features

- **Multiple Layouts**: grid, list, masonry
- **Flexible Sizes**: sm, md, lg, xl
- **Visual Variants**: default, card, minimal, highlight
- **Grid System**: Responsive grid layouts with column control
- **Content Slots**: Flexible content slots for customization
- **Interactive Elements**: Hover effects and transitions
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Features, Card, Button, Badge } from '$components'
</script>

<!-- Basic features grid -->
<Features
  layout="grid"
  size="md"
  variant="default"
>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <Card>
      <div class="text-4xl mb-4">🚀</div>
      <h3 class="text-xl font-bold mb-2">Fast Performance</h3>
      <p class="text-base-content/70">Lightning-fast loading times and smooth interactions.</p>
    </Card>

    <Card>
      <div class="text-4xl mb-4">🔒</div>
      <h3 class="text-xl font-bold mb-2">Secure by Default</h3>
      <p class="text-base-content/70">Enterprise-grade security built into every feature.</p>
    </Card>

    <Card>
      <div class="text-4xl mb-4">📱</div>
      <h3 class="text-xl font-bold mb-2">Mobile Responsive</h3>
      <p class="text-base-content/70">Perfect display on all devices and screen sizes.</p>
    </Card>
  </div>
</Features>

<!-- List layout with icons -->
<Features
  layout="list"
  size="lg"
  variant="card"
>
  <div class="space-y-6">
    <div class="flex items-start space-x-4">
      <div class="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
        <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
        </svg>
      </div>
      <div class="flex-1">
        <h3 class="text-lg font-semibold mb-1">Lightning Fast</h3>
        <p class="text-base-content/70">Optimized for speed with minimal load times and instant responses.</p>
      </div>
    </div>

    <div class="flex items-start space-x-4">
      <div class="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
        <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
        </svg>
      </div>
      <div class="flex-1">
        <h3 class="text-lg font-semibold mb-1">Secure & Reliable</h3>
        <p class="text-base-content/70">Bank-level encryption with 99.9% uptime guarantee.</p>
      </div>
    </div>
  </div>
</Features>

<!-- Masonry layout with custom content -->
<Features
  layout="masonry"
  size="lg"
  variant="highlight"
>
  <div class="columns-1 md:columns-2 lg:columns-3 gap-6">
    <div class="mb-6 break-inside-avoid">
      <div class="bg-gradient-to-br from-primary/10 to-secondary/10 p-6 rounded-lg">
        <h3 class="text-xl font-bold mb-2">AI-Powered</h3>
        <p class="text-base-content/70 mb-4">Advanced machine learning algorithms for intelligent automation.</p>
        <Badge variant="accent">New</Badge>
      </div>
    </div>

    <div class="mb-6 break-inside-avoid">
      <div class="bg-gradient-to-br from-secondary/10 to-accent/10 p-6 rounded-lg">
        <h3 class="text-xl font-bold mb-2">Real-time Analytics</h3>
        <p class="text-base-content/70 mb-4">Live data insights with customizable dashboards and reports.</p>
        <Badge variant="secondary">Popular</Badge>
      </div>
    </div>

    <div class="mb-6 break-inside-avoid">
      <div class="bg-gradient-to-br from-accent/10 to-primary/10 p-6 rounded-lg">
        <h3 class="text-xl font-bold mb-2">Global Scale</h3>
        <p class="text-base-content/70 mb-4">Worldwide infrastructure with automatic scaling and redundancy.</p>
        <Badge variant="primary">Enterprise</Badge>
      </div>
    </div>
  </div>
</Features>

<!-- Minimal layout with custom styling -->
<Features
  layout="grid"
  size="sm"
  variant="minimal"
>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
    <div>
      <div class="text-3xl font-bold text-primary mb-1">100+</div>
      <div class="text-sm text-base-content/70">Countries</div>
    </div>
    <div>
      <div class="text-3xl font-bold text-primary mb-1">1M+</div>
      <div class="text-sm text-base-content/70">Users</div>
    </div>
    <div>
      <div class="text-3xl font-bold text-primary mb-1">99.9%</div>
      <div class="text-sm text-base-content/70">Uptime</div>
    </div>
    <div>
      <div class="text-3xl font-bold text-primary mb-1">24/7</div>
      <div class="text-sm text-base-content/70">Support</div>
    </div>
  </div>
</Features>

<!-- Features with custom header and CTA -->
<Features
  layout="grid"
  size="lg"
  variant="card"
>
  <!-- Header slot -->
  <div slot="header" class="text-center mb-12">
    <h2 class="text-4xl font-bold mb-4">Everything You Need</h2>
    <p class="text-xl text-base-content/70 max-w-2xl mx-auto">
      Comprehensive features designed to help you succeed in today's digital landscape.
    </p>
  </div>

  <!-- Features grid -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <Card class="hover:shadow-lg transition-shadow">
      <div class="text-center">
        <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold mb-2">Custom Design</h3>
        <p class="text-base-content/70">Beautiful, responsive designs that match your brand perfectly.</p>
      </div>
    </Card>

    <Card class="hover:shadow-lg transition-shadow">
      <div class="text-center">
        <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold mb-2">Lightning Fast</h3>
        <p class="text-base-content/70">Optimized performance with instant load times and smooth interactions.</p>
      </div>
    </Card>

    <Card class="hover:shadow-lg transition-shadow">
      <div class="text-center">
        <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold mb-2">Secure Platform</h3>
        <p class="text-base-content/70">Enterprise-grade security with regular updates and monitoring.</p>
      </div>
    </Card>
  </div>

  <!-- Footer slot -->
  <div slot="footer" class="text-center mt-12">
    <Button variant="primary" size="lg">
      Explore All Features
    </Button>
  </div>
</Features>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `layout` | `FeaturesLayout` | `'grid'` | Layout style for features |
| `size` | `FeaturesSize` | `'md'` | Size of feature items |
| `variant` | `FeaturesVariant` | `'default'` | Visual variant style |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `header`
Slot for header content above the features.

### `footer`
Slot for footer content below the features.

### `default`
Main content slot for feature items.

## Layouts

### `grid`
Grid layout with responsive columns (1, 2, 3, or 4 columns based on screen size).

### `list`
List layout with items stacked vertically, ideal for detailed descriptions.

### `masonry`
Masonry layout with dynamic item heights for varied content sizes.

## Sizes

### `sm`
Small feature items with compact spacing.

### `md`
Medium feature items with balanced spacing (default).

### `lg`
Large feature items with generous spacing.

### `xl`
Extra large feature items with maximum spacing.

## Variants

### `default`
Standard layout with card-like styling.

### `card`
Enhanced card styling with shadows and borders.

### `minimal`
Clean, minimal styling with focus on content.

### `highlight`
Prominent styling with gradients and emphasis.

## Styling

The component uses Tailwind CSS classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Grid System

The Features component uses a responsive grid system:

```css
/* Mobile: 1 column */
grid-cols-1

/* Tablet: 2 columns */
md:grid-cols-2

/* Desktop: 3 columns */
lg:grid-cols-3

/* Large Desktop: 4 columns */
xl:grid-cols-4
```

## Responsive Design

- **Mobile**: Single column with reduced spacing
- **Tablet**: Two columns with medium spacing
- **Desktop**: Three columns with standard spacing
- **Large Screens**: Four columns with generous spacing

## Accessibility

- **Semantic HTML**: Proper `<section>` with appropriate headings
- **ARIA Labels**: Descriptive labels for screen readers
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for interactive elements
- **Color Contrast**: High contrast for text readability
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Clear Hierarchy**: Use consistent title sizes and spacing
2. **Visual Balance**: Maintain equal spacing between items
3. **Mobile First**: Design for mobile screens first
4. **Content Priority**: Place most important features first
5. **Visual Consistency**: Use consistent styling across items
6. **Performance**: Optimize images and animations
7. **Accessibility**: Ensure proper contrast and labels

## Advanced Usage

### Dynamic Features Data
```svelte
<script>
  import { Features, Card } from '$components'

  const features = [
    {
      title: "Fast Performance",
      description: "Lightning-fast loading times and smooth interactions",
      icon: "🚀"
    },
    {
      title: "Secure Platform",
      description: "Enterprise-grade security built into every feature",
      icon: "🔒"
    }
  ]
</script>

<Features layout="grid">
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {#each features as feature}
      <Card>
        <div class="text-4xl mb-4">{feature.icon}</div>
        <h3 class="text-xl font-bold mb-2">{feature.title}</h3>
        <p class="text-base-content/70">{feature.description}</p>
      </Card>
    {/each}
  </div>
</Features>
```

### Custom Feature Cards
```svelte
<Features layout="grid" variant="highlight">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div class="bg-gradient-to-br from-primary/10 to-secondary/10 p-6 rounded-lg">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-bold">Advanced Analytics</h3>
        <Badge variant="accent">Pro</Badge>
      </div>
      <p class="text-base-content/70 mb-4">
        Real-time insights with customizable dashboards and reports.
      </p>
      <Button variant="outline" size="sm">Learn More</Button>
    </div>
  </div>
</Features>
```

### Animated Features
```svelte
<Features layout="grid">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    {#each features as feature, i}
      <Card
        class="hover:scale-105 transition-transform duration-200"
        style="animation-delay: {i * 100}ms"
      >
        <!-- Feature content -->
      </Card>
    {/each}
  </div>
</Features>
```

## Performance

- **Lazy Loading**: Consider lazy loading for feature images
- **CSS Animations**: Hardware-accelerated transitions
- **Image Optimization**: Use properly sized images
- **Minimal JavaScript**: Efficient Svelte reactivity
- **CSS Containment**: Optimize rendering performance

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The Features component works well with other layout components:

```svelte
<Hero />
<Container size="xl">
  <Features layout="grid" size="lg">
    <!-- Features content -->
  </Features>
</Container>
<Testimonials />
```

## Troubleshooting

**Common Issues:**

1. **Grid not responsive**: Check screen size breakpoints and grid classes
2. **Spacing issues**: Verify size prop and custom CSS overrides
3. **Content overflow**: Ensure content fits within card boundaries
4. **Mobile responsiveness**: Test on various screen sizes
5. **Performance problems**: Optimize images and animations

**Debug Tips:**

1. Use browser dev tools to inspect applied classes
2. Test on different devices and screen sizes
3. Check CSS specificity issues
4. Verify accessibility with screen readers
5. Monitor performance with large feature sets