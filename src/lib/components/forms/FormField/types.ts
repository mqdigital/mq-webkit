export interface FormFieldProps {
  /** Field label */
  label?: string
  /** Field name (for form submission) */
  name: string
  /** Field type */
  type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' | 'date' | 'time' | 'datetime-local' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'file' | 'range' | 'color'
  /** Field placeholder */
  placeholder?: string
  /** Field value */
  value?: any
  /** Whether field is required */
  required?: boolean
  /** Whether field is disabled */
  disabled?: boolean
  /** Whether field is read-only */
  readonly?: boolean
  /** Field help text */
  helpText?: string
  /** Field error message */
  error?: string
  /** Field description */
  description?: string
  /** Additional CSS classes */
  className?: string
  /** Input element CSS classes */
  inputClassName?: string
  /** Label CSS classes */
  labelClassName?: string
  /** Field size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Field variant */
  variant?: 'default' | 'outlined' | 'filled' | 'underlined'
  /** Field layout */
  layout?: 'horizontal' | 'vertical' | 'inline'
  /** Show asterisk for required fields */
  showRequiredIndicator?: boolean
  /** Icon to show before input */
  icon?: string
  /** Icon to show after input */
  endIcon?: string
  /** Input mask pattern */
  mask?: string
  /** Validation pattern */
  pattern?: string
  /** Minimum length */
  minLength?: number
  /** Maximum length */
  maxLength?: number
  /** Minimum value (for number, range, etc.) */
  min?: number | string
  /** Maximum value (for number, range, etc.) */
  max?: number | string
  /** Step value (for number, range, etc.) */
  step?: number | string
  /** Multiple selection (for select) */
  multiple?: boolean
  /** Rows (for textarea) */
  rows?: number
  /** Accept attribute (for file input) */
  accept?: string
  /** Options (for select, radio, checkbox) */
  options?: FormFieldOption[]
  /** Default value */
  defaultValue?: any
}

export interface FormFieldOption {
  /** Option value */
  value: string | number
  /** Option label */
  label: string
  /** Option description */
  description?: string
  /** Whether option is disabled */
  disabled?: boolean
  /** Option group */
  group?: string
}

export interface FormFieldGroup {
  /** Group label */
  label: string
  /** Group options */
  options: FormFieldOption[]
  /** Whether group is disabled */
  disabled?: boolean
}

export interface FormFieldValidation {
  /** Whether field is valid */
  isValid: boolean
  /** Validation error message */
  error?: string
  /** Validation warning message */
  warning?: string
  /** Validation info message */
  info?: string
}

export interface FormFieldState {
  /** Field value */
  value: any
  /** Whether field is touched */
  touched: boolean
  /** Whether field is dirty */
  dirty: boolean
  /** Whether field is focused */
  focused: boolean
  /** Validation state */
  validation: FormFieldValidation
}

export type FormFieldSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type FormFieldVariant = 'default' | 'outlined' | 'filled' | 'underlined'
export type FormFieldLayout = 'horizontal' | 'vertical' | 'inline'