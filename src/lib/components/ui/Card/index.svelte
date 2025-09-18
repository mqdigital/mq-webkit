<script lang="ts">
  import { cn } from '$utils/class-names'

  type CardVariant = 'default' | 'bordered' | 'compact' | 'image-full'
  type CardSize = 'sm' | 'md' | 'lg'

  export let variant: CardVariant = 'default'
  export let size: CardSize = 'md'
  export let className: string = ''
  export let hoverable: boolean = false
  export let clickable: boolean = false
  export let disabled: boolean = false

  // Size classes mapping
  const sizeClasses: Record<CardSize, string> = {
    sm: 'card-sm',
    md: '',
    lg: 'card-lg'
  }

  // Variant classes mapping
  const variantClasses: Record<CardVariant, string> = {
    default: '',
    bordered: 'card-bordered',
    compact: 'card-compact',
    'image-full': 'card-image-full'
  }

  // Combined classes
  $: cardClasses = cn(
    'card',
    'bg-base-100',
    sizeClasses[size],
    variantClasses[variant],
    hoverable && 'card-hover:shadow-xl transition-shadow duration-300',
    clickable && 'cursor-pointer hover:shadow-lg',
    disabled && 'opacity-50 cursor-not-allowed',
    className
  )
</script>

<div
  class={cardClasses}
  class:card-compact={variant === 'compact'}
  class:card-bordered={variant === 'bordered'}
  class:card-image-full={variant === 'image-full'}
  role="article"
  aria-disabled={disabled}
  on:click
  on:mouseenter
  on:mouseleave
>
  <!-- Figure slot for images -->
  <slot name="figure" />

  <!-- Card body slot -->
  <div class="card-body">
    <!-- Title slot -->
    <slot name="title">
      {#if $$slots.title}
        <h2 class="card-title">
          <slot name="title" />
        </h2>
      {/if}
    </slot>

    <!-- Content slot -->
    <slot />

    <!-- Actions slot for buttons -->
    <slot name="actions" />
  </div>
</div>