# Dialog Component

A specialized dialog component for confirmations, alerts, and user decisions with predefined actions and streamlined interface.

## Features

- **Dialog Types**: info, success, warning, error, confirm, danger
- **Predefined Actions**: Confirm/cancel with customizable text
- **Promise-based API**: Easy async/await usage
- **Keyboard Support**: Enter to confirm, Escape to cancel
- **Multiple Sizes**: xs, sm, md, lg for different content lengths
- **Icon Integration**: Automatic icons based on dialog type
- **Loading States**: Async action handling with loading indicators
- **Accessibility**: Full ARIA support and focus management
- **Animation Support**: Smooth open/close transitions
- **Custom Actions**: Support for custom action buttons
- **Destructive Actions**: Special styling for dangerous operations
- **Daisy UI Integration**: Seamless theme support

## Usage

### Basic Alert Dialog

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  async function showAlert() {
    await dialog.alert('Operation completed successfully!', 'Success')
  }

  async function showError() {
    await dialog.alert('An error occurred while processing your request.', 'Error')
  }
</script>

<div class="space-x-4">
  <Button on:click={showAlert}>Show Success Alert</Button>
  <Button on:click={showError} variant="error">Show Error Alert</Button>
</div>

<!-- Dialog Container -->
<Dialog />
```

### Confirm Dialog

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  async function deleteUser() {
    const confirmed = await dialog.confirm(
      'Are you sure you want to delete this user? This action cannot be undone.',
      'Confirm Delete'
    )

    if (confirmed) {
      // Perform delete operation
      console.log('User deleted')
    }
  }

  async function saveChanges() {
    const confirmed = await dialog.confirm(
      'Do you want to save your changes before leaving?',
      'Unsaved Changes'
    )

    if (confirmed) {
      // Save changes
      console.log('Changes saved')
    }
  }
</script>

<div class="space-x-4">
  <Button on:click={deleteUser} variant="error">Delete User</Button>
  <Button on:click={saveChanges}>Save Changes</Button>
</div>

<Dialog />
```

### Custom Dialog

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  let showCustomDialog = false

  async function showCustom() {
    const confirmed = await dialog.show({
      title: 'Custom Dialog',
      message: 'This is a custom dialog with custom actions and styling.',
      type: 'info',
      size: 'lg',
      confirmText: 'Yes, Continue',
      cancelText: 'No, Go Back',
      showCancel: true,
      confirmable: true,
      destructive: false,
      maxWidth: '500px'
    })

    if (confirmed) {
      console.log('Custom action confirmed')
    }
  }
</script>

<Button on:click={showCustom}>Show Custom Dialog</Button>

<Dialog />
```

### Programmatic Usage with Custom Actions

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  async function showActionDialog() {
    // This would be implemented in the dialog service
    const result = await dialog.show({
      title: 'Choose an Action',
      message: 'What would you like to do with this file?',
      type: 'info',
      actions: [
        {
          text: 'Open',
          variant: 'primary',
          onClick: () => console.log('Opening file'),
          closeOnClick: true
        },
        {
          text: 'Download',
          variant: 'secondary',
          onClick: () => console.log('Downloading file'),
          closeOnClick: true
        },
        {
          text: 'Delete',
          variant: 'error',
          onClick: () => console.log('Deleting file'),
          closeOnClick: true
        },
        {
          text: 'Cancel',
          variant: 'ghost',
          closeOnClick: true
        }
      ]
    })
  }
</script>

<Button on:click={showActionDialog}>Show Action Dialog</Button>

<Dialog />
```

### Async Action Handling

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  async function asyncConfirm() {
    const confirmed = await dialog.confirm(
      'This will permanently delete your account. Are you sure?',
      'Delete Account'
    )

    if (confirmed) {
      try {
        // Show loading state
        dialog.show({
          title: 'Deleting Account',
          message: 'Please wait while we delete your account...',
          type: 'info',
          confirmable: false,
          showCancel: false
        })

        // Simulate async operation
        await new Promise(resolve => setTimeout(resolve, 2000))

        // Show success
        await dialog.alert('Account deleted successfully!', 'Success')
      } catch (error) {
        await dialog.alert('Failed to delete account. Please try again.', 'Error')
      }
    }
  }
</script>

<Button on:click={asyncConfirm} variant="error">Delete Account</Button>

