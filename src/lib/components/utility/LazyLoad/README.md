# LazyLoad Component

A comprehensive lazy loading component that supports intersection observer, scroll events, hover triggers, click triggers, caching, and retry mechanisms with full TypeScript support.

## Features

- **Multiple Triggers**: Intersection observer, hover, click, scroll, and custom triggers
- **Caching**: Built-in caching with TTL support
- **Retry Logic**: Configurable retry attempts with exponential backoff
- **Loading States**: Loading, error, and fallback components
- **Performance**: Optimized with debouncing and throttling
- **Accessibility**: Full ARIA support and keyboard navigation
- **Preloading**: Smart preloading based on scroll position
- **Suspense**: Support for Svelte suspense
- **Metrics**: Performance tracking and analytics
- **Customization**: Extensive configuration options
- **Responsive**: Works with responsive layouts
- **Group Loading**: Support for batch loading multiple items

## Usage

### Basic Lazy Loading

```svelte
<script>
  import { LazyLoad } from '$components'
  import HeavyComponent from './HeavyComponent.svelte'
  import LoadingSpinner from './LoadingSpinner.svelte'
</script>

<LazyLoad
  loading={LoadingSpinner}
  threshold={0.1}
>
  <HeavyComponent />
</LazyLoad>
```

### With Error Handling and Retry

```svelte
<script>
  import { LazyLoad } from '$components'
  import UserProfile from './UserProfile.svelte'
  import LoadingSpinner from './LoadingSpinner.svelte'
  import ErrorMessage from './ErrorMessage.svelte'

  let userId = '123'
</script>

<LazyLoad
  loading={LoadingSpinner}
  error={ErrorMessage}
  retryOnError={true}
  maxRetries={3}
  retryDelay={1000}
  onLoad={() => import(`./users/${userId}.svelte`)}
>
  <UserProfile {userId} />
</LazyLoad>
```

### With Hover and Click Triggers

```svelte
<script>
  import { LazyLoad } from '$components'
  import ImageGallery from './ImageGallery.svelte'
  import ImagePlaceholder from './ImagePlaceholder.svelte'
</script>

<LazyLoad
  placeholder={ImagePlaceholder}
  loadOnHover={true}
  loadOnClick={true}
  delay={200}
  preload={true}
  preloadDistance={200}
>
  <ImageGallery images={galleryImages} />
</LazyLoad>
```

### With Caching

```svelte
<script>
  import { LazyLoad } from '$components'
  import ProductDetails from './ProductDetails.svelte'
  import ProductSkeleton from './ProductSkeleton.svelte'

  let productId = 'prod-123'
</script>

<LazyLoad
  loading={ProductSkeleton}
  cache={true}
  cacheKey={`product-${productId}`}
  preload={true}
  immediate={productId === 'featured'}
  onLoad={async () => {
    const response = await fetch(`/api/products/${productId}`)
    return response.json()
  }}
  onSuccess={(data) => console.log('Product loaded:', data)}
>
  <ProductDetails product={$lazyData} />
</LazyLoad>
```

### Group Loading

```svelte
<script>
  import { LazyLoad } from '$components'
  import ProductCard from './ProductCard.svelte'
  import LoadingGrid from './LoadingGrid.svelte'

  let products = [
    { id: 1, name: 'Product 1' },
    { id: 2, name: 'Product 2' },
    { id: 3, name: 'Product 3' },
    { id: 4, name: 'Product 4' }
  ]

  function renderProductCard(item, index) {
    return (
      <LazyLoad
        key={item.id}
        threshold={0.1}
        preloadDistance={300}
        cache={true}
        cacheKey={`product-${item.id}`}
        loading={() => <ProductSkeleton />}
        onLoad={() => import(`./products/${item.id}.svelte`)}
      >
        <ProductCard product={item} />
      </LazyLoad>
    )
  }
</script>

<LazyLoad
  items={products}
  layout="grid"
  itemsPerRow={3}
  spacing={16}
  sequential={true}
  sequentialDelay={100}
  loading={LoadingGrid}
  renderItem={renderProductCard}
  onGroupLoad={(loadedItems) => console.log('Loaded items:', loadedItems)}
/>
```

### With Custom Triggers

```svelte
<script>
  import { LazyLoad } from '$components'
  import MapComponent from './MapComponent.svelte'
  import MapPlaceholder from './MapPlaceholder.svelte'

  let shouldLoadMap = false

  function customTrigger() {
    // Custom logic to determine when to load
    return shouldLoadMap && userHasInteracted
  }
</script>

<button onclick={() => shouldLoadMap = true}>
  Load Map
</button>

<LazyLoad
  placeholder={MapPlaceholder}
  customTrigger={customTrigger}
  triggerOnScroll={true}
  threshold={0.5}
>
  <MapComponent />
</LazyLoad>
```

