export type BadgeVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'success' | 'warning' | 'error' | 'info'
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg'
export type BadgeShape = 'default' | 'circle' | 'square'

export interface BadgeProps {
  /** Badge color variant */
  variant?: BadgeVariant
  /** Badge size */
  size?: BadgeSize
  /** Badge shape */
  shape?: BadgeShape
  /** Whether badge has outline style */
  outline?: boolean
  /** Additional CSS classes */
  className?: string
}