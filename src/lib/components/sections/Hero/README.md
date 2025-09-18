# Hero Component

A comprehensive hero section component with customizable layouts, background options, and call-to-action buttons.

## Features

- **Multiple Sizes**: sm, md, lg, xl
- **Content Alignment**: left, center, right
- **Visual Variants**: default, overlay, gradient, image
- **Background Options**: Solid colors, gradients, images with overlay
- **Flexible Slots**: badge, title, subtitle, actions, content, background
- **CTA Buttons**: Primary and secondary action buttons
- **Responsive Design**: Mobile-friendly layouts
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Hero, Button, Badge } from '$components'
</script>

<!-- Basic hero -->
<Hero
  title="Welcome to Our Platform"
  subtitle="Build amazing products with our comprehensive solution"
/>

<!-- Centered hero with gradient -->
<Hero
  variant="gradient"
  alignment="center"
  size="lg"
  title="Transform Your Business"
  subtitle="Join thousands of companies already growing with our platform"
>
  <div slot="badge">
    <Badge variant="success">New Feature Available</Badge>
  </div>

  <button slot="primaryAction" class="btn btn-primary btn-lg">
    Start Free Trial
  </button>

  <button slot="secondaryAction" class="btn btn-outline btn-lg">
    View Demo
  </button>
</Hero>

<!-- Hero with background image -->
<Hero
  variant="image"
  backgroundImage="/hero-bg.jpg"
  overlay={true}
  alignment="left"
  title="Build Something Amazing"
  subtitle="Turn your ideas into reality with our powerful tools"
>
  <Button slot="primaryAction" variant="primary" size="lg">
    Get Started
  </Button>

  <Button slot="secondaryAction" variant="ghost" size="lg">
    Learn More
  </Button>

  <!-- Custom background decoration -->
  <div slot="background">
    <div class="absolute top-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl"></div>
    <div class="absolute bottom-20 left-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl"></div>
  </div>
</Hero>

<!-- Small hero with custom content -->
<Hero
  size="sm"
  variant="default"
  alignment="center"
  title="Welcome Back"
  subtitle="Continue where you left off"
>
  <div slot="content">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
      <div class="text-center">
        <div class="text-3xl font-bold text-primary mb-2">1M+</div>
        <div class="text-base-content/70">Active Users</div>
      </div>
      <div class="text-center">
        <div class="text-3xl font-bold text-primary mb-2">99.9%</div>
        <div class="text-base-content/70">Uptime</div>
      </div>
      <div class="text-center">
        <div class="text-3xl font-bold text-primary mb-2">24/7</div>
        <div class="text-base-content/70">Support</div>
      </div>
    </div>
  </div>
</Hero>

<!-- Extra large hero with scroll indicator -->
<Hero
  size="xl"
  variant="gradient"
  alignment="center"
  title="Launch Your Project Today"
  subtitle="Everything you need to build, deploy, and scale your application"
>
  <Badge slot="badge" variant="accent">Beta</Badge>

  <div slot="primaryAction">
    <Button variant="primary" size="lg">
      Start Building
    </Button>
  </div>

  <div slot="secondaryAction">
    <Button variant="outline" size="lg">
      View Documentation
    </Button>
  </div>

  <div slot="content">
    <div class="flex justify-center space-x-8 mt-12">
      <div class="text-center">
        <svg class="w-12 h-12 text-primary mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
        </svg>
        <p class="font-medium">Fast</p>
      </div>
      <div class="text-center">
        <svg class="w-12 h-12 text-primary mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
        </svg>
        <p class="font-medium">Secure</p>
      </div>
      <div class="text-center">
        <svg class="w-12 h-12 text-primary mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
        </svg>
        <p class="font-medium">Reliable</p>
      </div>
    </div>
  </div>

  <div slot="scrollIndicator">
    <div class="animate-bounce">
      <svg class="w-6 h-6 text-base-content/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
      </svg>
    </div>
  </div>
</Hero>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `HeroSize` | `'lg'` | Hero section size |
| `alignment` | `HeroAlignment` | `'center'` | Content alignment |
| `variant` | `HeroVariant` | `'default'` | Hero visual variant |
| `title` | `string` | `'Welcome to Our Platform'` | Main title text |
| `subtitle` | `string` | `'Build amazing products with our comprehensive solution'` | Subtitle text |
| `backgroundImage` | `string` | `''` | Background image URL |
| `overlay` | `boolean` | `false` | Whether to show dark overlay |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `badge`
Slot for badge or label above the title.

