export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | 'screen'
export type ContainerVariant = 'default' | 'fluid' | 'constrained'

export interface ContainerProps {
  /** Container maximum width */
  size?: ContainerSize
  /** Container behavior variant */
  variant?: ContainerVariant
  /** Whether to center container horizontally */
  center?: boolean
  /** Additional CSS classes */
  className?: string
  /** HTML element to render as */
  as?: string
}

export interface ContainerBreakpoints {
  /** Default container width */
  default?: string
  /** Small screens */
  sm?: string
  /** Medium screens */
  md?: string
  /** Large screens */
  lg?: string
  /** Extra large screens */
  xl?: string
  /** 2X large screens */
  '2xl'?: string
}