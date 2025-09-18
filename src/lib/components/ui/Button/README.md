# Button Component

A versatile button component with multiple variants, sizes, and states.

## Features

- **Multiple Variants**: primary, secondary, accent, ghost, link, outline, success, warning, error, info
- **Size Options**: xs, sm, md, lg, xl
- **Loading States**: Built-in loading spinner
- **Disabled States**: Proper disabled styling
- **Full Width**: Optional full-width button
- **Accessibility**: Full keyboard navigation support
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Button } from '$components'
</script>

<!-- Basic button -->
<Button>Click me</Button>

<!-- With variant -->
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>

<!-- With size -->
<Button size="lg">Large Button</Button>
<Button size="sm">Small Button</Button>

<!-- Loading state -->
<Button loading={true}>Loading...</Button>

<!-- Disabled state -->
<Button disabled={true}>Disabled</Button>

<!-- Full width -->
<Button fullWidth={true}>Full Width</Button>

<!-- Click handler -->
<Button on:click={handleClick}>Click Handler</Button>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `ButtonSize` | `'md'` | Button size |
| `variant` | `ButtonVariant` | `'primary'` | Button color variant |
| `disabled` | `boolean` | `false` | Whether button is disabled |
| `loading` | `boolean` | `false` | Whether button shows loading state |
| `fullWidth` | `boolean` | `false` | Whether button takes full width |
| `className` | `string` | `''` | Additional CSS classes |

## Events

All standard HTML button events are supported:
- `on:click`
- `on:mouseenter`
- `on:mouseleave`
- `on:focus`
- `on:blur`
- `on:keydown`
- `on:keyup`

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Full keyboard navigation support
- Proper ARIA attributes
- Focus management
- Screen reader support