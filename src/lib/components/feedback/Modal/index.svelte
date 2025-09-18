<script lang="ts">
  import { cn } from '$utils/class-names'
  import { createEventDispatcher } from 'svelte'
  import { onMount, onDestroy, tick } from 'svelte'
  import X from 'lucide-svelte/icons/x'
  import type { ModalProps, ModalSize, ModalPosition } from './types'

  // Component props
  export let title: string = ''
  export let open: boolean = false
  export let size: ModalSize = 'md'
  export let position: ModalPosition = 'center'
  export let closable: boolean = true
  export let showOverlay: boolean = true
  export let closeOnOverlayClick: boolean = true
  export let closeOnEscape: boolean = true
  export let trapFocus: boolean = true
  export let dismissible: boolean = true
  export let className: string = ''
  export let contentClassName: string = ''
  export let headerClassName: string = ''
  export let bodyClassName: string = ''
  export let footerClassName: string = ''
  export let maxWidth: string = ''
  export let zIndex: number = 9990
  export let preventScroll: boolean = true
  export let centered: boolean = true
  export let animated: boolean = true
  export let fullscreen: boolean = false
  export let backdropBlur: boolean = false

  // Local state
  let isOpen = open
  let isClosing = false
  let modalElement: HTMLElement
  let previousActiveElement: HTMLElement | null = null
  let focusableElements: HTMLElement[] = []

  // Event dispatcher
  const dispatch = createEventDispatcher()

  // Size classes mapping
  const sizeClasses: Record<ModalSize, string> = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    full: 'max-w-full'
  }

  // Position classes mapping
  const positionClasses: Record<ModalPosition, string> = {
    top: 'items-start pt-8',
    center: 'items-center',
    bottom: 'items-end pb-8'
  }

  // Combined classes
  $: modalClasses = cn(
    'modal-container',
    'fixed inset-0 z-50',
    showOverlay && 'bg-black/50',
    backdropBlur && 'backdrop-blur-sm',
    className
  )

  $: modalContentClasses = cn(
    'modal-content',
    'relative bg-base-100 rounded-lg shadow-xl',
    !fullscreen && 'w-full mx-4',
    fullscreen ? 'inset-0' : sizeClasses[size],
    maxWidth && `max-w-[${maxWidth}]`,
    animated && 'transition-all duration-300',
    isClosing ? 'opacity-0 scale-95' : 'opacity-100 scale-100',
    contentClassName
  )

  $: modalHeaderClasses = cn(
    'modal-header',
    'flex items-center justify-between p-6 border-b border-base-300',
    headerClassName
  )

  $: modalBodyClasses = cn(
    'modal-body',
    'p-6 overflow-y-auto max-h-[calc(100vh-200px)]',
    bodyClassName
  )

  $: modalFooterClasses = cn(
    'modal-footer',
    'flex items-center justify-end gap-3 p-6 border-t border-base-300',
    footerClassName
  )

  $: containerStyle = `z-index: ${zIndex}`

  // Handle open state changes
  $: if (open !== isOpen) {
    if (open) {
      openModal()
    } else {
      closeModal()
    }
  }

  // Modal service
  const modalService = {
    open: (options: ModalProps): string => {
      const id = `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

      // For service usage, we'd need to manage multiple modals
      // This is simplified for now
      Object.assign(this, options)
      open = true

      return id
    },

    close: (id?: string) => {
      closeModal()
    },

    closeAll: () => {
      closeModal()
    }
  }

  // Export modal service
  export { modalService as modal }

  // Open modal function
  async function openModal() {
    if (isOpen) return

    isOpen = true
    isClosing = false

    // Store previously focused element
    previousActiveElement = document.activeElement as HTMLElement

    // Prevent body scroll
    if (preventScroll) {
      document.body.style.overflow = 'hidden'
    }

    // Setup focus trapping
    if (trapFocus) {
      await tick()
      setupFocusTrapping()
    }

    // Setup keyboard listeners
    if (closeOnEscape) {
      document.addEventListener('keydown', handleKeydown)
    }

    dispatch('open')
  }

  // Close modal function
  async function closeModal() {
    if (!isOpen || isClosing) return

    isClosing = true

    // Restore body scroll
    if (preventScroll) {
      document.body.style.overflow = ''
    }

    // Remove keyboard listeners
    document.removeEventListener('keydown', handleKeydown)

    // Wait for animation
    if (animated) {
      await new Promise(resolve => setTimeout(resolve, 300))
    }

    isOpen = false
    isClosing = false

    // Restore focus
    if (previousActiveElement) {
      previousActiveElement.focus()
    }

    dispatch('close')
  }

  // Setup focus trapping
  function setupFocusTrapping() {
    if (!modalElement) return

    // Get all focusable elements
    focusableElements = Array.from(
      modalElement.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    )

    // Focus first element
    if (focusableElements.length > 0) {
      focusableElements[0].focus()
    } else {
      modalElement.focus()
    }
  }

  // Handle keyboard events
  function handleKeydown(event: KeyboardEvent) {
    if (!isOpen) return

    if (event.key === 'Escape' && closeOnEscape && dismissible) {
      event.preventDefault()
      closeModal()
    }

    if (event.key === 'Tab' && trapFocus) {
      handleTabKey(event)
    }
  }

  // Handle tab key for focus trapping
  function handleTabKey(event: KeyboardEvent) {
    if (focusableElements.length === 0) return

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }
  }

  // Handle overlay click
  function handleOverlayClick(event: MouseEvent) {
    if (event.target === event.currentTarget && closeOnOverlayClick && dismissible) {
      closeModal()
      dispatch('overlay-click')
    }
  }

  // Handle close button click
  function handleCloseClick() {
    if (dismissible) {
      closeModal()
    }
  }

  // Cleanup on destroy
  onDestroy(() => {
    document.removeEventListener('keydown', handleKeydown)

    // Restore body scroll if needed
    if (preventScroll && isOpen) {
      document.body.style.overflow = ''
    }
  })

  // Bind modal element ref
  function bindModal(element: HTMLElement) {
    modalElement = element
  }
</script>

{#if isOpen}
  <div
    class={modalClasses}
    style={containerStyle}
    on:click={handleOverlayClick}
    role="dialog"
    aria-modal="true"
    aria-labelledby={title ? 'modal-title' : undefined}
    aria-hidden={!isOpen}
  >
    <div
      bind:this={bindModal}
      class={modalContentClasses}
      role="document"
      tabindex="-1"
    >
      <!-- Modal Header -->
      {#if title || closable || $$slots.header}
        <div class={modalHeaderClasses}>
          <div class="flex items-center">
            {#if title}
              <h2 id="modal-title" class="text-lg font-semibold text-base-content">
                {title}
              </h2>
            {/if}
          </div>

          <!-- Header Slot -->
          {#if $$slots.header}
            <slot name="header" />
          {/if}

          <!-- Close Button -->
          {#if closable}
            <button
              on:click={handleCloseClick}
              class="btn btn-circle btn-ghost btn-sm"
              aria-label="Close modal"
              disabled={!dismissible}
            >
              <X class="w-4 h-4" />
            </button>
          {/if}
        </div>
      {/if}

      <!-- Modal Body -->
      <div class={modalBodyClasses}>
        <slot />
      </div>

      <!-- Modal Footer -->
      {#if $$slots.footer}
        <div class={modalFooterClasses}>
          <slot name="footer" />
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  /* Modal animations */
  .modal-container {
    animation: fadeIn 0.3s ease-out forwards;
  }

  .modal-container.closing {
    animation: fadeOut 0.3s ease-in forwards;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  /* Focus management */
  .modal-content:focus {
    outline: none;
  }

  .modal-content:focus-visible {
    @apply ring-2 ring-primary/50 ring-offset-2;
  }

  /* Scrollbar styling */
  .modal-body::-webkit-scrollbar {
    width: 6px;
  }

  .modal-body::-webkit-scrollbar-track {
    background: transparent;
  }

  .modal-body::-webkit-scrollbar-thumb {
    background: theme('colors.base.300');
    border-radius: 3px;
  }

  .modal-body::-webkit-scrollbar-thumb:hover {
    background: theme('colors.base.400');
  }

  /* Fullscreen modal */
  .modal-container:has(.max-w-full) .modal-content {
    @apply rounded-none;
  }

  /* High contrast mode support */
  @media (prefers-contrast: high) {
    .modal-content {
      @apply border-2 border-base-content;
    }
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    .modal-container,
    .modal-content {
      animation: none;
      transition: none;
    }
  }

  /* Mobile responsiveness */
  @media (max-width: 640px) {
    .modal-content {
      @apply mx-2 my-4;
    }

    .modal-header,
    .modal-body,
    .modal-footer {
      @apply px-4 py-3;
    }

    .modal-footer {
      @apply flex-col gap-2;
    }

    .modal-footer button {
      @apply w-full;
    }
  }

  /* Print styles */
  @media print {
    .modal-container {
      @apply hidden;
    }
  }

  /* RTL support */
  [dir="rtl"] .modal-header {
    @apply flex-row-reverse;
  }

  [dir="rtl"] .modal-footer {
    @apply flex-row-reverse;
  }

  /* Loading state */
  .modal-content.loading {
    @apply pointer-events-none opacity-75;
  }

  /* Backdrop blur animation */
  .modal-container {
    backdrop-filter: none;
    transition: backdrop-filter 0.3s ease;
  }

  .modal-container.backdrop-blur {
    backdrop-filter: blur(4px);
  }
</style>