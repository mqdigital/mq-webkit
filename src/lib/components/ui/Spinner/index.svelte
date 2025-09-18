<script lang="ts">
  import { cn } from '$utils/class-names'

  type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  type SpinnerVariant = 'default' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'info'
  type SpinnerType = 'spinner' | 'dots' | 'ring' | 'bars' | 'infinity'

  export let size: SpinnerSize = 'md'
  export let variant: SpinnerVariant = 'default'
  export let type: SpinnerType = 'spinner'
  export let className: string = ''
  export let label: string = 'Loading...'

  // Size classes mapping
  const sizeClasses: Record<SpinnerSize, string> = {
    xs: 'loading-xs',
    sm: 'loading-sm',
    md: 'loading-md',
    lg: 'loading-lg',
    xl: 'loading-xl'
  }

  // Variant classes mapping
  const variantClasses: Record<SpinnerVariant, string> = {
    default: '',
    primary: 'text-primary',
    secondary: 'text-secondary',
    accent: 'text-accent',
    success: 'text-success',
    warning: 'text-warning',
    error: 'text-error',
    info: 'text-info'
  }

  // Type classes mapping
  const typeClasses: Record<SpinnerType, string> = {
    spinner: 'loading-spinner',
    dots: 'loading-dots',
    ring: 'loading-ring',
    bars: 'loading-bars',
    infinity: 'loading-infinity'
  }

  // Combined classes
  $: spinnerClasses = cn(
    'loading',
    sizeClasses[size],
    typeClasses[type],
    variantClasses[variant],
    className
  )

  // Get spinner content based on type
  $: spinnerContent = getSpinnerContent(type, variant)

  function getSpinnerContent(spinnerType: SpinnerType, spinnerVariant: SpinnerVariant): string {
    const colors: Record<SpinnerVariant, string> = {
      default: 'currentColor',
      primary: 'hsl(var(--p))',
      secondary: 'hsl(var(--s))',
      accent: 'hsl(var(--a))',
      success: 'hsl(var(--su))',
      warning: 'hsl(var(--wa))',
      error: 'hsl(var(--er))',
      info: 'hsl(var(--in))'
    }

    const color = colors[spinnerVariant]

    switch (spinnerType) {
      case 'spinner':
        return `
          <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        `
      case 'dots':
        return `
          <div class="flex space-x-1">
            <div class="w-2 h-2 rounded-full animate-bounce" style="background-color: ${color}; animation-delay: 0ms;"></div>
            <div class="w-2 h-2 rounded-full animate-bounce" style="background-color: ${color}; animation-delay: 150ms;"></div>
            <div class="w-2 h-2 rounded-full animate-bounce" style="background-color: ${color}; animation-delay: 300ms;"></div>
          </div>
        `
      case 'ring':
        return `
          <div class="relative">
            <div class="w-8 h-8 border-4 border-gray-200 rounded-full"></div>
            <div class="w-8 h-8 border-4 border-${variant}-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
        `
      case 'bars':
        return `
          <div class="flex space-x-1">
            <div class="w-1 h-6 bg-current animate-pulse" style="animation-delay: 0ms;"></div>
            <div class="w-1 h-8 bg-current animate-pulse" style="animation-delay: 100ms;"></div>
            <div class="w-1 h-10 bg-current animate-pulse" style="animation-delay: 200ms;"></div>
            <div class="w-1 h-8 bg-current animate-pulse" style="animation-delay: 300ms;"></div>
            <div class="w-1 h-6 bg-current animate-pulse" style="animation-delay: 400ms;"></div>
          </div>
        `
      case 'infinity':
        return `
          <div class="relative">
            <div class="w-16 h-8 border-4 border-current rounded-full animate-pulse"></div>
          </div>
        `
      default:
        return ''
    }
  }
</script>

<div
  class="flex flex-col items-center justify-center"
  role="status"
  aria-live="polite"
  aria-label={label}
>
  <div class={spinnerClasses}>
    {@html spinnerContent}
  </div>
  {#if label}
    <span class="sr-only">{label}</span>
    <span class="text-sm text-muted-foreground mt-2">{label}</span>
  {/if}
</div>