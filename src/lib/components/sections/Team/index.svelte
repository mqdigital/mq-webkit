<script lang="ts">
  import { cn } from '$utils/class-names'

  type TeamLayout = 'grid' | 'list' | 'carousel' | 'hierarchy'
  type TeamSize = 'sm' | 'md' | 'lg' | 'xl'
  type TeamVariant = 'default' | 'card' | 'minimal' | 'featured'

  export let layout: TeamLayout = 'grid'
  export let size: TeamSize = 'md'
  export let variant: TeamVariant = 'default'
  export let className: string = ''

  // Size classes mapping
  const sizeClasses: Record<TeamSize, string> = {
    sm: 'space-y-4',
    md: 'space-y-6',
    lg: 'space-y-8',
    xl: 'space-y-12'
  }

  // Layout classes mapping
  const layoutClasses: Record<TeamLayout, string> = {
    grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
    list: 'list-layout max-w-4xl mx-auto space-y-6',
    carousel: 'carousel-layout relative overflow-hidden',
    hierarchy: 'hierarchy-layout space-y-8'
  }

  // Variant classes mapping
  const variantClasses: Record<TeamVariant, string> = {
    default: 'team-default',
    card: 'team-card',
    minimal: 'team-minimal',
    featured: 'team-featured'
  }

  // Combined classes
  $: teamClasses = cn(
    'team-section',
    sizeClasses[size],
    variantClasses[variant],
    className
  )

  // Default content layout classes
  $: defaultLayoutClasses = layoutClasses[layout]
</script>

<section
  class={teamClasses}
  role="region"
  aria-label="Team section"