### With Suspense

```svelte
<script>
  import { LazyLoad } from '$components'
  import AsyncComponent from './AsyncComponent.svelte'
</script>

<LazyLoad
  suspense={true}
  immediate={true}
  onLoad={() => import('./AsyncComponent.svelte')}
>
  {#await import('./AsyncComponent.svelte') then module}
    <module.default />
  {:catch error}
    <div>Error loading component: {error.message}</div>
  {/await}
</LazyLoad>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `any` | `required` | Content to load lazily |
| `loading` | `any` | `undefined` | Loading component |
| `error` | `any` | `undefined` | Error component |
| `fallback` | `any` | `undefined` | Fallback component |
| `placeholder` | `any` | `undefined` | Placeholder component |
| `intersectionOptions` | `IntersectionObserverInit` | `{ threshold: 0.1 }` | Intersection observer options |
| `immediate` | `boolean` | `false` | Whether to load immediately |
| `loadOnHover` | `boolean` | `false` | Whether to load on hover |
| `loadOnClick` | `boolean` | `false` | Whether to load on click |
| `delay` | `number` | `0` | Delay before loading (ms) |
| `preload` | `boolean` | `false` | Whether to preload |
| `preloadDistance` | `number` | `200` | Preload distance (px) |
| `cache` | `boolean` | `false` | Whether to cache loaded content |
| `cacheKey` | `string` | `undefined` | Cache key |
| `showLoading` | `boolean` | `true` | Whether to show loading state |
| `showError` | `boolean` | `true` | Whether to show error state |
| `retryOnError` | `boolean` | `false` | Whether to retry on error |
| `retryDelay` | `number` | `1000` | Retry delay (ms) |
| `maxRetries` | `number` | `3` | Maximum retry attempts |
| `suspense` | `boolean` | `false` | Whether to use suspense |
| `className` | `string` | `''` | Additional CSS classes |
| `unmountOnExit` | `boolean` | `false` | Whether to unmount when not visible |
| `keepContent` | `boolean` | `true` | Whether to keep content when loaded |
| `threshold` | `number` | `0.1` | Visibility threshold |
| `triggerOnScroll` | `boolean` | `true` | Whether to trigger on scroll |
| `triggerOnResize` | `boolean` | `false` | Whether to trigger on resize |
| `customTrigger` | `() => boolean` | `undefined` | Custom trigger function |
| `onLoad` | `() => Promise<any>` | `undefined` | Load function |
| `onError` | `(error: Error) => void` | `undefined` | Error handler |
| `onSuccess` | `(result: any) => void` | `undefined` | Success handler |
| `onVisibilityChange` | `(isVisible: boolean) => void` | `undefined` | Visibility change handler |
| `onLoadStart` | `() => void` | `undefined` | Load start handler |
| `onLoadEnd` | `() => void` | `undefined` | Load end handler |
| `onRetry` | `(attempt: number) => void` | `undefined` | Retry handler |

## Events

- `load`: Fired when content starts loading
- `error`: Fired when loading fails
- `success`: Fired when loading succeeds
- `visibility-change`: Fired when visibility changes
- `retry`: Fired when retrying failed load

## Methods

The LazyLoad component exposes methods through its context:

```typescript
interface LazyLoadContext {
  /** Load content manually */
  load: () => Promise<void>
  /** Reset component state */
  reset: () => void
  /** Get current state */
  getState: () => LazyLoadState
  /** Get metrics */
  getMetrics: () => LazyLoadMetrics
  /** Clear cache */
  clearCache: () => void
  /** Preload content */
  preload: () => Promise<void>
  /** Cancel loading */
  cancel: () => void
}
```

## Performance Optimization

### Intersection Observer Options

```svelte
<LazyLoad
  intersectionOptions={{
    root: null, // Use viewport
    rootMargin: '50px', // Start loading 50px before visible
    threshold: [0, 0.25, 0.5, 0.75, 1.0] // Multiple thresholds
  }}
>
  <HeavyComponent />
</LazyLoad>
```

### Debouncing and Throttling

```svelte
<LazyLoad
  triggerOnScroll={true}
  delay={100} // Debounce scroll events
  threshold={0.2} // Load when 20% visible
  preloadDistance={500} // Preload 500px before visible
>
  <ScrollContent />
</LazyLoad>
```

### Memory Management

```svelte
<LazyLoad
  unmountOnExit={true} // Remove from DOM when not visible
  cache={false} // Disable caching for memory-heavy components
  keepContent={false} // Don't keep content after leaving view
>
  <MemoryHeavyComponent />
