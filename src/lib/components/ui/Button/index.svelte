<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { cn } from '$utils/class-names'

  type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'link' | 'outline' | 'success' | 'warning' | 'error' | 'info'

  export let size: ButtonSize = 'md'
  export let variant: ButtonVariant = 'primary'
  export let disabled: boolean = false
  export let loading: boolean = false
  export let fullWidth: boolean = false

  // Forward remaining props to the button element
  export let className: string = ''
  export let ...restProps: HTMLButtonAttributes = $props()

  // Size classes mapping
  const sizeClasses: Record<ButtonSize, string> = {
    xs: 'btn-xs',
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
    xl: 'btn-xl'
  }

  // Variant classes mapping
  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    accent: 'btn-accent',
    ghost: 'btn-ghost',
    link: 'btn-link',
    outline: 'btn-outline',
    success: 'btn-success',
    warning: 'btn-warning',
    error: 'btn-error',
    info: 'btn-info'
  }

  // Combined classes
  $: buttonClasses = cn(
    'btn',
    sizeClasses[size],
    variantClasses[variant],
    fullWidth && 'btn-block',
    (disabled || loading) && 'btn-disabled',
    className
  )
</script>

<button
  class={buttonClasses}
  {disabled}
  {...restProps}
  on:click
  on:mouseenter
  on:mouseleave
  on:focus
  on:blur
  on:keydown
  on:keyup
>
  {#if loading}
    <span class="loading loading-spinner loading-xs"></span>
  {/if}
  <slot />
</button>