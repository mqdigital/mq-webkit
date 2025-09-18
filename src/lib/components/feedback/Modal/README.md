# Modal Component

A comprehensive modal component with focus trapping, keyboard navigation, and flexible customization options for displaying dialog content.

## Features

- **Multiple Sizes**: xs to full screen modal sizes
- **Focus Trapping**: Automatic focus management for accessibility
- **Keyboard Navigation**: ESC to close, tab navigation
- **Flexible Positioning**: top, center, bottom positioning
- **Animation Support**: Smooth open/close animations
- **Backdrop Options**: Click outside to close, backdrop blur
- **Custom Styling**: Full CSS class customization
- **Responsive Design**: Mobile-first approach
- **Accessibility**: ARIA attributes and screen reader support
- **Modal Service**: Programmatic modal control
- **Nested Modals**: Support for multiple modal layers
- **Scroll Management**: Prevents body scroll when open
- **Daisy UI Integration**: Seamless theme support

## Usage

### Basic Modal Usage

```svelte
<script>
  import { Modal } from '$components'
  import { Button } from '$components'
  import { X } from 'lucide-svelte'

  let showModal = false

  function openModal() {
    showModal = true
  }

  function closeModal() {
    showModal = false
  }
</script>

<Button on:click={openModal}>Open Modal</Button>

<Modal
  bind:open={showModal}
  title="Basic Modal"
  size="md"
  closable={true}
  on:close={closeModal}
>
  <div slot="body">
    <p>This is a basic modal with simple content.</p>
    <p>You can put any content here including forms, images, or other components.</p>
  </div>

  <div slot="footer">
    <Button variant="outline" on:click={closeModal}>Cancel</Button>
    <Button on:click={closeModal}>Save Changes</Button>
  </div>
</Modal>
```

### Modal with Custom Content

```svelte
<script>
  import { Modal } from '$components'
  import { Button, FormField } from '$components'
  import { X, User, Mail, Save } from 'lucide-svelte'

  let showModal = false
  let formData = { name: '', email: '' }

  async function handleSubmit() {
    // Handle form submission
    console.log('Form submitted:', formData)
    showModal = false
  }
</script>

<Button on:click={() => showModal = true}>Edit Profile</Button>

<Modal
  bind:open={showModal}
  title="Edit Profile"
  size="lg"
  closable={true}
>
  <div slot="body">
    <form on:submit|preventDefault={handleSubmit}>
      <FormField
        label="Name"
        name="name"
        bind:value={formData.name}
        placeholder="Enter your name"
        required
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        bind:value={formData.email}
        placeholder="Enter your email"
        required
      />
    </form>
  </div>

  <div slot="footer">
    <Button variant="outline" on:click={() => showModal = false}>Cancel</Button>
    <Button type="submit" on:click={handleSubmit} loading={isSubmitting}>
      <Save class="w-4 h-4 mr-2" />
      Save Changes
    </Button>
  </div>
</Modal>
```

### Modal Service Usage

```svelte
<script>
  import { Modal, modal } from '$components'
  import { Button } from '$components'

  function openConfirmModal() {
    modal.open({
      title: 'Confirm Action',
      size: 'sm',
      content: `
        <p>Are you sure you want to delete this item?</p>
        <p class="text-error">This action cannot be undone.</p>
      `,
      actions: [
        { text: 'Cancel', variant: 'outline', onClick: () => modal.close() },
        { text: 'Delete', variant: 'error', onClick: () => handleDelete() }
      ]
    })
  }

  function handleDelete() {
    // Perform delete action
    modal.close()
  }
</script>

<Button on:click={openConfirmModal} variant="error">Delete Item</Button>

<!-- Modal Container -->
<Modal />
```

### Advanced Modal Options

