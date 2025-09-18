# ContactForm Component

A comprehensive contact form component with validation, multiple layouts, and flexible styling for collecting user inquiries and feedback.

## Features

- **Multiple Layouts**: inline, stacked, custom arrangements
- **Form Validation**: Built-in validation with custom rules
- **Field Types**: Support for various input types (text, email, phone, textarea, etc.)
- **Error Handling**: Inline error messages and validation feedback
- **Success States**: Success message display and form reset options
- **Loading States**: Submit button loading states
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { ContactForm, Button, Alert } from '$components'
</script>

<!-- Basic contact form -->
<ContactForm
  title="Get in Touch"
  subtitle="We'd love to hear from you"
  validate={true}
  showSuccess={true}
  submitText="Send Message"
  resetOnSubmit={true}
/>

<!-- Inline contact form -->
<ContactForm
  inline={true}
  validate={true}
  submitText="Quick Contact"
>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div class="form-field">
      <label class="block text-sm font-medium mb-1">Name</label>
      <input type="text" name="name" required class="input input-bordered w-full" />
    </div>
    <div class="form-field">
      <label class="block text-sm font-medium mb-1">Email</label>
      <input type="email" name="email" required class="input input-bordered w-full" />
    </div>
    <div class="form-field">
      <label class="block text-sm font-medium mb-1">Subject</label>
      <input type="text" name="subject" class="input input-bordered w-full" />
    </div>
  </div>
  <div class="form-field mt-4">
    <label class="block text-sm font-medium mb-1">Message</label>
    <textarea name="message" rows="3" required class="textarea textarea-bordered w-full"></textarea>
  </div>
</ContactForm>

<!-- Contact form with custom fields -->
<ContactForm
  title="Contact Sales"
  subtitle="Our sales team will get back to you within 24 hours"
  validate={true}
>
  <div class="space-y-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium mb-1">First Name</label>
        <input type="text" name="firstName" required class="input input-bordered w-full" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Last Name</label>
        <input type="text" name="lastName" required class="input input-bordered w-full" />
      </div>
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Work Email</label>
      <input type="email" name="email" required class="input input-bordered w-full" />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Company</label>
      <input type="text" name="company" class="input input-bordered w-full" />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Phone Number</label>
      <input type="tel" name="phone" class="input input-bordered w-full" />
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">How can we help?</label>
      <select name="helpType" class="select select-bordered w-full">
        <option value="">Select an option</option>
        <option value="demo">Request a Demo</option>
        <option value="pricing">Pricing Information</option>
        <option value="enterprise">Enterprise Solutions</option>
        <option value="support">Technical Support</option>
        <option value="other">Other</option>
      </select>
    </div>

    <div>
      <label class="block text-sm font-medium mb-1">Message</label>
      <textarea name="message" rows="4" required class="textarea textarea-bordered w-full"></textarea>
    </div>

    <div class="form-control">
      <label class="label cursor-pointer">
        <input type="checkbox" name="newsletter" class="checkbox mr-2" />
        <span class="label-text">Subscribe to our newsletter</span>
      </label>
    </div>
  </div>
</ContactForm>

<!-- Minimal contact form -->
<ContactForm
  inline={true}
  validate={true}
  submitText="Send"
  className="bg-base-200 p-4 rounded-lg"
>
  <div class="flex flex-col sm:flex-row gap-3">
    <input type="text" name="name" placeholder="Your name" required class="input input-bordered flex-1" />
    <input type="email" name="email" placeholder="Your email" required class="input input-bordered flex-1" />
    <button type="submit" class="btn btn-primary">Send</button>
  </div>
</ContactForm>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | `'Contact Us'` | Form title |
| `subtitle` | `string` | `''` | Form subtitle or description |
| `inline` | `boolean` | `false` | Whether to show form fields inline |
| `validate` | `boolean` | `true` | Whether to enable form validation |
| `showSuccess` | `boolean` | `true` | Whether to show success message |
| `submitText` | `string` | `'Send Message'` | Custom submit button text |
| `resetOnSubmit` | `boolean` | `true` | Whether to reset form after submission |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `default`
Main content slot for custom form fields.

### `success`
Slot for custom success message.

### `error`
Slot for custom error message.

## Form Fields

The component supports various form field types:

### Text Inputs
```svelte
<input type="text" name="name" required class="input input-bordered" />
```

