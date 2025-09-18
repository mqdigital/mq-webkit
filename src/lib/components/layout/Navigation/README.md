# Navigation Component

A versatile navigation component with dropdown support, multiple layout variants, and comprehensive accessibility features.

## Features

- **Multiple Variants**: horizontal, vertical, breadcrumb
- **Dropdown Support**: Multi-level navigation with dropdown menus
- **Size Options**: sm, md, lg
- **Alignment Options**: left, center, right, justify (horizontal only)
- **Accessibility**: Full keyboard navigation, ARIA attributes, screen reader support
- **Responsive Design**: Mobile-friendly dropdowns and navigation
- **Active States**: Visual indication of current page/section
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Navigation } from '$components'

  const navItems = [
    { id: 'home', label: 'Home', href: '/', active: true },
    { id: 'products', label: 'Products', href: '/products', children: [
      { id: 'web', label: 'Web Apps', href: '/products/web' },
      { id: 'mobile', label: 'Mobile Apps', href: '/products/mobile' },
      { id: 'desktop', label: 'Desktop Apps', href: '/products/desktop' }
    ]},
    { id: 'services', label: 'Services', href: '/services', children: [
      { id: 'consulting', label: 'Consulting', href: '/services/consulting' },
      { id: 'support', label: 'Support', href: '/services/support' }
    ]},
    { id: 'about', label: 'About', href: '/about' },
    { id: 'contact', label: 'Contact', href: '/contact' }
  ]
</script>

<!-- Horizontal navigation with dropdowns -->
<Navigation items={navItems} variant="horizontal" />

<!-- Centered horizontal navigation -->
<Navigation items={navItems} variant="horizontal" alignment="center" />

<!-- Vertical navigation -->
<Navigation items={navItems} variant="vertical" size="lg" />

<!-- Breadcrumb navigation -->
<Navigation
  items={[
    { id: 'home', label: 'Home', href: '/' },
    { id: 'products', label: 'Products', href: '/products' },
    { id: 'web', label: 'Web Apps', href: '/products/web', active: true }
  ]}
  variant="breadcrumb"
/>

<!-- Right-aligned navigation -->
<Navigation
  items={navItems}
  variant="horizontal"
  alignment="right"
/>

<!-- Justified navigation (items spread evenly) -->
<Navigation
  items={navItems}
  variant="horizontal"
  alignment="justify"
/>

<!-- With custom styling -->
<Navigation
  items={navItems}
  variant="horizontal"
  className="bg-base-200 rounded-lg p-4"
/>

<!-- Small navigation -->
<Navigation
  items={navItems}
  variant="horizontal"
  size="sm"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `NavigationVariant` | `'horizontal'` | Navigation layout variant |
| `size` | `NavigationSize` | `'md'` | Navigation item size |
| `alignment` | `NavigationAlignment` | `'left'` | Navigation alignment (horizontal only) |
| `items` | `NavItem[]` | `[]` | Array of navigation items |
| `className` | `string` | `''` | Additional CSS classes |

## NavItem Interface

```typescript
interface NavItem {
  id: string
  label: string
  href: string
  active?: boolean
  children?: NavItem[]
  icon?: string
  ariaLabel?: string
  className?: string
  disabled?: boolean
}
```

## Variants

### `horizontal`
Horizontal navigation layout with optional dropdown menus. Supports all alignment options.

### `vertical`
Vertical navigation layout with dropdown menus. Size options affect spacing.

### `breadcrumb`
Breadcrumb navigation showing page hierarchy. Shows separators between items.

## Sizes

### `sm`
Small navigation items with reduced spacing and text size.

### `md`
Medium navigation items (default size).

### `lg`
Large navigation items with increased spacing and text size.

## Alignment (Horizontal Only)

### `left`
Left-aligned navigation items (default).

### `center`
Center-aligned navigation items.

### `right`
Right-aligned navigation items.

### `justify`
Navigation items spread evenly across available space.

## Dropdown Features

- **Click to Toggle**: Dropdowns open/close on click
- **Click Outside**: Clicking outside closes dropdowns
- **Keyboard Navigation**: Full keyboard support
- **Hover States**: Visual feedback on hover
- **Smooth Animations**: CSS transitions for dropdown appearance
- **Z-index Management**: Proper layering with other elements
- **Responsive Design**: Works well on all screen sizes

## Accessibility

- **ARIA Attributes**: Proper `aria-expanded`, `aria-haspopup`, `aria-current`
- **Keyboard Navigation**: Tab, Enter, Escape, Arrow keys
- **Screen Reader Support**: Semantic HTML and proper labeling
- **Focus Management**: Proper focus states and management
- **High Contrast**: Good color contrast for accessibility
- **Semantic Structure**: Proper nav element with roles

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Event Handling

- **Click Events**: Proper event handling for navigation items
- **Dropdown Events**: Toggle and close events for dropdowns
- **Keyboard Events**: Full keyboard navigation support
- **Mouse Events**: Hover and click interactions

## Best Practices

1. **Keep Navigation Simple**: Don't overload with too many items
2. **Clear Labels**: Use descriptive and concise labels
3. **Logical Grouping**: Group related items in dropdowns
4. **Mobile Considerations**: Test on mobile devices
5. **Active States**: Always indicate current page/section
6. **Accessibility**: Test with screen readers
7. **Performance**: Avoid deeply nested dropdowns

## Browser Support

- Modern browsers with full CSS Grid/Flexbox support
- Safari, Chrome, Firefox, Edge
- Mobile browsers (iOS Safari, Chrome Mobile)
- Proper fallbacks for older browsers

## Performance

- **Optimized CSS**: Minimal CSS for maximum performance
- **Efficient JavaScript**: Lightweight event handling
- **Minimal DOM**: Efficient DOM structure
- **Lazy Loading**: Dropdowns only render when needed
- **Memory Management**: Proper cleanup of event listeners