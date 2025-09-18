<script lang="ts">
  import { cn } from '$utils/class-names'
  import { createEventDispatcher } from 'svelte'
  import { onMount, onDestroy } from 'svelte'
  import CheckCircle from 'lucide-svelte/icons/check-circle'
import XCircle from 'lucide-svelte/icons/x-circle'
import AlertTriangle from 'lucide-svelte/icons/alert-triangle'
import Info from 'lucide-svelte/icons/info'
import Loader2 from 'lucide-svelte/icons/loader-2'
import X from 'lucide-svelte/icons/x'
  import type { ToastProps, ToastPosition, ToastType, ToastContainerProps } from './types'

  // Component props
  export let position: ToastPosition = 'top-right'
  export let maxToasts: number = 5
  export let className: string = ''
  export let zIndex: number = 9990

  // Toast state
  let toasts: ToastProps[] = []
  let toastTimeouts: Map<string, NodeJS.Timeout> = new Map()

  // Event dispatcher
  const dispatch = createEventDispatcher()

  // Container position classes
  const positionClasses: Record<ToastPosition, string> = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  }

  // Toast type classes
  const typeClasses: Record<ToastType, string> = {
    success: 'alert-success',
    error: 'alert-error',
    warning: 'alert-warning',
    info: 'alert-info',
    loading: 'alert-ghost'
  }

  // Icon mapping
  const iconMap: Record<ToastType, any> = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertTriangle,
    info: Info,
    loading: Loader2
  }

  // Combined classes
  $: containerClasses = cn(
    'toast-container',
    'fixed z-50 flex flex-col gap-2 pointer-events-none',
    positionClasses[position],
    className
  )

  $: containerStyle = `z-index: ${zIndex}`

  // Toast service
  const toastService = {
    show: (options: ToastProps): string => {
      const id = options.id || `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const toast = { ...options, id }

      // Add toast to array
      toasts = [...toasts, toast]

      // Remove oldest toast if limit exceeded
      if (toasts.length > maxToasts) {
        const oldestToast = toasts[0]
        hideToast(oldestToast.id)
      }

      // Auto-hide if not persistent
      if (!toast.persistent && toast.duration !== 0) {
        const timeout = setTimeout(() => {
          hideToast(id)
        }, toast.duration || 4000)

        toastTimeouts.set(id, timeout)
      }

      // Dispatch add event
      dispatch('add', { toast })

      return id
    },

    success: (message: string, options: Omit<ToastProps, 'type'> = {}): string => {
      return toastService.show({ ...options, message, type: 'success' })
    },

    error: (message: string, options: Omit<ToastProps, 'type'> = {}): string => {
      return toastService.show({ ...options, message, type: 'error' })
    },

    warning: (message: string, options: Omit<ToastProps, 'type'> = {}): string => {
      return toastService.show({ ...options, message, type: 'warning' })
    },

    info: (message: string, options: Omit<ToastProps, 'type'> = {}): string => {
      return toastService.show({ ...options, message, type: 'info' })
    },

    loading: (message: string, options: Omit<ToastProps, 'type'> = {}): string => {
      return toastService.show({ ...options, message, type: 'loading' })
    },

    hide: (id: string): void => {
      hideToast(id)
    },

    clear: (): void => {
      toasts.forEach(toast => hideToast(toast.id))
    },

    update: (id: string, options: Partial<ToastProps>): void => {
      toasts = toasts.map(toast => {
        if (toast.id === id) {
          const updatedToast = { ...toast, ...options }

          // Clear existing timeout
          const existingTimeout = toastTimeouts.get(id)
          if (existingTimeout) {
            clearTimeout(existingTimeout)
            toastTimeouts.delete(id)
          }

          // Set new timeout if not persistent
          if (!updatedToast.persistent && updatedToast.duration !== 0) {
            const timeout = setTimeout(() => {
              hideToast(id)
            }, updatedToast.duration || 4000)

            toastTimeouts.set(id, timeout)
          }

          return updatedToast
        }
        return toast
      })
    }
  }

  // Export toast service
  export { toastService as toast }

  // Hide toast function
  function hideToast(id: string) {
    const timeout = toastTimeouts.get(id)
    if (timeout) {
      clearTimeout(timeout)
      toastTimeouts.delete(id)
    }

    toasts = toasts.filter(toast => toast.id !== id)
    dispatch('remove', { id })
  }

  // Handle toast close
  function handleClose(id: string) {
    hideToast(id)
    dispatch('close', { id })
  }

  // Handle toast action
  function handleAction(toast: ToastProps) {
    if (toast.onAction) {
      toast.onAction()
    }
    dispatch('action', { toast })
  }

  // Cleanup on destroy
  onDestroy(() => {
    toastTimeouts.forEach(timeout => clearTimeout(timeout))
    toastTimeouts.clear()
  })

  // Expose toast service globally for easier access
  onMount(() => {
    if (typeof window !== 'undefined') {
      (window as any).toast = toastService
    }
  })
</script>

<div class={containerClasses} style={containerStyle}>
  {#each toasts as toast (toast.id)}
    <div
      class="toast-item pointer-events-auto"
      role="alert"
      aria-live="polite"
      aria-atomic="true"
      aria-label={toast.title || toast.type}
    >
      <div
        class={cn(
          'alert',
          typeClasses[toast.type],
          toast.className,
          'shadow-lg',
          'max-w-md',
          toast.maxWidth || 'max-w-md'
        )}
      >
        <!-- Icon -->
        <div class="flex-shrink-0">
          {#if toast.type === 'loading'}
            <Loader2 class="w-5 h-5 animate-spin" />
          {:else if toast.icon}
            <div class="w-5 h-5 flex items-center justify-center">
              {@html toast.icon}
            </div>
          {:else}
            <svelte:component this={iconMap[toast.type]} class="w-5 h-5" />
          {/if}
        </div>

        <!-- Content -->
        <div class="flex-1 min-w-0">
          {#if toast.title}
            <div class="font-semibold text-sm">{toast.title}</div>
          {/if}
          <div class="text-sm">{toast.message}</div>

          <!-- Progress Bar -->
          {#if toast.showProgress !== false && !toast.persistent}
            <div class="w-full bg-base-300 rounded-full h-1 mt-2">
              <div
                class="bg-current h-1 rounded-full transition-all duration-linear"
                style="animation: progress-bar {toast.duration || 4000}ms linear forwards"
              ></div>
            </div>
          {/if}
        </div>

        <!-- Action Button -->
        {#if toast.actionText}
          <button
            on:click={() => handleAction(toast)}
            class="btn btn-sm btn-outline ml-2"
          >
            {toast.actionText}
          </button>
        {/if}

        <!-- Close Button -->
        {#if toast.closable !== false}
          <button
            on:click={() => handleClose(toast.id)}
            class="btn btn-sm btn-ghost btn-circle ml-2"
            aria-label="Close toast"
          >
            <X class="w-4 h-4" />
          </button>
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  /* Toast animations */
  .toast-item {
    animation: slide-in 0.3s ease-out forwards;
  }

  .toast-item.removing {
    animation: slide-out 0.3s ease-in forwards;
  }

  @keyframes slide-in {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slide-out {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  /* Left position animations */
  .toast-container.top-left .toast-item,
  .toast-container.bottom-left .toast-item {
    animation: slide-in-left 0.3s ease-out forwards;
  }

  .toast-container.top-left .toast-item.removing,
  .toast-container.bottom-left .toast-item.removing {
    animation: slide-out-left 0.3s ease-in forwards;
  }

  @keyframes slide-in-left {
    from {
      transform: translateX(-100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slide-out-left {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(-100%);
      opacity: 0;
    }
  }

  /* Center position animations */
  .toast-container.top-center .toast-item,
  .toast-container.bottom-center .toast-item {
    animation: slide-in-down 0.3s ease-out forwards;
  }

  .toast-container.top-center .toast-item.removing,
  .toast-container.bottom-center .toast-item.removing {
    animation: slide-out-up 0.3s ease-in forwards;
  }

  @keyframes slide-in-down {
    from {
      transform: translateY(-100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  @keyframes slide-out-up {
    from {
      transform: translateY(0);
      opacity: 1;
    }
    to {
      transform: translateY(-100%);
      opacity: 0;
    }
  }

  /* Progress bar animation */
  @keyframes progress-bar {
    from {
      width: 100%;
    }
    to {
      width: 0%;
    }
  }

  /* Focus styles */
  .toast-item:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  /* Hover effects */
  .toast-item:hover .alert {
    transform: scale(1.02);
    transition: transform 0.2s ease;
  }

  /* Accessibility improvements */
  .toast-item:focus-visible {
    outline: 2px solid theme('colors.primary');
    outline-offset: 2px;
  }

  /* High contrast mode support */
  @media (prefers-contrast: high) {
    .alert {
      @apply border-2;
    }
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    .toast-item {
      animation: none;
      transition: opacity 0.3s ease;
    }

    .toast-item.removing {
      animation: none;
      opacity: 0;
    }
  }

  /* Print styles */
  @media print {
    .toast-container {
      @apply hidden;
    }
  }

  /* RTL support */
  [dir="rtl"] .toast-item {
    animation: slide-in-rtl 0.3s ease-out forwards;
  }

  [dir="rtl"] .toast-item.removing {
    animation: slide-out-rtl 0.3s ease-in forwards;
  }

  @keyframes slide-in-rtl {
    from {
      transform: translateX(-100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slide-out-rtl {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(-100%);
      opacity: 0;
    }
  }

  /* Mobile responsiveness */
  @media (max-width: 640px) {
    .toast-container {
      @apply left-2 right-2;
    }

    .toast-container.top-right,
    .toast-container.top-left {
      @apply top-2;
    }

    .toast-container.bottom-right,
    .toast-container.bottom-left {
      @apply bottom-2;
    }

    .alert {
      @apply max-w-full;
    }
  }
</style>