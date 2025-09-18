# Input Component

A flexible input component with built-in validation, multiple variants, and comprehensive accessibility support.

## Features

- **Multiple Variants**: default, bordered, ghost, primary
- **Size Options**: xs, sm, md, lg
- **Built-in Validation**: Email, required field, and custom validation
- **Error Handling**: Visual error states with error messages
- **Label Support**: Integrated label with required indicator
- **Helper Text**: Optional helper text below input
- **Full Width**: Responsive width control
- **Accessibility**: Full keyboard navigation and ARIA support
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Input } from '$components'
  let email = ''
  let password = ''
</script>

<!-- Basic input -->
<Input
  bind:value={email}
  type="email"
  label="Email Address"
  placeholder="Enter your email"
/>

<!-- With validation -->
<Input
  bind:value={email}
  type="email"
  label="Email Address"
  placeholder="Enter your email"
  required={true}
/>

<!-- With error state -->
<Input
  bind:value={password}
  type="password"
  label="Password"
  placeholder="Enter your password"
  error="Password is too short"
  helper="Must be at least 8 characters long"
/>

<!-- Different variants -->
<Input variant="bordered" label="Bordered Input" />
<Input variant="ghost" label="Ghost Input" />
<Input variant="primary" label="Primary Input" />

<!-- Different sizes -->
<Input size="xs" label="Extra Small" />
<Input size="sm" label="Small" />
<Input size="lg" label="Large" />

<!-- Disabled state -->
<Input
  disabled={true}
  value="Disabled input"
  label="Disabled"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `InputSize` | `'md'` | Input size |
| `variant` | `InputVariant` | `'default'` | Input visual variant |
| `type` | `InputType` | `'text'` | Input type |
| `placeholder` | `string` | `''` | Placeholder text |
| `value` | `string` | `''` | Input value (two-way bindable) |
| `disabled` | `boolean` | `false` | Whether input is disabled |
| `readonly` | `boolean` | `false` | Whether input is read-only |
| `required` | `boolean` | `false` | Whether input is required |
| `error` | `string` | `''` | Error message to display |
| `label` | `string` | `''` | Input label |
| `helper` | `string` | `''` | Helper text |
| `fullWidth` | `boolean` | `true` | Whether input takes full width |
| `className` | `string` | `''` | Additional CSS classes |

## Events

All standard HTML input events are supported:
- `on:input`
- `on:change`
- `on:blur`
- `on:focus`
- `on:keydown`
- `on:keyup`

## Validation

The component provides built-in validation for:
- **Required fields**: Shows error when required field is empty
- **Email validation**: Validates email format on blur
- **Custom errors**: Display custom error messages via `error` prop

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Full keyboard navigation support
- Proper ARIA attributes and labels
- Focus management
- Screen reader support with descriptive labels
- Error state announcements
- Required field indicators