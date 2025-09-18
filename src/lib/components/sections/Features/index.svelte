<script lang="ts">
  import { cn } from '$utils/class-names'

  type FeaturesLayout = 'grid' | 'list' | 'masonry'
  type FeaturesSize = 'sm' | 'md' | 'lg' | 'xl'
  type FeaturesVariant = 'default' | 'card' | 'minimal' | 'highlight'

  export let layout: FeaturesLayout = 'grid'
  export let size: FeaturesSize = 'md'
  export let variant: FeaturesVariant = 'default'
  export let className: string = ''

  // Size classes mapping
  const sizeClasses: Record<FeaturesSize, string> = {
    sm: 'space-y-4',
    md: 'space-y-6',
    lg: 'space-y-8',
    xl: 'space-y-12'
  }

  // Layout classes mapping
  const layoutClasses: Record<FeaturesLayout, string> = {
    grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
    list: 'space-y-6',
    masonry: 'columns-1 md:columns-2 lg:columns-3 gap-6'
  }

  // Variant classes mapping
  const variantClasses: Record<FeaturesVariant, string> = {
    default: 'features-default',
    card: 'features-card',
    minimal: 'features-minimal',
    highlight: 'features-highlight'
  }

  // Combined classes
  $: featuresClasses = cn(
    'features-section',
    sizeClasses[size],
    variantClasses[variant],
    className
  )

  // Default content layout classes
  $: defaultLayoutClasses = layoutClasses[layout]
</script>

<section
  class={featuresClasses}
  role="region"
  aria-label="Features section"
>
  <!-- Header slot -->
  {#if $$slots.header}
    <div class="features-header mb-12">
      <slot name="header" />
    </div>
  {/if}

  <!-- Main content -->
  <div class="features-content">
    <slot>
      <!-- Default content when no slot provided -->
      <div class={defaultLayoutClasses}>
        <div class="feature-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div class="text-4xl mb-4">🚀</div>
          <h3 class="text-xl font-bold mb-2 text-base-content">Fast Performance</h3>
          <p class="text-base-content/70">Lightning-fast loading times and smooth interactions.</p>
        </div>

        <div class="feature-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div class="text-4xl mb-4">🔒</div>
          <h3 class="text-xl font-bold mb-2 text-base-content">Secure Platform</h3>
          <p class="text-base-content/70">Enterprise-grade security built into every feature.</p>
        </div>

        <div class="feature-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div class="text-4xl mb-4">📱</div>
          <h3 class="text-xl font-bold mb-2 text-base-content">Mobile Responsive</h3>
          <p class="text-base-content/70">Perfect display on all devices and screen sizes.</p>
        </div>
      </div>
    </slot>
  </div>

  <!-- Footer slot -->
  {#if $$slots.footer}
    <div class="features-footer mt-12">
      <slot name="footer" />
    </div>
  {/if}
</section>

<style>
  /* Default variant styles */
  .features-default .feature-item {
    @apply bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow;
  }

  /* Card variant styles */
  .features-card .feature-item {
    @apply bg-base-100 p-6 rounded-lg border border-base-200 shadow-md hover:shadow-lg transition-all duration-200;
  }

  /* Minimal variant styles */
  .features-minimal .feature-item {
    @apply p-4 hover:bg-base-50 transition-colors duration-200;
  }

  /* Highlight variant styles */
  .features-highlight .feature-item {
    @apply bg-gradient-to-br from-primary/10 to-secondary/10 p-6 rounded-lg border border-primary/20;
  }

  /* Masonry layout specific styles */
  .features-content:has(.features-masonry) .feature-item {
    @apply mb-6 break-inside-avoid;
  }

  /* List layout specific styles */
  .features-content:has(.features-list) .feature-item {
    @apply flex items-start space-x-4;
  }

  .features-content:has(.features-list) .feature-item > div:first-child {
    @apply flex-shrink-0;
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .features-section {
      @apply space-y-4;
    }

    .features-header,
    .features-footer {
      @apply mb-8 mt-8;
    }
  }

  /* Animation effects */
  .feature-item {
    transition: all 0.2s ease-in-out;
  }

  .feature-item:hover {
    transform: translateY(-2px);
  }

  /* Accessibility improvements */
  .features-section:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  .feature-item:focus-within {
    @apply ring-2 ring-primary/50 ring-offset-2;
  }
</style>