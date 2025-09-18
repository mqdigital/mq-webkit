<script lang="ts">
  import { cn } from '$utils/class-names'

  type PricingLayout = 'grid' | 'list' | 'comparison'
  type PricingSize = 'sm' | 'md' | 'lg' | 'xl'
  type PricingVariant = 'default' | 'card' | 'minimal' | 'featured'

  export let layout: PricingLayout = 'grid'
  export let size: PricingSize = 'md'
  export let variant: PricingVariant = 'default'
  export let className: string = ''

  // Size classes mapping
  const sizeClasses: Record<PricingSize, string> = {
    sm: 'space-y-4',
    md: 'space-y-6',
    lg: 'space-y-8',
    xl: 'space-y-12'
  }

  // Layout classes mapping
  const layoutClasses: Record<PricingLayout, string> = {
    grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8',
    list: 'space-y-6 max-w-4xl mx-auto',
    comparison: 'comparison-container overflow-x-auto'
  }

  // Variant classes mapping
  const variantClasses: Record<PricingVariant, string> = {
    default: 'pricing-default',
    card: 'pricing-card',
    minimal: 'pricing-minimal',
    featured: 'pricing-featured'
  }

  // Combined classes
  $: pricingClasses = cn(
    'pricing-section',
    sizeClasses[size],
    variantClasses[variant],
    className
  )

  // Default content layout classes
  $: defaultLayoutClasses = layoutClasses[layout]
</script>

<section
  class={pricingClasses}
  role="region"
  aria-label="Pricing section"
