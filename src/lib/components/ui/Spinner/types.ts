export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type SpinnerVariant = 'default' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'info'
export type SpinnerType = 'spinner' | 'dots' | 'ring' | 'bars' | 'infinity'

export interface SpinnerProps {
  /** Spinner size */
  size?: SpinnerSize
  /** Spinner color variant */
  variant?: SpinnerVariant
  /** Spinner animation type */
  type?: SpinnerType
  /** Accessibility label */
  label?: string
  /** Additional CSS classes */
  className?: string
}