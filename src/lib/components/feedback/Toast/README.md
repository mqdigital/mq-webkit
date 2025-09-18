# Toast Component

A comprehensive toast notification system for displaying temporary messages to users with multiple types, positions, and customization options.

## Features

- **Multiple Toast Types**: success, error, warning, info, loading
- **Flexible Positioning**: 6 different screen positions
- **Auto-hide**: Configurable duration with manual close option
- **Progress Bar**: Visual countdown indicator
- **Actions**: Custom action buttons with handlers
- **Queue System**: Multiple toasts with maximum limit
- **Accessibility**: Proper ARIA attributes and keyboard navigation
- **Animation**: Smooth transitions and animations
- **Custom Icons**: Support for custom icons per toast
- **Responsive Design**: Mobile-first approach
- **Daisy UI Integration**: Seamless theme support

## Usage

### Basic Toast Usage

```svelte
<script>
  import { Toast, toast } from '$components'
  import { Check, X, AlertTriangle, Info, Loader2 } from 'lucide-svelte'

  function showToast() {
    toast.success('Operation completed successfully!')
  }

  function showErrorToast() {
    toast.error('Something went wrong. Please try again.')
  }

  function showWarningToast() {
    toast.warning('This action cannot be undone.')
  }

  function showInfoToast() {
    toast.info('New updates are available.')
  }

  function showLoadingToast() {
    toast.loading('Processing your request...')
  }
</script>

<div class="space-x-4">
  <button on:click={showToast} class="btn btn-primary">Success</button>
  <button on:click={showErrorToast} class="btn btn-error">Error</button>
  <button on:click={showWarningToast} class="btn btn-warning">Warning</button>
  <button on:click={showInfoToast} class="btn btn-info">Info</button>
  <button on:click={showLoadingToast} class="btn btn-secondary">Loading</button>
</div>

<!-- Toast Container -->
<Toast position="top-right" maxToasts={5} />
```

### Advanced Toast Usage

```svelte
<script>
  import { Toast, toast } from '$components'

  function showAdvancedToast() {
    toast.show({
      message: 'File uploaded successfully!',
      title: 'Upload Complete',
      type: 'success',
      duration: 5000,
      closable: true,
      showProgress: true,
      actionText: 'View File',
      onAction: () => {
        console.log('View file action clicked')
      }
    })
  }

  function showPersistentToast() {
    toast.show({
      message: 'Important system maintenance scheduled',
      title: 'System Notice',
      type: 'warning',
      persistent: true,
      closable: true,
      actionText: 'Learn More',
      onAction: () => {
        // Navigate to maintenance page
      }
    })
  }

  function showCustomIconToast() {
    toast.show({
      message: 'Your settings have been saved',
      type: 'success',
      icon: 'check-circle',
      duration: 3000
    })
  }
</script>

<Toast position="bottom-center" maxToasts={3} />
```

### Toast Container Customization

```svelte
<script>
  import { Toast } from '$components'
</script>

<!-- Top right position -->
<Toast position="top-right" maxToasts={4} className="mt-4 mr-4" />

<!-- Bottom left position -->
<Toast position="bottom-left" maxToasts={3} className="mb-4 ml-4" />

<!-- Top center position -->
<Toast position="top-center" maxToasts={2} className="mt-4" />

<!-- Custom z-index -->
<Toast position="top-right" maxToasts={5} zIndex={9999} />
```

## Props

### Toast Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `message` | `string` | Required | Toast message content |
| `title` | `string` | `undefined` | Toast title |
| `type` | `ToastType` | `'info'` | Toast type |
| `position` | `ToastPosition` | `'top-right'` | Toast position |
| `show` | `boolean` | `true` | Whether toast is visible |
| `duration` | `number` | `4000` | Auto-hide duration in ms |
| `closable` | `boolean` | `true` | Whether to show close button |
| `showProgress` | `boolean` | `true` | Whether to show progress bar |
| `actionText` | `string` | `undefined` | Action button text |
| `icon` | `string` | `undefined` | Custom icon name |
| `className` | `string` | `''` | Additional CSS classes |
| `id` | `string` | Auto-generated | Unique toast identifier |
| `maxWidth` | `string` | `'400px'` | Maximum toast width |
| `persistent` | `boolean` | `false` | Whether toast is persistent |

### Toast Container Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `position` | `ToastPosition` | `'top-right'` | Container position |
| `maxToasts` | `number` | `5` | Maximum number of toasts |
| `className` | `string` | `''` | Additional CSS classes |
| `zIndex` | `number` | `9990` | Container z-index |

## Toast Types

| Type | Description | Default Icon | Default Color |
|------|-------------|---------------|---------------|
| `success` | Success messages | CheckCircle | Green |
| `error` | Error messages | XCircle | Red |
| `warning` | Warning messages | AlertTriangle | Yellow |
| `info` | Information messages | Info | Blue |
| `loading` | Loading indicators | Loader2 | Gray |

## Toast Positions

| Position | Description |
|-----------|-------------|
| `top-right` | Top right corner of screen |
| `top-left` | Top left corner of screen |
| `top-center` | Top center of screen |
| `bottom-right` | Bottom right corner of screen |
| `bottom-left` | Bottom left corner of screen |
| `bottom-center` | Bottom center of screen |

## Toast Service

The toast service provides convenience methods for showing different types of toasts:

### Methods

