<script lang="ts">
  import { cn } from '$utils/class-names'
  import { createEventDispatcher } from 'svelte'
  import Mail from 'lucide-svelte/icons/mail'
import User from 'lucide-svelte/icons/user'
import Shield from 'lucide-svelte/icons/shield'
import Check from 'lucide-svelte/icons/check'
import AlertCircle from 'lucide-svelte/icons/alert-circle'
  import type { NewsletterFormData, NewsletterLayout, NewsletterVariant } from './types'

  export let title: string = 'Subscribe to Our Newsletter'
  export let subtitle: string = ''
  export let placeholder: string = 'Enter your email address'
  export let submitText: string = 'Subscribe'
  export let validate: boolean = true
  export let showSuccess: boolean = true
  export let resetOnSubmit: boolean = true
  export let includeName: boolean = false
  export let requireConsent: boolean = false
  export let consentText: string = 'I agree to receive marketing emails and accept the privacy policy'
  export let layout: NewsletterLayout = 'stacked'
  export let variant: NewsletterVariant = 'default'
  export let className: string = ''

  // Form state
  let formData = {
    email: '',
    name: '',
    consent: false
  }

  // Form submission state
  let isSubmitting: boolean = false
  let submitError: string = ''
  let submitSuccess: boolean = false

  // Validation errors
  let errors: Record<string, string> = {}

  // Dispatch events
  const dispatch = createEventDispatcher()

  // Layout classes
  const layoutClasses: Record<NewsletterLayout, string> = {
    stacked: 'newsletter-stacked space-y-4',
    inline: 'newsletter-inline flex flex-col sm:flex-row gap-3 items-end',
    minimal: 'newsletter-minimal space-y-3',
    card: 'newsletter-card bg-base-100 p-6 rounded-lg border border-base-200 shadow-sm space-y-4'
  }

  // Variant classes
  const variantClasses: Record<NewsletterVariant, string> = {
    default: 'newsletter-default',
    accent: 'newsletter-accent border-accent/20',
    primary: 'newsletter-primary border-primary/20',
    secondary: 'newsletter-secondary border-secondary/20'
  }

  // Combined classes
  $: formClasses = cn(
    'newsletter-form',
    layoutClasses[layout],
    variant === 'card' && variantClasses[variant],
    className
  )

  // Validation functions
  function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function validateField(name: string, value: any): string | null {
    if (!validate) return null

    switch (name) {
      case 'email':
        if (!value || !value.trim()) return 'Email is required'
        if (!validateEmail(value)) return 'Please enter a valid email address'
        break
      case 'name':
        if (includeName && value && value.trim().length < 2) {
          return 'Name must be at least 2 characters'
        }
        break
      case 'consent':
        if (requireConsent && !value) return 'You must agree to receive marketing emails'
        break
    }

    return null
  }

  function validateForm(): boolean {
    if (!validate) return true

    errors = {}
    let isValid = true

    // Validate each field
    Object.entries(formData).forEach(([key, value]) => {
      const error = validateField(key, value)
      if (error) {
        errors[key] = error
        isValid = false
      }
    })

    return isValid
  }

  function handleInput(event: Event, field: string) {
    const input = event.target as HTMLInputElement
    formData = { ...formData, [field]: input.type === 'checkbox' ? input.checked : input.value }

    // Clear error when user starts typing
    if (errors[field]) {
      errors = { ...errors, [field]: '' }
    }
  }

  async function handleSubmit(event: Event) {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    isSubmitting = true
    submitError = ''
    submitSuccess = false

    try {
      // Prepare submission data
      const submissionData: NewsletterFormData = {
        email: formData.email,
        ...(includeName && formData.name && { name: formData.name }),
        ...(requireConsent && { consent: formData.consent })
      }

      // Dispatch submit event with form data
      const result = await dispatch('submit', submissionData)

      // Handle successful submission
      if (result !== false) {
        submitSuccess = true

        if (resetOnSubmit) {
          formData = {
            email: '',
            name: '',
            consent: false
          }
          errors = {}
        }

        // Dispatch success event
        dispatch('success', submissionData)
      }
    } catch (error) {
      submitError = error instanceof Error ? error.message : 'Failed to subscribe'

      // Dispatch error event
      dispatch('error', { error: submitError })
    } finally {
      isSubmitting = false
    }
  }

  function resetForm() {
    formData = {
      email: '',
      name: '',
      consent: false
    }
    errors = {}
    submitError = ''
    submitSuccess = false
  }
</script>

<form
  class={formClasses}
  on:submit={handleSubmit}
  novalidate
  role="form"
  aria-label="Newsletter subscription form"
