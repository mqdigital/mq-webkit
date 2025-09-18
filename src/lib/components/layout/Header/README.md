# Header Component

A flexible header component with navigation slots, responsive design, and multiple positioning options.

## Features

- **Multiple Variants**: default, sticky, fixed, static
- **Size Options**: sm, md, lg
- **Positioning**: top, bottom
- **Flexible Slots**: logo, navigation, actions, sub-navigation, mobile menu
- **Responsive Design**: Built-in mobile menu support
- **Styling Options**: Shadow and border variants
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Header, Button, Badge, Navigation } from '$components'
</script>

<!-- Basic header -->
<Header>
  <div slot="logo">
    <h1 class="text-xl font-bold">My App</h1>
  </div>

  <nav slot="navigation">
    <a href="/" class="hover:text-primary">Home</a>
    <a href="/about" class="hover:text-primary">About</a>
    <a href="/contact" class="hover:text-primary">Contact</a>
  </nav>

  <div slot="actions">
    <Button variant="ghost" size="sm">Sign In</Button>
    <Button size="sm">Get Started</Button>
  </div>
</Header>

<!-- Sticky header with shadow -->
<Header variant="sticky" shadow={true} bordered={true}>
  <div slot="logo">
    <div class="flex items-center space-x-2">
      <div class="w-8 h-8 bg-primary rounded"></div>
      <span class="font-bold text-lg">Brand</span>
    </div>
  </div>

  <nav slot="navigation">
    <a href="#" class="text-primary font-medium">Dashboard</a>
    <a href="#" class="hover:text-primary">Projects</a>
    <a href="#" class="hover:text-primary">Team</a>
    <a href="#" class="hover:text-primary">Settings</a>
  </nav>

  <div slot="actions">
    <Badge variant="success">Pro</Badge>
    <Button variant="ghost" size="sm">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    </Button>
  </div>
</Header>

<!-- Fixed header with sub-navigation -->
<Header variant="fixed" size="lg">
  <div slot="logo">
    <h1 class="text-2xl font-bold">Enterprise Platform</h1>
  </div>

  <nav slot="navigation">
    <div class="flex space-x-6">
      <a href="#" class="hover:text-primary">Products</a>
      <a href="#" class="hover:text-primary">Solutions</a>
      <a href="#" class="hover:text-primary">Pricing</a>
      <a href="#" class="hover:text-primary">Resources</a>
    </div>
  </nav>

  <div slot="actions">
    <Button variant="outline">Contact Sales</Button>
    <Button>Free Trial</Button>
  </div>

  <!-- Sub-navigation slot -->
  <nav slot="subNavigation" class="flex space-x-4 text-sm">
    <a href="#" class="text-primary font-medium">Getting Started</a>
    <a href="#" class="hover:text-primary">Documentation</a>
    <a href="#" class="hover:text-primary">API Reference</a>
    <a href="#" class="hover:text-primary">Support</a>
  </nav>
</Header>

<!-- Header with mobile menu -->
<Header>
  <div slot="logo">
    <h1 class="text-xl font-bold">Mobile App</h1>
  </div>

  <nav slot="navigation" class="hidden md:flex space-x-6">
    <a href="#" class="hover:text-primary">Features</a>
    <a href="#" class="hover:text-primary">Pricing</a>
    <a href="#" class="hover:text-primary">About</a>
  </nav>

  <div slot="actions">
    <Button variant="ghost" size="sm" class="md:hidden">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </Button>
    <Button size="sm" class="hidden md:block">Get Started</Button>
  </div>

  <!-- Mobile menu slot -->
  <nav slot="mobileMenu" class="px-4 py-2 space-y-2">
    <a href="#" class="block py-2 hover:text-primary">Features</a>
    <a href="#" class="block py-2 hover:text-primary">Pricing</a>
    <a href="#" class="block py-2 hover:text-primary">About</a>
    <Button variant="primary" size="sm" class="w-full mt-4">Get Started</Button>
  </nav>
</Header>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `HeaderSize` | `'md'` | Header size |
| `variant` | `HeaderVariant` | `'default'` | Header positioning variant |
| `position` | `HeaderPosition` | `'top'` | Header position |
| `shadow` | `boolean` | `false` | Whether header has shadow |
| `bordered` | `boolean` | `false` | Whether header has border |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `logo`
Slot for logo, brand name, or site title.

### `navigation`
Slot for primary navigation links.

### `actions`
Slot for action buttons, user menu, notifications, etc.

### `subNavigation`
Slot for secondary navigation links (optional).

### `mobileMenu`
Slot for mobile-specific navigation menu (optional).

## Variants

### `default`
Standard header with normal document flow.

### `sticky`
Header sticks to top of viewport when scrolling.

### `fixed`
Header is fixed at top of viewport.

### `static`
Static positioned header (default behavior).

## Sizes

### `sm`
Small header with reduced padding.

### `md`
Medium header (default size).

### `lg`
Large header with increased padding.

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Proper ARIA attributes (`role="banner"`)
- Semantic HTML structure with `<header>` element
- Keyboard navigation support
- Screen reader friendly
- Focus management for interactive elements

## Responsive Design

- Built-in responsive classes for mobile breakpoints
- Separate mobile menu slot for mobile-specific navigation
- Flexible layout that adapts to different screen sizes
- Touch-friendly interactive elements

## Best Practices

1. Use appropriate variants for different use cases (sticky for navigation headers, fixed for app headers)
2. Keep navigation items concise and organized
3. Use the mobile menu slot for mobile-specific navigation patterns
4. Consider adding a border or shadow for better visual separation
5. Test keyboard navigation and screen reader accessibility
6. Use semantic HTML within slots for better accessibility
7. Ensure consistent branding in the logo slot across pages

## Performance

- Optimized CSS with minimal JavaScript overhead
- Efficient reactivity with Svelte's component system
- Proper CSS containment for better rendering performance
- Minimal DOM manipulation for better runtime performance