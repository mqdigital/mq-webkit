<script lang="ts">
  import { cn } from '$utils/class-names'

  type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | 'screen'
  type ContainerVariant = 'default' | 'fluid' | 'constrained'

  export let size: ContainerSize = 'lg'
  export let variant: ContainerVariant = 'default'
  export let center: boolean = true
  export let className: string = ''
  export let as: string = 'div'

  // Size classes mapping
  const sizeClasses: Record<ContainerSize, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    '2xl': 'max-w-7xl',
    full: 'max-w-full',
    screen: 'max-w-screen-2xl'
  }

  // Variant classes mapping
  const variantClasses: Record<ContainerVariant, string> = {
    default: 'mx-auto px-4 sm:px-6 lg:px-8',
    fluid: 'w-full px-4 sm:px-6 lg:px-8',
    constrained: 'mx-auto px-4 sm:px-6 lg:px-8'
  }

  // Combined classes
  $: containerClasses = cn(
    'relative',
    sizeClasses[size],
    variantClasses[variant],
    center && 'mx-auto',
    className
  )

  // Dynamic element binding
  $: elementProps = {
    class: containerClasses,
    role: variant === 'constrained' ? 'main' : undefined,
    'aria-label': variant === 'constrained' ? 'Main content' : undefined
  }
</script>

<svelte:element this={as} {...elementProps}>
  <slot />
</svelte:element>