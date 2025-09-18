export type FAQLayout = 'accordion' | 'list' | 'grid' | 'categories'
export type FAQSize = 'sm' | 'md' | 'lg' | 'xl'
export type FAQVariant = 'default' | 'card' | 'minimal' | 'expanded'

export interface FAQProps {
  /** Layout style for FAQ items */
  layout?: FAQLayout
  /** Size of FAQ items */
  size?: FAQSize
  /** Visual variant style */
  variant?: FAQVariant
  /** Whether to allow multiple items to be open */
  allowMultiple?: boolean
  /** Whether all items should be open by default */
  defaultOpenAll?: boolean
  /** Additional CSS classes */
  className?: string
}

export interface FAQItem {
  /** Question text */
  question: string
  /** Answer text or HTML */
  answer: string
  /** Category for organization */
  category?: string
  /** Whether item is featured */
  featured?: boolean
  /** Tags for filtering */
  tags?: string[]
  /** Additional metadata */
  metadata?: Record<string, any>
}

export interface FAQCategory {
  /** Category name */
  name: string
  /** Category description */
  description?: string
  /** Icon for category */
  icon?: string
  /** Color theme for category */
  color?: string
  /** Additional metadata */
  metadata?: Record<string, any>
}