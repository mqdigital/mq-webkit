export interface ThemeProviderProps {
  /** Current theme */
  theme: Theme
  /** Available themes */
  themes: Theme[]
  /** Whether to persist theme preference */
  persistTheme?: boolean
  /** Storage key for theme persistence */
  storageKey?: string
  /** Default theme */
  defaultTheme?: Theme
  /** Whether to sync with system preference */
  syncWithSystem?: boolean
  /** Theme change callback */
  onThemeChange?: (theme: Theme) => void
  /** Additional CSS classes */
  className?: string
  /** Whether to enable smooth transitions */
  enableTransitions?: boolean
  /** Whether to apply theme to document root */
  applyToRoot?: boolean
  /** Custom theme resolver */
  themeResolver?: ThemeResolver
  /** Whether to enable theme variants */
  enableVariants?: boolean
  /** Active theme variant */
  variant?: ThemeVariant
  /** Whether to enable dark mode detection */
  enableDarkMode?: boolean
  /** Custom dark mode detection */
  darkModeDetection?: DarkModeDetection
}

export interface Theme {
  /** Theme name */
  name: string
  /** Theme display name */
  displayName: string
  /** Theme colors */
  colors: ThemeColors
  /** Theme typography */
  typography: ThemeTypography
  /** Theme spacing */
  spacing: ThemeSpacing
  /** Theme breakpoints */
  breakpoints: ThemeBreakpoints
  /** Theme border radius */
  borderRadius: ThemeBorderRadius
  /** Theme shadows */
  shadows: ThemeShadows
  /** Theme transitions */
  transitions: ThemeTransitions
  /** Theme z-index */
  zIndex: ThemeZIndex
  /** Custom CSS variables */
  customVariables?: Record<string, string>
  /** Theme description */
  description?: string
  /** Theme author */
  author?: string
  /** Theme version */
  version?: string
  /** Whether theme is dark */
  isDark?: boolean
  /** Theme preview */
  preview?: string
  /** Theme tags */
  tags?: string[]
}

export interface ThemeColors {
  /** Primary colors */
  primary: ColorPalette
  /** Secondary colors */
  secondary: ColorPalette
  /** Accent colors */
  accent: ColorPalette
  /** Neutral colors */
  neutral: ColorPalette
  /** Success colors */
  success: ColorPalette
  /** Warning colors */
  warning: ColorPalette
  /** Error colors */
  error: ColorPalette
  /** Info colors */
  info: ColorPalette
  /** Background colors */
  background: BackgroundColors
  /** Text colors */
  text: TextColors
  /** Border colors */
  border: BorderColors
  /** Custom colors */
  custom?: Record<string, string>
}

export interface ColorPalette {
  /** Main color */
  main: string
  /** Light variant */
  light: string
  /** Dark variant */
  dark: string
  /** Contrast color */
  contrast: string
  /** Additional shades */
  shades?: Record<string, string>
}

export interface BackgroundColors {
  /** Primary background */
  primary: string
  /** Secondary background */
  secondary: string
  /** Card background */
  card: string
  /** Paper background */
  paper: string
  /** Overlay background */
  overlay: string
  /** Hover background */
  hover: string
  /** Selected background */
  selected: string
  /** Disabled background */
  disabled: string
}

export interface TextColors {
  /** Primary text */
  primary: string
  /** Secondary text */
  secondary: string
  /** Tertiary text */
  tertiary: string
  /** Disabled text */
  disabled: string
  /** Inverse text */
  inverse: string
  /** Link text */
  link: string
  /** Hover text */
  hover: string
  /** Error text */
  error: string
  /** Success text */
  success: string
  /** Warning text */
  warning: string
  /** Info text */
  info: string
}

export interface BorderColors {
  /** Primary border */
  primary: string
  /** Secondary border */
  secondary: string
  /** Divider border */
  divider: string
  /** Card border */
  card: string
  /** Input border */
  input: string
  /** Focus border */
  focus: string
  /** Error border */
  error: string
  /** Success border */
  success: string
  /** Warning border */
  warning: string
}

export interface ThemeTypography {
  /** Font family */
  fontFamily: {
    primary: string
    secondary: string
    monospace: string
  }
  /** Font sizes */
  fontSize: FontSizes
  /** Font weights */
  fontWeight: FontWeights
  /** Line heights */
  lineHeight: LineHeights
  /** Letter spacing */
  letterSpacing: LetterSpacings
  /** Text transform */
  textTransform: TextTransforms
}

export interface FontSizes {
  xs: string
  sm: string
  base: string
  lg: string
  xl: string
  '2xl': string
  '3xl': string
  '4xl': string
  '5xl': string
  '6xl': string
}

