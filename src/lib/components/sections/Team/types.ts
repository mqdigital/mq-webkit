export type TeamLayout = 'grid' | 'list' | 'carousel' | 'hierarchy'
export type TeamSize = 'sm' | 'md' | 'lg' | 'xl'
export type TeamVariant = 'default' | 'card' | 'minimal' | 'featured'

export interface TeamProps {
  /** Layout style for team members */
  layout?: TeamLayout
  /** Size of member cards */
  size?: TeamSize
  /** Visual variant style */
  variant?: TeamVariant
  /** Additional CSS classes */
  className?: string
}

export interface TeamMember {
  /** Member full name */
  name: string
  /** Member job title or role */
  role: string
  /** Member bio or description */
  bio?: string
  /** Member avatar URL */
  avatar?: string
  /** Member email address */
  email?: string
  /** Member phone number */
  phone?: string
  /** Member social media links */
  social?: SocialLinks
  /** Member skills or expertise */
  skills?: string[]
  /** Member department or team */
  department?: string
  /** Whether member is featured */
  featured?: boolean
  /** Member join date */
  joinDate?: string
  /** Additional metadata */
  metadata?: Record<string, any>
}

export interface SocialLinks {
  /** LinkedIn profile URL */
  linkedin?: string
  /** Twitter profile URL */
  twitter?: string
  /** GitHub profile URL */
  github?: string
  /** Website URL */
  website?: string
  /** Other social links */
  [key: string]: string | undefined
}