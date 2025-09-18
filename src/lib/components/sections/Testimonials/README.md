# Testimonials Component

A comprehensive testimonials showcase component with multiple layout options, carousel functionality, and flexible styling for displaying customer reviews and feedback.

## Features

- **Multiple Layouts**: carousel, grid, list, masonry
- **Flexible Sizes**: sm, md, lg, xl
- **Visual Variants**: default, card, quote, minimal
- **Carousel Features**: Auto-scroll, navigation arrows, dots
- **Content Slots**: Flexible content slots for customization
- **Rating System**: 5-star rating display
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Testimonials, Card, Badge } from '$components'
</script>

<!-- Basic carousel testimonials -->
<Testimonials
  layout="carousel"
  size="md"
  variant="default"
  autoScroll={true}
  scrollInterval={5000}
>
  <div class="testimonial-item">
    <Card>
      <div class="flex items-center mb-4">
        <img
          src="https://example.com/avatar1.jpg"
          alt="Sarah Johnson"
          class="w-12 h-12 rounded-full mr-4"
        />
        <div>
          <h4 class="font-semibold">Sarah Johnson</h4>
          <p class="text-sm text-base-content/70">CEO, TechCorp</p>
        </div>
      </div>
      <div class="flex mb-3">
        {[1, 2, 3, 4, 5].map(() => (
          <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      <p class="text-base-content/80">
        "This platform has transformed how we handle our workflow. The intuitive design and powerful features make it indispensable for our team."
      </p>
    </Card>
  </div>

  <div class="testimonial-item">
    <Card>
      <div class="flex items-center mb-4">
        <img
          src="https://example.com/avatar2.jpg"
          alt="Michael Chen"
          class="w-12 h-12 rounded-full mr-4"
        />
        <div>
          <h4 class="font-semibold">Michael Chen</h4>
          <p class="text-sm text-base-content/70">Product Manager, StartupXYZ</p>
        </div>
      </div>
      <div class="flex mb-3">
        {[1, 2, 3, 4, 5].map(() => (
          <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      <p class="text-base-content/80">
        "Outstanding customer support and features that actually solve real problems. Our productivity has increased by 40% since implementation."
      </p>
    </Card>
  </div>
</Testimonials>

<!-- Grid layout with featured testimonials -->
<Testimonials
  layout="grid"
  size="lg"
  variant="card"
>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <Card class="relative">
      <Badge variant="accent" class="absolute top-4 right-4">Featured</Badge>
      <div class="text-center mb-4">
        <img
          src="https://example.com/avatar3.jpg"
          alt="Emily Rodriguez"
          class="w-16 h-16 rounded-full mx-auto mb-3"
        />
        <h4 class="font-semibold text-lg">Emily Rodriguez</h4>
        <p class="text-sm text-base-content/70">Marketing Director</p>
      </div>
      <div class="flex justify-center mb-3">
        {[1, 2, 3, 4, 5].map(() => (
          <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      <p class="text-base-content/80 text-center">
        "The analytics features alone have transformed how we make decisions. Worth every penny!"
      </p>
    </Card>

    <Card>
      <div class="text-center mb-4">
        <img
          src="https://example.com/avatar4.jpg"
          alt="David Kim"
          class="w-16 h-16 rounded-full mx-auto mb-3"
        />
        <h4 class="font-semibold text-lg">David Kim</h4>
        <p class="text-sm text-base-content/70">CTO, InnovateTech</p>
      </div>
      <div class="flex justify-center mb-3">
        {[1, 2, 3, 4, 5].map(() => (
          <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      <p class="text-base-content/80 text-center">
        "Scalable, reliable, and feature-rich. Exactly what our growing business needed."
      </p>
    </Card>
  </div>
</Testimonials>

<!-- Quote variant with emphasis on content -->
<Testimonials
  layout="list"
  size="xl"
  variant="quote"
>
  <div class="space-y-8">
    <div class="relative">
      <svg class="absolute -top-4 -left-4 w-8 h-8 text-primary/20" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>
      </svg>
      <blockquote class="text-2xl font-light text-base-content mb-6 pl-8">
        "This platform has completely revolutionized how our team collaborates. The intuitive interface and powerful features have increased our productivity by over 60%."
      </blockquote>
      <div class="flex items-center">
        <img
          src="https://example.com/avatar5.jpg"
          alt="Jennifer Wong"
          class="w-12 h-12 rounded-full mr-4"
        />
        <div>
          <h4 class="font-semibold">Jennifer Wong</h4>
          <p class="text-sm text-base-content/70">Operations Director, GlobalCorp</p>
        </div>
        <div class="ml-auto flex">
          {[1, 2, 3, 4, 5].map(() => (
            <svg class="w-4 h-4 text-yellow-400 fill-current ml-1" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
          ))}
        </div>
      </div>
    </div>
  </div>
</Testimonials>

<!-- Minimal layout for clean display -->
<Testimonials
  layout="grid"
  size="sm"
  variant="minimal"
>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
    <div class="border-l-4 border-primary pl-6">
      <p class="text-base-content/80 mb-3">
        "Exceptional service and support. The team went above and beyond to ensure our success."
      </p>
      <div class="flex items-center">
        <h4 class="font-semibold mr-3">Alex Thompson</h4>
        <div class="flex">
          {[1, 2, 3, 4, 5].map(() => (
            <svg class="w-4 h-4 text-yellow-400 fill-current ml-1" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
          ))}
        </div>
      </div>
    </div>
  </div>
</Testimonials>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `layout` | `TestimonialsLayout` | `'carousel'` | Layout style for testimonials |
| `size` | `TestimonialsSize` | `'md'` | Size of testimonial items |
| `variant` | `TestimonialsVariant` | `'default'` | Visual variant style |
| `autoScroll` | `boolean` | `false` | Whether to enable auto-scroll for carousel |
| `scrollInterval` | `number` | `5000` | Auto-scroll interval in milliseconds |
| `showDots` | `boolean` | `true` | Whether to show navigation dots |
| `showArrows` | `boolean` | `true` | Whether to show navigation arrows |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `header`
Slot for header content above the testimonials.

### `footer`
Slot for footer content below the testimonials.

### `default`
Main content slot for testimonial items.

## Layouts

### `carousel`
Carousel layout with smooth transitions and navigation controls.

### `grid`
Grid layout with responsive columns for multiple testimonials.

### `list`
List layout with items stacked vertically, ideal for detailed testimonials.

### `masonry`
Masonry layout with dynamic item heights for varied testimonial lengths.

## Sizes

### `sm`
Small testimonial items with compact spacing.

### `md`
Medium testimonial items with balanced spacing (default).

### `lg`
Large testimonial items with generous spacing.

### `xl`
Extra large testimonial items with maximum spacing.

## Variants

### `default`
Standard layout with card-like styling and balanced content.

### `card`
Enhanced card styling with shadows, borders, and structured layout.

### `quote`
Quote-focused styling with emphasis on testimonial content.

### `minimal`
Clean, minimal styling with focus on the testimonial text.

## Carousel Features

The carousel layout includes:

- **Auto-scroll**: Automatically cycles through testimonials
- **Navigation Arrows**: Previous/next navigation buttons
- **Dots Indicator**: Visual indicator of current position
- **Smooth Transitions**: Animated transitions between items
- **Touch Support**: Swipe gestures on mobile devices
- **Keyboard Navigation**: Arrow key support for accessibility

## Responsive Design

- **Mobile**: Single column with simplified controls
- **Tablet**: Two columns with standard controls
- **Desktop**: Full carousel or grid functionality
- **Large Screens**: Optimized spacing and layout

## Accessibility

- **Semantic HTML**: Proper `<section>` and `<blockquote>` elements
- **ARIA Labels**: Descriptive labels for screen readers
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for interactive elements
- **Color Contrast**: High contrast for text readability
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Real Testimonials**: Use authentic customer feedback
2. **Diverse Representation**: Include customers from different industries
3. **Proper Attribution**: Always include names and relevant details
4. **Visual Balance**: Maintain consistent styling across testimonials
5. **Mobile First**: Design for mobile screens first
6. **Loading Performance**: Optimize avatar images
7. **Accessibility**: Ensure proper contrast and labels

## Advanced Usage

### Dynamic Testimonials Data
```svelte
<script>
  import { Testimonials, Card } from '$components'

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "CEO",
      company: "TechCorp",
      content: "This platform has transformed how we handle our workflow.",
      rating: 5,
      avatar: "/avatars/sarah.jpg",
      featured: true
    },
    {
      name: "Michael Chen",
      role: "Product Manager",
      company: "StartupXYZ",
      content: "Outstanding customer support and features that solve real problems.",
      rating: 5,
      avatar: "/avatars/michael.jpg"
    }
  ]
</script>

<Testimonials layout="carousel" autoScroll={true}>
  <div class="testimonial-grid">
    {#each testimonials as testimonial}
      <div class="testimonial-item">
        <Card>
          <!-- Testimonial content -->
        </Card>
      </div>
    {/each}
  </div>
</Testimonials>
```

### Custom Rating Component
```svelte
<script>
  function StarRating({ rating, size = 'md' }) {
    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6'
    }

    return (
      <div class="flex">
        {[1, 2, 3, 4, 5].map(star => (
          <svg
            class={`${
              star <= rating
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300'
            } ${sizeClasses[size]}`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
    )
  }
</script>
```

### Video Testimonials
```svelte
<Testimonials layout="grid" variant="card">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <Card>
      <div class="aspect-video bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
        <button class="btn btn-circle btn-primary">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/>
          </svg>
        </button>
      </div>
      <h4 class="font-semibold">Watch Sarah's Story</h4>
      <p class="text-sm text-base-content/70">2:30 min</p>
    </Card>
  </div>
</Testimonials>
```

## Performance

- **Lazy Loading**: Consider lazy loading for avatar images
- **CSS Animations**: Hardware-accelerated transitions
- **Image Optimization**: Use properly sized avatar images
- **Minimal JavaScript**: Efficient Svelte reactivity
- **Carousel Optimization**: Debounce rapid navigation clicks

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The Testimonials component works well with other components:

```svelte
<Features />
<Testimonials layout="carousel" autoScroll={true}>
  <!-- Testimonials content -->
</Testimonials>
<Container size="lg">
  <Pricing />
</Container>
```

## Troubleshooting

**Common Issues:**

1. **Carousel not scrolling**: Check autoScroll prop and interval
2. **Navigation not working**: Verify showArrows and showDots props
3. **Images not loading**: Check avatar URL paths and image optimization
4. **Mobile responsiveness**: Test on various screen sizes
5. **Performance issues**: Optimize images and reduce DOM complexity

**Debug Tips:**

1. Use browser dev tools to inspect carousel state
2. Test navigation with keyboard and touch
3. Check image loading and network requests
4. Verify accessibility with screen readers
5. Monitor performance with large testimonial sets