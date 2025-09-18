export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'link' | 'outline' | 'success' | 'warning' | 'error' | 'info'

export interface ButtonProps {
  /** Button size variant */
  size?: ButtonSize
  /** Button color variant */
  variant?: ButtonVariant
  /** Whether button is disabled */
  disabled?: boolean
  /** Whether button shows loading state */
  loading?: boolean
  /** Whether button takes full width */
  fullWidth?: boolean
  /** Additional CSS classes */
  className?: string
  /** Click event handler */
  onclick?: (event: MouseEvent) => void
  /** Mouse enter event handler */
  onmouseenter?: (event: MouseEvent) => void
  /** Mouse leave event handler */
  onmouseleave?: (event: MouseEvent) => void
  /** Focus event handler */
  onfocus?: (event: FocusEvent) => void
  /** Blur event handler */
  onblur?: (event: FocusEvent) => void
  /** Key down event handler */
  onkeydown?: (event: KeyboardEvent) => void
  /** Key up event handler */
  onkeyup?: (event: KeyboardEvent) => void
}