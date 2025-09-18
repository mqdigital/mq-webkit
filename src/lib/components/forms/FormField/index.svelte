<script lang="ts">
  import { cn } from '$utils/class-names'
  import type { FormFieldProps, FormFieldOption, FormFieldSize, FormFieldVariant, FormFieldLayout } from './types'

  // Component props
  export let label: string = ''
  export let name: string = ''
  export let type: FormFieldProps['type'] = 'text'
  export let placeholder: string = ''
  export let value: any = undefined
  export let required: boolean = false
  export let disabled: boolean = false
  export let readonly: boolean = false
  export let helpText: string = ''
  export let error: string = ''
  export let description: string = ''
  export let className: string = ''
  export let inputClassName: string = ''
  export let labelClassName: string = ''
  export let size: FormFieldSize = 'md'
  export let variant: FormFieldVariant = 'default'
  export let layout: FormFieldLayout = 'vertical'
  export let showRequiredIndicator: boolean = true
  export let icon: string = ''
  export let endIcon: string = ''
  export let mask: string = ''
  export let pattern: string = ''
  export let minLength: number | undefined = undefined
  export let maxLength: number | undefined = undefined
  export let min: number | string | undefined = undefined
  export let max: number | string | undefined = undefined
  export let step: number | string | undefined = undefined
  export let multiple: boolean = false
  export let rows: number = 3
  export let accept: string = ''
  export let options: FormFieldOption[] = []
  export let defaultValue: any = undefined

  // Local state
  let isFocused: boolean = false
  let localValue: any = value ?? defaultValue ?? ''

  // Size classes mapping
  const sizeClasses: Record<FormFieldSize, string> = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  }

  // Input size classes mapping
  const inputSizeClasses: Record<FormFieldSize, string> = {
    xs: 'input-xs',
    sm: 'input-sm',
    md: '',
    lg: 'input-lg',
    xl: 'input-lg' // Daisy UI doesn't have xl, so we use lg
  }

  // Variant classes mapping
  const variantClasses: Record<FormFieldVariant, string> = {
    default: 'input-bordered',
    outlined: 'input-bordered',
    filled: 'input-ghost bg-base-200',
    underlined: 'border-b-2 border-x-0 border-t-0 rounded-none focus:ring-0 focus:border-b-primary'
  }

  // Layout classes mapping
  const layoutClasses: Record<FormFieldLayout, string> = {
    vertical: 'form-field-vertical space-y-2',
    horizontal: 'form-field-horizontal flex flex-col sm:flex-row sm:items-start sm:space-y-0 sm:space-x-4',
    inline: 'form-field-inline flex flex-col sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2'
  }

  // Combined classes
  $: fieldClasses = cn(
    'form-field',
    layoutClasses[layout],
    className
  )

  $: inputClasses = cn(
    'form-input',
    // Base classes
    type === 'textarea' ? 'textarea' : 'input',
    // Size classes
    type !== 'textarea' && inputSizeClasses[size],
    // Variant classes
    variantClasses[variant],
    // State classes
    error ? 'input-error' : '',
    disabled ? 'input-disabled' : '',
    // Custom classes
    inputClassName
  )

  $: labelClasses = cn(
    'form-label',
    'block text-sm font-medium',
    required && showRequiredIndicator && 'after:content-[\'*\'] after:ml-0.5 after:text-error',
    disabled ? 'text-base-content/50' : 'text-base-content',
    labelClassName
  )

  $: hasError = !!error
  $: fieldId = `field-${name}-${Math.random().toString(36).substr(2, 9)}`

  // Handle input changes
  function handleInput(event: Event) {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    let newValue: any

    if (type === 'checkbox' || type === 'radio') {
      const checkbox = target as HTMLInputElement
      newValue = checkbox.checked
    } else if (type === 'select' && multiple) {
      const select = target as HTMLSelectElement
      newValue = Array.from(select.selectedOptions).map(option => option.value)
    } else if (type === 'file') {
      const fileInput = target as HTMLInputElement
      newValue = fileInput.files
    } else {
      newValue = target.value
    }

    localValue = newValue
  }

  // Handle focus events
  function handleFocus() {
    isFocused = true
  }

  function handleBlur() {
    isFocused = false
  }

  // Render different input types
  function renderInput() {
    const commonProps = {
      id: fieldId,
      name,
      placeholder,
      required,
      disabled,
      readonly,
      class: inputClasses,
      value: localValue,
      on: {
        input: handleInput,
        focus: handleFocus,
        blur: handleBlur
      }
    }

    // Add validation attributes
    const validationProps = {
      pattern,
      minlength: minLength,
      maxlength: maxLength,
      min,
      max,
      step
    }

    switch (type) {
      case 'textarea':
        return (
          <textarea
            {...commonProps}
            rows={rows}
            {...validationProps}
          />
        )

      case 'select':
        return (
          <select
            {...commonProps}
            multiple={multiple}
            {...validationProps}
          >
            {placeholder && (
              <option value="">{placeholder}</option>
            )}
            {options.map(option => (
              <option
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
        )

      case 'checkbox':
        return (
          <div class="form-control">
            <label class="label cursor-pointer">
              <input
                type="checkbox"
                {...commonProps}
                class="checkbox"
                checked={localValue}
                {...validationProps}
              />
              <span class="label-text">{label}</span>
              {required && showRequiredIndicator && (
                <span class="text-error ml-1">*</span>
              )}
            </label>
          </div>
        )

      case 'radio':
        return (
          <div class="form-control">
            <legend class={labelClasses}>{label}</legend>
            <div class="space-y-2">
              {options.map(option => (
                <label class="label cursor-pointer">
                  <input
                    type="radio"
                    name={name}
                    value={option.value}
                    checked={localValue === option.value}
                    disabled={disabled || option.disabled}
                    class="radio"
                    on:input={handleInput}
                    on:focus={handleFocus}
                    on:blur={handleBlur}
                  />
                  <span class="label-text">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        )

      case 'file':
        return (
          <input
            type="file"
            {...commonProps}
            accept={accept}
            multiple={multiple}
            {...validationProps}
          />
        )

      default:
        return (
          <input
            type={type}
            {...commonProps}
            {...validationProps}
          />
        )
    }
  }

  // Render helper text
  function renderHelperText() {
    if (!helpText && !description && !error) return null

    return (
      <div class="form-helper-text text-sm space-y-1">
        {error && (
          <div class="text-error flex items-center gap-1">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            {error}
          </div>
        )}
        {helpText && (
          <div class="text-base-content/70">
            {helpText}
          </div>
        )}
        {description && (
          <div class="text-base-content/60 text-xs">
            {description}
          </div>
        )}
      </div>
    )
  }
</script>

<div class={fieldClasses}>
  {#if type !== 'checkbox' && type !== 'radio'}
    <!-- Label -->
    {#if label}
      <label
        for={fieldId}
        class={labelClasses}
      >
        {label}
        {required && showRequiredIndicator && (
          <span class="text-error ml-1">*</span>
        )}
      </label>
    {/if}

    <!-- Input Container -->
    <div class="form-input-container relative flex-1">
      {#if icon}
        <div class="absolute left-3 top-1/2 transform -translate-y-1/2 text-base-content/50">
          <slot name="icon">
            <!-- Default icon placeholder -->
          </slot>
        </div>
      {/if}

      <!-- Input -->
      {renderInput()}

      {#if endIcon}
        <div class="absolute right-3 top-1/2 transform -translate-y-1/2 text-base-content/50">
          <slot name="endIcon">
            <!-- Default end icon placeholder -->
          </slot>
        </div>
      {/if}
    </div>

    <!-- Helper Text -->
    {renderHelperText()}
  {:else}
    <!-- Checkbox and Radio render their own labels -->
    {renderInput()}
    {renderHelperText()}
  {/if}
</div>

<style>
  /* Form field focus states */
  .form-input:focus,
  .form-textarea:focus,
  .form-select:focus {
    @apply ring-2 ring-primary/50 ring-offset-2 outline-none;
  }

  /* Underlined variant specific */
  .form-input.input-underlined:focus,
  .form-textarea.input-underlined:focus {
    @apply ring-0;
  }

  /* Filled variant specific */
  .form-input.input-filled:focus,
  .form-textarea.input-filled:focus {
    @apply bg-base-300;
  }

  /* Horizontal layout adjustments */
  .form-field-horizontal .form-label {
    @apply sm:w-32 sm:pt-2;
  }

  .form-field-horizontal .form-input-container {
    @apply flex-1;
  }

  /* Inline layout adjustments */
  .form-field-inline .form-label {
    @apply sm:w-auto sm:mb-0;
  }

  .form-field-inline .form-input-container {
    @apply flex-1;
  }

  /* Checkbox and radio specific */
  .form-control .label-text {
    @apply select-none;
  }

  /* Error state */
  .input-error:focus,
  .textarea-error:focus {
    @apply ring-error/50;
  }

  /* Accessibility improvements */
  .form-field:focus-within {
    outline: none;
  }

  /* File input styling */
  input[type="file"] {
    @apply file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-content hover:file:bg-primary/80;
  }

  /* Range input styling */
  input[type="range"] {
    @apply w-full h-2 bg-base-200 rounded-lg appearance-none cursor-pointer;
  }

  input[type="range"]::-webkit-slider-thumb {
    @apply appearance-none w-4 h-4 bg-primary rounded-full cursor-pointer;
  }

  /* Color input styling */
  input[type="color"] {
    @apply w-16 h-10 border border-base-300 rounded cursor-pointer;
  }

  /* Responsive adjustments */
  @media (max-width: 640px) {
    .form-field-horizontal .form-label {
      @apply w-full pt-0 mb-2;
    }

    .form-field-inline {
      @apply space-y-2;
    }

    .form-field-inline .form-label {
      @apply w-full mb-0;
    }
  }

  /* Print styles */
  @media print {
    .form-field {
      @apply break-inside-avoid;
    }

    input, textarea, select {
      @apply border-b border-base-content print:bg-transparent;
    }

    .checkbox, .radio {
      @apply border border-base-content;
    }
  }

  /* High contrast mode support */
  @media (prefers-contrast: high) {
    .form-input,
    .form-textarea,
    .form-select {
      @apply border-2;
    }

    .form-input:focus,
    .form-textarea:focus,
    .form-select:focus {
      @apply border-primary;
    }
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    .form-input,
    .form-textarea,
    .form-select {
      @apply transition-none;
    }
  }
</style>