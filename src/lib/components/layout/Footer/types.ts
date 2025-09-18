export type FooterVariant = 'default' | 'minimal' | 'extended'
export type FooterSize = 'sm' | 'md' | 'lg'

export interface FooterProps {
  /** Footer visual variant */
  variant?: FooterVariant
  /** Footer size */
  size?: FooterSize
  /** Whether to show copyright text */
  showCopyright?: boolean
  /** Custom copyright text */
  copyrightText?: string
  /** Additional CSS classes */
  className?: string
}

export interface FooterLink {
  /** Link display text */
  label: string
  /** Link URL */
  href: string
  /** Whether link opens in new tab */
  external?: boolean
  /** ARIA label for accessibility */
  ariaLabel?: string
}

export interface FooterSection {
  /** Section title */
  title: string
  /** Section links */
  links: FooterLink[]
  /** Section content (alternative to links) */
  content?: string
}