<script lang="ts">
  import { cn } from '$utils/class-names'
  import { createEventDispatcher } from 'svelte'

  export let title: string = 'Contact Us'
  export let subtitle: string = ''
  export let inline: boolean = false
  export let validate: boolean = true
  export let showSuccess: boolean = true
  export let submitText: string = 'Send Message'
  export let resetOnSubmit: boolean = true
  export let className: string = ''

  // Form state
  let formData = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  }

  // Form submission state
  let isSubmitting: boolean = false
  let submitError: string = ''
  let submitSuccess: boolean = false

  // Validation errors
  let errors: Record<string, string> = {}

  // Dispatch events
  const dispatch = createEventDispatcher()

  // Validation functions
  function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function validatePhone(phone: string): boolean {
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{4,6}$/
    return phone ? phoneRegex.test(phone) : true
  }

  function validateField(name: string, value: string): string | null {
    if (!validate) return null

    switch (name) {
      case 'name':
        if (!value.trim()) return 'Name is required'
        if (value.trim().length < 2) return 'Name must be at least 2 characters'
        break
      case 'email':
        if (!value.trim()) return 'Email is required'
        if (!validateEmail(value)) return 'Please enter a valid email address'
        break
      case 'message':
        if (!value.trim()) return 'Message is required'
        if (value.trim().length < 10) return 'Message must be at least 10 characters'
        break
      case 'phone':
        if (value && !validatePhone(value)) return 'Please enter a valid phone number'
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
      const error = validateField(key, value as string)
      if (error) {
        errors[key] = error
        isValid = false
      }
    })

    return isValid
  }

  function handleInput(event: Event, field: string) {
    const input = event.target as HTMLInputElement | HTMLTextAreaElement
    formData = { ...formData, [field]: input.value }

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
      // Dispatch submit event with form data
      const result = await dispatch('submit', formData)

      // Handle successful submission
      if (result !== false) {
        submitSuccess = true

        if (resetOnSubmit) {
          formData = {
            name: '',
            email: '',
            phone: '',
            subject: '',
            message: ''
          }
          errors = {}
        }
      }
    } catch (error) {
      submitError = error instanceof Error ? error.message : 'Failed to submit form'
    } finally {
      isSubmitting = false
    }
  }

  function resetForm() {
    formData = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    }
    errors = {}
    submitError = ''
    submitSuccess = false
  }

  // Combined classes
  $: formClasses = cn(
    'contact-form',
    'w-full',
    inline ? 'inline-form' : 'stacked-form',
    className
  )
</script>

<form
  class={formClasses}
  on:submit={handleSubmit}
  novalidate
