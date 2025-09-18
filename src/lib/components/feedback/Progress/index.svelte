<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { cubicOut } from 'svelte/easing'
  import { cn } from '$utils/class-names'
  import type {
    ProgressProps,
    ProgressState,
    ProgressType,
    ProgressSize,
    ProgressColor,
    ProgressVariant,
    ProgressThickness,
    ProgressStep
  } from './types'
  import Check from 'lucide-svelte/icons/check'
import X from 'lucide-svelte/icons/x'
import Circle from 'lucide-svelte/icons/circle'
import Loader from 'lucide-svelte/icons/loader'

  // Props
  export let value: number = 0
  export let type: ProgressType = 'linear'
  export let size: ProgressSize = 'md'
  export let showPercentage: boolean = false
  export let animated: boolean = false
  export let indeterminate: boolean = false
  export let color: ProgressColor = 'primary'
  export let variant: ProgressVariant = 'default'
  export let className: string = ''
  export let label: string = ''
  export let showLabel: boolean = false
  export let thickness: ProgressThickness = 'normal'
  export let striped: boolean = false
  export let min: number = 0
  export let max: number = 100
  export let circular: boolean = false
  export let circleSize: number = 120
  export let strokeWidth: number = 8
  export let steps: ProgressStep[] = []

  // Circular specific props
  export let showTrack: boolean = true
  export let trackColor: string = '#e5e7eb'
  export let clockwise: boolean = true
  export let startAngle: number = -90

  // Stepped progress props
  export let connectSteps: boolean = true
  export let connectorColor: string = '#d1d5db'
  export let showStepIcons: boolean = true
  export let showStepLabels: boolean = true
  export let clickableSteps: boolean = false

  // State
  let state: ProgressState = {
    animatedValue: 0,
    isAnimating: false,
    displayValue: 0
  }

  // Size classes mapping
  const sizeClasses: Record<ProgressSize, string> = {
    xs: 'h-1',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
    xl: 'h-6'
  }

  // Thickness classes mapping
  const thicknessClasses: Record<ProgressThickness, string> = {
    thin: 'h-1',
    normal: 'h-3',
    thick: 'h-6'
  }

  // Color classes mapping
  const colorClasses: Record<ProgressColor, string> = {
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    accent: 'bg-accent',
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-error',
    info: 'bg-info'
  }

  // Variant classes mapping
  const variantClasses: Record<ProgressVariant, string> = {
    default: '',
    outline: 'border-2 border-current bg-transparent',
    ghost: 'bg-opacity-20'
  }

  // Calculate normalized value
  $: normalizedValue = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))

  // Calculate display value
  $: displayValue = Math.round(normalizedValue)

  // Calculate circle dimensions
  $: radius = (circleSize - strokeWidth) / 2
  $: circumference = 2 * Math.PI * radius
  $: strokeDashoffset = circumference - (normalizedValue / 100) * circumference

  // Combined classes
  $: progressClasses = cn(
    'progress',
    sizeClasses[size],
    variantClasses[variant],
    indeterminate && 'progress-animated',
    striped && 'progress-striped',
    className
  )

  // Handle animation
  async function animateProgress() {
    if (!animated) return

    state.isAnimating = true
    const duration = 500 // 500ms animation
    const startTime = Date.now()
    const startValue = state.animatedValue
    const endValue = normalizedValue

    function animate() {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easedProgress = cubicOut(progress)

      state.animatedValue = startValue + (endValue - startValue) * easedProgress
      state.displayValue = Math.round(state.animatedValue)

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        state.isAnimating = false
      }
    }

    animate()
  }

  // Handle step click
  function handleStepClick(step: ProgressStep, index: number) {
    if (!clickableSteps) return
    // Calculate progress based on step
    const stepProgress = ((index + 1) / steps.length) * 100
    value = stepProgress
  }

  // Lifecycle
  onMount(() => {
    if (animated) {
      tick().then(() => {
        animateProgress()
      })
    }
  })

  // React to value changes
  $: if (animated) {
    animateProgress()
  } else {
    state.animatedValue = normalizedValue
    state.displayValue = displayValue
  }
</script>