<Dialog />
```

## Props

### Dialog Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | `undefined` | Dialog title |
| `message` | `string` | Required | Dialog message content |
| `type` | `DialogType` | `'info'` | Dialog type |
| `open` | `boolean` | Required | Whether dialog is open |
| `confirmText` | `string` | `'OK'` | Confirm button text |
| `cancelText` | `string` | `'Cancel'` | Cancel button text |
| `showCancel` | `boolean` | `false` | Whether to show cancel button |
| `confirmable` | `boolean` | `true` | Whether dialog is confirmable |
| `destructive` | `boolean` | `false` | Whether action is destructive |
| `size` | `DialogSize` | `'md'` | Dialog size |
| `className` | `string` | `''` | Additional CSS classes |
| `icon` | `string` | `undefined` | Custom icon |
| `animated` | `boolean` | `true` | Show animations |
| `zIndex` | `number` | `9995` | Dialog z-index |
| `closeOnOverlayClick` | `boolean` | `false` | Close on overlay click |
| `closeOnEscape` | `boolean` | `true` | Close on Escape key |
| `maxWidth` | `string` | `undefined` | Maximum dialog width |
| `preventScroll` | `boolean` | `true` | Prevent body scroll |

## Dialog Types

| Type | Description | Default Icon | Default Colors |
|------|-------------|---------------|---------------|
| `info` | Information dialog | Info | Blue |
| `success` | Success dialog | CheckCircle | Green |
| `warning` | Warning dialog | AlertTriangle | Yellow |
| `error` | Error dialog | XCircle | Red |
| `confirm` | Confirmation dialog | HelpCircle | Blue |
| `danger` | Dangerous action dialog | AlertTriangle | Red |

## Dialog Sizes

| Size | Max Width | Best For |
|------|-----------|-----------|
| `xs` | `320px` | Short messages |
| `sm` | `384px` | Standard confirmations |
| `md` | `448px` | Longer messages |
| `lg` | `512px` | Complex dialogs |

## Dialog Service

The dialog service provides convenient methods for common dialog patterns:

### Methods

```typescript
// Show simple alert
dialog.alert(message: string, title?: string): Promise<void>

// Show confirmation dialog
dialog.confirm(message: string, title?: string): Promise<boolean>

// Show custom dialog
dialog.show(options: DialogOptions): Promise<boolean>

// Close current dialog
dialog.close(): void
```

### Return Values

- `alert()` resolves when user clicks OK
- `confirm()` resolves to `true` for confirm, `false` for cancel
- `show()` resolves based on action clicked

## Events

### Dialog Events

- `on:confirm` - Fired when confirm button is clicked
- `on:cancel` - Fired when cancel button is clicked
- `on:close` - Fired when dialog is closed
- `on:action` - Fired when any action button is clicked

## Accessibility

The Dialog component includes comprehensive accessibility features:

### ARIA Attributes
- `role="alertdialog"` - Identifies as alert dialog
- `role="dialog"` - Identifies as dialog
- `aria-modal="true"` - Indicates modal state
- `aria-labelledby` - References dialog title
- `aria-describedby` - References dialog message
- `aria-live="assertive"` - For important announcements

### Keyboard Navigation
- **Enter** - Confirm action (for confirm dialogs)
- **Escape** - Cancel/close dialog
- **Tab** - Navigate between buttons
- **Shift+Tab** - Navigate backwards

### Focus Management
- **Initial Focus** - Focuses confirm button
- **Focus Trapping** - Prevents leaving dialog
- **Focus Restoration** - Returns to trigger element

## Animation

The component includes smooth animations for:

- **Fade In/Out**: Opacity transitions
- **Scale**: Subtle scale effects
- **Backdrop**: Background overlay animations
- **Button States**: Hover and active animations

## Customization

### Custom Icons

```svelte
<Dialog
  bind:open={showDialog}
  title="Custom Icon"
  message="This dialog has a custom icon."
  icon="⚡"
/>
```

### Custom Styling

```svelte
<Dialog
  bind:open={showDialog}
  className="custom-dialog"
  contentClassName="custom-dialog-content"
/>
```

```css
:global(.custom-dialog-content) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
}

