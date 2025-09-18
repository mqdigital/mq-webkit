<script lang="ts">
  import { cn } from '$utils/class-names'

  type DividerVariant = 'solid' | 'dashed' | 'dotted' | 'double'
  type DividerOrientation = 'horizontal' | 'vertical'
  type DividerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

  export let variant: DividerVariant = 'solid'
  export let orientation: DividerOrientation = 'horizontal'
  export let size: DividerSize = 'md'
  export let label: string = ''
  export let className: string = ''

  // Size classes mapping
  const sizeClasses: Record<DividerSize, string> = {
    xs: 'h-px',
    sm: 'h-0.5',
    md: 'h-1',
    lg: 'h-1.5',
    xl: 'h-2'
  }

  // Vertical size classes mapping
  const verticalSizeClasses: Record<DividerSize, string> = {
    xs: 'w-px',
    sm: 'w-0.5',
    md: 'w-1',
    lg: 'w-1.5',
    xl: 'w-2'
  }

  // Variant classes mapping
  const variantClasses: Record<DividerVariant, string> = {
    solid: 'border-solid',
    dashed: 'border-dashed',
    dotted: 'border-dotted',
    double: 'border-double'
  }

  // Combined classes
  $: dividerClasses = cn(
    orientation === 'horizontal'
      ? sizeClasses[size]
      : verticalSizeClasses[size],
    'border-base-300',
    variantClasses[variant],
    orientation === 'horizontal' ? 'w-full' : 'h-full',
    className
  )

  // Render with label
  $: withLabel = label && orientation === 'horizontal'
</script>

{#if withLabel}
  <div class="flex items-center w-full {className}">
    <div class={cn(dividerClasses, 'flex-1')} />
    <span class="px-3 text-sm text-base-content/70 font-medium">{label}</span>
    <div class={cn(dividerClasses, 'flex-1')} />
  </div>
{:else if orientation === 'horizontal'}
  <hr class={dividerClasses} role="separator" />
{:else}
  <div class={dividerClasses} role="separator" aria-orientation="vertical" />
{/if}