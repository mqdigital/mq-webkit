<script lang="ts">
  import { cn } from '$utils/class-names'
  import { onMount } from 'svelte'

  type FAQLayout = 'accordion' | 'list' | 'grid' | 'categories'
  type FAQSize = 'sm' | 'md' | 'lg' | 'xl'
  type FAQVariant = 'default' | 'card' | 'minimal' | 'expanded'

  export let layout: FAQLayout = 'accordion'
  export let size: FAQSize = 'md'
  export let variant: FAQVariant = 'default'
  export let allowMultiple: boolean = false
  export let defaultOpenAll: boolean = false
  export let className: string = ''

  // Size classes mapping
  const sizeClasses: Record<FAQSize, string> = {
    sm: 'space-y-2',
    md: 'space-y-4',
    lg: 'space-y-6',
    xl: 'space-y-8'
  }

  // Layout classes mapping
  const layoutClasses: Record<FAQLayout, string> = {
    accordion: 'accordion-layout space-y-4',
    list: 'list-layout max-w-3xl mx-auto space-y-4',
    grid: 'grid-layout grid grid-cols-1 md:grid-cols-2 gap-6',
    categories: 'categories-layout max-w-6xl mx-auto space-y-12'
  }

  // Variant classes mapping
  const variantClasses: Record<FAQVariant, string> = {
    default: 'faq-default',
    card: 'faq-card',
    minimal: 'faq-minimal',
    expanded: 'faq-expanded'
  }

  // Combined classes
  $: faqClasses = cn(
    'faq-section',
    sizeClasses[size],
    variantClasses[variant],
    className
  )

  // Default content layout classes
  $: defaultLayoutClasses = layoutClasses[layout]

  // Accordion state management
  let openItems: Set<string> = new Set()

  function toggleItem(itemId: string) {
    if (!allowMultiple) {
      openItems.clear()
    }

    if (openItems.has(itemId)) {
      openItems.delete(itemId)
    } else {
      openItems.add(itemId)
    }
  }

  function isItemOpen(itemId: string): boolean {
    return openItems.has(itemId)
  }

  // Initialize accordion state
  onMount(() => {
    if (defaultOpenAll) {
      const items = document.querySelectorAll('.faq-item')
      items.forEach((_, index) => {
        openItems.add(`item-${index}`)
      })
    }
  })

  // Keyboard navigation
  function handleKeydown(event: KeyboardEvent, itemId: string) {
    if (layout === 'accordion') {
      switch (event.key) {
        case 'Enter':
        case ' ':
          event.preventDefault()
          toggleItem(itemId)
          break
        case 'ArrowDown':
          event.preventDefault()
          focusNextItem(itemId)
          break
        case 'ArrowUp':
          event.preventDefault()
          focusPreviousItem(itemId)
          break
      }
    }
  }

  function focusNextItem(currentId: string) {
    const items = Array.from(document.querySelectorAll('.faq-question'))
    const currentIndex = items.findIndex(item => item.getAttribute('data-item-id') === currentId)
    if (currentIndex < items.length - 1) {
      items[currentIndex + 1].focus()
    }
  }

  function focusPreviousItem(currentId: string) {
    const items = Array.from(document.querySelectorAll('.faq-question'))
    const currentIndex = items.findIndex(item => item.getAttribute('data-item-id') === currentId)
    if (currentIndex > 0) {
      items[currentIndex - 1].focus()
    }
  }

  // Click outside to close (optional)
  function handleClickOutside(event: MouseEvent) {
    if (!allowMultiple && layout === 'accordion') {
      const target = event.target as Element
      const faqSection = document.querySelector('.faq-section')

      if (faqSection && !faqSection.contains(target)) {
        openItems.clear()
      }
    }
  }

  onMount(() => {
    document.addEventListener('click', handleClickOutside)
  })
</script>

<section
  class={faqClasses}
  role="region"
  aria-label="FAQ section"
