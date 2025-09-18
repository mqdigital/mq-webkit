export type InputSize = 'xs' | 'sm' | 'md' | 'lg'
export type InputVariant = 'default' | 'bordered' | 'ghost' | 'primary'
export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'

export interface InputProps {
  /** Input size variant */
  size?: InputSize
  /** Input visual variant */
  variant?: InputVariant
  /** Input type */
  type?: InputType
  /** Placeholder text */
  placeholder?: string
  /** Input value */
  value?: string
  /** Whether input is disabled */
  disabled?: boolean
  /** Whether input is read-only */
  readonly?: boolean
  /** Whether input is required */
  required?: boolean
  /** Error message */
  error?: string
  /** Input label */
  label?: string
  /** Helper text */
  helper?: string
  /** Whether input takes full width */
  fullWidth?: boolean
  /** Additional CSS classes */
  className?: string
  /** Input event handler */
  oninput?: (event: Event) => void
  /** Change event handler */
  onchange?: (event: Event) => void
  /** Blur event handler */
  onblur?: (event: FocusEvent) => void
  /** Focus event handler */
  onfocus?: (event: FocusEvent) => void
  /** Key down event handler */
  onkeydown?: (event: KeyboardEvent) => void
  /** Key up event handler */
  onkeyup?: (event: KeyboardEvent) => void
}

export interface ValidationRules {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: string) => boolean | string
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
}