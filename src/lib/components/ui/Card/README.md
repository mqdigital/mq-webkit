# Card Component

A versatile card component with flexible slot system, multiple variants, and comprehensive customization options.

## Features

- **Multiple Variants**: default, bordered, compact, image-full
- **Size Options**: sm, md, lg
- **Flexible Slots**: figure, title, content, actions
- **Interactive States**: hoverable, clickable, disabled
- **Image Support**: Built-in image slot with cover option
- **Daisy UI Integration**: Seamless theme support
- **Accessibility**: Proper ARIA attributes and keyboard support

## Usage

```svelte
<script>
  import { Card, Button } from '$components'
</script>

<!-- Basic card -->
<Card>
  <h2 slot="title">Card Title</h2>
  <p>Card content goes here.</p>
  <div slot="actions">
    <Button variant="primary">Action</Button>
  </div>
</Card>

<!-- Card with image -->
<Card variant="image-full">
  <figure slot="figure">
    <img src="/image.jpg" alt="Card image" />
  </figure>
  <div class="card-body">
    <h2 class="card-title">Card with Image</h2>
    <p>This card has a full-width image.</p>
  </div>
</Card>

<!-- Bordered card -->
<Card variant="bordered" hoverable={true}>
  <h2 slot="title">Bordered Card</h2>
  <p>This card has a border and hover effect.</p>
</Card>

<!-- Compact card -->
<Card variant="compact">
  <h2 slot="title">Compact Card</h2>
  <p>This card has compact spacing.</p>
</Card>

<!-- Clickable card -->
<Card clickable={true} on:click={handleClick}>
  <h2 slot="title">Clickable Card</h2>
  <p>Click this card to trigger an action.</p>
</Card>

<!-- Card with actions -->
<Card>
  <h2 slot="title">Actions Card</h2>
  <p>This card has action buttons.</p>
  <div slot="actions" class="card-actions justify-end">
    <Button variant="ghost">Cancel</Button>
    <Button variant="primary">Save</Button>
  </div>
</Card>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `CardVariant` | `'default'` | Card visual variant |
| `size` | `CardSize` | `'md'` | Card size |
| `hoverable` | `boolean` | `false` | Whether card has hover effects |
| `clickable` | `boolean` | `false` | Whether card is clickable |
| `disabled` | `boolean` | `false` | Whether card is disabled |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

The Card component provides several slots for flexible content:

### `figure`
Slot for card images or figures. Use with `<figure>` tag for semantic HTML.

### `title`
Slot for card title. Automatically wrapped in `<h2 class="card-title">` if used.

### Default slot
Main content area of the card.

### `actions`
Slot for action buttons. Use with `card-actions` class for proper spacing.

## Events

- `on:click` - Triggered when card is clicked (if clickable)
- `on:mouseenter` - Triggered when mouse enters card
- `on:mouseleave` - Triggered when mouse leaves card

## Variants

### `default`
Standard card appearance.

### `bordered`
Card with a border around it.

### `compact`
Reduced spacing for dense content.

### `image-full`
Image covers the entire card background.

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Semantic HTML structure with proper ARIA roles
- Keyboard navigation support for clickable cards
- Screen reader friendly with proper labeling
- Disabled state support
- Focus management for interactive cards

## Best Practices

1. Use meaningful titles in the title slot for better accessibility
2. Provide alternative text for images in the figure slot
3. Use appropriate contrast ratios for text content
4. Consider the compact variant for dense information displays
5. Use hoverable states to indicate interactivity