### Email Inputs
```svelte
<input type="email" name="email" required class="input input-bordered" />
```

### Phone Inputs
```svelte
<input type="tel" name="phone" class="input input-bordered" />
```

### Textarea
```svelte
<textarea name="message" rows="4" required class="textarea textarea-bordered"></textarea>
```

### Select Dropdown
```svelte
<select name="subject" class="select select-bordered">
  <option value="">Select subject</option>
  <option value="general">General Inquiry</option>
  <option value="support">Technical Support</option>
</select>
```

### Checkboxes
```svelte
<label class="label cursor-pointer">
  <input type="checkbox" name="newsletter" class="checkbox mr-2" />
  <span class="label-text">Subscribe to newsletter</span>
</label>
```

## Validation

The component includes built-in validation for:

- **Required Fields**: Marks fields as required
- **Email Format**: Validates email addresses
- **Phone Format**: Optional phone number validation
- **Min/Max Length**: Character count validation
- **Custom Rules**: Support for custom validation functions

## Form States

### Loading State
Shows a loading spinner on the submit button during form submission.

### Success State
Displays a success message and optionally resets the form.

### Error State
Shows validation errors and submission errors.

## Responsive Design

- **Mobile**: Single column layout
- **Tablet**: Optimized spacing and layout
- **Desktop**: Full form functionality
- **Large Screens**: Consistent spacing and layout

## Accessibility

- **Semantic HTML**: Proper `<form>`, `<label>`, and input elements
- **ARIA Attributes**: `aria-required`, `aria-invalid`, `aria-describedby`
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for form elements
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Clear Labels**: Use descriptive field labels
2. **Required Fields**: Mark required fields clearly
3. **Validation Feedback**: Provide immediate validation feedback
4. **Error Messages**: Use clear, actionable error messages
5. **Mobile First**: Design for mobile screens first
6. **Security**: Include CSRF protection and rate limiting
7. **Accessibility**: Ensure proper contrast and labels

## Advanced Usage

### Custom Validation
```svelte
<script>
  import { ContactForm } from '$components'

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function validatePhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
    return phone ? phoneRegex.test(phone) : true
  }
</script>

<ContactForm validate={true}>
  <!-- Form fields with custom validation -->
</ContactForm>
```

### Form Submission Handler
```svelte
<script>
  import { ContactForm } from '$components'

  async function handleSubmit(formData) {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to submit form')
      }

      return await response.json()
    } catch (error) {
      console.error('Form submission error:', error)
      throw error
    }
  }
</script>

<ContactForm on:submit={handleSubmit} />
```

### Multi-Step Form
```svelte
<script>
  import { ContactForm } from '$components'
  let currentStep = 0

  function nextStep() {
    currentStep++
  }

  function prevStep() {
    currentStep--
  }
</script>

<ContactForm>
  {#if currentStep === 0}
    <!-- Step 1: Basic Information -->
    <div class="space-y-4">
      <input type="text" name="name" placeholder="Full name" required class="input input-bordered w-full" />
      <input type="email" name="email" placeholder="Email address" required class="input input-bordered w-full" />
      <button type="button" on:click={nextStep} class="btn btn-primary">Next</button>
    </div>
  {:else if currentStep === 1}
    <!-- Step 2: Message -->
    <div class="space-y-4">
      <textarea name="message" placeholder="Your message" rows="4" required class="textarea textarea-bordered w-full"></textarea>
      <div class="flex gap-2">
        <button type="button" on:click={prevStep} class="btn btn-outline">Back</button>
        <button type="submit" class="btn btn-primary">Send Message</button>
      </div>
    </div>
  {/if}
</ContactForm>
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

The ContactForm component works well with other components:

```svelte
<ContactForm
  title="Get Started"
  subtitle="Fill out the form below and we'll be in touch"
>
  <!-- Form fields -->
</ContactForm>

<Toast />
<Alert />
```

## Troubleshooting

**Common Issues:**

1. **Form not submitting**: Check form validation and required fields
2. **Validation errors not showing**: Verify validation rules and error display
3. **Success message not appearing**: Check form submission handler
4. **Mobile responsiveness**: Test on various screen sizes
5. **Accessibility issues**: Verify proper labels and ARIA attributes

**Debug Tips:**

1. Use browser dev tools to inspect form state
2. Test form validation with various inputs
3. Check form submission network requests
4. Verify accessibility with screen readers
5. Test keyboard navigation and focus management