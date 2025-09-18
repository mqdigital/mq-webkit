<script lang="ts">
  import { onMount, onDestroy, setContext } from 'svelte'
  import { writable, derived } from 'svelte/store'
  import { cubicInOut } from 'svelte/easing'
  import { tweened } from 'svelte/motion'
  import { cn } from '$utils/class-names'
  import type {
    LazyLoadProps,
    LazyLoadState,
    LazyLoadConfig,
    LazyLoadEvent,
    LazyLoadMetrics,
    LazyLoadCache,
    CacheEntry
  } from './types'

  // Props
  export let children: any
  export let loading: any = undefined
  export let error: any = undefined
  export let fallback: any = undefined
  export let placeholder: any = undefined
  export let intersectionOptions: IntersectionObserverInit = { threshold: 0.1 }
  export let immediate: boolean = false
  export let loadOnHover: boolean = false
  export let loadOnClick: boolean = false
  export let delay: number = 0
  export let preload: boolean = false
  export let preloadDistance: number = 200
  export let cache: boolean = false
  export let cacheKey: string = ''
  export let showLoading: boolean = true
  export let showError: boolean = true
  export let retryOnError: boolean = false
  export let retryDelay: number = 1000
  export let maxRetries: number = 3
  export let suspense: boolean = false
  export let className: string = ''
  export let unmountOnExit: boolean = false
  export let keepContent: boolean = true
  export let threshold: number = 0.1
  export let triggerOnScroll: boolean = true
  export let triggerOnResize: boolean = false
  export let customTrigger: (() => boolean | Promise<boolean>) | undefined = undefined
  export let onLoad: (() => Promise<any> | any) | undefined = undefined
  export let onError: ((error: Error) => void) | undefined = undefined
  export let onSuccess: ((result: any) => void) | undefined = undefined
  export let onVisibilityChange: ((isVisible: boolean) => void) | undefined = undefined
  export let onLoadStart: (() => void) | undefined = undefined
  export let onLoadEnd: (() => void) | undefined = undefined
  export let onRetry: ((attempt: number) => void) | undefined = undefined

  // Events
  const dispatch = createEventDispatcher<{
    load: LazyLoadEvent
    error: LazyLoadEvent
    success: LazyLoadEvent
    'visibility-change': LazyLoadEvent
    retry: LazyLoadEvent
  }>()

  // State
  let state: LazyLoadState = {
    loaded: false,
    loading: false,
    error: null,
    visible: false,
    intersected: false,
    hovered: false,
    clicked: false,
    retryAttempt: 0,
    loadPromise: null,
    cacheData: null,
    observer: null,
    timeoutId: null,
    preloaded: false
  }

  // Stores
  const visibilityStore = writable<boolean>(false)
  const loadingStore = writable<boolean>(false)
  const errorStore = writable<Error | null>(null)

  // Derived stores
  const shouldLoad = derived(
    [visibilityStore, loadingStore, errorStore],
    ([$visible, $loading, $error]) => {
      return $visible && !$loading && !$error && !state.loaded
    }
  )

  // Metrics
  let metrics: LazyLoadMetrics = {
    loadTime: 0,
    cacheHits: 0,
    cacheMisses: 0,
    errorCount: 0,
    retryCount: 0,
    visibilityTime: 0,
    intersectionTime: 0
  }

  // Configuration
  const config: LazyLoadConfig = {
    defaultIntersectionOptions: { threshold: 0.1 },
    defaultThreshold: 0.1,
    defaultPreloadDistance: 200,
    defaultDelay: 0,
    defaultRetryDelay: 1000,
    defaultMaxRetries: 3,
    enableCaching: true,
    cacheTTL: 5 * 60 * 1000, // 5 minutes
    enablePreloading: true,
    enableSuspense: false
  }

  // Cache implementation
  const lazyCache: LazyLoadCache = {
    get: (key: string) => {
      if (!cache) return null

      try {
        const cached = localStorage.getItem(`lazy-cache-${key}`)
        if (!cached) return null

        const entry: CacheEntry = JSON.parse(cached)
        if (Date.now() > entry.expires) {
          lazyCache.remove(key)
          return null
        }

        metrics.cacheHits++
        return entry
      } catch (error) {
        console.warn('Cache retrieval error:', error)
        return null
      }
    },

    set: (key: string, data: any, ttl: number = config.cacheTTL) => {
      if (!cache) return

      try {
        const entry: CacheEntry = {
          data,
          expires: Date.now() + ttl,
          created: Date.now()
        }
        localStorage.setItem(`lazy-cache-${key}`, JSON.stringify(entry))
      } catch (error) {
        console.warn('Cache storage error:', error)
      }
    },

    remove: (key: string) => {
      try {
        localStorage.removeItem(`lazy-cache-${key}`)
      } catch (error) {
        console.warn('Cache removal error:', error)
      }
    },

    clear: () => {
      try {
        const keys = Object.keys(localStorage)
        keys.forEach(key => {
          if (key.startsWith('lazy-cache-')) {
            localStorage.removeItem(key)
          }
        })
      } catch (error) {
        console.warn('Cache clear error:', error)
      }
    },

    size: () => {
      try {
        const keys = Object.keys(localStorage)
        return keys.filter(key => key.startsWith('lazy-cache-')).length
      } catch (error) {
        return 0
      }
    }
  }

  // Create intersection observer
  function createIntersectionObserver() {
    if (typeof IntersectionObserver === 'undefined') {
      console.warn('IntersectionObserver not supported')
      return null
    }

    const options = {
      ...config.defaultIntersectionOptions,
      ...intersectionOptions,
      threshold: threshold
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          handleIntersection()
        }
      })
    }, options)

    return observer
  }

  // Handle intersection
  function handleIntersection() {
    if (state.intersected) return

    state.intersected = true
    metrics.intersectionTime = Date.now()

    if (shouldLoad.get()) {
      loadContent()
    } else if (preload) {
      preloadContent()
    }
  }

  // Handle visibility change
  function handleVisibilityChange(isVisible: boolean) {
    if (state.visible === isVisible) return

    state.visible = isVisible
    visibilityStore.set(isVisible)

    if (isVisible) {
      metrics.visibilityTime = Date.now()
    }

    onVisibilityChange?.(isVisible)
    dispatch('visibility-change', {
      type: 'visibility-change',
      data: { isVisible },
      timestamp: Date.now()
    })

    if (isVisible && shouldLoad.get()) {
      loadContent()
    }
  }

  // Handle hover
  function handleHover(event: MouseEvent) {
    if (loadOnHover && !state.loaded && !state.loading) {
      state.hovered = true
      loadContent()
    }
  }

  // Handle click
  function handleClick(event: MouseEvent) {
    if (loadOnClick && !state.loaded && !state.loading) {
      state.clicked = true
      loadContent()
    }
  }

  // Handle scroll
  function handleScroll() {
    if (triggerOnScroll && shouldLoad.get()) {
      checkScrollPosition()
    }
  }

  // Handle resize
  function handleResize() {
    if (triggerOnResize && shouldLoad.get()) {
      checkScrollPosition()
    }
  }

  // Check scroll position
  function checkScrollPosition() {
    if (typeof window === 'undefined') return

    const element = elementRef
    if (!element) return

    const rect = element.getBoundingClientRect()
    const viewportHeight = window.innerHeight
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop

    // Check if element is within preload distance
    if (rect.top <= viewportHeight + preloadDistance) {
      loadContent()
    }
  }

  // Check custom trigger
  async function checkCustomTrigger() {
    if (!customTrigger) return false

    try {
      const result = await customTrigger()
      return result
    } catch (error) {
      console.error('Custom trigger error:', error)
      return false
    }
  }

  // Load content
  async function loadContent() {
    if (state.loading || state.loaded) return

    // Check cache first
    if (cache && cacheKey) {
      const cached = lazyCache.get(cacheKey)
      if (cached) {
        state.cacheData = cached.data
        state.loaded = true
        state.loading = false
        onSuccess?.(cached.data)
        return
      } else {
        metrics.cacheMisses++
      }
    }

    // Check delay
    if (delay > 0) {
      state.timeoutId = setTimeout(async () => {
        await performLoad()
      }, delay)
    } else {
      await performLoad()
    }
  }

  // Perform actual load
  async function performLoad() {
    if (state.loading) return

    const startTime = Date.now()
    state.loading = true
    loadingStore.set(true)

    onLoadStart?.()
    dispatch('load', {
      type: 'load',
      timestamp: startTime
    })

    try {
      let result

      if (onLoad) {
        result = await onLoad()
      }

      state.loaded = true
      state.loading = false
      loadingStore.set(false)
      errorStore.set(null)

      // Update metrics
      metrics.loadTime = Date.now() - startTime

      // Cache result
      if (cache && cacheKey && result) {
        lazyCache.set(cacheKey, result)
      }

      onSuccess?.(result)
      dispatch('success', {
        type: 'success',
        data: result,
        timestamp: Date.now()
      })

      onLoadEnd?.()
    } catch (error) {
      state.error = error as Error
      state.loading = false
      loadingStore.set(false)
      errorStore.set(error as Error)

      metrics.errorCount++

      onError?.(error as Error)
      dispatch('error', {
        type: 'error',
        data: error,
        timestamp: Date.now()
      })

      // Retry logic
      if (retryOnError && state.retryAttempt < maxRetries) {
        state.retryAttempt++
        metrics.retryCount++

        onRetry?.(state.retryAttempt)
        dispatch('retry', {
          type: 'retry',
          data: { attempt: state.retryAttempt },
          timestamp: Date.now()
        })

        setTimeout(() => {
          loadContent()
        }, retryDelay * state.retryAttempt)
      }

      onLoadEnd?.()
    }
  }

  // Preload content
  async function preloadContent() {
    if (state.preloaded) return

    try {
      if (onLoad) {
        await onLoad()
        state.preloaded = true
      }
    } catch (error) {
      console.warn('Preload failed:', error)
    }
  }

  // Reset state
  function reset() {
    state = {
      loaded: false,
      loading: false,
      error: null,
      visible: false,
      intersected: false,
      hovered: false,
      clicked: false,
      retryAttempt: 0,
      loadPromise: null,
      cacheData: null,
      observer: null,
      timeoutId: null,
      preloaded: false
    }

    loadingStore.set(false)
    errorStore.set(null)
    visibilityStore.set(false)

    if (state.timeoutId) {
      clearTimeout(state.timeoutId)
    }
  }

  // Clear cache
  function clearCache() {
    if (cache && cacheKey) {
      lazyCache.remove(cacheKey)
    }
  }

  // Context API
  const context = {
    load: loadContent,
    reset,
    getState: () => state,
    getMetrics: () => metrics,
    clearCache,
    preload: preloadContent,
    cancel: () => {
      if (state.timeoutId) {
        clearTimeout(state.timeoutId)
      }
      if (state.observer) {
        state.observer.disconnect()
      }
    }
  }

  // Element reference
  let elementRef: HTMLElement

  // Lifecycle
  onMount(() => {
    // Create intersection observer
    if (typeof IntersectionObserver !== 'undefined') {
      state.observer = createIntersectionObserver()
      if (state.observer && elementRef) {
        state.observer.observe(elementRef)
      }
    }

    // Load immediately if requested
    if (immediate) {
      loadContent()
    }

    // Add event listeners
    if (triggerOnScroll) {
      window.addEventListener('scroll', handleScroll, { passive: true })
    }

    if (triggerOnResize) {
      window.addEventListener('resize', handleResize, { passive: true })
    }

    // Check custom trigger
    if (customTrigger) {
      const checkTrigger = async () => {
        if (await checkCustomTrigger()) {
          loadContent()
        }
      }
      checkTrigger()
    }

    return () => {
      // Cleanup
      if (state.observer) {
        state.observer.disconnect()
      }

      if (state.timeoutId) {
        clearTimeout(state.timeoutId)
      }

      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  })

  // React to prop changes
  $: if (threshold !== intersectionOptions.threshold) {
    intersectionOptions.threshold = threshold
    if (state.observer) {
      state.observer.disconnect()
      state.observer = createIntersectionObserver()
      if (state.observer && elementRef) {
        state.observer.observe(elementRef)
      }
    }
  }

  // Combined classes
  $: lazyLoadClasses = cn(
    'lazy-load',
    state.loading && 'lazy-loading',
    state.loaded && 'lazy-loaded',
    state.error && 'lazy-error',
    className
  )

  // Set context
  setContext('lazyLoad', context)
</script>

<!-- LazyLoad container -->
<div
  bind:this={elementRef}
  class={lazyLoadClasses}
  on:mouseenter={handleHover}
  on:click={handleClick}
  aria-busy={state.loading}
  aria-live="polite"
  aria-atomic="true"
  role="status"
>
  <!-- Loading state -->
  {#if showLoading && state.loading && loading}
    <svelte:component this={loading} />
  {:else if showLoading && state.loading && !loading}
    <div class="lazy-loading-spinner">
      <span class="loading loading-spinner loading-md"></span>
      <span class="sr-only">Loading...</span>
    </div>
  {/if}

  <!-- Error state -->
  {#if showError && state.error && error}
    <svelte:component this={error} error={state.error} />
  {:else if showError && state.error && !error}
    <div class="lazy-error-message" role="alert">
      <p>Failed to load content. Please try again.</p>
      {#if retryOnError && state.retryAttempt < maxRetries}
        <button
          class="btn btn-sm btn-primary mt-2"
          onclick={loadContent}
        >
          Retry ({maxRetries - state.retryAttempt} attempts left)
        </button>
      {/if}
    </div>
  {/if}

  <!-- Placeholder -->
  {#if !state.loaded && !state.loading && !state.error && placeholder}
    <svelte:component this={placeholder} />
  {/if}

  <!-- Content -->
  {#if state.loaded && keepContent}
    {@render children()}
  {:else if state.loaded && !keepContent}
    <!-- Content will be rendered but not kept in DOM -->
    {@render children()}
  {/if}

  <!-- Fallback -->
  {#if !state.loaded && !state.loading && !state.error && fallback}
    <svelte:component this={fallback} />
  {/if}

  <!-- Debug info (development only) -->
  {#if process.env.NODE_ENV === 'development'}
    <div class="lazy-debug-info text-xs text-gray-500 mt-2">
      <p>Visible: {state.visible}</p>
      <p>Intersected: {state.intersected}</p>
      <p>Loading: {state.loading}</p>
      <p>Loaded: {state.loaded}</p>
      <p>Error: {state.error ? 'Yes' : 'No'}</p>
      <p>Cache hits: {metrics.cacheHits}</p>
      <p>Cache misses: {metrics.cacheMisses}</p>
    </div>
  {/if}
</div>

<style>
  .lazy-load {
    position: relative;
    min-height: 1rem;
  }

  .lazy-loading {
    opacity: 0.7;
  }

  .lazy-loaded {
    animation: lazy-fade-in 0.3s ease-in-out;
  }

  .lazy-error {
    border: 1px solid var(--color-error-main);
    border-radius: var(--radius-md);
    padding: var(--spacing-4);
  }

  .lazy-loading-spinner {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-8);
  }

  .lazy-error-message {
    color: var(--color-error-main);
    text-align: center;
  }

  @keyframes lazy-fade-in {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .lazy-debug-info {
    font-family: monospace;
    background: var(--color-background-secondary);
    padding: var(--spacing-2);
    border-radius: var(--radius-sm);
    margin-top: var(--spacing-2);
  }
</style>