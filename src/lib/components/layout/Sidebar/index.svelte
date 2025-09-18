<script lang="ts">
  import { cn } from '$utils/class-names'

  type SidebarPosition = 'left' | 'right'
  type SidebarVariant = 'default' | 'overlay' | 'push' | 'drawer'
  type SidebarSize = 'sm' | 'md' | 'lg' | 'xl'

  export let position: SidebarPosition = 'left'
  export let variant: SidebarVariant = 'default'
  export let size: SidebarSize = 'md'
  export let open: boolean = false
  export let collapsible: boolean = false
  export let collapsed: boolean = false
  export let className: string = ''
  export let overlay: boolean = false

  // Size classes mapping
  const sizeClasses: Record<SidebarSize, string> = {
    sm: 'w-48',
    md: 'w-64',
    lg: 'w-80',
    xl: 'w-96'
  }

  // Collapsed size classes
  const collapsedSizeClasses: Record<SidebarSize, string> = {
    sm: 'w-16',
    md: 'w-20',
    lg: 'w-24',
    xl: 'w-28'
  }

  // Position classes mapping
  const positionClasses: Record<SidebarPosition, string> = {
    left: 'left-0',
    right: 'right-0'
  }

  // Variant classes mapping
  const variantClasses: Record<SidebarVariant, string> = {
    default: 'relative',
    overlay: 'fixed z-50',
    push: 'fixed z-40 transition-transform duration-300',
    drawer: 'fixed z-50 h-full'
  }

  // Combined classes
  $: sidebarClasses = cn(
    'h-full',
    'bg-base-100',
    'border-r border-base-300',
    'flex flex-col',
    variantClasses[variant],
    positionClasses[position],
    !collapsed && sizeClasses[size],
    collapsed && collapsible && collapsedSizeClasses[size],
    variant === 'overlay' && !open && 'translate-x-full',
    variant === 'push' && !open && (position === 'left' ? '-translate-x-full' : 'translate-x-full'),
    variant === 'drawer' && !open && (position === 'left' ? '-translate-x-full' : 'translate-x-full'),
    className
  )

  // Handle overlay click
  function handleOverlayClick() {
    if (overlay && variant === 'overlay') {
      open = false
    }
  }

  // Export collapsed state for parent control
  export let collapsedWidth = collapsed ? (collapsedSizeClasses[size] || 'w-20') : (sizeClasses[size] || 'w-64')
</script>

<!-- Overlay backdrop -->
{#if overlay && open && (variant === 'overlay' || variant === 'drawer')}
  <div
    class="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
    on:click={handleOverlayClick}
    role="presentation"
    aria-hidden="true"
  />
{/if}

<!-- Sidebar container -->
<aside
  class={sidebarClasses}
  role="complementary"
  aria-label="Sidebar navigation"
  aria-hidden={!open}
>
  <!-- Sidebar header -->
  <div class="flex items-center justify-between p-4 border-b border-base-300">
    <div class="flex items-center space-x-3">
      <!-- Logo/Brand slot -->
      <slot name="logo" />

      <!-- Title slot (hidden when collapsed) -->
      {#if !collapsed || !collapsible}
        <slot name="title">
          <h2 class="font-semibold text-lg">Navigation</h2>
        </slot>
      {/if}
    </div>

    <!-- Collapse toggle button -->
    {#if collapsible}
      <button
        class="p-2 rounded-lg hover:bg-base-200 transition-colors"
        on:click={() => collapsed = !collapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        <svg
          class="w-5 h-5 transition-transform duration-200"
          class:rotate-180={position === 'right' && !collapsed}
          class:rotate-90={position === 'left' && collapsed}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
    {/if}

    <!-- Close button (for overlay/drawer variants) -->
    {#if (variant === 'overlay' || variant === 'drawer') && open}
      <button
        class="p-2 rounded-lg hover:bg-base-200 transition-colors md:hidden"
        on:click={() => open = false}
        aria-label="Close sidebar"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    {/if}
  </div>

  <!-- Navigation content -->
  <div class="flex-1 overflow-y-auto">
    <slot />
  </div>

  <!-- Sidebar footer -->
  {#if $$slots.footer}
    <div class="p-4 border-t border-base-300">
      <slot name="footer" />
    </div>
  {/if}
</aside>