>
  <!-- Header slot -->
  {#if $$slots.header}
    <div class="pricing-header mb-12">
      <slot name="header" />
    </div>
  {/if}

  <!-- Main content -->
  <div class="pricing-content">
    <slot>
      <!-- Default content when no slot provided -->
      {#if layout === 'grid'}
        <div class={defaultLayoutClasses}>
          <!-- Basic Plan -->
          <div class="pricing-tier bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="text-center">
              <h3 class="text-2xl font-bold mb-2">Basic</h3>
              <p class="text-base-content/70 mb-6">Perfect for individuals</p>
              <div class="mb-6">
                <span class="text-4xl font-bold">$9</span>
                <span class="text-base-content/70">/month</span>
              </div>
              <ul class="text-left mb-8 space-y-3">
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Up to 5 projects
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  10GB storage
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Email support
                </li>
              </ul>
              <button class="btn btn-outline w-full">Get Started</button>
            </div>
          </div>

          <!-- Pro Plan (Featured) -->
          <div class="pricing-tier bg-base-100 p-6 rounded-lg border-2 border-primary shadow-md transform scale-105 hover:shadow-lg transition-all">
            <div class="text-center">
              <div class="badge badge-primary absolute -top-3 left-1/2 transform -translate-x-1/2">Most Popular</div>
              <h3 class="text-2xl font-bold mb-2">Pro</h3>
              <p class="text-base-content/70 mb-6">Perfect for teams</p>
              <div class="mb-6">
                <span class="text-4xl font-bold">$29</span>
                <span class="text-base-content/70">/month</span>
              </div>
              <ul class="text-left mb-8 space-y-3">
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Unlimited projects
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  100GB storage
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Priority support
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Advanced analytics
                </li>
              </ul>
              <button class="btn btn-primary w-full">Get Started</button>
            </div>
          </div>

          <!-- Enterprise Plan -->
          <div class="pricing-tier bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="text-center">
              <h3 class="text-2xl font-bold mb-2">Enterprise</h3>
              <p class="text-base-content/70 mb-6">For large organizations</p>
              <div class="mb-6">
                <span class="text-4xl font-bold">Custom</span>
              </div>
              <ul class="text-left mb-8 space-y-3">
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Unlimited everything
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Dedicated support
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Custom integrations
                </li>
                <li class="flex items-center">
                  <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  SLA guarantee
                </li>
              </ul>
              <button class="btn btn-outline w-full">Contact Sales</button>
            </div>
          </div>
        </div>
      {:else if layout === 'list'}
        <div class={defaultLayoutClasses}>
          <div class="pricing-tier bg-base-100 p-6 rounded-lg shadow-sm">
            <div class="flex flex-col md:flex-row md:items-center justify-between">
              <div class="flex-1">
                <h3 class="text-xl font-bold mb-1">Free</h3>
                <p class="text-base-content/70 mb-3">Get started with basic features</p>
                <div class="flex items-center mb-3">
                  <span class="text-3xl font-bold">$0</span>
                  <span class="text-base-content/70 ml-2">/month</span>
                </div>
              </div>
              <div class="mt-4 md:mt-0">
                <button class="btn btn-outline">Current Plan</button>
              </div>
            </div>
            <div class="mt-4">
              <p class="text-sm text-base-content/70 mb-2">Includes:</p>
              <ul class="space-y-1 text-sm">
                <li>• 3 projects</li>
                <li>• 1GB storage</li>
                <li>• Community support</li>
              </ul>
            </div>
          </div>

          <div class="pricing-tier bg-base-100 p-6 rounded-lg border-2 border-primary">
            <div class="flex flex-col md:flex-row md:items-center justify-between">
              <div class="flex-1">
                <div class="flex items-center mb-1">
                  <h3 class="text-xl font-bold">Pro</h3>
                  <span class="badge badge-primary ml-2">Recommended</span>
                </div>
                <p class="text-base-content/70 mb-3">Everything you need to grow</p>
                <div class="flex items-center mb-3">
                  <span class="text-3xl font-bold">$29</span>
                  <span class="text-base-content/70 ml-2">/month</span>
                </div>
              </div>
              <div class="mt-4 md:mt-0">
                <button class="btn btn-primary">Upgrade to Pro</button>
              </div>
            </div>
            <div class="mt-4">
              <p class="text-sm text-base-content/70 mb-2">Everything in Free, plus:</p>
              <ul class="space-y-1 text-sm">
                <li>• Unlimited projects</li>
                <li>• 100GB storage</li>
                <li>• Priority support</li>
                <li>• Advanced analytics</li>
                <li>• Team collaboration</li>
              </ul>
            </div>
          </div>
        </div>
      {:else if layout === 'comparison'}
        <div class={defaultLayoutClasses}>
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-4 px-4">Features</th>
                <th class="text-center py-4 px-4">Free</th>
                <th class="text-center py-4 px-4">
                  Pro
                  <span class="badge badge-primary ml-2">Popular</span>
                </th>
                <th class="text-center py-4 px-4">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-b">
                <td class="py-4 px-4">Projects</td>
                <td class="text-center py-4 px-4">3</td>
                <td class="text-center py-4 px-4">Unlimited</td>
                <td class="text-center py-4 px-4">Unlimited</td>
              </tr>
              <tr class="border-b">
                <td class="py-4 px-4">Storage</td>
                <td class="text-center py-4 px-4">1GB</td>
                <td class="text-center py-4 px-4">100GB</td>
                <td class="text-center py-4 px-4">Unlimited</td>
              </tr>
              <tr class="border-b">
                <td class="py-4 px-4">Support</td>
                <td class="text-center py-4 px-4">Community</td>
                <td class="text-center py-4 px-4">Priority</td>
                <td class="text-center py-4 px-4">24/7 Dedicated</td>
              </tr>
              <tr>
                <td class="py-4 px-4 font-semibold">Price</td>
                <td class="text-center py-4 px-4 font-bold">$0</td>
                <td class="text-center py-4 px-4 font-bold">$29/mo</td>
                <td class="text-center py-4 px-4 font-bold">Custom</td>
              </tr>
            </tbody>
          </table>
        </div>
      {/if}
    </slot>
  </div>

  <!-- Footer slot -->
  {#if $$slots.footer}
    <div class="pricing-footer mt-12">
      <slot name="footer" />
    </div>
  {/if}
</section>

<style>
  /* Default variant styles */
  .pricing-default .pricing-tier {
    @apply bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow;
  }

  /* Card variant styles */
  .pricing-card .pricing-tier {
    @apply bg-base-100 p-6 rounded-lg border border-base-200 shadow-md hover:shadow-lg transition-all duration-200;
  }

  /* Minimal variant styles */
  .pricing-minimal .pricing-tier {
    @apply p-6 border rounded-lg hover:border-primary transition-colors duration-200;
  }

  /* Featured variant styles */
  .pricing-featured .pricing-tier {
    @apply bg-gradient-to-br from-primary/5 to-secondary/5 p-6 rounded-lg border-2 border-primary;
  }

  /* Comparison table styles */
  .comparison-container table {
    @apply min-w-full;
  }

  .comparison-container th {
    @apply font-semibold text-base-content;
  }

  .comparison-container td {
    @apply text-base-content/80;
  }

  .comparison-container tr:hover {
    @apply bg-base-50;
  }

  /* Featured plan highlighting */
  .pricing-tier:has(.badge-primary) {
    @apply transform scale-105;
  }

  /* CTA button hover effects */
  .pricing-tier button {
    transition: all 0.2s ease-in-out;
  }

  .pricing-tier:hover button {
    transform: translateY(-2px);
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .pricing-section {
      @apply space-y-4;
    }

    .pricing-header,
    .pricing-footer {
      @apply mb-8 mt-8;
    }

    .pricing-tier:has(.badge-primary) {
      @apply transform scale-100;
    }

    .comparison-container {
      @apply text-sm;
    }

    .comparison-container th,
    .comparison-container td {
      @apply px-2 py-3;
    }
  }

  /* Accessibility improvements */
  .pricing-section:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  .pricing-tier:focus-within {
    @apply ring-2 ring-primary/50 ring-offset-2;
  }

  /* List layout specific styles */
  .pricing-content:has(.pricing-list) .pricing-tier {
    @apply mb-4 last:mb-0;
  }

  /* Animation effects */
  .pricing-tier {
    transition: all 0.3s ease-in-out;
  }

  .pricing-tier:hover {
    transform: translateY(-4px);
  }

  .pricing-tier:has(.badge-primary):hover {
    transform: translateY(-4px) scale(1.02);
  }

  /* Checkmark animations */
  .pricing-tier svg {
    transition: all 0.2s ease-in-out;
  }

  .pricing-tier:hover svg {
    transform: scale(1.1);
  }
</style>