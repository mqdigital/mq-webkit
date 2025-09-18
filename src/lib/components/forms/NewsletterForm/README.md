# NewsletterForm Component

A comprehensive newsletter subscription form with email validation, consent management, and flexible layouts for collecting user email subscriptions.

## Features

- **Multiple Layouts**: inline, stacked, minimal, card variants
- **Email Validation**: Built-in email format validation
- **Name Collection**: Optional name field for personalization
- **GDPR Compliance**: Consent checkbox with customizable text
- **Form States**: Loading, success, and error states
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support
- **Custom Fields**: Support for additional form fields

## Usage

```svelte
<script>
  import { NewsletterForm } from '$components'
</script>

<!-- Basic newsletter form -->
<NewsletterForm
  title="Subscribe to Our Newsletter"
  subtitle="Get the latest updates and exclusive content"
  validate={true}
  showSuccess={true}
  submitText="Subscribe"
/>

<!-- Inline newsletter form -->
<NewsletterForm
  layout="inline"
  placeholder="Enter your email"
  submitText="Join"
  className="bg-base-200 p-4 rounded-lg"
/>

<!-- Newsletter form with name field -->
<NewsletterForm
  title="Stay Updated"
  subtitle="Join our community of developers"
  includeName={true}
  requireConsent={true}
  consentText="I agree to receive marketing emails and accept the privacy policy"
/>

<!-- Minimal newsletter form -->
<NewsletterForm
  layout="minimal"
  placeholder="Your email address"
  submitText="Subscribe"
  className="bg-transparent"
/>

<!-- Card newsletter form -->
<NewsletterForm
  layout="card"
  title="Get Exclusive Content"
  subtitle="Subscribe to receive tips, tutorials, and special offers"
  includeName={true}
  requireConsent={true}
  variant="accent"
/>

<!-- Newsletter form with custom fields -->
<NewsletterForm
  title="Join Our Community"
  subtitle="Get weekly updates about our products"
  includeName={true}
>
  <div class="form-control mt-4">
    <label class="label cursor-pointer">
      <span class="label-text">I'm interested in:</span>
    </label>
    <div class="space-y-2">
      <label class="label cursor-pointer">
        <input type="checkbox" name="interests" value="development" class="checkbox mr-2" />
        <span class="label-text">Web Development</span>
      </label>
      <label class="label cursor-pointer">
        <input type="checkbox" name="interests" value="design" class="checkbox mr-2" />
        <span class="label-text">UI/UX Design</span>
      </label>
      <label class="label cursor-pointer">
        <input type="checkbox" name="interests" value="mobile" class="checkbox mr-2" />
        <span class="label-text">Mobile Development</span>
      </label>
    </div>
  </div>
</NewsletterForm>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | `'Subscribe to Our Newsletter'` | Form title |
| `subtitle` | `string` | `''` | Form subtitle or description |
| `placeholder` | `string` | `'Enter your email address'` | Email input placeholder |
| `submitText` | `string` | `'Subscribe'` | Submit button text |
| `validate` | `boolean` | `true` | Whether to enable form validation |
| `showSuccess` | `boolean` | `true` | Whether to show success message |
| `resetOnSubmit` | `boolean` | `true` | Whether to reset form after submission |
| `includeName` | `boolean` | `false` | Whether to include name field |
| `requireConsent` | `boolean` | `false` | Whether to require consent checkbox |
| `consentText` | `string` | `'I agree to receive marketing emails'` | Custom consent text |
| `layout` | `NewsletterLayout` | `'stacked'` | Form layout variant |
| `variant` | `NewsletterVariant` | `'default'` | Form visual variant |
| `className` | `string` | `''` | Additional CSS classes |

## Layout Types

### `stacked` (Default)
Vertical layout with title, subtitle, and form fields stacked vertically.

### `inline`
Horizontal layout with form fields and button in a single row.

### `minimal`
Minimal design with just email input and subscribe button.

### `card`
Card-style layout with background and border styling.

## Variant Types

### `default` (Default)
Standard styling with primary color accents.

### `accent`
Uses accent color theme for visual emphasis.

### `primary`
Uses primary color theme for consistent branding.

### `secondary`
Uses secondary color theme for alternative styling.

## Form Fields

### Email Input (Required)
```svelte
<input
  type="email"
  name="email"
  placeholder="Enter your email address"
  required
  class="input input-bordered w-full"
