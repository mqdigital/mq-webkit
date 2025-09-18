export type TestimonialsLayout = 'carousel' | 'grid' | 'list' | 'masonry'
export type TestimonialsSize = 'sm' | 'md' | 'lg' | 'xl'
export type TestimonialsVariant = 'default' | 'card' | 'quote' | 'minimal'

export interface TestimonialsProps {
  /** Layout style for testimonials */
  layout?: TestimonialsLayout
  /** Size of testimonial items */
  size?: TestimonialsSize
  /** Visual variant style */
  variant?: TestimonialsVariant
  /** Whether to enable auto-scroll for carousel */
  autoScroll?: boolean
  /** Auto-scroll interval in milliseconds */
  scrollInterval?: number
  /** Whether to show navigation dots */
  showDots?: boolean
  /** Whether to show navigation arrows */
  showArrows?: boolean
  /** Additional CSS classes */
  className?: string
}

export interface TestimonialItem {
  /** Customer/author name */
  name: string
  /** Customer/author role or company */
  role?: string
  /** Company name */
  company?: string
  /** Testimonial content/quote */
  content: string
  /** Rating (1-5) */
  rating?: number
  /** Author avatar URL */
  avatar?: string
  /** Date of testimonial */
  date?: string
  /** Whether testimonial is featured */
  featured?: boolean
  /** Additional metadata */
  metadata?: Record<string, any>
}