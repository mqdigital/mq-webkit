<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte'
  import { fade, fly } from 'svelte/transition'
  import { cn } from '$utils/class-names'
  import type { DialogProps, DialogState, DialogType, DialogSize } from './types'
  import Info from 'lucide-svelte/icons/info'
import CheckCircle from 'lucide-svelte/icons/check-circle'
import AlertTriangle from 'lucide-svelte/icons/alert-triangle'
import XCircle from 'lucide-svelte/icons/x-circle'
import HelpCircle from 'lucide-svelte/icons/help-circle'

  // Props
  export let title: string = ''
  export let message: string = ''
  export let type: DialogType = 'info'
  export let open: boolean = false
  export let confirmText: string = 'Confirm'
  export let cancelText: string = 'Cancel'
  export let showCancel: boolean = true
  export let confirmable: boolean = true
  export let destructive: boolean = false
  export let size: DialogSize = 'md'
  export let className: string = ''
  export let icon: string = ''
  export let animated: boolean = true
  export let zIndex: number = 50
  export let closeOnOverlayClick: boolean = true
  export let closeOnEscape: boolean = true
  export let maxWidth: string = 'md'
  export let preventScroll: boolean = true

  // Events
  const dispatch = createEventDispatcher<{
    confirm: void
    cancel: void
    close: void
    open: void
  }>()

  // State
  let state: DialogState = {
    isOpen: false,
    isClosing: false,
    isLoading: false,
    animationState: 'closed'
  }

  // Icon mapping
  const iconComponents = {
    info: Info,
    success: CheckCircle,
    warning: AlertTriangle,
    error: XCircle,
    confirm: HelpCircle,
    danger: XCircle
  }

  // Size classes mapping
  const sizeClasses: Record<DialogSize, string> = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg'
  }

  // Dialog type classes
  const typeClasses: Record<DialogType, string> = {
    info: 'text-info',
    success: 'text-success',
    warning: 'text-warning',
    error: 'text-error',
    confirm: 'text-primary',
    danger: 'text-error'
  }

  // Get current icon component
  $: currentIcon = icon ? icon : iconComponents[type]

  // Combined classes
  $: dialogClasses = cn(
    'modal',
    open && 'modal-open',
    className
  )

  $: modalBoxClasses = cn(
    'modal-box',
    sizeClasses[size],
    animated && 'transition-all duration-300'
  )

  // Handle keyboard events
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && closeOnEscape && open) {
      handleClose()
    }
  }

  // Handle overlay click
  function handleOverlayClick() {
    if (closeOnOverlayClick && open) {
      handleClose()
    }
  }

  // Handle confirm
  async function handleConfirm() {
    if (!confirmable) return

    state.isLoading = true
    try {
      await dispatch('confirm')
      handleClose()
    } catch (error) {
      console.error('Dialog confirm error:', error)
    } finally {
      state.isLoading = false
    }
  }

  // Handle cancel
  function handleCancel() {
    dispatch('cancel')
    handleClose()
  }

  // Handle close
  function handleClose() {
    state.isClosing = true
    state.animationState = 'closing'

    setTimeout(() => {
      open = false
      state.isOpen = false
      state.isClosing = false
      state.animationState = 'closed'
      dispatch('close')
    }, animated ? 300 : 0)
  }

  // Handle open
  function handleOpen() {
    open = true
    state.isOpen = true
    state.animationState = 'opening'
    dispatch('open')
  }

  // Prevent body scroll
  function preventBodyScroll() {
    if (preventScroll && open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }

  // Lifecycle
  onMount(() => {
    // Add keyboard event listener
    document.addEventListener('keydown', handleKeydown)

    return () => {
      document.removeEventListener('keydown', handleKeydown)
      document.body.style.overflow = ''
    }
  })

  // React to open changes
  $: if (open && !state.isOpen) {
    handleOpen()
  } else if (!open && state.isOpen) {
    handleClose()
  }

  // React to scroll prevention
  $: preventBodyScroll()
</script>

<!-- Dialog overlay -->
<div
  class={dialogClasses}
  style={`z-index: ${zIndex};`}
  role="dialog"
  aria-modal="true"
  aria-labelledby={title ? 'dialog-title' : undefined}
  aria-describedby="dialog-message"
  on:click={handleOverlayClick}
>
  <!-- Dialog content -->
  <div
    class={modalBoxClasses}
    style={`max-width: ${maxWidth};`}
    on:click|stopPropagation
    in:fly={{ y: -20, duration: animated ? 300 : 0 }}
    out:fly={{ y: -20, duration: animated ? 300 : 0 }}
  >
    <!-- Dialog header -->
    {#if title || currentIcon}
      <div class="flex items-center gap-3 mb-4">
        {#if currentIcon}
          <svelte:component
            this={currentIcon}
            class={`w-6 h-6 ${typeClasses[type]}`}
          />
        {/if}
        {#if title}
          <h3
            id="dialog-title"
            class="text-lg font-semibold"
          >
            {title}
          </h3>
        {/if}
      </div>
    {/if}

    <!-- Dialog message -->
    <div
      id="dialog-message"
      class="text-base mb-6"
    >
      {message}
    </div>

    <!-- Dialog actions -->
    <div class="modal-action">
      {#if showCancel}
        <button
          class="btn btn-ghost"
          onclick={handleCancel}
          disabled={state.isLoading}
        >
          {cancelText}
        </button>
      {/if}

      {#if confirmable}
        <button
          class={`btn ${destructive ? 'btn-error' : 'btn-primary'}`}
          onclick={handleConfirm}
          disabled={state.isLoading}
        >
          {#if state.isLoading}
            <span class="loading loading-spinner loading-xs"></span>
          {/if}
          {confirmText}
        </button>
      {/if}

      <!-- Slot for custom actions -->
      <slot name="actions" />
    </div>

    <!-- Slot for custom content -->
    <slot />
  </div>
</div>