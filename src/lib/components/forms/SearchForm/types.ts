export interface SearchSuggestion {
  /** Unique identifier for the suggestion */
  id: string
  /** Display text for the suggestion */
  text: string
  /** Category of the suggestion */
  category: SearchCategory
  /** Highlighted text portion */
  highlight?: string
  /** URL for navigation */
  url?: string
  /** Additional metadata */
  metadata?: {
    /** Number of results */
    results?: number
    /** Additional data */
    [key: string]: any
  }
}

export interface SearchTerm {
  /** Unique identifier */
  id: string
  /** Search query text */
  query: string
  /** When the search was performed */
  timestamp: string
  /** Search category */
  category: string
}

export type SearchCategory = 'products' | 'articles' | 'users' | 'categories' | string