</LazyLoad>
```

## Accessibility

The LazyLoad component includes comprehensive accessibility features:

- **ARIA Attributes**: Proper `aria-busy`, `aria-live`, and `aria-atomic` attributes
- **Keyboard Navigation**: Support for keyboard activation
- **Screen Reader Announcements**: Automatic announcements for loading states
- **Focus Management**: Proper focus handling during loading
- **Reduced Motion**: Respects user's reduced motion preferences

## Examples

### Image Gallery with Lazy Loading

```svelte
<script>
  import { LazyLoad } from '$components'
  import ImagePlaceholder from './ImagePlaceholder.svelte'
  import ImageError from './ImageError.svelte'

  let images = [
    { id: 1, src: '/images/1.jpg', alt: 'Image 1' },
    { id: 2, src: '/images/2.jpg', alt: 'Image 2' },
    { id: 3, src: '/images/3.jpg', alt: 'Image 3' },
  ]
</script>

<div class="gallery-grid">
  {#each images as image (image.id)}
    <LazyLoad
      key={image.id}
      placeholder={() => <ImagePlaceholder />}
      error={ImageError}
      cache={true}
      cacheKey={`image-${image.id}`}
      threshold={0.1}
      onLoad={() => new Promise((resolve) => {
        const img = new Image()
        img.onload = resolve
        img.src = image.src
      })}
    >
      <img
        src={image.src}
        alt={image.alt}
        class="gallery-image"
        loading="lazy"
      />
    </LazyLoad>
  {/each}
</div>
```

### Infinite Scroll

```svelte
<script>
  import { LazyLoad } from '$components'
  import LoadingMore from './LoadingMore.svelte'
  import EndOfContent from './EndOfContent.svelte'

  let items = []
  let page = 1
  let hasMore = true
  let loading = false

  async function loadMore() {
    if (loading || !hasMore) return

    loading = true
    try {
      const response = await fetch(`/api/items?page=${page}`)
      const newItems = await response.json()

      if (newItems.length === 0) {
        hasMore = false
      } else {
        items = [...items, ...newItems]
        page++
      }
    } catch (error) {
      console.error('Failed to load items:', error)
    } finally {
      loading = false
    }
  }
</script>

<div class="content">
  {#each items as item}
    <div class="item">{item.content}</div>
  {/each}

  {#if hasMore}
    <LazyLoad
      loading={LoadingMore}
      threshold={0.1}
      triggerOnScroll={true}
      onLoad={loadMore}
    >
      <div class="load-trigger">Load more...</div>
    </LazyLoad>
  {:else}
    <EndOfContent />
  {/if}
</div>
```

### Analytics Dashboard

```svelte
<script>
  import { LazyLoad } from '$components'
  import ChartWidget from './ChartWidget.svelte'
  import MetricsWidget from './MetricsWidget.svelte'
  import LoadingSpinner from './LoadingSpinner.svelte'

  let dashboardData = null
  let metrics = null

  async function loadDashboard() {
    const [dashboard, metricsData] = await Promise.all([
      fetch('/api/dashboard').then(r => r.json()),
      fetch('/api/metrics').then(r => r.json())
    ])

    dashboardData = dashboard
    metrics = metricsData
  }
</script>

<div class="dashboard">
  <LazyLoad
    loading={LoadingSpinner}
    immediate={true}
    onLoad={loadDashboard}
    onError={(error) => console.error('Dashboard load failed:', error)}
  >
    {#if dashboardData}
      <div class="dashboard-grid">
        <ChartWidget data={dashboardData.charts} />
        <MetricsWidget data={metrics} />
      </div>
    {/if}
  </LazyLoad>
</div>
```

## Browser Support

The LazyLoad component supports all modern browsers that support:
- Intersection Observer API
- ES6+ JavaScript
- Svelte 5+

For older browsers, you may need to include polyfills:
- `intersection-observer` polyfill
- `svelte` polyfill if needed

## Performance Considerations

- **Intersection Observer**: Uses Intersection Observer for optimal performance
- **Debouncing**: Scroll and resize events are debounced
- **Caching**: Built-in caching reduces unnecessary requests
- **Memory Management**: Optional unmounting to free memory
- **Preloading**: Smart preloading based on user behavior
- **Metrics**: Built-in performance tracking

## Troubleshooting

### Common Issues

1. **Content not loading**: Check `threshold` and `intersectionOptions`
2. **Loading too early**: Adjust `preloadDistance` or `rootMargin`
3. **Memory issues**: Enable `unmountOnExit` and disable caching
4. **Retry loops**: Check `maxRetries` and error handling
5. **Accessibility issues**: Ensure proper ARIA attributes and focus management

### Debug Mode

Enable debug mode to see detailed logging:

```svelte
<LazyLoad debug={true}>
  <Content />
</LazyLoad>
```