# Sidebar Component

A versatile sidebar component with multiple positioning options, collapsible functionality, and overlay support for responsive navigation.

## Features

- **Multiple Positions**: left, right
- **Behavior Variants**: default, overlay, push, drawer
- **Size Options**: sm, md, lg, xl
- **Collapsible**: Can collapse/expand with animation
- **Overlay Support**: Backdrop overlay for mobile navigation
- **Responsive Design**: Works well on all screen sizes
- **Flexible Slots**: logo, title, content, footer
- **Accessibility**: Proper ARIA attributes and keyboard navigation
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Sidebar, Button, Navigation } from '$components'
  let sidebarOpen = false
  let sidebarCollapsed = false
</script>

<!-- Basic sidebar -->
<Sidebar>
  <div slot="logo">
    <div class="w-8 h-8 bg-primary rounded"></div>
  </div>
  <h2 slot="title">My App</h2>

  <Navigation
    variant="vertical"
    items={[
      { id: 'dashboard', label: 'Dashboard', href: '/dashboard', active: true },
      { id: 'users', label: 'Users', href: '/users' },
      { id: 'settings', label: 'Settings', href: '/settings' }
    ]}
  />
</Sidebar>

<!-- Collapsible sidebar -->
<Sidebar collapsible={true} bind:collapsed={sidebarCollapsed}>
  <div slot="logo">
    <div class="w-8 h-8 bg-primary rounded"></div>
  </div>
  <h2 slot="title">Admin Panel</h2>

  <Navigation variant="vertical" size="lg" />
</Sidebar>

<!-- Overlay sidebar (mobile menu) -->
<Sidebar
  variant="overlay"
  bind:open={sidebarOpen}
  overlay={true}
  size="lg"
>
  <div slot="logo">
    <div class="w-8 h-8 bg-primary rounded"></div>
  </div>
  <h2 slot="title">Mobile Menu</h2>

  <Navigation variant="vertical" />
</Sidebar>

<!-- Right sidebar -->
<Sidebar position="right" variant="push" bind:open={sidebarOpen}>
  <div slot="logo">
    <div class="w-8 h-8 bg-secondary rounded"></div>
  </div>
  <h2 slot="title">Filters</h2>

  <div class="p-4 space-y-4">
    <!-- Filter content -->
    <div>
      <h3 class="font-medium mb-2">Categories</h3>
      <div class="space-y-2">
        <label class="flex items-center space-x-2">
          <input type="checkbox" class="checkbox" />
          <span>Technology</span>
        </label>
        <label class="flex items-center space-x-2">
          <input type="checkbox" class="checkbox" />
          <span>Design</span>
        </label>
      </div>
    </div>
  </div>
</Sidebar>

<!-- Drawer sidebar -->
<Sidebar
  variant="drawer"
  bind:open={sidebarOpen}
  size="xl"
  position="right"
>
  <div slot="logo">
    <div class="w-8 h-8 bg-accent rounded"></div>
  </div>
  <h2 slot="title">Settings</h2>

  <div class="p-4 space-y-6">
    <!-- Settings content -->
    <div>
      <h3 class="font-medium mb-2">Appearance</h3>
      <div class="space-y-2">
        <label class="flex items-center space-x-2">
          <input type="radio" name="theme" value="light" class="radio" />
          <span>Light Mode</span>
        </label>
        <label class="flex items-center space-x-2">
          <input type="radio" name="theme" value="dark" class="radio" />
          <span>Dark Mode</span>
        </label>
      </div>
    </div>
  </div>
</Sidebar>

<!-- Button to toggle sidebar -->
<Button on:click={() => sidebarOpen = !sidebarOpen}>
  Toggle Sidebar
</Button>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `position` | `SidebarPosition` | `'left'` | Sidebar position |
| `variant` | `SidebarVariant` | `'default'` | Sidebar behavior variant |
| `size` | `SidebarSize` | `'md'` | Sidebar size |
| `open` | `boolean` | `false` | Whether sidebar is open (for overlay/push/drawer) |
| `collapsible` | `boolean` | `false` | Whether sidebar can be collapsed |
| `collapsed` | `boolean` | `false` | Whether sidebar is collapsed |
| `overlay` | `boolean` | `false` | Whether to show overlay backdrop |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `logo`
Slot for logo or brand icon.

### `title`
Slot for sidebar title (hidden when collapsed).

### Default slot
Main content area for navigation or other content.

### `footer`
Slot for footer content (user info, actions, etc.).

## Variants

### `default`
Standard sidebar that's always visible.

### `overlay`
Sidebar overlays content with backdrop (good for mobile).

### `push`
Sidebar pushes content when opened.

### `drawer`
Drawer-style sidebar that slides in from side.

## Positions

### `left`
Sidebar positioned on the left side (default).

### `right`
Sidebar positioned on the right side.

## Sizes

### `sm`
Small sidebar (192px wide, 64px when collapsed).

### `md`
Medium sidebar (256px wide, 80px when collapsed).

### `lg`
Large sidebar (320px wide, 96px when collapsed).

### `xl`
Extra large sidebar (384px wide, 112px when collapsed).

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Responsive Design

- **Desktop**: Fixed sidebar with optional collapse
- **Tablet**: Can be overlay or push variant
- **Mobile**: Overlay or drawer variant with backdrop
- **Touch-friendly**: Proper touch targets and gestures

## Accessibility

- Proper ARIA attributes (`role="complementary"`)
- Keyboard navigation support
- Screen reader friendly with proper labeling
- Focus management for interactive elements
- High contrast for better visibility
- Semantic HTML structure

## Best Practices

1. **Use Appropriate Variants**: Choose variant based on use case (default for desktop, overlay for mobile)
2. **Keep Content Organized**: Group related items together
3. **Consider Mobile Experience**: Use overlay/drawer for mobile navigation
4. **Provide Clear Labels**: Use descriptive text for navigation items
5. **Test Accessibility**: Ensure keyboard navigation works properly
6. **Performance**: Avoid heavy content in overlay/drawer variants
7. **Consistent Behavior**: Maintain consistent sidebar behavior across pages

## Advanced Usage

### Nested Navigation
```svelte
<Sidebar>
  <Navigation
    variant="vertical"
    items={[
      {
        id: 'products',
        label: 'Products',
        children: [
          { id: 'web', label: 'Web Apps', href: '/products/web' },
          { id: 'mobile', label: 'Mobile Apps', href: '/products/mobile' }
        ]
      }
    ]}
  />
</Sidebar>
```

### User Profile in Footer
```svelte
<Sidebar>
  <!-- Navigation content -->

  <div slot="footer">
    <div class="flex items-center space-x-3">
      <div class="w-8 h-8 bg-primary rounded-full"></div>
      <div>
        <p class="font-medium text-sm">John Doe</p>
        <p class="text-xs text-base-content/70">Admin</p>
      </div>
    </div>
  </div>
</Sidebar>
```

### Custom Collapse Behavior
```svelte
<Sidebar
  collapsible={true}
  bind:collapsed={sidebarCollapsed}
  on:collapse={() => console.log('Sidebar collapsed')}
>
  <!-- Content -->
</Sidebar>
```

## Browser Support

- Modern browsers with CSS Grid/Flexbox support
- Proper CSS transitions for animations
- Responsive design works across all devices
- Graceful degradation for older browsers

## Performance

- **Lightweight**: Minimal CSS and JavaScript overhead
- **Efficient**: Optimized rendering with Svelte reactivity
- **Fast**: Smooth animations and transitions
- **Memory**: Proper cleanup of event listeners
- **SEO**: Semantic HTML structure for search engines