export interface FontWeights {
  thin: number
  extralight: number
  light: number
  normal: number
  medium: number
  semibold: number
  bold: number
  extrabold: number
  black: number
}

export interface LineHeights {
  none: number
  tight: number
  snug: number
  normal: number
  relaxed: number
  loose: number
}

export interface LetterSpacings {
  tighter: string
  tight: string
  normal: string
  wide: string
  wider: string
  widest: string
}

export interface TextTransforms {
  none: string
  uppercase: string
  lowercase: string
  capitalize: string
}

export interface ThemeSpacing {
  /** Spacing scale */
  scale: SpacingScale
  /** Container padding */
  container: ContainerPadding
  /** Component spacing */
  component: ComponentSpacing
}

export interface SpacingScale {
  px: string
  '0': string
  '1': string
  '2': string
  '3': string
  '4': string
  '5': string
  '6': string
  '8': string
  '10': string
  '12': string
  '16': string
  '20': string
  '24': string
  '32': string
  '40': string
  '48': string
  '56': string
  '64': string
}

export interface ContainerPadding {
  xs: string
  sm: string
  md: string
  lg: string
  xl: string
}

export interface ComponentSpacing {
  xs: string
  sm: string
  md: string
  lg: string
  xl: string
}

export interface ThemeBreakpoints {
  xs: string
  sm: string
  md: string
  lg: string
  xl: string
  '2xl': string
}

export interface ThemeBorderRadius {
  none: string
  sm: string
  md: string
  lg: string
  xl: string
  full: string
}

export interface ThemeShadows {
  sm: string
  md: string
  lg: string
  xl: string
  '2xl': string
  inner: string
  none: string
  colored: string
}

export interface ThemeTransitions {
  duration: TransitionDurations
  easing: TransitionEasings
}

export interface TransitionDurations {
  fast: string
  normal: string
  slow: string
}

export interface TransitionEasings {
  linear: string
  ease: string
  easeIn: string
  easeOut: string
  easeInOut: string
}

export interface ThemeZIndex {
  dropdown: number
  sticky: number
  fixed: number
  modal: number
  popover: number
  tooltip: number
  notification: number
}

export interface ThemeProviderState {
  /** Current theme */
  currentTheme: Theme
  /** Available themes */
  availableThemes: Theme[]
  /** System preference */
  systemPreference: 'light' | 'dark'
  /** Is dark mode */
  isDarkMode: boolean
  /** Is transitioning */
  isTransitioning: boolean
  /** Theme variant */
  variant: ThemeVariant
  /** Custom variables */
  customVariables: Record<string, string>
}

export type ThemeVariant = 'light' | 'dark' | 'compact' | 'high-contrast'
export type ThemeMode = 'light' | 'dark' | 'system'

export interface ThemeResolver {
  /** Resolve theme by name */
  resolveTheme: (name: string) => Theme | Promise<Theme>
  /** Resolve CSS variables */
  resolveVariables: (theme: Theme) => Record<string, string>
  /** Validate theme */
  validateTheme: (theme: Theme) => boolean
}

export interface DarkModeDetection {
  /** Media query for dark mode */
  mediaQuery?: string
  /** Custom detection function */
  customDetection?: () => boolean
  /** Detection interval in milliseconds */
  detectionInterval?: number
}

export interface ThemeContext {
  /** Current theme */
  theme: Theme
  /** Set theme */
  setTheme: (theme: Theme | string) => void
  /** Available themes */
  themes: Theme[]
  /** Is dark mode */
  isDarkMode: boolean
  /** Toggle dark mode */
  toggleDarkMode: () => void
  /** Set theme variant */
  setVariant: (variant: ThemeVariant) => void
  /** Current variant */
  variant: ThemeVariant
  /** Get CSS variable */
  getVariable: (name: string) => string
  /** Set custom variable */
  setVariable: (name: string, value: string) => void
  /** Reset theme */
  resetTheme: () => void
  /** Export theme */
  exportTheme: () => string
  /** Import theme */
  importTheme: (themeData: string) => void
}

export interface ThemePreset {
  /** Preset name */
  name: string
  /** Preset theme */
  theme: Theme
  /** Preset description */
  description?: string
  /** Preset category */
  category?: string
}

export interface ThemeConfig {
  /** Default theme */
  defaultTheme: string
  /** Available themes */
  themes: Theme[]
  /** Enable dark mode */
  enableDarkMode: boolean
  /** Sync with system */
  syncWithSystem: boolean
  /** Persist theme */
  persistTheme: boolean
  /** Storage key */
  storageKey: string
  /** Enable transitions */
  enableTransitions: boolean
  /** Enable variants */
  enableVariants: boolean
  /** Default variant */
  defaultVariant: ThemeVariant
}