>
  <!-- Header -->
  {#if title || subtitle}
    <div class="newsletter-header text-center">
      {#if title}
        <h3 class="text-lg font-bold mb-2">{title}</h3>
      {/if}
      {#if subtitle}
        <p class="text-base-content/70 text-sm">{subtitle}</p>
      {/if}
    </div>
  {/if}

  <!-- Success Message -->
  {#if showSuccess && submitSuccess}
    <div class="alert alert-success">
      <Check class="w-5 h-5" />
      <span>Thank you for subscribing! Please check your email to confirm.</span>
    </div>
  {/if}

  <!-- Error Message -->
  {#if submitError}
    <div class="alert alert-error">
      <AlertCircle class="w-5 h-5" />
      <span>{submitError}</span>
    </div>
  {/if}

  <!-- Form Content -->
  <div class="newsletter-content">
    <slot>
      <!-- Default form fields -->
      <div class="space-y-4">
        <!-- Email Field -->
        <div class="form-field">
          <label for="newsletter-email" class="block text-sm font-medium mb-1">
            Email Address *
          </label>
          <div class="relative">
            <input
              id="newsletter-email"
              type="email"
              name="email"
              bind:value={formData.email}
              on:input={(e) => handleInput(e, 'email')}
              placeholder={placeholder}
              required
              disabled={isSubmitting}
              class="input input-bordered w-full pl-10"
              class:input-error={errors.email}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            <Mail class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-base-content/50" />
          </div>
          {#if errors.email}
            <div id="email-error" class="text-error text-sm mt-1">
              {errors.email}
            </div>
          {/if}
        </div>

        <!-- Name Field -->
        {#if includeName}
          <div class="form-field">
            <label for="newsletter-name" class="block text-sm font-medium mb-1">
              Name
            </label>
            <div class="relative">
              <input
                id="newsletter-name"
                type="text"
                name="name"
                bind:value={formData.name}
                on:input={(e) => handleInput(e, 'name')}
                placeholder="Your name"
                disabled={isSubmitting}
                class="input input-bordered w-full pl-10"
                class:input-error={errors.name}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              <User class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-base-content/50" />
            </div>
            {#if errors.name}
              <div id="name-error" class="text-error text-sm mt-1">
                {errors.name}
              </div>
            {/if}
          </div>
        {/if}

        <!-- Consent Checkbox -->
        {#if requireConsent}
          <div class="form-field">
            <label class="label cursor-pointer">
              <div class="flex items-start gap-3">
                <input
                  type="checkbox"
                  name="consent"
                  bind:checked={formData.consent}
                  on:change={(e) => handleInput(e, 'consent')}
                  disabled={isSubmitting}
                  required
                  class="checkbox mt-1"
                  class:checkbox-error={errors.consent}
                  aria-invalid={!!errors.consent}
                  aria-describedby={errors.consent ? 'consent-error' : undefined}
                />
                <span class="label-text text-sm leading-relaxed">
                  {consentText}
                </span>
              </div>
            </label>
            {#if errors.consent}
              <div id="consent-error" class="text-error text-sm mt-1">
                {errors.consent}
              </div>
            {/if}
          </div>
        {/if}

        <!-- Submit Button -->
        <button
          type="submit"
          disabled={isSubmitting}
          class="btn btn-primary w-full"
          aria-busy={isSubmitting}
        >
          {#if isSubmitting}
            <div class="w-4 h-4 border-2 border-base-content border-t-transparent rounded-full animate-spin mr-2"></div>
            Subscribing...
          {:else}
            {submitText}
          {/if}
        </button>

        <!-- Reset Button -->
        {#if resetOnSubmit && submitSuccess}
          <button
            type="button"
            on:click={resetForm}
            class="btn btn-outline w-full"
          >
            Subscribe Another Email
          </button>
        {/if}
      </div>
    </slot>
  </div>

  <!-- Privacy Link -->
  <div class="newsletter-footer text-center text-xs text-base-content/50 mt-4">
    <p>
      We respect your privacy. Read our
      <a href="/privacy" class="link link-primary">Privacy Policy</a>.
    </p>
  </div>
</form>

<style>
  /* Form field focus states */
  .form-field input:focus,
  .form-field textarea:focus,
  .form-field select:focus {
    @apply ring-2 ring-primary/50 ring-offset-2 outline-none;
  }

  /* Inline layout adjustments */
  .newsletter-inline .form-field {
    @apply flex-1;
  }

  .newsletter-inline .newsletter-content {
    @apply flex-1 flex flex-col sm:flex-row gap-3;
  }

  .newsletter-inline button {
    @apply w-full sm:w-auto;
  }

  /* Minimal layout adjustments */
  .newsletter-minimal .newsletter-header {
    @apply hidden;
  }

  .newsletter-minimal .newsletter-footer {
    @apply hidden;
  }

  .newsletter-minimal .form-field label {
    @apply sr-only;
  }

  .newsletter-minimal input {
    @apply pl-3;
  }

  /* Card layout hover effects */
  .newsletter-card:hover {
    @apply shadow-md transition-shadow duration-200;
  }

  /* Error states */
  .input-error,
  .checkbox-error {
    @apply border-error;
  }

  .input-error:focus,
  .checkbox-error:focus {
    @apply ring-error/50;
  }

  /* Loading animation */
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }

  /* Accessibility improvements */
  .newsletter-form:focus-within {
    outline: none;
  }

  /* Responsive adjustments */
  @media (max-width: 640px) {
    .newsletter-inline .newsletter-content {
      @apply flex-col;
    }

    .newsletter-inline button {
      @apply w-full;
    }
  }

  /* Print styles */
  @media print {
    .newsletter-form {
      @apply hidden;
    }
  }
</style>