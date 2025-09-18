<script lang="ts">
  import { cn } from '$utils/class-names'
  import { onMount, onDestroy } from 'svelte'

  type TestimonialsLayout = 'carousel' | 'grid' | 'list' | 'masonry'
  type TestimonialsSize = 'sm' | 'md' | 'lg' | 'xl'
  type TestimonialsVariant = 'default' | 'card' | 'quote' | 'minimal'

  export let layout: TestimonialsLayout = 'carousel'
  export let size: TestimonialsSize = 'md'
  export let variant: TestimonialsVariant = 'default'
  export let autoScroll: boolean = false
  export let scrollInterval: number = 5000
  export let showDots: boolean = true
  export let showArrows: boolean = true
  export let className: string = ''

  let currentIndex = 0
  let scrollTimer: NodeJS.Timeout | null = null
  let isPaused = false
  let testimonialItems: Element[] = []

  // Size classes mapping
  const sizeClasses: Record<TestimonialsSize, string> = {
    sm: 'space-y-4',
    md: 'space-y-6',
    lg: 'space-y-8',
    xl: 'space-y-12'
  }

  // Layout classes mapping
  const layoutClasses: Record<TestimonialsLayout, string> = {
    carousel: 'carousel-container relative overflow-hidden',
    grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
    list: 'space-y-6',
    masonry: 'columns-1 md:columns-2 lg:columns-3 gap-6'
  }

  // Variant classes mapping
  const variantClasses: Record<TestimonialsVariant, string> = {
    default: 'testimonials-default',
    card: 'testimonials-card',
    quote: 'testimonials-quote',
    minimal: 'testimonials-minimal'
  }

  // Combined classes
  $: testimonialsClasses = cn(
    'testimonials-section',
    sizeClasses[size],
    variantClasses[variant],
    className
  )

  // Carousel control functions
  function nextSlide() {
    if (layout === 'carousel' && testimonialItems.length > 0) {
      currentIndex = (currentIndex + 1) % testimonialItems.length
      updateCarousel()
    }
  }

  function prevSlide() {
    if (layout === 'carousel' && testimonialItems.length > 0) {
      currentIndex = currentIndex === 0 ? testimonialItems.length - 1 : currentIndex - 1
      updateCarousel()
    }
  }

  function goToSlide(index: number) {
    if (layout === 'carousel') {
      currentIndex = index
      updateCarousel()
    }
  }

  function updateCarousel() {
    if (layout === 'carousel') {
      testimonialItems.forEach((item, index) => {
        item.classList.toggle('hidden', index !== currentIndex)
        item.classList.toggle('block', index === currentIndex)
      })
      updateDots()
    }
  }

  function updateDots() {
    const dots = document.querySelectorAll('.testimonial-dot')
    dots.forEach((dot, index) => {
      dot.classList.toggle('bg-primary', index === currentIndex)
      dot.classList.toggle('bg-base-300', index !== currentIndex)
    })
  }

  function startAutoScroll() {
    if (autoScroll && layout === 'carousel' && !isPaused) {
      scrollTimer = setTimeout(() => {
        nextSlide()
        startAutoScroll()
      }, scrollInterval)
    }
  }

  function pauseAutoScroll() {
    isPaused = true
    if (scrollTimer) {
      clearTimeout(scrollTimer)
      scrollTimer = null
    }
  }

  function resumeAutoScroll() {
    isPaused = false
    startAutoScroll()
  }

  // Keyboard navigation
  function handleKeydown(event: KeyboardEvent) {
    if (layout === 'carousel') {
      switch (event.key) {
        case 'ArrowLeft':
          prevSlide()
          break
        case 'ArrowRight':
          nextSlide()
          break
        case ' ':
          event.preventDefault()
          if (isPaused) {
            resumeAutoScroll()
          } else {
            pauseAutoScroll()
          }
          break
      }
    }
  }

  // Touch support
  let touchStartX = 0
  let touchEndX = 0

  function handleTouchStart(event: TouchEvent) {
    touchStartX = event.changedTouches[0].screenX
  }

  function handleTouchEnd(event: TouchEvent) {
    touchEndX = event.changedTouches[0].screenX
    handleSwipe()
  }

  function handleSwipe() {
    if (layout === 'carousel') {
      const swipeThreshold = 50
      const diff = touchStartX - touchEndX

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          nextSlide()
        } else {
          prevSlide()
        }
      }
    }
  }

  onMount(() => {
    testimonialItems = Array.from(document.querySelectorAll('.testimonial-item'))
    updateCarousel()

    if (autoScroll && layout === 'carousel') {
      startAutoScroll()
    }

    // Add keyboard event listener
    document.addEventListener('keydown', handleKeydown)
  })

  onDestroy(() => {
    if (scrollTimer) {
      clearTimeout(scrollTimer)
    }
    document.removeEventListener('keydown', handleKeydown)
  })
</script>

<section
  class={testimonialsClasses}
  role="region"
  aria-label="Testimonials section"
  on:mouseenter={pauseAutoScroll}
  on:mouseleave={resumeAutoScroll}
  on:touchstart={handleTouchStart}
  on:touchend={handleTouchEnd}
