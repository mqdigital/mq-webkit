<script lang="ts">
  import { cn } from '$utils/class-names'

  type HeroSize = 'sm' | 'md' | 'lg' | 'xl'
  type HeroAlignment = 'left' | 'center' | 'right'
  type HeroVariant = 'default' | 'overlay' | 'gradient' | 'image'

  export let size: HeroSize = 'lg'
  export let alignment: HeroAlignment = 'center'
  export let variant: HeroVariant = 'default'
  export let title: string = 'Welcome to Our Platform'
  export let subtitle: string = 'Build amazing products with our comprehensive solution'
  export let className: string = ''
  export let backgroundImage: string = ''
  export let overlay: boolean = false

  // Size classes mapping
  const sizeClasses: Record<HeroSize, string> = {
    sm: 'min-h-[60vh] py-12',
    md: 'min-h-[70vh] py-16',
    lg: 'min-h-[80vh] py-20',
    xl: 'min-h-[90vh] py-24'
  }

  // Alignment classes mapping
  const alignmentClasses: Record<HeroAlignment, string> = {
    left: 'text-left items-start',
    center: 'text-center items-center',
    right: 'text-right items-end'
  }

  // Variant classes mapping
  const variantClasses: Record<HeroVariant, string> = {
    default: 'bg-base-100',
    overlay: 'relative bg-base-200',
    gradient: 'bg-gradient-to-br from-primary/10 to-secondary/10',
    image: 'relative bg-cover bg-center bg-no-repeat'
  }

  // Combined classes
  $: heroClasses = cn(
    'w-full',
    'flex',
    'flex-col',
    'justify-center',
    sizeClasses[size],
    alignmentClasses[alignment],
    variantClasses[variant],
    backgroundImage && `bg-image`,
    className
  )

  // Background image style
  $: bgImageStyle = backgroundImage
    ? `background-image: url('${backgroundImage}')`
    : ''
</script>

<section
  class={heroClasses}
  style={bgImageStyle}
  role="banner"
  aria-label="Hero section"
>
  <!-- Image overlay -->
  {#if (variant === 'image' || overlay) && backgroundImage}
    <div class="absolute inset-0 bg-black/40 z-10"></div>
  {/if}

  <!-- Content container -->
  <div class="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
    <div class="max-w-4xl mx-auto">
      <!-- Badge/label slot -->
      {#if $$slots.badge}
        <div class="mb-4">
          <slot name="badge" />
        </div>
      {/if}

      <!-- Title -->
      <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold text-base-content mb-6">
        {#if $$slots.title}
          <slot name="title" />
        {:else}
          {title}
        {/if}
      </h1>

      <!-- Subtitle -->
      <p class="text-xl sm:text-2xl text-base-content/80 mb-8 max-w-2xl mx-auto">
        {#if $$slots.subtitle}
          <slot name="subtitle" />
        {:else}
          {subtitle}
        {/if}
      </p>

      <!-- CTA Buttons -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <slot name="primaryAction">
          <button
            class="btn btn-primary btn-lg"
            on:click
          >
            Get Started
          </button>
        </slot>

        <slot name="secondaryAction">
          <button
            class="btn btn-outline btn-lg"
            on:click
          >
            Learn More
          </button>
        </slot>
      </div>

      <!-- Additional content slot -->
      {#if $$slots.content}
        <div class="mt-12">
          <slot name="content" />
        </div>
      {/if}
    </div>
  </div>

  <!-- Background decoration slot -->
  {#if $$slots.background}
    <div class="absolute inset-0 pointer-events-none">
      <slot name="background" />
    </div>
  {/if}

  <!-- Scroll indicator slot -->
  {#if $$slots.scrollIndicator}
    <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2">
      <slot name="scrollIndicator" />
    </div>
  {/if}
</section>

<style>
  .bg-image {
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
  }
</style>