<!-- Linear Progress -->
{#if !circular && steps.length === 0}
  <div class="w-full">
    {#if showLabel && label}
      <div class="flex justify-between items-center mb-2">
        <span class="text-sm font-medium">{label}</span>
        {#if showPercentage}
          <span class="text-sm text-gray-600">{state.displayValue}%</span>
        {/if}
      </div>
    {/if}

    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : displayValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-label={label}
      class={progressClasses}
    >
      <div
        class={`progress-bar ${colorClasses[color]}`}
        style={`width: ${indeterminate ? '100%' : state.animatedValue}%;`}
      />
    </div>

    {#if showPercentage && !showLabel}
      <div class="mt-1 text-sm text-gray-600 text-center">
        {state.displayValue}%
      </div>
    {/if}
  </div>
{/if}

<!-- Circular Progress -->
{#if circular && steps.length === 0}
  <div class="flex flex-col items-center">
    {#if showLabel && label}
      <div class="mb-2">
        <span class="text-sm font-medium">{label}</span>
      </div>
    {/if}

    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : displayValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-label={label}
      class="relative"
      style={`width: ${circleSize}px; height: ${circleSize}px;`}
    >
      <svg
        width={circleSize}
        height={circleSize}
        class="transform -rotate-90"
        style={`transform: rotate(${startAngle}deg);`}
      >
        {#if showTrack}
          <circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke={trackColor}
            stroke-width={strokeWidth}
            fill="none"
            class="opacity-20"
          />
        {/if}

        {#if indeterminate}
          <circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke="currentColor"
            stroke-width={strokeWidth}
            fill="none"
            class="text-primary opacity-75"
            stroke-dasharray="16 8"
            stroke-linecap="round"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              values={`0 ${circleSize / 2} ${circleSize / 2};360 ${circleSize / 2} ${circleSize / 2}`}
              dur="1s"
              repeatCount="indefinite"
            />
          </circle>
        {:else}
          <circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke="currentColor"
            stroke-width={strokeWidth}
            fill="none"
            class={colorClasses[color]}
            stroke-dasharray={circumference}
            stroke-dashoffset={strokeDashoffset}
            stroke-linecap="round"
            style={`
              transition: stroke-dashoffset ${animated ? '0.5s ease-in-out' : 'none'};
              transform-origin: center;
            `}
          />
        {/if}
      </svg>

      {#if showPercentage || showLabel}
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="text-center">
            {#if showPercentage}
              <div class="text-lg font-semibold">{state.displayValue}%</div>
            {/if}
            {#if showLabel && !label}
              <div class="text-xs text-gray-600">{label}</div>
            {/if}
          </div>
        </div>
      {/if}
    </div>
  </div>
{/if}

<!-- Stepped Progress -->
{#if steps.length > 0}
  <div class="w-full">
    {#if showLabel && label}
      <div class="mb-4">
        <span class="text-sm font-medium">{label}</span>
      </div>
    {/if}

    <div class="flex items-center justify-between">
      {#each steps as step, index}
        <div class="flex items-center">
          <!-- Step circle -->
          <div
            class={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
              step.completed
                ? 'bg-success text-white border-success'
                : step.current
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-400 border-gray-300'
            } ${clickableSteps ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
            onclick={() => handleStepClick(step, index)}
          >
            {#if showStepIcons}
              {#if step.completed}
                <Check class="w-4 h-4" />
              {:else if step.current}
                <Loader class="w-4 h-4 animate-spin" />
              {:else}
                <Circle class="w-4 h-4" />
              {/if}
            {:else}
              {index + 1}
            {/if}
          </div>

          <!-- Step label -->
          {#if showStepLabels}
            <div class="ml-3">
              <div class={`text-sm font-medium ${
                step.completed || step.current ? 'text-gray-900' : 'text-gray-500'
              }`}>
                {step.label}
              </div>
              {#if step.description}
                <div class="text-xs text-gray-500">{step.description}</div>
              {/if}
            </div>
          {/if}

          <!-- Connector line -->
          {#if connectSteps && index < steps.length - 1}
            <div
              class="flex-1 h-0.5 mx-4"
              style={`background-color: ${step.completed ? colorClasses[color] : connectorColor};`}
            />
          {/if}
        </div>
      {/each}
    </div>

    <!-- Progress bar for stepped progress -->
    <div class="mt-4">
      <div
        role="progressbar"
        aria-valuenow={displayValue}
        aria-valuemin={min}
        aria-valuemax={max}
        class={progressClasses}
      >
        <div
          class={`progress-bar ${colorClasses[color]}`}
          style={`width: ${state.animatedValue}%;`}
        />
      </div>
    </div>
  </div>
{/if}