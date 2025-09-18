export type HeroSize = 'sm' | 'md' | 'lg' | 'xl'
export type HeroAlignment = 'left' | 'center' | 'right'
export type HeroVariant = 'default' | 'overlay' | 'gradient' | 'image'

export interface HeroProps {
  /** Hero section size */
  size?: HeroSize
  /** Content alignment */
  alignment?: HeroAlignment
  /** Hero visual variant */
  variant?: HeroVariant
  /** Main title text */
  title?: string
  /** Subtitle text */
  subtitle?: string
  /** Background image URL */
  backgroundImage?: string
  /** Whether to show dark overlay */
  overlay?: boolean
  /** Additional CSS classes */
  className?: string
}

export interface CTAButton {
  /** Button text */
  label: string
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  /** Button size */
  size?: 'sm' | 'md' | 'lg'
  /** Button click handler */
  onclick?: () => void
  /** Button href/link */
  href?: string
  /** Whether button is external */
  external?: boolean
}