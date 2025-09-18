export interface ProgressProps {
  /** Current progress value (0-100) */
  value: number
  /** Progress bar type */
  type?: ProgressType
  /** Progress bar size */
  size?: ProgressSize
  /** Whether to show percentage */
  showPercentage?: boolean
  /** Whether to animate the progress */
  animated?: boolean
  /** Whether progress is indeterminate */
  indeterminate?: boolean
  /** Progress bar color */
  color?: ProgressColor
  /** Progress bar variant */
  variant?: ProgressVariant
  /** Additional CSS classes */
  className?: string
  /** Custom label */
  label?: string
  /** Whether to show label */
  showLabel?: boolean
  /** Progress bar thickness */
  thickness?: ProgressThickness
  /** Whether to be striped */
  striped?: boolean
  /** Custom minimum value */
  min?: number
  /** Custom maximum value */
  max?: number
  /** Whether to be circular */
  circular?: boolean
  /** Circle size (for circular progress) */
  circleSize?: number
  /** Circle stroke width (for circular progress) */
  strokeWidth?: number
}

export interface ProgressState {
  /** Current animated value */
  animatedValue: number
  /** Whether animation is running */
  isAnimating: boolean
  /** Display value */
  displayValue: number
}

export type ProgressType = 'linear' | 'circular'
export type ProgressSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type ProgressColor = 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'info'
export type ProgressVariant = 'default' | 'outline' | 'ghost'
export type ProgressThickness = 'thin' | 'normal' | 'thick'

export interface ProgressSegment {
  /** Segment value */
  value: number
  /** Segment color */
  color?: ProgressColor
  /** Segment label */
  label?: string
}

export interface ProgressConfig {
  /** Animation duration in milliseconds */
  animationDuration?: number
  /** Animation easing function */
  animationEasing?: string
  /** Default thickness */
  defaultThickness?: ProgressThickness
  /** Default size */
  defaultSize?: ProgressSize
  /** Default color */
  defaultColor?: ProgressColor
}

export interface CircularProgressProps extends Omit<ProgressProps, 'type'> {
  /** Circle size in pixels */
  size?: number
  /** Stroke width in pixels */
  strokeWidth?: number
  /** Whether to show track */
  showTrack?: boolean
  /** Track color */
  trackColor?: string
  /** Whether to be clockwise */
  clockwise?: boolean
  /** Starting angle in degrees */
  startAngle?: number
}

export interface ProgressStep {
  /** Step value */
  value: number
  /** Step label */
  label?: string
  /** Step description */
  description?: string
  /** Whether step is completed */
  completed?: boolean
  /** Whether step is current */
  current?: boolean
  /** Step icon */
  icon?: string
}

export interface SteppedProgressProps extends ProgressProps {
  /** Progress steps */
  steps: ProgressStep[]
  /** Whether to connect steps */
  connectSteps?: boolean
  /** Step connector color */
  connectorColor?: string
  /** Whether to show step icons */
  showStepIcons?: boolean
  /** Whether to show step labels */
  showStepLabels?: boolean
  /** Whether steps are clickable */
  clickableSteps?: boolean
}