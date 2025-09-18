export interface LazyLoadProps {
  /** Content to load lazily */
  children: any
  /** Loading component */
  loading?: any
  /** Error component */
  error?: any
  /** Fallback component */
  fallback?: any
  /** Placeholder component */
  placeholder?: any
  /** Intersection observer options */
  intersectionOptions?: IntersectionObserverInit
  /** Whether to load immediately */
  immediate?: boolean
  /** Whether to load on hover */
  loadOnHover?: boolean
  /** Whether to load on click */
  loadOnClick?: boolean
  /** Delay before loading (ms) */
  delay?: number
  /** Whether to preload */
  preload?: boolean
  /** Preload distance (px) */
  preloadDistance?: number
  /** Whether to cache loaded content */
  cache?: boolean
  /** Cache key */
  cacheKey?: string
  /** Whether to show loading state */
  showLoading?: boolean
  /** Whether to show error state */
  showError?: boolean
  /** Whether to retry on error */
  retryOnError?: boolean
  /** Retry delay (ms) */
  retryDelay?: number
  /** Maximum retry attempts */
  maxRetries?: number
  /** Whether to use suspense */
  suspense?: boolean
  /** Additional CSS classes */
  className?: string
  /** Whether to unmount when not visible */
  unmountOnExit?: boolean
  /** Whether to keep content when loaded */
  keepContent?: boolean
  /** Visibility threshold */
  threshold?: number
  /** Whether to trigger on scroll */
  triggerOnScroll?: boolean
  /** Whether to trigger on resize */
  triggerOnResize?: boolean
  /** Custom trigger function */
  customTrigger?: () => boolean | Promise<boolean>
  /** Load function */
  onLoad?: () => Promise<any> | any
  /** Error handler */
  onError?: (error: Error) => void
  /** Success handler */
  onSuccess?: (result: any) => void
  /** Visibility change handler */
  onVisibilityChange?: (isVisible: boolean) => void
  /** Load start handler */
  onLoadStart?: () => void
  /** Load end handler */
  onLoadEnd?: () => void
  /** Retry handler */
  onRetry?: (attempt: number) => void
}

export interface LazyLoadState {
  /** Whether content is loaded */
  loaded: boolean
  /** Whether content is loading */
  loading: boolean
  /** Whether there's an error */
  error: Error | null
  /** Whether element is visible */
  visible: boolean
  /** Whether element has been intersected */
  intersected: boolean
  /** Whether element is hovered */
  hovered: boolean
  /** Whether element is clicked */
  clicked: boolean
  /** Current retry attempt */
  retryAttempt: number
  /** Load promise */
  loadPromise: Promise<any> | null
  /** Cache data */
  cacheData: any
  /** Intersection observer */
  observer: IntersectionObserver | null
  /** Timeout ID */
  timeoutId: number | null
  /** Whether content is preloaded */
  preloaded: boolean
}

export interface LazyLoadConfig {
  /** Default intersection options */
  defaultIntersectionOptions: IntersectionObserverInit
  /** Default threshold */
  defaultThreshold: number
  /** Default preload distance */
  defaultPreloadDistance: number
  /** Default delay */
  defaultDelay: number
  /** Default retry delay */
  defaultRetryDelay: number
  /** Default max retries */
  defaultMaxRetries: number
  /** Whether to enable caching by default */
  enableCaching: boolean
  /** Cache TTL (ms) */
  cacheTTL: number
  /** Whether to enable preloading by default */
  enablePreloading: boolean
  /** Whether to enable suspense by default */
  enableSuspense: boolean
  /** Custom intersection observer implementation */
  customIntersectionObserver?: typeof IntersectionObserver
}

export interface LazyLoadEvent {
  /** Event type */
  type: 'load' | 'error' | 'success' | 'visibility-change' | 'retry'
  /** Event data */
  data?: any
  /** Timestamp */
  timestamp: number
}

