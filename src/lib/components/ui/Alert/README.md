# Alert Component

A versatile alert component for displaying important messages, notifications, and feedback to users.

## Features

- **Multiple Variants**: info, success, warning, error
- **Size Options**: sm, md, lg
- **Dismissible**: Optional dismiss functionality
- **Icons**: Built-in semantic icons for each variant
- **Custom Content**: Support for custom content via slots
- **Accessibility**: Proper ARIA attributes and keyboard navigation
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Alert, Button } from '$components'
</script>

<!-- Basic alert -->
<Alert>
  <h3 class="font-bold">Information!</h3>
  <div class="text-xs">This is an informational message.</div>
</Alert>

<!-- With variants -->
<Alert variant="info">
  <h3 class="font-bold">Info!</h3>
  <div class="text-xs">This is an informational message.</div>
</Alert>

<Alert variant="success">
  <h3 class="font-bold">Success!</h3>
  <div class="text-xs">Your action was completed successfully.</div>
</Alert>

<Alert variant="warning">
  <h3 class="font-bold">Warning!</h3>
  <div class="text-xs">Please review your input.</div>
</Alert>

<Alert variant="error">
  <h3 class="font-bold">Error!</h3>
  <div class="text-xs">Something went wrong.</div>
</Alert>

<!-- Dismissible alert -->
<Alert variant="success" dismissible={true}>
  <h3 class="font-bold">Success!</h3>
  <div class="text-xs">Your changes have been saved.</div>
</Alert>

<!-- Without icon -->
<Alert variant="info" icon={false}>
  <h3 class="font-bold">No Icon!</h3>
  <div class="text-xs">This alert has no icon.</div>
</Alert>

<!-- With different sizes -->
<Alert variant="warning" size="sm">
  <h3 class="font-bold">Small Warning!</h3>
  <div class="text-xs">This is a small warning.</div>
</Alert>

<Alert variant="error" size="lg">
  <h3 class="font-bold">Large Error!</h3>
  <div class="text-xs">This is a large error message.</div>
</Alert>

<!-- Custom content -->
<Alert variant="success">
  <div>
    <h3 class="font-bold text-lg">Welcome!</h3>
    <p class="mt-2">Your account has been created successfully.</p>
    <div class="mt-4">
      <Button variant="primary" size="sm">Get Started</Button>
    </div>
  </div>
</Alert>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `AlertVariant` | `'info'` | Alert type variant |
| `size` | `AlertSize` | `'md'` | Alert size |
| `dismissible` | `boolean` | `false` | Whether alert can be dismissed |
| `icon` | `boolean` | `true` | Whether to show icon |
| `className` | `string` | `''` | Additional CSS classes |

## Events

| Event | Description |
|-------|-------------|
| `ondismiss` | Triggered when alert is dismissed |

## Slots

The Alert component supports custom content via the default slot. You can override the default content structure entirely.

## Variants

### `info`
Blue informational alert with info icon.

### `success`
Green success alert with checkmark icon.

### `warning`
Yellow warning alert with triangle icon.

### `error`
Red error alert with X icon.

## Sizes

### `sm`
Small alert with reduced padding and text size.

### `md`
Medium alert (default size).

### `lg`
Large alert with increased padding and text size.

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Proper ARIA attributes (`role="alert"`)
- Semantic icons for each alert type
- Keyboard navigation for dismiss button
- Screen reader friendly
- Good color contrast for all variants
- Focus management for interactive elements

## Best Practices

1. Use appropriate variants for different message types
2. Keep alert messages concise and actionable
3. Use dismissible alerts for temporary notifications
4. Consider using larger alerts for important messages
5. Test with screen readers for accessibility
6. Use clear, descriptive language in alert content
7. Avoid using too many alerts simultaneously

## Animation

The component includes smooth transitions for dismiss functionality. The alert fades out when dismissed for a better user experience.