/>
```

### Name Input (Optional)
```svelte
<input
  type="text"
  name="name"
  placeholder="Your name"
  class="input input-bordered w-full"
/>
```

### Consent Checkbox (Optional)
```svelte
<label class="label cursor-pointer">
  <input
    type="checkbox"
    name="consent"
    required
    class="checkbox mr-2"
  />
  <span class="label-text">I agree to receive marketing emails</span>
</label>
```

## Validation

The component includes built-in validation for:

- **Email Format**: Validates email addresses using regex pattern
- **Required Fields**: Marks email field as required
- **Consent Validation**: Ensures consent is given when required
- **Custom Rules**: Support for custom validation functions

## Form States

### Loading State
Shows loading spinner on submit button during form submission.

### Success State
Displays success message and optionally resets the form.

### Error State
Shows validation errors and submission errors with inline feedback.

## Events

### `submit`
Dispatched when form is submitted with form data.

```svelte
<script>
  import { NewsletterForm } from '$components'

  async function handleSubscribe(formData) {
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to subscribe')
      }

      return await response.json()
    } catch (error) {
      console.error('Subscription error:', error)
      throw error
    }
  }
</script>

<NewsletterForm on:submit={handleSubscribe} />
```

### `success`
Dispatched when subscription is successful.

### `error`
Dispatched when subscription fails.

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
2. **Privacy Policy**: Link to privacy policy in consent text
3. **Confirmation**: Send confirmation email after subscription
4. **Double Opt-in**: Consider implementing double opt-in process
5. **Unsubscribe**: Provide easy unsubscribe mechanism
6. **Data Protection**: Comply with GDPR and other regulations
7. **Value Proposition**: Clearly communicate benefits of subscription

## Advanced Usage

### Custom Validation
```svelte
<script>
  import { NewsletterForm } from '$components'

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
</script>

<NewsletterForm validate={true} />
```

### Integration with Email Services
```svelte
<script>
  import { NewsletterForm } from '$components'

  async function handleSubscribe(formData) {
    // Integrate with Mailchimp, ConvertKit, etc.
    const response = await fetch('/api/newsletter/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: formData.email,
        name: formData.name,
        listId: 'your-list-id'
      })
    })

    return response.json()
  }
</script>

<NewsletterForm
  on:submit={handleSubscribe}
  includeName={true}
  requireConsent={true}
/>
```

### Multi-step Newsletter Form
```svelte
<script>
  import { NewsletterForm } from '$components'
  let step = 0

  function nextStep() {
    step++
  }

  function prevStep() {
    step--
  }
</script>

<NewsletterForm>
  {#if step === 0}
    <!-- Step 1: Basic Information -->
    <div class="space-y-4">
      <input type="email" name="email" placeholder="Email address" required class="input input-bordered w-full" />
      <input type="text" name="name" placeholder="Your name" class="input input-bordered w-full" />
      <button type="button" on:click={nextStep} class="btn btn-primary w-full">Continue</button>
    </div>
  {:else if step === 1}
    <!-- Step 2: Preferences -->
    <div class="space-y-4">
      <p class="text-sm">What content are you interested in?</p>
      <div class="space-y-2">
        <label class="label cursor-pointer">
          <input type="checkbox" name="interests" value="tutorials" class="checkbox mr-2" />
          <span class="label-text">Tutorials</span>
        </label>
        <label class="label cursor-pointer">
          <input type="checkbox" name="interests" value="news" class="checkbox mr-2" />
          <span class="label-text">Industry News</span>
        </label>
      </div>
      <div class="flex gap-2">
        <button type="button" on:click={prevStep} class="btn btn-outline flex-1">Back</button>
        <button type="submit" class="btn btn-primary flex-1">Subscribe</button>
      </div>
    </div>
  {/if}
</NewsletterForm>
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

The NewsletterForm component works well with other components:

```svelte
<NewsletterForm
  title="Stay Updated"
  subtitle="Get weekly tips and tutorials"
  includeName={true}
/>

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