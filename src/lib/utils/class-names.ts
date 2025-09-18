/**
 * Utility function for combining CSS classes with Tailwind CSS
 * Handles conditional classes and proper spacing
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Creates a conditional class string
 * @param condition - Condition to evaluate
 * @param trueClass - Class to apply if condition is true
 * @param falseClass - Class to apply if condition is false (optional)
 */
export function cx(
  condition: boolean | undefined | null,
  trueClass: string,
  falseClass?: string
): string {
  return condition ? trueClass : (falseClass || '')
}

/**
 * Utility for creating responsive classes
 * @param classes - Object with breakpoint keys and class values
 */
export function responsive(
  classes: Record<string, string | undefined>
): string {
  return Object.entries(classes)
    .filter(([_, value]) => Boolean(value))
    .map(([breakpoint, value]) => {
      if (breakpoint === 'base') return value
      return `${breakpoint}:${value}`
    })
    .join(' ')
}

/**
 * Utility for creating variant classes
 * @param variant - Current variant
 * @param variants - Object mapping variants to classes
 * @param defaultVariant - Default variant to use
 */
export function variant(
  variant: string,
  variants: Record<string, string>,
  defaultVariant: string = variants.default || ''
): string {
  return variants[variant] || variants[defaultVariant] || ''
}