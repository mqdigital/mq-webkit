<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { cn } from '$utils/class-names'

  type InputSize = 'xs' | 'sm' | 'md' | 'lg'
  type InputVariant = 'default' | 'bordered' | 'ghost' | 'primary'
  type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'

  export let size: InputSize = 'md'
  export let variant: InputVariant = 'default'
  export let type: InputType = 'text'
  export let placeholder: string = ''
  export let value: string = ''
  export let disabled: boolean = false
  export let readonly: boolean = false
  export let required: boolean = false
  export let error: string = ''
  export let label: string = ''
  export let helper: string = ''
  export let fullWidth: boolean = true

  // Forward remaining props to the input element
  export let className: string = ''
  export let ...restProps: HTMLInputAttributes = $props()

  // Size classes mapping
  const sizeClasses: Record<InputSize, string> = {
    xs: 'input-xs',
    sm: 'input-sm',
    md: '',
    lg: 'input-lg'
  }

  // Variant classes mapping
  const variantClasses: Record<InputVariant, string> = {
    default: '',
    bordered: 'input-bordered',
    ghost: 'input-ghost',
    primary: 'input-primary'
  }

  // Combined classes
  $: inputClasses = cn(
    'input',
    sizeClasses[size],
    variantClasses[variant],
    error && 'input-error',
    disabled && 'input-disabled',
    fullWidth && 'w-full',
    className
  )

  // Handle input changes
  function handleInput(event: Event) {
    const target = event.target as HTMLInputElement
    value = target.value
  }

  // Validate input on blur
  function handleBlur() {
    if (required && !value.trim()) {
      error = 'This field is required'
    } else if (type === 'email' && value && !isValidEmail(value)) {
      error = 'Please enter a valid email address'
    } else {
      error = ''
    }
  }

  // Email validation
  function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
</script>

<div class="form-control {fullWidth ? 'w-full' : ''}">
  {#if label}
    <label class="label">
      <span class="label-text {error ? 'text-error' : ''}">
        {label}
        {#if required}
          <span class="text-error">*</span>
        {/if}
      </span>
    </label>
  {/if}

  <input
    bind:value
    {type}
    {placeholder}
    {disabled}
    {readonly}
    {required}
    class={inputClasses}
    on:input={handleInput}
    on:blur={handleBlur}
    {...restProps}
  />

  {#if error}
    <label class="label">
      <span class="label-text-alt text-error">{error}</span>
    </label>
  {:else if helper}
    <label class="label">
      <span class="label-text-alt text-base-content/70">{helper}</span>
    </label>
  {/if}
</div>