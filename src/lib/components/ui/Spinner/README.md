# Spinner Component

A flexible loading spinner component with multiple animation types, sizes, and color variants for indicating loading states.

## Features

- **Multiple Types**: spinner, dots, ring, bars, infinity
- **Size Options**: xs, sm, md, lg, xl
- **Color Variants**: default, primary, secondary, accent, success, warning, error, info
- **Accessibility**: Proper ARIA attributes and screen reader support
- **Custom Labels**: Optional loading text
- **Daisy UI Integration**: Seamless theme support
- **Smooth Animations**: CSS-based animations for performance

## Usage

```svelte
<script>
  import { Spinner, Button } from '$components'
  let loading = false
</script>

<!-- Basic spinner -->
<Spinner />

<!-- With different types -->
<Spinner type="spinner" label="Loading..." />
<Spinner type="dots" label="Loading..." />
<Spinner type="ring" label="Loading..." />
<Spinner type="bars" label="Loading..." />
<Spinner type="infinity" label="Loading..." />

<!-- With different sizes -->
<Spinner size="xs" label="Extra Small" />
<Spinner size="sm" label="Small" />
<Spinner size="md" label="Medium" />
<Spinner size="lg" label="Large" />
<Spinner size="xl" label="Extra Large" />

<!-- With different variants -->
<Spinner variant="primary" label="Primary" />
<Spinner variant="success" label="Success" />
<Spinner variant="warning" label="Warning" />
<Spinner variant="error" label="Error" />
<Spinner variant="info" label="Info" />

<!-- In buttons -->
<Button on:click={() => loading = !loading} disabled={loading}>
  {#if loading}
    <Spinner size="xs" variant="primary" label="" />
  {/if}
  {loading ? 'Loading...' : 'Click me'}
</Button>

<!-- Centered in container -->
<div class="flex justify-center items-center h-64">
  <Spinner size="lg" variant="primary" label="Loading content..." />
</div>

<!-- With custom styling -->
<Spinner
  type="spinner"
  variant="accent"
  size="md"
  label="Custom styled spinner"
  className="my-8"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `SpinnerSize` | `'md'` | Spinner size |
| `variant` | `SpinnerVariant` | `'default'` | Spinner color variant |
| `type` | `SpinnerType` | `'spinner'` | Spinner animation type |
| `label` | `string` | `'Loading...'` | Accessibility label |
| `className` | `string` | `''` | Additional CSS classes |

## Types

### `spinner`
Classic rotating spinner animation.

### `dots`
Animated dots that bounce in sequence.

### `ring`
Circular ring with rotating border.

### `bars`
Animated bars that pulse in sequence.

### `infinity`
Infinite symbol animation.

## Sizes

### `xs`
Extra small spinner (12px).

### `sm`
Small spinner (16px).

### `md`
Medium spinner (24px) - default.

### `lg`
Large spinner (32px).

### `xl`
Extra large spinner (48px).

## Variants

### `default`
Uses current text color.

### `primary`
Uses primary theme color.

### `secondary`
Uses secondary theme color.

### `accent`
Uses accent theme color.

### `success`
Uses success theme color.

### `warning`
Uses warning theme color.

### `error`
Uses error theme color.

### `info`
Uses info theme color.

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Proper ARIA attributes (`role="status"`, `aria-live="polite"`)
- Screen reader support with descriptive labels
- Semantic HTML structure
- Focus management when used in interactive elements
- High contrast animations for visibility

## Performance

- Uses CSS animations for optimal performance
- Hardware-accelerated transforms
- Minimal JavaScript overhead
- Efficient rendering with Svelte reactivity

## Best Practices

1. Use appropriate sizes for different contexts
2. Provide meaningful labels for screen readers
3. Consider using smaller spinners in tight spaces
4. Use color variants to match your application's theme
5. Test accessibility with screen readers
6. Ensure sufficient contrast against backgrounds
7. Use consistent loading indicators throughout your application

## Animation

All spinner types use CSS animations for smooth, performant loading indicators. The animations are optimized to reduce CPU usage while providing clear visual feedback.