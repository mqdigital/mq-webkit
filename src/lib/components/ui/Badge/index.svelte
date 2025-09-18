<script lang="ts">
  import { cn } from '$utils/class-names'

  type BadgeVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'success' | 'warning' | 'error' | 'info'
  type BadgeSize = 'xs' | 'sm' | 'md' | 'lg'
  type BadgeShape = 'default' | 'circle' | 'square'

  export let variant: BadgeVariant = 'primary'
  export let size: BadgeSize = 'md'
  export let shape: BadgeShape = 'default'
  export let outline: boolean = false
  export let className: string = ''

  // Size classes mapping
  const sizeClasses: Record<BadgeSize, string> = {
    xs: 'badge-xs',
    sm: 'badge-sm',
    md: '',
    lg: 'badge-lg'
  }

  // Variant classes mapping
  const variantClasses: Record<BadgeVariant, string> = {
    primary: 'badge-primary',
    secondary: 'badge-secondary',
    accent: 'badge-accent',
    ghost: 'badge-ghost',
    outline: 'badge-outline',
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    info: 'badge-info'
  }

  // Shape classes mapping
  const shapeClasses: Record<BadgeShape, string> = {
    default: '',
    circle: 'badge-circle',
    square: 'badge-square'
  }

  // Combined classes
  $: badgeClasses = cn(
    'badge',
    sizeClasses[size],
    variant === 'outline' || outline ? 'badge-outline' : variantClasses[variant],
    shapeClasses[shape],
    className
  )
</script>

<span class={badgeClasses} role="status" aria-label="badge">
  <slot />
</span>