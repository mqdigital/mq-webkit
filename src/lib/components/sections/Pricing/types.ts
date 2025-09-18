export type PricingLayout = 'grid' | 'list' | 'comparison'
export type PricingSize = 'sm' | 'md' | 'lg' | 'xl'
export type PricingVariant = 'default' | 'card' | 'minimal' | 'featured'

export interface PricingProps {
  /** Layout style for pricing tiers */
  layout?: PricingLayout
  /** Size of pricing cards */
  size?: PricingSize
  /** Visual variant style */
  variant?: PricingVariant
  /** Additional CSS classes */
  className?: string
}

export interface PricingTier {
  /** Tier name/plan name */
  name: string
  /** Tier description */
  description?: string
  /** Price amount */
  price: number | string
  /** Currency symbol */
  currency?: string
  /** Billing period (month, year, etc.) */
  period?: string
  /** Whether this is the featured/popular plan */
  featured?: boolean
  /** List of features included */
  features: string[]
  /** Feature limitations or exclusions */
  limitations?: string[]
  /** Call-to-action button text */
  ctaText?: string
  /** Call-to-action button variant */
  ctaVariant?: string
  /** Additional metadata */
  metadata?: Record<string, any>
}

export interface PricingFeature {
  /** Feature name */
  name: string
  /** Feature description */
  description?: string
  /** Whether feature is included in all tiers */
  includedInAll?: boolean
  /** Feature availability by tier */
  availability?: Record<string, boolean>
  /** Additional metadata */
  metadata?: Record<string, any>
}