:global(.custom-dialog .dialog-backdrop) {
  backdrop-filter: blur(8px);
}
```

## Best Practices

1. **Clear Messages**: Use concise, action-oriented messages
2. **Appropriate Types**: Choose dialog type based on severity
3. **Confirm Destructive Actions**: Always confirm dangerous operations
4. **Keyboard Support**: Ensure all actions are keyboard accessible
5. **Loading States**: Show loading for async operations
6. **Error Handling**: Handle errors gracefully with dialogs
7. **Mobile Design**: Ensure dialogs work well on small screens

## Browser Support

- **Modern Browsers**: Full support for required features
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Screen Readers**: Compatible with NVDA, JAWS, VoiceOver

## Integration

The Dialog component works well with other components:

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button, Card, Alert } from '$components'
  import { Trash2, Save, AlertTriangle } from 'lucide-svelte'

  async function handleDelete() {
    const confirmed = await dialog.confirm(
      'Are you sure you want to delete this item? This action cannot be undone.',
      'Confirm Delete'
    )

    if (confirmed) {
      // Perform delete
      console.log('Item deleted')
    }
  }

  async function handleSave() {
    const confirmed = await dialog.confirm(
      'Do you want to save your changes?',
      'Unsaved Changes'
    )

    if (confirmed) {
      // Save changes
      console.log('Changes saved')
    }
  }
</script>

<Card>
  <div class="flex gap-4">
    <Button on:click={handleSave} variant="primary">
      <Save class="w-4 h-4 mr-2" />
      Save
    </Button>
    <Button on:click={handleDelete} variant="error">
      <Trash2 class="w-4 h-4 mr-2" />
      Delete
    </Button>
  </div>
</Card>

<Dialog />
```

## Troubleshooting

**Common Issues:**

1. **Dialog not opening**: Check `open` prop and service initialization
2. **Promise not resolving**: Verify action handlers
3. **Animations not working**: Check CSS transitions
4. **Focus issues**: Verify focus trapping is enabled
5. **Mobile problems**: Check responsive styling

**Debug Tips:**

1. Use browser dev tools to inspect dialog state
2. Check console for promise rejections
3. Verify keyboard navigation
4. Test on different screen sizes
5. Check for conflicting CSS rules

## Examples

### Delete Confirmation

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  async function deleteFile() {
    const confirmed = await dialog.show({
      title: 'Delete File',
      message: 'Are you sure you want to delete "important-document.pdf"? This action cannot be undone.',
      type: 'danger',
      confirmText: 'Delete File',
      cancelText: 'Cancel',
      destructive: true,
      showCancel: true
    })

    if (confirmed) {
      // Delete file logic
      console.log('File deleted')
    }
  }
</script>

<Button on:click={deleteFile} variant="error">Delete File</Button>

<Dialog />
```

### Form Exit Confirmation

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button, FormField } from '$components'

  let formData = { name: '', email: '' }
  let formDirty = false

  function markDirty() {
    formDirty = true
  }

  async function navigateAway() {
    if (formDirty) {
      const confirmed = await dialog.confirm(
        'You have unsaved changes. Are you sure you want to leave?',
        'Unsaved Changes'
      )

      if (!confirmed) {
        return
      }
    }

    // Navigate away
    console.log('Navigating away...')
  }
</script>

<form on:input={markDirty}>
  <FormField
    label="Name"
    name="name"
    bind:value={formData.name}
  />
  <FormField
    label="Email"
    name="email"
    type="email"
    bind:value={formData.email}
  />
</form>

<Button on:click={navigateAway}>Navigate Away</Button>

<Dialog />
```

### Multi-Step Dialog

```svelte
<script>
  import { Dialog, dialog } from '$components'
  import { Button } from '$components'

  let step = 0

  function showMultiStepDialog() {
    showFirstStep()
  }

  async function showFirstStep() {
    const confirmed = await dialog.show({
      title: 'Step 1 of 3',
      message: 'This is the first step of a multi-step process. Do you want to continue?',
      type: 'info',
      confirmText: 'Continue',
      cancelText: 'Cancel'
    })

    if (confirmed) {
      showSecondStep()
    }
  }

  async function showSecondStep() {
    const confirmed = await dialog.show({
      title: 'Step 2 of 3',
      message: 'Please confirm your decision before proceeding to the final step.',
      type: 'warning',
      confirmText: 'Continue',
      cancelText: 'Go Back'
    })

    if (confirmed) {
      showFinalStep()
    } else {
      showFirstStep()
    }
  }

  async function showFinalStep() {
    await dialog.show({
      title: 'Step 3 of 3',
      message: 'This is the final step. Click OK to complete the process.',
      type: 'success',
      confirmText: 'Complete',
      showCancel: false
    })
  }
</script>

<Button on:click={showMultiStepDialog}>Start Multi-Step Dialog</Button>

<Dialog />
```