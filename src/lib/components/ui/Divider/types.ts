export type DividerVariant = 'solid' | 'dashed' | 'dotted' | 'double'
export type DividerOrientation = 'horizontal' | 'vertical'
export type DividerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface DividerProps {
  /** Divider line style variant */
  variant?: DividerVariant
  /** Divider orientation */
  orientation?: DividerOrientation
  /** Divider thickness/size */
  size?: DividerSize
  /** Optional text label (horizontal only) */
  label?: string
  /** Additional CSS classes */
  className?: string
}