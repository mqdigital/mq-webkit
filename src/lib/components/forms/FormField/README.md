# FormField Component

A comprehensive form field component that provides consistent styling, validation, and behavior for all types of form inputs including text fields, textareas, selects, checkboxes, radio buttons, and more.

## Features

- **Multiple Input Types**: text, email, password, number, textarea, select, checkbox, radio, file, date, etc.
- **Consistent Styling**: Unified appearance across all form field types
- **Validation Support**: Built-in validation with error display
- **Accessibility**: Proper ARIA attributes and keyboard navigation
- **Responsive Design**: Mobile-first approach with breakpoints
- **Flexible Layouts**: horizontal, vertical, and inline layouts
- **Custom Sizing**: Multiple size options from xs to xl
- **Icon Support**: Start and end icons for visual enhancement
- **Help Text**: Built-in help text and descriptions
- **Daisy UI Integration**: Seamless theme support
- **Input Masks**: Pattern masking for formatted inputs
- **Options Support**: Complete select, radio, and checkbox options handling

## Usage

```svelte
<script>
  import { FormField } from '$components'
  import { Mail, Lock, User, Eye, EyeOff } from 'lucide-svelte'
</script>

<!-- Text input field -->
<FormField
  label="Email Address"
  name="email"
  type="email"
  placeholder="Enter your email"
  required={true}
  helpText="We'll never share your email with anyone else."
  icon="mail"
/>

<!-- Password input field -->
<FormField
  label="Password"
  name="password"
  type="password"
  placeholder="Enter your password"
  required={true}
  minLength={8}
  helpText="Must be at least 8 characters long"
/>

<!-- Textarea field -->
<FormField
  label="Message"
  name="message"
  type="textarea"
  placeholder="Enter your message"
  rows={4}
  required={true}
/>

<!-- Select dropdown -->
<FormField
  label="Country"
  name="country"
  type="select"
  placeholder="Select a country"
  options={[
    { value: 'us', label: 'United States' },
    { value: 'ca', label: 'Canada' },
    { value: 'uk', label: 'United Kingdom' }
  ]}
/>

<!-- Checkbox field -->
<FormField
  label="I agree to the terms and conditions"
  name="terms"
  type="checkbox"
  required={true}
/>

<!-- Radio buttons -->
<FormField
  label="Preferred Contact Method"
  name="contactMethod"
  type="radio"
  options={[
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'sms', label: 'SMS' }
  ]}
/>

<!-- Number input -->
<FormField
  label="Age"
  name="age"
  type="number"
  placeholder="Enter your age"
  min={18}
  max={100}
/>

<!-- File input -->
<FormField
  label="Upload Profile Picture"
  name="avatar"
  type="file"
  accept="image/*"
  helpText="JPG, PNG or GIF files only, max 5MB"
/>

<!-- Date input -->
<FormField
  label="Date of Birth"
  name="dob"
  type="date"
  placeholder="Select date"
/>

<!-- Horizontal layout -->
<FormField
  label="Username"
  name="username"
  type="text"
  placeholder="Enter username"
  layout="horizontal"
  required={true}
/>

<!-- Inline layout -->
<FormField
  label="Email"
  name="email"
  type="email"
  placeholder="your@email.com"
  layout="inline"
  size="sm"
/>

<!-- With validation error -->
<FormField
  label="Email Address"
  name="email"
  type="email"
  placeholder="Enter your email"
  error="Please enter a valid email address"
  required={true}
/>

<!-- With end icon (password toggle example) -->
<FormField
  label="Password"
  name="password"
  type="password"
  placeholder="Enter password"
  endIcon="eye"
/>

<!-- Custom styled field -->
<FormField
  label="Phone Number"
  name="phone"
  type="tel"
  placeholder="(555) 123-4567"
  variant="outlined"
  size="lg"
  className="custom-phone-field"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | `undefined` | Field label |
| `name` | `string` | Required | Field name (for form submission) |
| `type` | `FieldType` | `'text'` | Field input type |
| `placeholder` | `string` | `undefined` | Field placeholder text |
| `value` | `any` | `undefined` | Field value (controlled) |
| `required` | `boolean` | `false` | Whether field is required |
| `disabled` | `boolean` | `false` | Whether field is disabled |
| `readonly` | `boolean` | `false` | Whether field is read-only |
| `helpText` | `string` | `undefined` | Field help text |
| `error` | `string` | `undefined` | Field error message |
| `description` | `string` | `undefined` | Field description text |
| `className` | `string` | `''` | Additional CSS classes |
| `inputClassName` | `string` | `''` | Input element CSS classes |
| `labelClassName` | `string` | `''` | Label CSS classes |
| `size` | `FormFieldSize` | `'md'` | Field size |
| `variant` | `FormFieldVariant` | `'default'` | Field visual variant |
| `layout` | `FormFieldLayout` | `'vertical'` | Field layout type |
| `showRequiredIndicator` | `boolean` | `true` | Show asterisk for required fields |
| `icon` | `string` | `undefined` | Icon to show before input |
| `endIcon` | `string` | `undefined` | Icon to show after input |
| `mask` | `string` | `undefined` | Input mask pattern |
| `pattern` | `string` | `undefined` | Validation pattern |
| `minLength` | `number` | `undefined` | Minimum length |
| `maxLength` | `number` | `undefined` | Maximum length |
| `min` | `number \| string` | `undefined` | Minimum value |
| `max` | `number \| string` | `undefined` | Maximum value |
| `step` | `number \| string` | `undefined` | Step value |
| `multiple` | `boolean` | `false` | Multiple selection |
| `rows` | `number` | `3` | Textarea rows |
| `accept` | `string` | `undefined` | File accept types |
| `options` | `FormFieldOption[]` | `undefined` | Field options |
| `defaultValue` | `any` | `undefined` | Default value |

## Input Types

### Text Inputs
- `text` - Standard text input
- `email` - Email input with validation
- `password` - Password input (masked)
- `number` - Number input
- `tel` - Telephone input
- `url` - URL input
- `search` - Search input
- `color` - Color picker

### Date/Time Inputs
- `date` - Date picker
- `time` - Time picker
- `datetime-local` - Date and time picker

### Special Inputs
- `textarea` - Multi-line text area
- `select` - Dropdown selection
- `checkbox` - Checkbox
- `radio` - Radio button
- `file` - File upload
- `range` - Range slider

## Field Sizes

| Size | Description |
|------|-------------|
| `xs` | Extra small - compact fields |
| `sm` | Small - reduced padding |
| `md` | Medium - default size |
| `lg` | Large - increased padding |
| `xl` | Extra large - prominent fields |

## Field Variants

| Variant | Description |
|---------|-------------|
| `default` | Standard bordered input |
| `outlined` | Outlined input with border |
| `filled` | Filled background input |
| `underlined` | Underlined input only |

## Layout Types

| Layout | Description |
|---------|-------------|
| `vertical` | Default - label above input |
| `horizontal` | Label beside input |
| `inline` | Compact inline layout |

## Options Format

```typescript
interface FormFieldOption {
  value: string | number    // Option value
  label: string            // Option label
  description?: string     // Optional description
  disabled?: boolean       // Whether option is disabled
  group?: string           // Option group (for select)
}
```

## Form Validation

The FormField component supports validation through several props:

```svelte
<FormField
  label="Email"
  name="email"
  type="email"
  pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
  required={true}
  error={emailError}