```svelte
<script>
  import { Modal } from '$components'
  import { Button } from '$components'

  let advancedModal = false

  function openAdvancedModal() {
    advancedModal = true
  }
</script>

<Button on:click={openAdvancedModal}>Advanced Modal</Button>

<Modal
  bind:open={advancedModal}
  title="Advanced Modal"
  size="2xl"
  position="center"
  closable={true}
  showOverlay={true}
  closeOnOverlayClick={true}
  closeOnEscape={true}
  trapFocus={true}
  preventScroll={true}
  centered={true}
  animated={true}
  backdropBlur={true}
  className="custom-modal"
  contentClassName="custom-modal-content"
  maxWidth="800px"
  zIndex={9999}
>
  <div slot="body">
    <h3 class="text-lg font-semibold mb-4">Advanced Features</h3>
    <div class="space-y-4">
      <div class="p-4 bg-base-200 rounded-lg">
        <h4 class="font-medium mb-2">Focus Trapping</h4>
        <p class="text-sm">This modal traps focus for better accessibility.</p>
      </div>
      <div class="p-4 bg-base-200 rounded-lg">
        <h4 class="font-medium mb-2">Keyboard Navigation</h4>
        <p class="text-sm">Press ESC to close or use Tab to navigate.</p>
      </div>
    </div>
  </div>

  <div slot="footer">
    <Button variant="outline" on:click={() => advancedModal = false}>Close</Button>
    <Button variant="primary">Save</Button>
  </div>
</Modal>
```

## Props

### Modal Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | `undefined` | Modal title |
| `open` | `boolean` | Required | Whether modal is open |
| `size` | `ModalSize` | `'md'` | Modal size |
| `position` | `ModalPosition` | `'center'` | Modal position |
| `closable` | `boolean` | `true` | Whether to show close button |
| `showOverlay` | `boolean` | `true` | Whether to show overlay |
| `closeOnOverlayClick` | `boolean` | `true` | Close on overlay click |
| `closeOnEscape` | `boolean` | `true` | Close on Escape key |
| `trapFocus` | `boolean` | `true` | Enable focus trapping |
| `dismissible` | `boolean` | `true` | Modal is dismissible |
| `className` | `string` | `''` | Additional CSS classes |
| `contentClassName` | `string` | `''` | Modal content CSS classes |
| `headerClassName` | `string` | `''` | Modal header CSS classes |
| `bodyClassName` | `string` | `''` | Modal body CSS classes |
| `footerClassName` | `string` | `''` | Modal footer CSS classes |
| `maxWidth` | `string` | `undefined` | Maximum modal width |
| `zIndex` | `number` | `9990` | Modal z-index |
| `preventScroll` | `boolean` | `true` | Prevent body scroll |
| `centered` | `boolean` | `true` | Center modal |
| `animated` | `boolean` | `true` | Show animations |
| `fullscreen` | `boolean` | `false` | Fullscreen modal |
| `backdropBlur` | `boolean` | `false` | Enable backdrop blur |

## Modal Sizes

| Size | Max Width | Description |
|------|-----------|-------------|
| `xs` | `320px` | Extra small modal |
| `sm` | `384px` | Small modal |
| `md` | `448px` | Medium modal |
| `lg` | `512px` | Large modal |
| `xl` | `576px` | Extra large modal |
| `2xl` | `672px` | 2X large modal |
| `3xl` | `768px` | 3X large modal |
| `4xl` | `896px` | 4X large modal |
| `5xl` | `1024px` | 5X large modal |
| `full` | `100%` | Full screen modal |

## Modal Positions

| Position | Description |
|----------|-------------|
| `top` | Modal positioned at top of screen |
| `center` | Modal centered vertically |
| `bottom` | Modal positioned at bottom of screen |

## Slots

### `default`
Default slot for modal content (when not using specific slots).

### `header`
Slot for custom modal header content.

```svelte
<Modal bind:open={showModal}>
  <div slot="header">
    <h2 class="text-xl font-bold">Custom Header</h2>
    <p class="text-sm text-base-content/70">Custom subtitle</p>
  </div>
</Modal>
```

### `body`
Slot for modal body content.

```svelte
<Modal bind:open={showModal}>
  <div slot="body">
    <p>Modal body content goes here.</p>
  </div>
</Modal>
```