```typescript
// Show success toast
toast.success(message: string, options?: Omit<ToastProps, 'type'>): string

// Show error toast
toast.error(message: string, options?: Omit<ToastProps, 'type'>): string

// Show warning toast
toast.warning(message: string, options?: Omit<ToastProps, 'type'>): string

// Show info toast
toast.info(message: string, options?: Omit<ToastProps, 'type'>): string

// Show loading toast
toast.loading(message: string, options?: Omit<ToastProps, 'type'>): string

// Show custom toast
toast.show(options: ToastProps): string

// Hide toast by ID
toast.hide(id: string): void

// Hide all toasts
toast.clear(): void

// Update toast by ID
toast.update(id: string, options: Partial<ToastProps>): void
```

### Examples

```javascript
// Success toast with custom duration
toast.success('Profile updated successfully!', {
  duration: 3000,
  actionText: 'View Profile',
  onAction: () => navigateTo('/profile')
})

// Error toast with custom styling
toast.error('Failed to save changes', {
  title: 'Error',
  duration: 6000,
  closable: true,
  showProgress: false
})

// Warning toast with persistence
toast.warning('Your session is about to expire', {
  persistent: true,
  actionText: 'Refresh',
  onAction: () => refreshSession()
})

// Loading toast that updates to success
const toastId = toast.loading('Processing payment...')
// Later...
toast.update(toastId, {
  type: 'success',
  message: 'Payment processed successfully!',
  duration: 3000
})
```

## Events

### Toast Events

- `on:close` - Fired when toast is closed
- `on:action` - Fired when action button is clicked
- `on:timeout` - Fired when toast auto-hides

### Container Events

- `on:add` - Fired when toast is added to container
- `on:remove` - Fired when toast is removed from container

## Customization

### Custom Icons

```svelte
<script>
  import { toast } from '$components'
  import { Star, Gift, Bell } from 'lucide-svelte'
</script>

<button on:click={() => {
  toast.show({
    message: 'You earned a new achievement!',
    type: 'success',
    icon: 'trophy'
  })
}}>
  Show Achievement
</button>
```

### Custom Styling

```svelte
<Toast
  position="top-right"
  className="custom-toast-container"
  customToastClass="my-custom-toast"
/>
```

```css
:global(.my-custom-toast) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}
```

## Accessibility

- **ARIA Attributes**: `role="alert"`, `aria-live="polite"`, `aria-atomic="true"`
- **Keyboard Navigation**: Tab navigation, Escape to close
- **Screen Reader Support**: Proper announcements and labels
- **Focus Management**: Focus trapping for interactive toasts
- **Color Contrast**: WCAG AA compliant colors

## Animation

The component includes smooth animations for:

- **Enter/Exit**: Slide and fade animations
- **Progress Bar**: Animated countdown
- **Button Interactions**: Hover and active states
- **Stacking**: Smooth positioning when multiple toasts

## Performance

- **Efficient Updates**: Minimal DOM manipulation
- **Memory Management**: Proper cleanup of timeouts and event listeners
- **Optimized Animations**: Hardware-accelerated CSS transitions
- **Tree-shaking**: Only import used components

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers

## Integration

The Toast component works well with other components:

```svelte
<script>
  import { Toast, toast } from '$components'
  import { Button, Card } from '$components'

  async function handleSave() {
    const toastId = toast.loading('Saving changes...')

    try {
      await saveData()
      toast.update(toastId, {
        type: 'success',
        message: 'Changes saved successfully!'
      })
    } catch (error) {
      toast.update(toastId, {
        type: 'error',
        message: 'Failed to save changes'
      })
    }
  }
</script>

<Card>
  <Button on:click={handleSave}>Save Changes</Button>
</Card>

<Toast position="top-right" />
```

## Best Practices

1. **Clear Messages**: Use concise, actionable toast messages
2. **Appropriate Duration**: Set duration based on message length
3. **Strategic Positioning**: Place toasts where they won't interfere with content
4. **Error Handling**: Always provide error toasts for failed operations
5. **Loading States**: Show loading toasts for async operations
6. **User Control**: Allow users to dismiss toasts manually
7. **Context Awareness**: Position toasts based on current screen content

## Troubleshooting

**Common Issues:**

1. **Toasts not showing**: Check container position and z-index
2. **Toasts not auto-hiding**: Verify duration is not set to 0
3. **Actions not working**: Check action handler function
4. **Styling issues**: Verify CSS classes and Daisy UI configuration
5. **Animation issues**: Check CSS transitions and browser support

**Debug Tips:**

1. Use browser dev tools to inspect toast elements
2. Check console for error messages
3. Verify toast service is properly initialized
4. Test on different screen sizes
5. Check for conflicting CSS rules

## Examples

### Form Submission with Toast Feedback

```svelte
<script>
  import { Toast, toast } from '$components'
  import { FormField, Button } from '$components'

  async function handleSubmit() {
    const toastId = toast.loading('Submitting form...')

    try {
      await submitForm()
      toast.success('Form submitted successfully!')
    } catch (error) {
      toast.error('Form submission failed. Please try again.')
    }
  }
</script>

<form on:submit|preventDefault={handleSubmit}>
  <FormField label="Email" name="email" type="email" required />
  <Button type="submit">Submit</Button>
</form>

<Toast position="top-right" />
```

### Real-time Updates

```svelte
<script>
  import { Toast, toast } from '$components'

  // Simulate real-time updates
  function simulateUpdate() {
    toast.info('New message received', {
      actionText: 'View',
      onAction: () => viewMessage()
    })
  }
</script>

<Button on:click={simulateUpdate}>Simulate Update</Button>
<Toast position="bottom-right" />
```