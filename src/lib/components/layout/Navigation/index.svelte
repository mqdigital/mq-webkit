<script lang="ts">
  import { cn } from '$utils/class-names'
  import type { NavItem, NavigationVariant, NavigationSize, NavigationAlignment } from './types'

  export let variant: NavigationVariant = 'horizontal'
  export let size: NavigationSize = 'md'
  export let alignment: NavigationAlignment = 'left'
  export let className: string = ''
  export let items: NavItem[] = []

  // Dropdown state
  let openDropdown: string | null = null

  // Size classes mapping
  const sizeClasses: Record<NavigationSize, string> = {
    sm: 'text-sm space-y-1',
    md: 'text-base space-y-2',
    lg: 'text-lg space-y-3'
  }

  // Variant classes mapping
  const variantClasses: Record<NavigationVariant, string> = {
    horizontal: 'flex items-center space-x-6',
    vertical: 'flex flex-col',
    breadcrumb: 'flex items-center space-x-2'
  }

  // Alignment classes mapping
  const alignmentClasses: Record<NavigationAlignment, string> = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    justify: 'justify-between'
  }

  // Combined classes
  $: navClasses = cn(
    'nav',
    variantClasses[variant],
    variant === 'horizontal' && alignmentClasses[alignment],
    variant === 'vertical' && sizeClasses[size],
    className
  )

  function toggleDropdown(itemId: string) {
    openDropdown = openDropdown === itemId ? null : itemId
  }

  function closeDropdown() {
    openDropdown = null
  }

  function handleClickOutside(event: MouseEvent) {
    if (openDropdown && !(event.target as Element).closest('.nav-dropdown')) {
      closeDropdown()
    }
  }

  // Handle click outside to close dropdowns
  if (typeof document !== 'undefined') {
    document.addEventListener('click', handleClickOutside)
  }

  // Cleanup on unmount
  $: {
    if (typeof document !== 'undefined') {
      return () => {
        document.removeEventListener('click', handleClickOutside)
      }
    }
  }
</script>

<nav
  class={navClasses}
  role="navigation"
  aria-label="Main navigation"
  on:mouseleave={closeDropdown}
>
  {#each items as item (item.id)}
    <div class="nav-item relative">
      {#if item.children && item.children.length > 0}
        <!-- Dropdown menu item -->
        <div class="nav-dropdown">
          <button
            class="nav-link flex items-center space-x-1 hover:text-primary transition-colors py-2 px-3 rounded-lg hover:bg-base-200/50"
            on:click={() => toggleDropdown(item.id)}
            aria-expanded={openDropdown === item.id}
            aria-haspopup="true"
          >
            <span>{item.label}</span>
            <svg
              class="w-4 h-4 transition-transform duration-200"
              class:rotate-180={openDropdown === item.id}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {#if openDropdown === item.id}
            <div
              class="absolute top-full left-0 mt-2 w-48 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50"
              role="menu"
              aria-orientation="vertical"
            >
              {#each item.children as child (child.id)}
                <a
                  href={child.href}
                  class="block px-4 py-2 text-sm hover:bg-base-200 hover:text-primary transition-colors first:rounded-t-lg last:rounded-b-lg"
                  role="menuitem"
                  on:click={closeDropdown}
                >
                  {child.label}
                </a>
              {/each}
            </div>
          {/if}
        </div>
      {:else}
        <!-- Regular navigation item -->
        <a
          href={item.href}
          class="nav-link hover:text-primary transition-colors py-2 px-3 rounded-lg hover:bg-base-200/50"
          class:font-semibold={item.active}
          class:text-primary={item.active}
          aria-current={item.active ? 'page' : undefined}
        >
          {item.label}
        </a>
      {/if}

      <!-- Breadcrumb separator -->
      {#if variant === 'breadcrumb' && item.id !== items[items.length - 1].id}
        <svg class="w-4 h-4 text-base-content/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      {/if}
    </div>
  {/each}

  <!-- Default slot for custom content -->
  <slot />
</nav>