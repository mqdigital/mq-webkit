export type HeaderSize = 'sm' | 'md' | 'lg'
export type HeaderVariant = 'default' | 'sticky' | 'fixed' | 'static'
export type HeaderPosition = 'top' | 'bottom'

export interface HeaderProps {
  /** Header size */
  size?: HeaderSize
  /** Header positioning variant */
  variant?: HeaderVariant
  /** Header position */
  position?: HeaderPosition
  /** Whether header has shadow */
  shadow?: boolean
  /** Whether header has border */
  bordered?: boolean
  /** Additional CSS classes */
  className?: string
}

export interface HeaderNavItem {
  /** Navigation item label */
  label: string
  /** Navigation item href */
  href: string
  /** Whether item is active */
  active?: boolean
  /** Sub-navigation items */
  children?: HeaderNavItem[]
  /** ARIA label for accessibility */
  ariaLabel?: string
}