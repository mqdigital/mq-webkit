export type SidebarPosition = 'left' | 'right'
export type SidebarVariant = 'default' | 'overlay' | 'push' | 'drawer'
export type SidebarSize = 'sm' | 'md' | 'lg' | 'xl'

export interface SidebarProps {
  /** Sidebar position */
  position?: SidebarPosition
  /** Sidebar behavior variant */
  variant?: SidebarVariant
  /** Sidebar size */
  size?: SidebarSize
  /** Whether sidebar is open (for overlay/push/drawer variants) */
  open?: boolean
  /** Whether sidebar can be collapsed */
  collapsible?: boolean
  /** Whether sidebar is collapsed */
  collapsed?: boolean
  /** Whether to show overlay backdrop */
  overlay?: boolean
  /** Additional CSS classes */
  className?: string
}

export interface SidebarItem {
  /** Unique identifier for the item */
  id: string
  /** Display label for the item */
  label: string
  /** Icon for the item */
  icon?: string
  /** URL/href for navigation */
  href?: string
  /** Whether item is currently active */
  active?: boolean
  /** Whether item is disabled */
  disabled?: boolean
  /** Child items for nested navigation */
  children?: SidebarItem[]
  /** Click handler */
  onclick?: () => void
  /** ARIA label for accessibility */
  ariaLabel?: string
  /** Additional CSS classes */
  className?: string
}