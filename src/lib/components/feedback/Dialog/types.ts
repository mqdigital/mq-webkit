export interface DialogProps {
  /** Dialog title */
  title?: string
  /** Dialog message */
  message: string
  /** Dialog type */
  type?: DialogType
  /** Whether dialog is open */
  open: boolean
  /** Confirm button text */
  confirmText?: string
  /** Cancel button text */
  cancelText?: string
  /** Whether to show cancel button */
  showCancel?: boolean
  /** Whether dialog is confirmable */
  confirmable?: boolean
  /** Whether to be destructive action */
  destructive?: boolean
  /** Dialog size */
  size?: DialogSize
  /** Additional CSS classes */
  className?: string
  /** Custom icon */
  icon?: string
  /** Whether to show animation */
  animated?: boolean
  /** Z-index for dialog */
  zIndex?: number
  /** Whether to close on overlay click */
  closeOnOverlayClick?: boolean
  /** Whether to close on Escape key */
  closeOnEscape?: boolean
  /** Maximum width of dialog */
  maxWidth?: string
  /** Whether to prevent body scroll when dialog is open */
  preventScroll?: boolean
}

export interface DialogAction {
  /** Action button text */
  text: string
  /** Action type */
  type?: 'confirm' | 'cancel' | 'custom'
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'link' | 'outline' | 'success' | 'warning' | 'error' | 'info'
  /** Whether button is disabled */
  disabled?: boolean
  /** Whether button shows loading state */
  loading?: boolean
  /** Click handler */
  onClick?: () => void | Promise<void>
  /** Whether to close dialog after action */
  closeOnClick?: boolean
}

export interface DialogState {
  /** Whether dialog is open */
  isOpen: boolean
  /** Whether dialog is closing */
  isClosing: boolean
  /** Current action loading state */
  isLoading: boolean
  /** Animation state */
  animationState: 'opening' | 'open' | 'closing' | 'closed'
}

export type DialogType = 'info' | 'success' | 'warning' | 'error' | 'confirm' | 'danger'
export type DialogSize = 'xs' | 'sm' | 'md' | 'lg'

export interface DialogService {
  /** Show alert dialog */
  alert: (message: string, title?: string) => Promise<void>
  /** Show confirm dialog */
  confirm: (message: string, title?: string) => Promise<boolean>
  /** Show custom dialog */
  show: (options: DialogProps) => Promise<boolean>
  /** Close current dialog */
  close: () => void
}

export interface DialogOptions extends Omit<DialogProps, 'open'> {
  /** Dialog ID */
  id?: string
  /** Custom actions */
  actions?: DialogAction[]
}