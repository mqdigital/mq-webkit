<script lang="ts">
  import { cn } from '$utils/class-names'

  type HeaderSize = 'sm' | 'md' | 'lg'
  type HeaderVariant = 'default' | 'sticky' | 'fixed' | 'static'
  type HeaderPosition = 'top' | 'bottom'

  export let size: HeaderSize = 'md'
  export let variant: HeaderVariant = 'default'
  export let position: HeaderPosition = 'top'
  export let className: string = ''
  export let shadow: boolean = false
  export let bordered: boolean = false

  // Size classes mapping
  const sizeClasses: Record<HeaderSize, string> = {
    sm: 'py-2',
    md: 'py-4',
    lg: 'py-6'
  }

  // Variant classes mapping
  const variantClasses: Record<HeaderVariant, string> = {
    default: '',
    sticky: 'sticky top-0 z-50',
    fixed: 'fixed top-0 left-0 right-0 z-50',
    static: 'relative'
  }

  // Position classes mapping
  const positionClasses: Record<HeaderPosition, string> = {
    top: 'top-0',
    bottom: 'bottom-0'
  }

  // Combined classes
  $: headerClasses = cn(
    'w-full',
    'bg-base-100',
    'text-base-content',
    sizeClasses[size],
    variantClasses[variant],
    shadow && 'shadow-md',
    bordered && 'border-b border-base-300',
    className
  )
</script>

<header
  class={headerClasses}
  role="banner"
  aria-label="Main header"
>
  <div class="container mx-auto px-4">
    <div class="flex items-center justify-between">
      <!-- Logo/Brand slot -->
      <div class="flex items-center space-x-4">
        <slot name="logo" />
      </div>

      <!-- Navigation slot -->
      <div class="flex items-center space-x-6">
        <slot name="navigation" />
      </div>

      <!-- Actions slot (user menu, buttons, etc.) -->
      <div class="flex items-center space-x-4">
        <slot name="actions" />
      </div>
    </div>

    <!-- Optional sub-navigation slot -->
    {#if $$slots.subNavigation}
      <div class="mt-4 border-t border-base-300 pt-4">
        <slot name="subNavigation" />
      </div>
    {/if}
  </div>

  <!-- Optional mobile menu slot -->
  {#if $$slots.mobileMenu}
    <div class="md:hidden border-t border-base-300">
      <slot name="mobileMenu" />
    </div>
  {/if}
</header>