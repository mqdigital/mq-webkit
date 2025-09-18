export interface ModalProps {
  /** Modal title */
  title?: string
  /** Whether modal is open */
  open: boolean
  /** Modal size */
  size?: ModalSize
  /** Modal position */
  position?: ModalPosition
  /** Whether to show close button */
  closable?: boolean
  /** Whether to show overlay */
  showOverlay?: boolean
  /** Whether to close on overlay click */
  closeOnOverlayClick?: boolean
  /** Whether to close on Escape key */
  closeOnEscape?: boolean
  /** Whether to enable focus trapping */
  trapFocus?: boolean
  /** Whether modal is dismissible */
  dismissible?: boolean
  /** Additional CSS classes */
  className?: string
  /** Modal content CSS classes */
  contentClassName?: string
  /** Modal header CSS classes */
  headerClassName?: string
  /** Modal body CSS classes */
  bodyClassName?: string
  /** Modal footer CSS classes */
  footerClassName?: string
  /** Maximum width of modal */
  maxWidth?: string
  /** Z-index for modal */
  zIndex?: number
  /** Whether to prevent body scroll when modal is open */
  preventScroll?: boolean
  /** Whether to center modal */
  centered?: boolean
  /** Whether to show animation */
  animated?: boolean
  /** Whether modal is fullscreen */
  fullscreen?: boolean
  /** Whether to enable backdrop blur */
  backdropBlur?: boolean
}

export interface ModalHeaderProps {
  /** Header title */
  title?: string
  /** Whether to show close button */
  showClose?: boolean
  /** Additional CSS classes */
  className?: string
  /** Custom close button */
  closeButton?: any
}

export interface ModalBodyProps {
  /** Body content */
  children?: any
  /** Additional CSS classes */
  className?: string
}

export interface ModalFooterProps {
  /** Footer content */
  children?: any
  /** Additional CSS classes */
  className?: string
}

export interface ModalActionProps {
  /** Button text */
  children: string
  /** Button type */
  type?: 'button' | 'submit' | 'reset'
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'link' | 'outline' | 'success' | 'warning' | 'error' | 'info'
  /** Whether button is disabled */
  disabled?: boolean
  /** Whether button shows loading state */
  loading?: boolean
  /** Click handler */
  onClick?: () => void
  /** Additional CSS classes */
  className?: string
}

export interface ModalState {
  /** Whether modal is open */
  isOpen: boolean
  /** Whether modal is closing */
  isClosing: boolean
  /** Current focused element */
  activeElement?: HTMLElement | null
  /** Animation state */
  animationState: 'opening' | 'open' | 'closing' | 'closed'
}

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'
export type ModalPosition = 'top' | 'center' | 'bottom'

export interface ModalService {
  /** Open modal with options */
  open: (options: ModalProps) => string
  /** Close modal by ID */
  close: (id: string) => void
  /** Close all modals */
  closeAll: () => void
  /** Update modal by ID */
  update: (id: string, options: Partial<ModalProps>) => void
  /** Get modal by ID */
  get: (id: string) => ModalProps | undefined
  /** Get all open modals */
  getAll: () => ModalProps[]
}