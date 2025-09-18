# Badge Component

A flexible badge component with multiple variants, sizes, and shapes for displaying status, counts, or labels.

## Features

- **Multiple Variants**: primary, secondary, accent, ghost, outline, success, warning, error, info
- **Size Options**: xs, sm, md, lg
- **Shape Options**: default, circle, square
- **Outline Style**: Optional outline variant
- **Daisy UI Integration**: Seamless theme support
- **Accessibility**: Proper ARIA attributes

## Usage

```svelte
<script>
  import { Badge } from '$components'
</script>

<!-- Basic badge -->
<Badge>Default</Badge>

<!-- With variants -->
<Badge variant="primary">Primary</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="error">Error</Badge>
<Badge variant="info">Info</Badge>

<!-- With outline -->
<Badge outline={true}>Outline</Badge>
<Badge variant="success" outline={true}>Success Outline</Badge>

<!-- With sizes -->
<Badge size="xs">Extra Small</Badge>
<Badge size="sm">Small</Badge>
<Badge size="md">Medium</Badge>
<Badge size="lg">Large</Badge>

<!-- With shapes -->
<Badge shape="circle">1</Badge>
<Badge shape="square">SQ</Badge>

<!-- Status indicators -->
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Inactive</Badge>

<!-- Count badges -->
<Badge variant="primary">5</Badge>
<Badge variant="secondary" size="sm">12</Badge>
<Badge variant="accent" shape="circle">!</Badge>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `BadgeVariant` | `'primary'` | Badge color variant |
| `size` | `BadgeSize` | `'md'` | Badge size |
| `shape` | `BadgeShape` | `'default'` | Badge shape |
| `outline` | `boolean` | `false` | Whether badge has outline style |
| `className` | `string` | `''` | Additional CSS classes |

## Variants

### Color Variants
- `primary` - Primary color scheme
- `secondary` - Secondary color scheme
- `accent` - Accent color scheme
- `ghost` - Ghost/no background style
- `outline` - Outline border style
- `success` - Success/green color
- `warning` - Warning/yellow color
- `error` - Error/red color
- `info` - Info/blue color

### Size Variants
- `xs` - Extra small badge
- `sm` - Small badge
- `md` - Medium badge (default)
- `lg` - Large badge

### Shape Variants
- `default` - Rectangular with rounded corners
- `circle` - Circular shape
- `square` - Square shape

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Proper ARIA attributes (`role="status"`)
- Screen reader friendly
- Good color contrast for all variants
- Semantic HTML structure

## Best Practices

1. Use appropriate colors for semantic meaning (success for positive states, error for errors)
2. Consider using outline variants for better visibility on dark backgrounds
3. Use circle shape for single characters or numbers
4. Keep badge text concise and readable
5. Use size variants appropriately for different contexts