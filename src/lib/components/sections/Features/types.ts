export type FeaturesLayout = 'grid' | 'list' | 'masonry'
export type FeaturesSize = 'sm' | 'md' | 'lg' | 'xl'
export type FeaturesVariant = 'default' | 'card' | 'minimal' | 'highlight'

export interface FeaturesProps {
  /** Layout style for features */
  layout?: FeaturesLayout
  /** Size of feature items */
  size?: FeaturesSize
  /** Visual variant style */
  variant?: FeaturesVariant
  /** Additional CSS classes */
  className?: string
}

export interface FeatureItem {
  /** Feature title */
  title: string
  /** Feature description */
  description: string
  /** Feature icon (can be component or image URL) */
  icon?: string
  /** Feature image URL */
  image?: string
  /** Feature tags/categories */
  tags?: string[]
  /** Whether feature is highlighted */
  highlighted?: boolean
  /** Feature link/URL */
  link?: string
  /** Custom metadata */
  metadata?: Record<string, any>
}