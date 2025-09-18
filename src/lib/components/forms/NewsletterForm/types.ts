export interface NewsletterFormProps {
  /** Form title */
  title?: string
  /** Form subtitle or description */
  subtitle?: string
  /** Email input placeholder */
  placeholder?: string
  /** Subscribe button text */
  submitText?: string
  /** Whether to enable form validation */
  validate?: boolean
  /** Whether to show success message */
  showSuccess?: boolean
  /** Whether to reset form after submission */
  resetOnSubmit?: boolean
  /** Whether to ask for name */
  includeName?: boolean
  /** Whether to show GDPR consent checkbox */
  requireConsent?: boolean
  /** Custom consent text */
  consentText?: string
  /** Additional CSS classes */
  className?: string
}

export interface NewsletterFormData {
  /** Subscriber email address */
  email: string
  /** Subscriber name (optional) */
  name?: string
  /** Whether user consented to marketing */
  consent?: boolean
  /** Additional custom fields */
  [key: string]: any
}

export interface NewsletterSubmission {
  /** Whether form is submitting */
  isSubmitting: boolean
  /** Form submission error */
  error?: string
  /** Form submission success */
  success?: boolean
  /** Form submission data */
  data?: NewsletterFormData
}

export type NewsletterLayout = 'inline' | 'stacked' | 'minimal' | 'card'

export type NewsletterVariant = 'default' | 'accent' | 'primary' | 'secondary'