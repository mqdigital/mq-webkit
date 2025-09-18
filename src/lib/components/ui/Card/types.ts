export type CardVariant = 'default' | 'bordered' | 'compact' | 'image-full'
export type CardSize = 'sm' | 'md' | 'lg'

export interface CardProps {
  /** Card visual variant */
  variant?: CardVariant
  /** Card size */
  size?: CardSize
  /** Whether card has hover effects */
  hoverable?: boolean
  /** Whether card is clickable */
  clickable?: boolean
  /** Whether card is disabled */
  disabled?: boolean
  /** Additional CSS classes */
  className?: string
  /** Click event handler */
  onclick?: (event: MouseEvent) => void
  /** Mouse enter event handler */
  onmouseenter?: (event: MouseEvent) => void
  /** Mouse leave event handler */
  onmouseleave?: (event: MouseEvent) => void
}

export interface CardImageProps {
  /** Image source URL */
  src: string
  /** Image alt text */
  alt: string
  /** Whether image covers the entire card */
  cover?: boolean
  /** Additional CSS classes */
  className?: string
}