/>
```

### Validation Props
- `required` - Marks field as required
- `pattern` - Regular expression pattern
- `minLength` / `maxLength` - Length constraints
- `min` / `max` - Value constraints
- `error` - Error message display

## Accessibility

- **Semantic HTML**: Proper form elements and labels
- **ARIA Attributes**: `aria-required`, `aria-invalid`, `aria-describedby`
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Compatible with assistive technologies
- **Focus Management**: Proper focus states and tab order

## Events

The component dispatches standard DOM events:

- `on:input` - When field value changes
- `on:change` - When field loses focus after change
- `on:focus` - When field gains focus
- `on:blur` - When field loses focus
- `on:keydown` - Key press events

## Styling

The component uses Daisy UI classes for consistent theming:

### Input Classes
- `input` - Base input styling
- `input-bordered` - Bordered variant
- `input-primary` - Primary color variant
- `input-error` - Error state
- `input-success` - Success state

### Size Classes
- `input-xs` to `input-xl` - Size variants

### State Classes
- `input-disabled` - Disabled state
- `input-ghost` - Ghost variant

## Best Practices

1. **Clear Labels**: Always provide descriptive labels
2. **Required Fields**: Use `required` prop for required fields
3. **Help Text**: Provide helpful hints and constraints
4. **Error Messages**: Show clear, actionable error messages
5. **Accessibility**: Ensure proper keyboard navigation
6. **Responsive Design**: Test on various screen sizes
7. **Form Groups**: Group related fields logically

## Advanced Usage

### Custom Icons
```svelte
<FormField
  label="Search"
  name="search"
  type="search"
  icon="search"
  endIcon="x"
/>
```

### Input Masking
```svelte
<FormField
  label="Phone"
  name="phone"
  type="tel"
  placeholder="(555) 123-4567"
  pattern="[\(]\d{3}[\)]\s\d{3}[-]\d{4}"
/>
```

### Conditional Fields
```svelte
{#if showPasswordField}
  <FormField
    label="Password"
    name="password"
    type="password"
    required={true}
  />
{/if}
```

### Custom Validation
```svelte
<script>
  let emailError = ''

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      emailError = 'Please enter a valid email address'
    } else {
      emailError = ''
    }
  }
</script>

<FormField
  label="Email"
  name="email"
  type="email"
  on:input={(e) => validateEmail(e.target.value)}
  error={emailError}
/>
```

## Performance

- **Lazy Loading**: Consider lazy loading for complex forms
- **Debounced Validation**: Debounce input validation for performance
- **Optimized Rendering**: Efficient Svelte reactivity
- **Minimal JavaScript**: Only load necessary form validation
- **CSS Animations**: Hardware-accelerated transitions

## Browser Support

- **Modern Browsers**: Full support for HTML5 form elements
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The FormField component works well with other components:

```svelte
<FormField
  label="Email"
  name="email"
  type="email"
  required={true}
/>

<Alert message={emailError} type="error" />
<Button type="submit">Submit</Button>
```

## Troubleshooting

**Common Issues:**

1. **Form not submitting**: Check validation and required fields
2. **Validation errors not showing**: Verify error prop and validation
3. **Field not responsive**: Check layout and size props
4. **Accessibility issues**: Verify proper labels and ARIA attributes
5. **Styling issues**: Check CSS classes and Daisy UI configuration

**Debug Tips:**

1. Use browser dev tools to inspect form state
2. Test form validation with various inputs
3. Check form submission network requests
4. Verify accessibility with screen readers
5. Test keyboard navigation and focus management

## Migration Guide

### From Native HTML
```html
<!-- Before -->
<label>Email</label>
<input type="email" name="email" required>

<!-- After -->
<FormField
  label="Email"
  name="email"
  type="email"
  required={true}
/>
```

### From Other Libraries
The FormField component provides a unified API for all input types, replacing multiple component types with a single, consistent interface.