### `footer`
Slot for modal footer content.

```svelte
<Modal bind:open={showModal}>
  <div slot="footer">
    <button class="btn btn-outline">Cancel</button>
    <button class="btn btn-primary">Save</button>
  </div>
</Modal>
```

## Events

### Modal Events

- `on:open` - Fired when modal is opened
- `on:close` - Fired when modal is closed
- `on:overlay-click` - Fired when overlay is clicked
- `on:escape` - Fired when Escape key is pressed

## Modal Service

The modal service provides programmatic control over modals:

### Methods

```typescript
// Open modal with options
modal.open(options: ModalProps): string

// Close modal by ID
modal.close(id: string): void

// Close all modals
modal.closeAll(): void

// Update modal by ID
modal.update(id: string, options: Partial<ModalProps>): void

// Get modal by ID
modal.get(id: string): ModalProps | undefined

// Get all open modals
modal.getAll(): ModalProps[]
```

### Examples

```javascript
// Open simple modal
const modalId = modal.open({
  title: 'Simple Modal',
  content: '<p>This is a simple modal</p>'
})

// Open modal with actions
modal.open({
  title: 'Confirm Delete',
  content: '<p>Are you sure you want to delete?</p>',
  actions: [
    { text: 'Cancel', variant: 'outline', onClick: () => modal.close(modalId) },
    { text: 'Delete', variant: 'error', onClick: () => handleDelete() }
  ]
})

// Close specific modal
modal.close(modalId)

// Close all modals
modal.closeAll()
```

## Accessibility

The Modal component includes comprehensive accessibility features:

### ARIA Attributes
- `role="dialog"` - Identifies the element as a dialog
- `aria-modal="true"` - Indicates modal is active
- `aria-labelledby` - References the modal title
- `aria-describedby` - References modal description
- `aria-hidden="true"` - Hides background content

### Keyboard Navigation
- **Escape** - Close modal when `closeOnEscape` is true
- **Tab** - Navigate between focusable elements
- **Shift+Tab** - Navigate backwards
- **Enter** - Activate default action

### Focus Management
- **Initial Focus** - Focuses first focusable element
- **Focus Trapping** - Prevents focus from leaving modal
- **Focus Restoration** - Returns focus to trigger element
- **Skip Links** - Allows skipping to modal content

## Animation

The component includes smooth animations for:

- **Fade In/Out**: Opacity transitions
- **Scale**: Subtle scale effects
- **Backdrop**: Background overlay animations
- **Slide**: Position-based animations

## Performance

- **Efficient Rendering**: Only renders when open
- **Memory Management**: Proper cleanup of event listeners
- **Optimized Animations**: Hardware-accelerated CSS transitions
- **Tree-shaking**: Only import used components

## Customization

### Custom Styling

```svelte
<Modal
  bind:open={showModal}
  className="custom-modal"
  contentClassName="custom-modal-content"
  backdropBlur={true}
/>
```

```css
:global(.custom-modal-content) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
}

:global(.custom-modal .modal-backdrop) {
  backdrop-filter: blur(8px);
  background: rgba(0, 0, 0, 0.5);
}
```

### Custom Close Button

```svelte
<Modal bind:open={showModal}>
  <div slot="header">
    <h2>Custom Header</h2>
    <button
      on:click={() => showModal = false}
      class="btn btn-circle btn-ghost"
      aria-label="Close modal"
    >
      <X class="w-4 h-4" />
    </button>
  </div>
</Modal>
```

## Best Practices

1. **Clear Purpose**: Use modals for focused tasks or critical information
2. **Proper Sizing**: Choose appropriate size for content
3. **Accessible Labels**: Provide clear titles and descriptions
4. **Keyboard Support**: Ensure all actions are keyboard accessible
5. **Focus Management**: Test focus trapping and restoration
6. **Mobile Design**: Ensure modals work well on small screens
7. **Loading States**: Show loading indicators for async actions

