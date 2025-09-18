export interface ToastProps {
  /** Toast message */
  message: string
  /** Toast title */
  title?: string
  /** Toast type */
  type?: ToastType
  /** Toast position */
  position?: ToastPosition
  /** Whether toast is visible */
  show?: boolean
  /** Auto-hide duration in milliseconds */
  duration?: number
  /** Whether to show close button */
  closable?: boolean
  /** Whether to show progress bar */
  showProgress?: boolean
  /** Action button text */
  actionText?: string
  /** Custom icon */
  icon?: string
  /** Additional CSS classes */
  className?: string
  /** Toast ID for unique identification */
  id?: string
  /** Maximum width of toast */
  maxWidth?: string
  /** Whether toast is persistent (no auto-hide) */
  persistent?: boolean
}

export interface ToastAction {
  /** Action button text */
  text: string
  /** Action handler function */
  handler: () => void
  /** Whether to close toast after action */
  closeOnClick?: boolean
}

export interface ToastItem extends ToastProps {
  /** Unique toast identifier */
  id: string
  /** Timestamp when toast was created */
  timestamp: number
  /** Toast timeout reference */
  timeout?: NodeJS.Timeout
}

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'
export type ToastPosition = 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'

export interface ToastContainerProps {
  /** Container position */
  position?: ToastPosition
  /** Maximum number of toasts to show */
  maxToasts?: number
  /** Additional CSS classes */
  className?: string
  /** Z-index for container */
  zIndex?: number
}

export interface ToastService {
  /** Show a success toast */
  success: (message: string, options?: Omit<ToastProps, 'type'>) => string
  /** Show an error toast */
  error: (message: string, options?: Omit<ToastProps, 'type'>) => string
  /** Show a warning toast */
  warning: (message: string, options?: Omit<ToastProps, 'type'>) => string
  /** Show an info toast */
  info: (message: string, options?: Omit<ToastProps, 'type'>) => string
  /** Show a loading toast */
  loading: (message: string, options?: Omit<ToastProps, 'type'>) => string
  /** Show a custom toast */
  show: (options: ToastProps) => string
  /** Hide a toast by ID */
  hide: (id: string) => void
  /** Hide all toasts */
  clear: () => void
  /** Update a toast by ID */
  update: (id: string, options: Partial<ToastProps>) => void
}