>
  <!-- Header slot -->
  {#if $$slots.header}
    <div class="team-header mb-12">
      <slot name="header" />
    </div>
  {/if}

  <!-- Main content -->
  <div class="team-content">
    <slot>
      <!-- Default content when no slot provided -->
      {#if layout === 'grid'}
        <div class={defaultLayoutClasses}>
          <!-- Team Member 1 -->
          <div class="team-member bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="text-center">
              <div class="w-24 h-24 bg-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span class="text-2xl font-bold text-primary">SJ</span>
              </div>
              <h3 class="text-xl font-bold mb-1">Sarah Johnson</h3>
              <p class="text-base-content/70 mb-3">CEO & Founder</p>
              <p class="text-sm text-base-content/70 mb-4">
                Leading the company vision with 15+ years of experience in tech innovation.
              </p>
              <div class="flex justify-center space-x-3 mb-4">
                <a href="#" class="text-primary hover:text-primary/70">
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
                <a href="#" class="text-primary hover:text-primary/70">
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
              </div>
              <button class="btn btn-outline btn-sm">View Profile</button>
            </div>
          </div>

          <!-- Team Member 2 -->
          <div class="team-member bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="text-center">
              <div class="w-24 h-24 bg-secondary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span class="text-2xl font-bold text-secondary">MC</span>
              </div>
              <h3 class="text-xl font-bold mb-1">Michael Chen</h3>
              <p class="text-base-content/70 mb-3">CTO</p>
              <p class="text-sm text-base-content/70 mb-4">
                Technical architect with expertise in scalable systems and cloud infrastructure.
              </p>
              <div class="flex justify-center space-x-3 mb-4">
                <a href="#" class="text-primary hover:text-primary/70">
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
                <a href="#" class="text-primary hover:text-primary/70">
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
              </div>
              <button class="btn btn-outline btn-sm">View Profile</button>
            </div>
          </div>
        </div>
      {:else if layout === 'list'}
        <div class={defaultLayoutClasses}>
          <div class="team-member bg-base-100 p-6 rounded-lg shadow-sm">
            <div class="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-6">
              <div class="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-xl font-bold text-primary">SJ</span>
              </div>
              <div class="flex-1">
                <h3 class="text-xl font-bold mb-1">Sarah Johnson</h3>
                <p class="text-base-content/70 mb-2">CEO & Founder</p>
                <p class="text-sm text-base-content/70 mb-3">
                  Leading the company vision with 15+ years of experience in tech innovation and startup growth.
                </p>
                <div class="flex flex-wrap gap-2 mb-3">
                  <span class="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">Leadership</span>
                  <span class="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm">Strategy</span>
                  <span class="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm">Innovation</span>
                </div>
                <div class="flex items-center space-x-4">
                  <a href="#" class="text-primary hover:text-primary/70 text-sm">sarah@company.com</a>
                  <div class="flex space-x-2">
                    <a href="#" class="text-primary hover:text-primary/70">
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                      </svg>
                    </a>
                    <a href="#" class="text-primary hover:text-primary/70">
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      {:else if layout === 'minimal'}
        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 text-center">
          <div class="team-member">
            <div class="w-16 h-16 bg-primary/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span class="text-lg font-bold text-primary">AK</span>
            </div>
            <h4 class="font-semibold text-sm">Alex Kim</h4>
            <p class="text-xs text-base-content/70">Designer</p>
          </div>
          <div class="team-member">
            <div class="w-16 h-16 bg-secondary/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span class="text-lg font-bold text-secondary">MG</span>
            </div>
            <h4 class="font-semibold text-sm">Maria Garcia</h4>
            <p class="text-xs text-base-content/70">Developer</p>
          </div>
          <div class="team-member">
            <div class="w-16 h-16 bg-accent/20 rounded-full mx-auto mb-2 flex items-center justify-center">
              <span class="text-lg font-bold text-accent">DL</span>
            </div>
            <h4 class="font-semibold text-sm">David Lee</h4>
            <p class="text-xs text-base-content/70">Marketing</p>
          </div>
        </div>
      {:else if layout === 'carousel'}
        <div class={defaultLayoutClasses}>
          <div class="flex overflow-x-auto space-x-6 pb-4">
            <div class="team-member bg-base-100 p-6 rounded-lg shadow-sm flex-shrink-0 w-80">
              <div class="text-center">
                <div class="w-24 h-24 bg-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span class="text-2xl font-bold text-primary">EW</span>
                </div>
                <span class="badge badge-accent mb-2">Featured</span>
                <h3 class="text-xl font-bold mb-1">Emma Wilson</h3>
                <p class="text-base-content/70 mb-3">Head of Design</p>
                <p class="text-sm text-base-content/70 mb-4">
                  Creative director with passion for user experience and brand innovation.
                </p>
                <div class="flex justify-center space-x-3">
                  <a href="#" class="text-primary hover:text-primary/70">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            <div class="team-member bg-base-100 p-6 rounded-lg shadow-sm flex-shrink-0 w-80">
              <div class="text-center">
                <div class="w-24 h-24 bg-secondary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span class="text-2xl font-bold text-secondary">JB</span>
                </div>
                <h3 class="text-xl font-bold mb-1">James Brown</h3>
                <p class="text-base-content/70 mb-3">Lead Developer</p>
                <p class="text-sm text-base-content/70 mb-4">
                  Full-stack developer with expertise in modern web technologies.
                </p>
                <div class="flex justify-center space-x-3">
                  <a href="#" class="text-primary hover:text-primary/70">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      {/if}
    </slot>
  </div>

  <!-- Footer slot -->
  {#if $$slots.footer}
    <div class="team-footer mt-12">
      <slot name="footer" />
    </div>
  {/if}
</section>

<style>
  /* Default variant styles */
  .team-default .team-member {
    @apply bg-base-100 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow;
  }

  /* Card variant styles */
  .team-card .team-member {
    @apply bg-base-100 p-6 rounded-lg border border-base-200 shadow-md hover:shadow-lg transition-all duration-200;
  }

  /* Minimal variant styles */
  .team-minimal .team-member {
    @apply hover:bg-base-50 transition-colors duration-200;
  }

  /* Featured variant styles */
  .team-featured .team-member {
    @apply bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg border border-primary/20;
  }

  /* Social links hover effects */
  .team-member a:hover svg {
    transform: scale(1.1);
    transition: transform 0.2s ease-in-out;
  }

  /* Avatar hover effects */
  .team-member:hover {
    transform: translateY(-2px);
    transition: all 0.2s ease-in-out;
  }

  /* Carousel scrollbar styling */
  .carousel-layout::-webkit-scrollbar {
    height: 6px;
  }

  .carousel-layout::-webkit-scrollbar-track {
    background: transparent;
  }

  .carousel-layout::-webkit-scrollbar-thumb {
    background: theme('colors.primary.20');
    border-radius: 3px;
  }

  .carousel-layout::-webkit-scrollbar-thumb:hover {
    background: theme('colors.primary.40');
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .team-section {
      @apply space-y-4;
    }

    .team-header,
    .team-footer {
      @apply mb-8 mt-8;
    }

    .team-member {
      @apply text-center;
    }

    .list-layout .team-member {
      @apply flex-col items-center text-center;
    }

    .carousel-layout .team-member {
      @apply w-72;
    }
  }

  /* List layout specific */
  .list-layout .team-member {
    @apply p-4;
  }

  /* Hierarchy layout specific */
  .hierarchy-layout .team-member {
    @apply border-l-4 border-primary/50 pl-6;
  }

  /* Accessibility improvements */
  .team-section:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  .team-member:focus-within {
    @apply ring-2 ring-primary/50 ring-offset-2;
  }

  /* Animation performance */
  .team-member,
  .team-member svg {
    will-change: transform;
  }

  /* Print styles */
  @media print {
    .team-member {
      @apply shadow-none border;
      break-inside: avoid;
    }
  }
</style>