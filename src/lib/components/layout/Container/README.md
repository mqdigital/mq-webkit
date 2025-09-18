# Container Component

A responsive container component for creating consistent layouts with configurable widths, padding, and behavior variants.

## Features

- **Multiple Sizes**: sm, md, lg, xl, 2xl, full, screen
- **Behavior Variants**: default, fluid, constrained
- **Responsive Design**: Mobile-first approach with breakpoints
- **Flexible Element**: Can render as any HTML element
- **Centering Options**: Optional horizontal centering
- **Accessibility**: Proper ARIA attributes for main content
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Container, Card, Button } from '$components'
</script>

<!-- Basic container (default) -->
<Container>
  <h1>Welcome to My App</h1>
  <p>This content is centered and constrained to a reasonable width.</p>
</Container>

<!-- Different sizes -->
<Container size="sm">
  <Card>
    <h2>Small Container</h2>
    <p>This content is constrained to a small width.</p>
  </Card>
</Container>

<Container size="xl">
  <h2>Extra Large Container</h2>
  <p>This content can span a wider area.</p>
</Container>

<!-- Fluid container (full width with padding) -->
<Container variant="fluid">
  <div class="bg-base-200 p-8 rounded-lg">
    <h2>Full Width Container</h2>
    <p>This container takes full width with padding.</p>
  </div>
</Container>

<!-- Constrained container (for main content) -->
<Container variant="constrained" size="lg">
  <article>
    <h1>Main Content Area</h1>
    <p>This is the main content of the page.</p>
  </article>
</Container>

<!-- Screen width container -->
<Container size="screen">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <Card>
      <h3>Feature 1</h3>
      <p>Description of feature 1.</p>
    </Card>
    <Card>
      <h3>Feature 2</h3>
      <p>Description of feature 2.</p>
    </Card>
    <Card>
      <h3>Feature 3</h3>
      <p>Description of feature 3.</p>
    </Card>
  </div>
</Container>

<!-- Custom element (render as section) -->
<Container as="section" size="lg">
  <h2>Section Content</h2>
  <p>This container renders as a section element.</p>
</Container>

<!-- Without centering -->
<Container center={false} size="md">
  <div class="bg-primary/10 p-4 rounded-lg">
    <p>This container is left-aligned.</p>
  </div>
</Container>

<!-- With custom styling -->
<Container
  size="lg"
  className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl"
>
  <h2>Custom Styled Container</h2>
  <p>This container has custom background and styling.</p>
</Container>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `ContainerSize` | `'lg'` | Container maximum width |
| `variant` | `ContainerVariant` | `'default'` | Container behavior variant |
| `center` | `boolean` | `true` | Whether to center container horizontally |
| `className` | `string` | `''` | Additional CSS classes |
| `as` | `string` | `'div'` | HTML element to render as |

## Sizes

### `sm`
Small container (640px max width).

### `md`
Medium container (768px max width).

### `lg`
Large container (896px max width) - default.

### `xl`
Extra large container (1152px max width).

### `2xl`
2X large container (1280px max width).

### `full`
Full width container with padding.

### `screen`
Screen width container (1536px max width).

## Variants

### `default`
Standard container with max-width, centering, and responsive padding.

### `fluid`
Full width container with responsive padding (no max-width constraint).

### `constrained`
Centered container with max-width constraint and semantic role attributes.

## Responsive Design

The container is built with mobile-first responsive design:

- **Mobile**: Full width with reduced padding
- **Tablet**: Appropriate max-width with medium padding
- **Desktop**: Full max-width with standard padding
- **Large Screens**: Consistent behavior across all screen sizes

### Breakpoint Padding

```css
/* Responsive padding applied automatically */
px-4        /* Mobile: 1rem padding */
sm:px-6     /* Small screens: 1.5rem padding */
lg:px-8     /* Large screens: 2rem padding */
```

## Accessibility

- **Semantic Roles**: Automatic `role="main"` for constrained variant
- **ARIA Labels**: Proper labeling for main content areas
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Compatible with assistive technologies
- **Focus Management**: Proper focus handling within container

## Styling

The component uses Tailwind CSS classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

### Default Styling

```css
.relative
.mx-auto           /* Center horizontally */
.px-4 sm:px-6 lg:px-8  /* Responsive padding */
```

### Custom Styling

```svelte
<Container
  size="lg"
  className="bg-gradient-to-br from-blue-50 to-indigo-100 shadow-2xl"
>
  <!-- Custom styled content -->
</Container>
```

## Best Practices

1. **Use Appropriate Sizes**: Choose container size based on content type
2. **Maintain Consistency**: Use consistent container sizes across pages
3. **Consider Content**: Match container width to content requirements
4. **Mobile First**: Design for mobile screens first
5. **Accessibility**: Use constrained variant for main content areas
6. **Performance**: Avoid overly complex nested containers
7. **Testing**: Test on various screen sizes and devices

## Advanced Usage

### Nested Containers
```svelte
<Container size="xl">
  <h1>Page Title</h1>

  <Container size="lg">
    <p>This content has a smaller max-width than the parent.</p>
  </Container>
</Container>
```

### With Grid Layout
```svelte
<Container size="screen">
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
    <!-- Three column layout -->
  </div>
</Container>
```

### Semantic HTML
```svelte
<Container as="main" variant="constrained">
  <!-- Main page content -->
</Container>

<Container as="section" size="lg">
  <!-- Section content -->
</Container>

<Container as="article" size="md">
  <!-- Article content -->
</Container>
```

## Performance

- **Lightweight**: Minimal CSS and no JavaScript overhead
- **Efficient**: Uses Tailwind's optimized utility classes
- **Fast**: No runtime calculations or manipulations
- **SEO-friendly**: Semantic HTML structure
- **Responsive**: Media queries handled by CSS

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The Container component integrates seamlessly with other layout components:

```svelte
<Header />
<Container size="lg">
  <Sidebar position="left" />
  <main>
    <!-- Page content -->
  </main>
</Container>
<Footer />
```

## Troubleshooting

**Common Issues:**

1. **Container not centering**: Ensure `center={true}` (default)
2. **Content overflowing**: Use appropriate size for content amount
3. **Padding issues**: Check custom CSS that might override padding
4. **Responsive problems**: Test on different screen sizes
5. **Semantic concerns**: Use appropriate `as` prop for content type

**Debug Tips:**

1. Use browser dev tools to inspect applied classes
2. Check CSS specificity issues
3. Test on multiple devices and screen sizes
4. Verify accessibility with screen readers
5. Monitor performance impact with complex layouts