>
  <!-- Header -->
  {#if title || subtitle}
    <div class="form-header mb-6">
      {#if title}
        <h2 class="text-2xl font-bold mb-2">{title}</h2>
      {/if}
      {#if subtitle}
        <p class="text-base-content/70">{subtitle}</p>
      {/if}
    </div>
  {/if}

  <!-- Success Message -->
  {#if showSuccess && submitSuccess}
    <div class="alert alert-success mb-6">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <span>Thank you for your message! We'll get back to you soon.</span>
    </div>
  {/if}

  <!-- Error Message -->
  {#if submitError}
    <div class="alert alert-error mb-6">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <span>{submitError}</span>
    </div>
  {/if}

  <!-- Form Content -->
  <div class="form-content">
    <slot>
      <!-- Default form fields -->
      <div class="space-y-4">
        <!-- Name Field -->
        <div class="form-field">
          <label for="contact-name" class="block text-sm font-medium mb-1">
            Name *
          </label>
          <input
            id="contact-name"
            type="text"
            name="name"
            bind:value={formData.name}
            on:input={(e) => handleInput(e, 'name')}
            required
            class="input input-bordered w-full"
            class:input-error={errors.name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {#if errors.name}
            <div id="name-error" class="text-error text-sm mt-1">
              {errors.name}
            </div>
          {/if}
        </div>

        <!-- Email Field -->
        <div class="form-field">
          <label for="contact-email" class="block text-sm font-medium mb-1">
            Email *
          </label>
          <input
            id="contact-email"
            type="email"
            name="email"
            bind:value={formData.email}
            on:input={(e) => handleInput(e, 'email')}
            required
            class="input input-bordered w-full"
            class:input-error={errors.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {#if errors.email}
            <div id="email-error" class="text-error text-sm mt-1">
              {errors.email}
            </div>
          {/if}
        </div>

        <!-- Phone Field -->
        <div class="form-field">
          <label for="contact-phone" class="block text-sm font-medium mb-1">
            Phone
          </label>
          <input
            id="contact-phone"
            type="tel"
            name="phone"
            bind:value={formData.phone}
            on:input={(e) => handleInput(e, 'phone')}
            class="input input-bordered w-full"
            class:input-error={errors.phone}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
          />
          {#if errors.phone}
            <div id="phone-error" class="text-error text-sm mt-1">
              {errors.phone}
            </div>
          {/if}
        </div>

        <!-- Subject Field -->
        <div class="form-field">
          <label for="contact-subject" class="block text-sm font-medium mb-1">
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            name="subject"
            bind:value={formData.subject}
            on:input={(e) => handleInput(e, 'subject')}
            class="input input-bordered w-full"
          />
        </div>

        <!-- Message Field -->
        <div class="form-field">
          <label for="contact-message" class="block text-sm font-medium mb-1">
            Message *
          </label>
          <textarea
            id="contact-message"
            name="message"
            bind:value={formData.message}
            on:input={(e) => handleInput(e, 'message')}
            required
            rows={4}
            class="textarea textarea-bordered w-full"
            class:textarea-error={errors.message}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? 'message-error' : undefined}
          />
          {#if errors.message}
            <div id="message-error" class="text-error text-sm mt-1">
              {errors.message}
            </div>
          {/if}
        </div>
      </div>
    </slot>
  </div>

  <!-- Submit Button -->
  <div class="form-submit mt-6">
    <button
      type="submit"
      class="btn btn-primary w-full sm:w-auto"
      disabled={isSubmitting}
      aria-busy={isSubmitting}
    >
      {#if isSubmitting}
        <svg class="w-4 h-4 mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
        </svg>
        Sending...
      {:else}
        {submitText}
      {/if}
    </button>

    {#if resetOnSubmit && submitSuccess}
      <button
        type="button"
        on:click={resetForm}
        class="btn btn-outline ml-2"
      >
        Send Another Message
      </button>
    {/if}
  </div>
</form>

<style>
  /* Form field focus states */
  .form-field input:focus,
  .form-field textarea:focus,
  .form-field select:focus {
    @apply ring-2 ring-primary/50 ring-offset-2 outline-none;
  }

  /* Inline form layout */
  .inline-form .form-content {
    @apply space-y-0 space-x-2 flex flex-wrap items-end;
  }

  .inline-form .form-field {
    @apply flex-1 min-w-[200px];
  }

  .inline-form .form-submit {
    @apply mt-0;
  }

  /* Error states */
  .input-error,
  .textarea-error {
    @apply border-error;
  }

  .input-error:focus,
  .textarea-error:focus {
    @apply ring-error/50;
  }

  /* Accessibility improvements */
  .contact-form:focus-within {
    outline: none;
  }

  /* Animation for form submission */
  .form-submit button {
    transition: all 0.2s ease-in-out;
  }

  .form-submit button:disabled {
    @apply cursor-not-allowed opacity-70;
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .inline-form .form-content {
      @apply flex-col space-y-2 space-x-0;
    }

    .inline-form .form-field {
      @apply w-full min-w-full;
    }

    .form-submit {
      @apply flex flex-col space-y-2;
    }

    .form-submit button {
      @apply w-full;
    }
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

  /* Print styles */
  @media print {
    .form-submit {
      @apply hidden;
    }
  }
</style>