### `title`
Slot for custom title content.

### `subtitle`
Slot for custom subtitle content.

### `primaryAction`
Slot for primary CTA button.

### `secondaryAction`
Slot for secondary CTA button.

### `content`
Slot for additional content below the buttons.

### `background`
Slot for background decorations or elements.

### `scrollIndicator`
Slot for scroll indicator (typically at bottom).

## Sizes

### `sm`
Small hero section (60vh min height).

### `md`
Medium hero section (70vh min height).

### `lg`
Large hero section (80vh min height) - default.

### `xl`
Extra large hero section (90vh min height).

## Alignment

### `left`
Content aligned to the left.

### `center`
Content centered (default).

### `right`
Content aligned to the right.

## Variants

### `default`
Standard solid background.

### `overlay`
Light background with optional image overlay.

### `gradient`
Gradient background from primary to secondary colors.

### `image`
Background image with optional dark overlay.

## Styling

The component uses Tailwind CSS classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Background Images

When using `variant="image"`:

- Provide a valid image URL via `backgroundImage` prop
- Use `overlay={true}` for better text readability
- Images are set to cover and center
- Add proper alt text and accessibility attributes

## Responsive Design

- **Mobile**: Stack content vertically, adjust text sizes
- **Tablet**: Optimize spacing and button layout
- **Desktop**: Full hero section with all features
- **Large Screens**: Consistent scaling and spacing

## Accessibility

- **Semantic HTML**: Proper `<section>` with `role="banner"`
- **ARIA Labels**: Descriptive labels for screen readers
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for interactive elements
- **Color Contrast**: High contrast for text readability
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Keep Content Concise**: Use clear, compelling messaging
2. **Strong CTA**: Make primary action clear and prominent
3. **Mobile First**: Design for mobile screens first
4. **Performance**: Optimize background images
5. **Accessibility**: Ensure proper color contrast and labels
6. **Visual Hierarchy**: Use size, weight, and spacing effectively
7. **Brand Consistency**: Maintain consistent branding and messaging

## Advanced Usage

### Custom Background Decorations
```svelte
<Hero variant="gradient">
  <div slot="background">
    <!-- Animated background elements -->
    <div class="absolute top-0 left-0 w-full h-full overflow-hidden">
      <div class="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full animate-pulse"></div>
      <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/20 rounded-full animate-pulse"></div>
    </div>
  </div>
</Hero>
```

### Custom CTA Buttons
```svelte
<Hero>
  <div slot="primaryAction">
    <Button variant="primary" size="lg" on:click={handlePrimaryAction}>
      Get Started Free
    </Button>
  </div>

  <div slot="secondaryAction">
    <a href="/demo" class="btn btn-outline btn-lg">
      Watch Demo
    </a>
  </div>
</Hero>
```

### Statistics or Features
```svelte
<Hero>
  <div slot="content">
    <div class="grid grid-cols-3 gap-8 text-center">
      <div>
        <div class="text-4xl font-bold text-primary mb-2">10K+</div>
        <div class="text-base-content/70">Happy Customers</div>
      </div>
      <div>
        <div class="text-4xl font-bold text-primary mb-2">50+</div>
        <div class="text-base-content/70">Countries</div>
      </div>
      <div>
        <div class="text-4xl font-bold text-primary mb-2">99.9%</div>
        <div class="text-base-content/70">Uptime</div>
      </div>
    </div>
  </div>
</Hero>
```

## Performance

- **Optimized Images**: Use properly sized background images
- **CSS Animations**: Hardware-accelerated animations
- **Lazy Loading**: Consider lazy loading for complex backgrounds
- **Minimal JavaScript**: Efficient Svelte reactivity
- **CSS containment**: Optimize rendering performance

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The Hero component works well with other layout components:

```svelte
<Header />
<Hero />
<Container>
  <!-- Page content -->
</Container>
<Footer />
```

## Troubleshooting

**Common Issues:**

1. **Text not readable on images**: Use `overlay={true}` for better contrast
2. **Background image not showing**: Check image URL and path
3. **Alignment issues**: Verify alignment prop and container constraints
4. **Mobile responsiveness**: Test on various screen sizes
5. **Performance problems**: Optimize background image size and format

**Debug Tips:**

1. Use browser dev tools to inspect applied classes
2. Check image loading and network requests
3. Test on different devices and screen sizes
4. Verify accessibility with screen readers
5. Monitor performance with large background images