export interface LazyLoadCache {
  /** Get cached data */
  get: (key: string) => CacheEntry | null
  /** Set cached data */
  set: (key: string, data: any, ttl?: number) => void
  /** Remove cached data */
  remove: (key: string) => void
  /** Clear all cache */
  clear: () => void
  /** Get cache size */
  size: () => number
}

export interface CacheEntry {
  /** Cached data */
  data: any
  /** Expiration timestamp */
  expires: number
  /** Creation timestamp */
  created: number
}

export interface LazyLoadMetrics {
  /** Load time (ms) */
  loadTime: number
  /** Cache hit count */
  cacheHits: number
  /** Cache miss count */
  cacheMisses: number
  /** Error count */
  errorCount: number
  /** Retry count */
  retryCount: number
  /** Visibility time (ms) */
  visibilityTime: number
  /** Intersection time (ms) */
  intersectionTime: number
}

export interface LazyLoadGroupProps {
  /** Items to lazy load */
  items: LazyLoadItem[]
  /** Group layout */
  layout?: LazyLoadLayout
  /** Group spacing */
  spacing?: number
  /** Items per row */
  itemsPerRow?: number
  /** Whether to load sequentially */
  sequential?: boolean
  /** Sequential delay (ms) */
  sequentialDelay?: number
  /** Group intersection options */
  intersectionOptions?: IntersectionObserverInit
  /** Additional CSS classes */
  className?: string
  /** Empty state component */
  empty?: any
  /** Loading state component */
  loading?: any
  /** Error state component */
  error?: any
  /** Item renderer */
  renderItem: (item: LazyLoadItem, index: number) => any
  /** Group load handler */
  onGroupLoad?: (loadedItems: LazyLoadItem[]) => void
  /** Group error handler */
  onGroupError?: (errors: Error[]) => void
}

export interface LazyLoadItem {
  /** Item key */
  key: string | number
  /** Item data */
  data: any
  /** Item-specific lazy load props */
  lazyProps?: Partial<LazyLoadProps>
  /** Whether item is loaded */
  loaded?: boolean
  /** Whether item is loading */
  loading?: boolean
  /** Item error */
  error?: Error | null
}

export type LazyLoadLayout = 'grid' | 'flex' | 'masonry'
export type LazyLoadTrigger = 'intersect' | 'hover' | 'click' | 'scroll' | 'custom'

export interface LazyLoadScheduler {
  /** Schedule lazy load */
  schedule: (props: LazyLoadProps) => Promise<void>
  /** Cancel scheduled load */
  cancel: (key: string) => void
  /** Get scheduled loads */
  getScheduled: () => string[]
  /** Clear all scheduled loads */
  clear: () => void
}

export interface LazyLoadPrioritizer {
  /** Prioritize lazy load */
  prioritize: (props: LazyLoadProps) => number
  /** Get priority */
  getPriority: (key: string) => number
  /** Set priority */
  setPriority: (key: string, priority: number) => void
}

export interface LazyLoadPerformanceMetrics {
  /** Component mount time */
  mountTime: number
  /** First load time */
  firstLoadTime: number
  /** Average load time */
  averageLoadTime: number
  /** Cache hit rate */
  cacheHitRate: number
  /** Error rate */
  errorRate: number
  /** Total loaded items */
  totalLoaded: number
  /** Total failed items */
  totalFailed: number
  /** Memory usage */
  memoryUsage: number
}

export interface LazyLoadObserverOptions {
  /** Root element */
  root?: Element | null
  /** Root margin */
  rootMargin?: string
  /** Threshold */
  threshold?: number | number[]
  /** Whether to use passive events */
  passive?: boolean
  /** Whether to use capture */
  capture?: boolean
}

export interface LazyLoadScrollOptions {
  /** Whether to enable scroll listener */
  enabled: boolean
  /** Scroll container */
  container?: Element | Window
  /** Scroll threshold */
  threshold: number
  /** Debounce time (ms) */
  debounceTime: number
  /** Whether to use passive scroll */
  passive: boolean
}