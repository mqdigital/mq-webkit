# Divider Component

A flexible divider component for separating content with various line styles, orientations, and optional labels.

## Features

- **Multiple Variants**: solid, dashed, dotted, double
- **Orientation Options**: horizontal, vertical
- **Size Options**: xs, sm, md, lg, xl
- **Labels**: Optional text labels for horizontal dividers
- **Accessibility**: Proper ARIA attributes and semantic HTML
- **Daisy UI Integration**: Seamless theme support
- **Responsive**: Works well in responsive layouts

## Usage

```svelte
<script>
  import { Divider, Card } from '$components'
</script>

<!-- Basic horizontal divider -->
<Divider />

<!-- With different variants -->
<Divider variant="solid" />
<Divider variant="dashed" />
<Divider variant="dotted" />
<Divider variant="double" />

<!-- With different sizes -->
<Divider size="xs" />
<Divider size="sm" />
<Divider size="md" />
<Divider size="lg" />
<Divider size="xl" />

<!-- With label -->
<Divider label="Section Title" />
<Divider variant="dashed" label="Optional" />

<!-- Vertical divider -->
<div class="flex items-center h-64">
  <div class="flex-1">Content 1</div>
  <Divider orientation="vertical" />
  <div class="flex-1">Content 2</div>
</div>

<!-- In cards -->
<Card>
  <h2 slot="title">Card Title</h2>
  <p>Card content goes here.</p>
  <Divider variant="dashed" size="sm" />
  <p>More content below the divider.</p>
</Card>

<!-- With custom styling -->
<Divider
  variant="solid"
  size="md"
  label="Custom Styled"
  className="my-8"
/>

<!-- Between list items -->
<div class="space-y-4">
  <div>Item 1</div>
  <Divider variant="dotted" size="xs" />
  <div>Item 2</div>
  <Divider variant="dotted" size="xs" />
  <div>Item 3</div>
</div>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `DividerVariant` | `'solid'` | Divider line style variant |
| `orientation` | `DividerOrientation` | `'horizontal'` | Divider orientation |
| `size` | `DividerSize` | `'md'` | Divider thickness/size |
| `label` | `string` | `''` | Optional text label (horizontal only) |
| `className` | `string` | `''` | Additional CSS classes |

## Variants

### `solid`
Solid line divider (default).

### `dashed`
Dashed line divider.

### `dotted`
Dotted line divider.

### `double`
Double line divider.

## Orientation

### `horizontal`
Horizontal divider (default). Labels are only supported in horizontal orientation.

### `vertical`
Vertical divider. Can be used to separate content side-by-side.

## Sizes

### `xs`
Extra thin divider (1px).

### `sm`
Small divider (2px).

### `md`
Medium divider (4px) - default.

### `lg`
Large divider (6px).

### `xl`
Extra large divider (8px).

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Proper ARIA attributes (`role="separator"`)
- Semantic HTML structure using `<hr>` for horizontal dividers
- `aria-orientation` attribute for vertical dividers
- Screen reader friendly
- High contrast for better visibility

## Best Practices

1. Use dividers to separate related but distinct content
2. Choose appropriate variants for different contexts (dashed for optional sections, solid for major divisions)
3. Use labels to provide context for sections
4. Consider the visual hierarchy when choosing sizes
5. Test with screen readers for accessibility
6. Use consistent divider styles throughout your application
7. Avoid overusing dividers - too many can create visual noise

## Responsive Design

The component works well in responsive layouts:
- Horizontal dividers adapt to container width
- Vertical dividers work well in flexbox/grid layouts
- Labels automatically adjust to available space
- Size variants maintain proportions across screen sizes

## Browser Support

The component uses standard CSS properties and is supported in all modern browsers:
- `border-style` for variants
- Flexbox for label positioning
- CSS variables for theme integration
- Responsive design patterns