>
  <!-- Header slot -->
  {#if $$slots.header}
    <div class="faq-header mb-8">
      <slot name="header" />
    </div>
  {/if}

  <!-- Main content -->
  <div class="faq-content">
    <slot>
      <!-- Default content when no slot provided -->
      {#if layout === 'accordion'}
        <div class={defaultLayoutClasses}>
          <!-- FAQ Item 1 -->
          <div class="faq-item bg-base-100 rounded-lg border border-base-200">
            <button
              class="faq-question w-full text-left p-4 flex items-center justify-between hover:bg-base-50 transition-colors"
              data-item-id="item-0"
              on:click={() => toggleItem('item-0')}
              on:keydown={(e) => handleKeydown(e, 'item-0')}
              aria-expanded={isItemOpen('item-0')}
              aria-controls="answer-0"
            >
              <h3 class="font-semibold">What is included in the Basic plan?</h3>
              <svg
                class="w-5 h-5 transform transition-transform duration-200"
                class:rotate-180={isItemOpen('item-0')}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
            <div
              id="answer-0"
              class="faq-answer overflow-hidden transition-all duration-200"
              class:max-h-0={!isItemOpen('item-0')}
              class:max-h-96={isItemOpen('item-0')}
            >
              <div class="p-4 pt-0">
                <p class="text-base-content/70">
                  The Basic plan includes up to 5 projects, 10GB of storage, and email support. Perfect for individuals getting started with our platform.
                </p>
              </div>
            </div>
          </div>

          <!-- FAQ Item 2 -->
          <div class="faq-item bg-base-100 rounded-lg border border-base-200">
            <button
              class="faq-question w-full text-left p-4 flex items-center justify-between hover:bg-base-50 transition-colors"
              data-item-id="item-1"
              on:click={() => toggleItem('item-1')}
              on:keydown={(e) => handleKeydown(e, 'item-1')}
              aria-expanded={isItemOpen('item-1')}
              aria-controls="answer-1"
            >
              <h3 class="font-semibold">How do I upgrade my plan?</h3>
              <svg
                class="w-5 h-5 transform transition-transform duration-200"
                class:rotate-180={isItemOpen('item-1')}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
            <div
              id="answer-1"
              class="faq-answer overflow-hidden transition-all duration-200"
              class:max-h-0={!isItemOpen('item-1')}
              class:max-h-96={isItemOpen('item-1')}
            >
              <div class="p-4 pt-0">
                <p class="text-base-content/70">
                  You can upgrade your plan at any time from your account settings. The upgrade takes effect immediately, and you'll be charged a prorated amount.
                </p>
              </div>
            </div>
          </div>

          <!-- FAQ Item 3 -->
          <div class="faq-item bg-base-100 rounded-lg border border-base-200">
            <button
              class="faq-question w-full text-left p-4 flex items-center justify-between hover:bg-base-50 transition-colors"
              data-item-id="item-2"
              on:click={() => toggleItem('item-2')}
              on:keydown={(e) => handleKeydown(e, 'item-2')}
              aria-expanded={isItemOpen('item-2')}
              aria-controls="answer-2"
            >
              <h3 class="font-semibold">Do you offer a free trial?</h3>
              <svg
                class="w-5 h-5 transform transition-transform duration-200"
                class:rotate-180={isItemOpen('item-2')}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
            <div
              id="answer-2"
              class="faq-answer overflow-hidden transition-all duration-200"
              class:max-h-0={!isItemOpen('item-2')}
              class:max-h-96={isItemOpen('item-2')}
            >
              <div class="p-4 pt-0">
                <p class="text-base-content/70">
                  Yes! We offer a 14-day free trial for all paid plans. No credit card required to start your trial.
                </p>
              </div>
            </div>
          </div>
        </div>
      {:else if layout === 'list'}
        <div class={defaultLayoutClasses}>
          <div class="faq-item border-l-4 border-primary pl-6 py-2">
            <h3 class="font-semibold text-lg mb-1">What payment methods do you accept?</h3>
            <p class="text-base-content/70">
              We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers for annual plans.
            </p>
          </div>

          <div class="faq-item border-l-4 border-secondary pl-6 py-2">
            <h3 class="font-semibold text-lg mb-1">Is there a discount for annual billing?</h3>
            <p class="text-base-content/70">
              Yes! Annual plans receive a 20% discount compared to monthly billing. This is our most popular billing option.
            </p>
          </div>
        </div>
      {:else if layout === 'grid'}
        <div class={defaultLayoutClasses}>
          <div class="faq-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <h3 class="font-semibold mb-2">How secure is my data?</h3>
            <p class="text-base-content/70">
              We use industry-standard encryption and security measures to protect your data. All data is encrypted in transit and at rest.
            </p>
          </div>

          <div class="faq-item bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <h3 class="font-semibold mb-2">Can I cancel anytime?</h3>
            <p class="text-base-content/70">
              Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period.
            </p>
          </div>
        </div>
      {:else if layout === 'categories'}
        <div class={defaultLayoutClasses}>
          <!-- Getting Started Category -->
          <div>
            <div class="flex items-center mb-6">
              <div class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mr-4">
                <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">Getting Started</h2>
                <p class="text-base-content/70">Basic setup and onboarding questions</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="faq-item bg-base-100 p-4 rounded-lg">
                <h3 class="font-semibold mb-2">How do I create my first project?</h3>
                <p class="text-sm text-base-content/70">
                  After signing up, click the "New Project" button in your dashboard.
                </p>
              </div>

              <div class="faq-item bg-base-100 p-4 rounded-lg">
                <h3 class="font-semibold mb-2">What templates are available?</h3>
                <p class="text-sm text-base-content/70">
                  We offer templates for various industries including marketing and development.
                </p>
              </div>
            </div>
          </div>
        </div>
      {/if}
    </slot>
  </div>

  <!-- Footer slot -->
  {#if $$slots.footer}
    <div class="faq-footer mt-8">
      <slot name="footer" />
    </div>
  {/if}
</section>

<style>
  /* Default variant styles */
  .faq-default .faq-item {
    @apply bg-base-100 rounded-lg border border-base-200;
  }

  /* Card variant styles */
  .faq-card .faq-item {
    @apply bg-base-100 rounded-lg shadow-md hover:shadow-lg transition-all duration-200;
  }

  /* Minimal variant styles */
  .faq-minimal .faq-item {
    @apply border-l-4 border-primary pl-6 py-2 hover:bg-base-50 transition-colors duration-200;
  }

  /* Expanded variant styles */
  .faq-expanded .faq-item {
    @apply bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg border border-primary/20;
  }

  /* Accordion animations */
  .faq-answer {
    transition: max-height 0.3s ease-in-out, opacity 0.3s ease-in-out;
  }

  .faq-answer:not(.max-h-96) {
    opacity: 0;
  }

  .faq-answer.max-h-96 {
    opacity: 1;
  }

  /* Chevron rotation */
  .rotate-180 {
    transform: rotate(180deg);
  }

  /* Hover effects */
  .faq-question:hover {
    @apply bg-base-50;
  }

  .faq-item:hover {
    transform: translateY(-2px);
    transition: transform 0.2s ease-in-out;
  }

  /* Focus states for accessibility */
  .faq-question:focus {
    @apply outline-none ring-2 ring-primary/50 ring-offset-2;
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .faq-section {
      @apply space-y-2;
    }

    .faq-header,
    .faq-footer {
      @apply mb-6 mt-6;
    }

    .faq-question {
      @apply p-3;
    }

    .faq-answer {
      @apply p-3 pt-0;
    }
  }

  /* Grid layout adjustments */
  .grid-layout .faq-item {
    @apply h-full;
  }

  /* Categories layout specific */
  .categories-layout .faq-item {
    @apply border border-base-200;
  }

  /* Search integration */
  .faq-search {
    @apply mb-6;
  }

  /* Animation performance */
  .faq-item,
  .faq-question,
  .faq-answer {
    will-change: transform, opacity;
  }

  /* Print styles */
  @media print {
    .faq-answer {
      max-height: none !important;
      opacity: 1 !important;
    }

    .faq-question svg {
      display: none;
    }
  }
</style>