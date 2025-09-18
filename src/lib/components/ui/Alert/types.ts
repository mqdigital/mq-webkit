export type AlertVariant = 'info' | 'success' | 'warning' | 'error'
export type AlertSize = 'sm' | 'md' | 'lg'

export interface AlertProps {
  /** Alert type variant */
  variant?: AlertVariant
  /** Alert size */
  size?: AlertSize
  /** Whether alert can be dismissed */
  dismissible?: boolean
  /** Whether to show icon */
  icon?: boolean
  /** Additional CSS classes */
  className?: string
  /** Event triggered when alert is dismissed */
  ondismiss?: () => void
}