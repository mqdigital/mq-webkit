export interface ContactFormProps {
  /** Form title */
  title?: string
  /** Form subtitle or description */
  subtitle?: string
  /** Whether to show form fields inline */
  inline?: boolean
  /** Whether to enable form validation */
  validate?: boolean
  /** Whether to show success message */
  showSuccess?: boolean
  /** Custom submit button text */
  submitText?: string
  /** Whether to reset form after submission */
  resetOnSubmit?: boolean
  /** Additional CSS classes */
  className?: string
}

export interface ContactFormData {
  /** Contact name */
  name: string
  /** Contact email address */
  email: string
  /** Contact phone number */
  phone?: string
  /** Contact subject */
  subject?: string
  /** Contact message */
  message: string
  /** Additional custom fields */
  [key: string]: any
}

export interface FormFieldConfig {
  /** Field name */
  name: string
  /** Field label */
  label: string
  /** Field type */
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'radio'
  /** Whether field is required */
  required?: boolean
  /** Field placeholder */
  placeholder?: string
  /** Validation rules */
  validation?: {
    min?: number
    max?: number
    pattern?: RegExp
    custom?: (value: any) => boolean | string
  }
  /** Field options (for select, radio, checkbox) */
  options?: Array<{ value: string; label: string }>
  /** Default value */
  defaultValue?: any
}

export interface FormSubmission {
  /** Whether form is submitting */
  isSubmitting: boolean
  /** Form submission error */
  error?: string
  /** Form submission success */
  success?: boolean
  /** Form submission data */
  data?: ContactFormData
}