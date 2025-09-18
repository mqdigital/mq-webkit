export interface IconProps {
  /** Icon name or component */
  icon: string | any
  /** Icon size */
  size?: IconSize
  /** Icon color */
  color?: string
  /** Icon variant */
  variant?: IconVariant
  /** Whether icon is clickable */
  clickable?: boolean
  /** Whether icon is disabled */
  disabled?: boolean
  /** Whether to show tooltip */
  tooltip?: string
  /** Tooltip position */
  tooltipPosition?: TooltipPosition
  /** Additional CSS classes */
  className?: string
  /** Icon rotation */
  rotation?: IconRotation
  /** Whether to animate icon */
  animated?: boolean
  /** Animation type */
  animation?: IconAnimation
  /** Icon weight */
  weight?: IconWeight
  /** Whether to flip icon */
  flip?: IconFlip
  /** Icon opacity */
  opacity?: number
  /** Custom icon path (for custom SVG icons) */
  path?: string
  /** Icon viewBox */
  viewBox?: string
  /** Whether icon is spinning */
  spin?: boolean
  /** Spin direction */
  spinDirection?: SpinDirection
  /** Spin speed */
  spinSpeed?: SpinSpeed
  /** Icon label for accessibility */
  label?: string
  /** Whether icon is decorative */
  decorative?: boolean
  /** Icon button role */
  role?: string
  /** Custom click handler */
  onClick?: () => void | Promise<void>
}

export interface IconState {
  /** Whether icon is hovered */
  isHovered: boolean
  /** Whether icon is focused */
  isFocused: boolean
  /** Whether icon is active */
  isActive: boolean
  /** Whether animation is running */
  isAnimating: boolean
}

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | number
export type IconVariant = 'solid' | 'outline' | 'duotone' | 'ghost'
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right'
export type IconRotation = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315
export type IconAnimation = 'pulse' | 'bounce' | 'spin' | 'ping' | 'fade' | 'none'
export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'
export type IconFlip = 'horizontal' | 'vertical' | 'both'
export type SpinDirection = 'clockwise' | 'counterclockwise'
export type SpinSpeed = 'slow' | 'normal' | 'fast'

export interface IconConfig {
  /** Default icon size */
  defaultSize?: IconSize
  /** Default icon color */
  defaultColor?: string
  /** Default icon variant */
  defaultVariant?: IconVariant
  /** Default animation duration */
  defaultAnimationDuration?: number
  /** Default icon weight */
  defaultWeight?: IconWeight
  /** Whether to enable auto color detection */
  autoColorDetection?: boolean
  /** Custom icon mappings */
  customIcons?: Record<string, any>
}

export interface IconGroupProps {
  /** Icons to group */
  icons: (string | IconProps | any)[]
  /** Group layout */
  layout?: IconGroupLayout
  /** Group spacing */
  spacing?: IconGroupSpacing
  /** Whether group is clickable */
  clickable?: boolean
  /** Group alignment */
  alignment?: IconGroupAlignment
  /** Additional CSS classes */
  className?: string
}

export type IconGroupLayout = 'horizontal' | 'vertical' | 'grid'
export type IconGroupSpacing = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type IconGroupAlignment = 'start' | 'center' | 'end' | 'stretch'

export interface IconBadgeProps extends IconProps {
  /** Badge content */
  badge: string | number
  /** Badge position */
  badgePosition?: BadgePosition
  /** Badge color */
  badgeColor?: string
  /** Badge variant */
  badgeVariant?: BadgeVariant
  /** Whether to show badge dot */
  dot?: boolean
  /** Badge max value */
  badgeMax?: number
}

export type BadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
export type BadgeVariant = 'solid' | 'outline' | 'ghost'

export interface IconLibrary {
  /** Library name */
  name: string
  /** Library prefix */
  prefix: string
  /** Icon resolver function */
  resolver: (name: string) => any | Promise<any>
  /** Whether library is loaded */
  loaded?: boolean
}

export interface IconResolver {
  /** Resolve icon by name */
  resolve: (name: string) => any | Promise<any>
  /** Check if icon exists */
  exists: (name: string) => boolean | Promise<boolean>
  /** Get icon metadata */
  getMetadata?: (name: string) => IconMetadata | Promise<IconMetadata>
}

export interface IconMetadata {
  /** Icon name */
  name: string
  /** Icon categories */
  categories?: string[]
  /** Icon tags */
  tags?: string[]
  /** Icon description */
  description?: string
  /** Icon version */
  version?: string
  /** Icon author */
  author?: string
  /** Icon license */
  license?: string
}

export interface IconTheme {
  /** Theme name */
  name: string
  /** Icon colors */
  colors: Record<string, string>
  /** Icon sizes */
  sizes: Record<IconSize, number>
  /** Icon weights */
  weights: Record<IconWeight, string>
}

export interface IconSpriteProps extends IconProps {
  /** Sprite URL */
  spriteUrl: string
  /** Sprite ID */
  spriteId: string
  /** Whether to preload sprite */
  preload?: boolean
}