## Browser Support

- **Modern Browsers**: Full support for required features
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Screen Readers**: Compatible with NVDA, JAWS, VoiceOver

## Integration

The Modal component works well with other components:

```svelte
<script>
  import { Modal, modal } from '$components'
  import { Button, FormField, Alert } from '$components'
  import { Trash2, Save, X } from 'lucide-svelte'

  async function deleteUser() {
    modal.open({
      title: 'Delete User',
      size: 'sm',
      body: `
        <Alert type="warning" class="mb-4">
          This action cannot be undone.
        </Alert>
        <p>Are you sure you want to delete this user?</p>
      `,
      actions: [
        { text: 'Cancel', variant: 'outline', onClick: () => modal.close() },
        { text: 'Delete', variant: 'error', onClick: () => performDelete() }
      ]
    })
  }
</script>

<Button on:click={deleteUser} variant="error">
  <Trash2 class="w-4 h-4 mr-2" />
  Delete User
</Button>

<Modal />
```

## Troubleshooting

**Common Issues:**

1. **Modal not opening**: Check `open` prop and event handlers
2. **Focus not trapped**: Verify `trapFocus` prop
3. **Body still scrollable**: Check `preventScroll` prop
4. **Animations not working**: Check CSS transitions
5. **Overlay not clickable**: Verify `closeOnOverlayClick` prop

**Debug Tips:**

1. Use browser dev tools to inspect modal state
2. Check console for error messages
3. Verify focus management with keyboard
4. Test on different screen sizes
5. Check for conflicting CSS rules

## Examples

### Confirmation Modal

```svelte
<script>
  import { Modal } from '$components'
  import { Button, Alert } from '$components'
  import { AlertTriangle, X, Check } from 'lucide-svelte'

  let showConfirm = false

  function confirmAction() {
    showConfirm = true
  }

  function handleConfirm() {
    // Perform action
    showConfirm = false
  }
</script>

<Button on:click={confirmAction} variant="warning">Delete Item</Button>

<Modal bind:open={showConfirm} title="Confirm Action" size="sm">
  <div slot="body">
    <Alert type="warning">
      <AlertTriangle class="w-5 h-5" />
      <div>
        <p class="font-semibold">Warning</p>
        <p>This action cannot be undone. Are you sure you want to continue?</p>
      </div>
    </Alert>
  </div>

  <div slot="footer">
    <Button variant="outline" on:click={() => showConfirm = false}>
      <X class="w-4 h-4 mr-2" />
      Cancel
    </Button>
    <Button variant="error" on:click={handleConfirm}>
      <Check class="w-4 h-4 mr-2" />
      Delete
    </Button>
  </div>
</Modal>
```

### Form Modal

```svelte
<script>
  import { Modal } from '$components'
  import { Button, FormField } from '$components'
  import { Save, X } from 'lucide-svelte'

  let showForm = false
  let formData = { name: '', email: '', role: '' }

  async function submitForm() {
    // Submit form logic
    showForm = false
  }
</script>

<Button on:click={() => showForm = true}>Add User</Button>

<Modal bind:open={showForm} title="Add New User" size="lg">
  <div slot="body">
    <form class="space-y-4">
      <FormField
        label="Name"
        name="name"
        bind:value={formData.name}
        placeholder="Enter full name"
        required
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        bind:value={formData.email}
        placeholder="Enter email address"
        required
      />
      <FormField
        label="Role"
        name="role"
        type="select"
        bind:value={formData.role}
        options={[
          { value: 'user', label: 'User' },
          { value: 'admin', label: 'Administrator' },
          { value: 'moderator', label: 'Moderator' }
        ]}
        required
      />
    </form>
  </div>

  <div slot="footer">
    <Button variant="outline" on:click={() => showForm = false}>
      <X class="w-4 h-4 mr-2" />
      Cancel
    </Button>
    <Button on:click={submitForm}>
      <Save class="w-4 h-4 mr-2" />
      Add User
    </Button>
  </div>
</Modal>
```