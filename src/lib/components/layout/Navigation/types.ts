export interface NavItem {
  /** Unique identifier for the navigation item */
  id: string
  /** Display label for the navigation item */
  label: string
  /** URL/href for the navigation item */
  href: string
  /** Whether the item is currently active */
  active?: boolean
  /** Child items for dropdown menus */
  children?: NavItem[]
  /** Icon for the navigation item */
  icon?: string
  /** ARIA label for accessibility */
  ariaLabel?: string
  /** Additional CSS classes */
  className?: string
  /** Whether item is disabled */
  disabled?: boolean
}

export type NavigationVariant = 'horizontal' | 'vertical' | 'breadcrumb'
export type NavigationSize = 'sm' | 'md' | 'lg'
export type NavigationAlignment = 'left' | 'center' | 'right' | 'justify'

export interface NavigationProps {
  /** Navigation layout variant */
  variant?: NavigationVariant
  /** Navigation item size */
  size?: NavigationSize
  /** Navigation alignment (horizontal only) */
  alignment?: NavigationAlignment
  /** Navigation items array */
  items?: NavItem[]
  /** Additional CSS classes */
  className?: string
}