>
  <!-- Header slot -->
  {#if $$slots.header}
    <div class="testimonials-header mb-12">
      <slot name="header" />
    </div>
  {/if}

  <!-- Main content -->
  <div class="testimonials-content">
    <slot>
      <!-- Default content when no slot provided -->
      {#if layout === 'carousel'}
        <div class="carousel-content relative">
          <div class="testimonial-item bg-base-100 p-6 rounded-lg shadow-sm">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-primary/20 rounded-full mr-4 flex items-center justify-center">
                <span class="text-xl font-bold text-primary">SJ</span>
              </div>
              <div>
                <h4 class="font-semibold">Sarah Johnson</h4>
                <p class="text-sm text-base-content/70">CEO, TechCorp</p>
              </div>
            </div>
            <div class="flex mb-3">
              {[1, 2, 3, 4, 5].map(() => (
                <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p class="text-base-content/80">
              "This platform has transformed how we handle our workflow. The intuitive design and powerful features make it indispensable for our team."
            </p>
          </div>

          <div class="testimonial-item bg-base-100 p-6 rounded-lg shadow-sm hidden">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-secondary/20 rounded-full mr-4 flex items-center justify-center">
                <span class="text-xl font-bold text-secondary">MC</span>
              </div>
              <div>
                <h4 class="font-semibold">Michael Chen</h4>
                <p class="text-sm text-base-content/70">Product Manager, StartupXYZ</p>
              </div>
            </div>
            <div class="flex mb-3">
              {[1, 2, 3, 4, 5].map(() => (
                <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p class="text-base-content/80">
              "Outstanding customer support and features that actually solve real problems. Our productivity has increased by 40% since implementation."
            </p>
          </div>
        </div>
      {:else}
        <div class={layoutClasses[layout]}>
          <div class="testimonial-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-primary/20 rounded-full mr-4 flex items-center justify-center">
                <span class="text-xl font-bold text-primary">SJ</span>
              </div>
              <div>
                <h4 class="font-semibold">Sarah Johnson</h4>
                <p class="text-sm text-base-content/70">CEO, TechCorp</p>
              </div>
            </div>
            <div class="flex mb-3">
              {[1, 2, 3, 4, 5].map(() => (
                <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p class="text-base-content/80">
              "This platform has transformed how we handle our workflow."
            </p>
          </div>

          <div class="testimonial-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center mb-4">
              <div class="w-12 h-12 bg-secondary/20 rounded-full mr-4 flex items-center justify-center">
                <span class="text-xl font-bold text-secondary">MC</span>
              </div>
              <div>
                <h4 class="font-semibold">Michael Chen</h4>
                <p class="text-sm text-base-content/70">Product Manager, StartupXYZ</p>
              </div>
            </div>
            <div class="flex mb-3">
              {[1, 2, 3, 4, 5].map(() => (
                <svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p class="text-base-content/80">
              "Outstanding customer support and features that solve real problems."
            </p>
          </div>
        </div>
      {/if}
    </slot>
  </div>

  <!-- Carousel navigation -->
  {#if layout === 'carousel'}
    <!-- Navigation arrows -->
    {#if showArrows}
      <button
        class="absolute left-4 top-1/2 transform -translate-y-1/2 btn btn-circle btn-ghost bg-base-100/80 hover:bg-base-100"
        on:click={prevSlide}
        aria-label="Previous testimonial"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
      <button
        class="absolute right-4 top-1/2 transform -translate-y-1/2 btn btn-circle btn-ghost bg-base-100/80 hover:bg-base-100"
        on:click={nextSlide}
        aria-label="Next testimonial"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    {/if}

    <!-- Navigation dots -->
    {#if showDots}
      <div class="flex justify-center space-x-2 mt-6">
        <button
          class="testimonial-dot w-3 h-3 rounded-full bg-primary transition-colors"
          on:click={() => goToSlide(0)}
          aria-label="Go to testimonial 1"
        />
        <button
          class="testimonial-dot w-3 h-3 rounded-full bg-base-300 transition-colors"
          on:click={() => goToSlide(1)}
          aria-label="Go to testimonial 2"
        />
      </div>
    {/if}
  {/if}

  <!-- Footer slot -->
  {#if $$slots.footer}
    <div class="testimonials-footer mt-12">
      <slot name="footer" />
    </div>
  {/if}
</section>

<style>
  /* Default variant styles */
  .testimonials-default .testimonial-item {
    @apply bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow;
  }

  /* Card variant styles */
  .testimonials-card .testimonial-item {
    @apply bg-base-100 p-6 rounded-lg border border-base-200 shadow-md hover:shadow-lg transition-all duration-200;
  }

  /* Quote variant styles */
  .testimonials-quote .testimonial-item {
    @apply bg-gradient-to-br from-primary/5 to-secondary/5 p-8 rounded-lg border-l-4 border-primary;
  }

  /* Minimal variant styles */
  .testimonials-minimal .testimonial-item {
    @apply border-l-4 border-primary pl-6 py-2 hover:bg-base-50 transition-colors duration-200;
  }

  /* Masonry layout specific styles */
  .testimonials-content:has(.testimonials-masonry) .testimonial-item {
    @apply mb-6 break-inside-avoid;
  }

  /* List layout specific styles */
  .testimonials-content:has(.testimonials-list) .testimonial-item {
    @apply flex items-start space-x-4;
  }

  .testimonials-content:has(.testimonials-list) .testimonial-item > div:first-child {
    @apply flex-shrink-0;
  }

  /* Carousel transitions */
  .carousel-content .testimonial-item {
    transition: opacity 0.3s ease-in-out, transform 0.3s ease-in-out;
  }

  .carousel-content .testimonial-item.hidden {
    opacity: 0;
    transform: translateX(100%);
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }

  .carousel-content .testimonial-item.block {
    opacity: 1;
    transform: translateX(0);
    position: relative;
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .testimonials-section {
      @apply space-y-4;
    }

    .testimonials-header,
    .testimonials-footer {
      @apply mb-8 mt-8;
    }

    .carousel-navigation {
      @apply hidden;
    }
  }

  /* Accessibility improvements */
  .testimonials-section:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  .testimonial-item:focus-within {
    @apply ring-2 ring-primary/50 ring-offset-2;
  }

  /* Touch optimization */
  @media (hover: none) {
    .testimonial-item:hover {
      transform: none;
    }
  }
</style>