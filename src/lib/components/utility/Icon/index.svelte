<script lang="ts">
  import { createEventDispatcher } from 'svelte'
  import { cn } from '$utils/class-names'
  import type {
    IconProps,
    IconState,
    IconSize,
    IconVariant,
    TooltipPosition,
    IconRotation,
    IconAnimation,
    IconWeight,
    IconFlip,
    SpinDirection,
    SpinSpeed
  } from './types'

  // Props
  export let icon: string | any
  export let size: IconSize = 'md'
  export let color: string = 'currentColor'
  export let variant: IconVariant = 'solid'
  export let clickable: boolean = false
  export let disabled: boolean = false
  export let tooltip: string = ''
  export let tooltipPosition: TooltipPosition = 'top'
  export let className: string = ''
  export let rotation: IconRotation = 0
  export let animated: boolean = false
  export let animation: IconAnimation = 'none'
  export let weight: IconWeight = 'regular'
  export let flip: IconFlip | undefined = undefined
  export let opacity: number = 1
  export let path: string = ''
  export let viewBox: string = '0 0 24 24'
  export let spin: boolean = false
  export let spinDirection: SpinDirection = 'clockwise'
  export let spinSpeed: SpinSpeed = 'normal'
  export let label: string = ''
  export let decorative: boolean = false
  export let role: string = 'img'

  // Events
  const dispatch = createEventDispatcher<{
    click: MouseEvent
    mouseenter: MouseEvent
    mouseleave: MouseEvent
    focus: FocusEvent
    blur: FocusEvent
  }>()

  // State
  let state: IconState = {
    isHovered: false,
    isFocused: false,
    isActive: false,
    isAnimating: false
  }

  let showTooltip: boolean = false

  // Size mapping (in pixels)
  const sizePixels: Record<IconSize, number> = {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 28,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 56,
    '6xl': 64
  }

  // Animation classes
  const animationClasses: Record<IconAnimation, string> = {
    none: '',
    pulse: 'animate-pulse',
    bounce: 'animate-bounce',
    spin: 'animate-spin',
    ping: 'animate-ping',
    fade: 'animate-fade'
  }

  // Spin speed classes
  const spinSpeedClasses: Record<SpinSpeed, string> = {
    slow: 'animate-spin-slow',
    normal: 'animate-spin',
    fast: 'animate-spin-fast'
  }

  // Weight classes
  const weightClasses: Record<IconWeight, string> = {
    thin: 'font-thin',
    light: 'font-light',
    regular: 'font-normal',
    bold: 'font-bold',
    fill: 'fill-current',
    duotone: 'opacity-80'
  }

  // Flip transforms
  const flipTransforms: Record<IconFlip, string> = {
    horizontal: 'scaleX(-1)',
    vertical: 'scaleY(-1)',
    both: 'scale(-1)'
  }

  // Tooltip position classes
  const tooltipPositionClasses: Record<TooltipPosition, string> = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2'
  }

  // Calculate icon size
  $: iconSize = typeof size === 'number' ? size : sizePixels[size]

  // Calculate transform
  $: transform = [
    rotation !== 0 ? `rotate(${rotation}deg)` : '',
    flip ? flipTransforms[flip] : ''
  ].filter(Boolean).join(' ')

  // Calculate animation class
  $: animationClass = spin
    ? spinSpeedClasses[spinSpeed] + (spinDirection === 'counterclockwise' ? ' direction-reverse' : '')
    : animated && animation !== 'none'
    ? animationClasses[animation]
    : ''

  // Combined classes
  $: iconClasses = cn(
    'inline-flex items-center justify-center',
    weightClasses[weight],
    clickable && 'cursor-pointer transition-colors duration-200',
    disabled && 'opacity-50 cursor-not-allowed',
    !disabled && clickable && 'hover:scale-105 active:scale-95',
    animationClass,
    className
  )

  // Calculate icon style
  $: iconStyle = `
    width: ${iconSize}px;
    height: ${iconSize}px;
    color: ${color};
    opacity: ${opacity};
    ${transform ? `transform: ${transform};` : ''}
  `

  // Event handlers
  function handleClick(event: MouseEvent) {
    if (disabled || !clickable) return

    dispatch('click', event)
  }

  function handleMouseEnter(event: MouseEvent) {
    if (disabled) return

    state.isHovered = true
    showTooltip = true
    dispatch('mouseenter', event)
  }

  function handleMouseLeave(event: MouseEvent) {
    if (disabled) return

    state.isHovered = false
    showTooltip = false
    dispatch('mouseleave', event)
  }

  function handleFocus(event: FocusEvent) {
    if (disabled) return

    state.isFocused = true
    showTooltip = true
    dispatch('focus', event)
  }

  function handleBlur(event: FocusEvent) {
    if (disabled) return

    state.isFocused = false
    showTooltip = false
    dispatch('blur', event)
  }

  // Check if icon is a string (custom path) or component
  $: isStringIcon = typeof icon === 'string'
  $: isComponentIcon = !isStringIcon && typeof icon === 'object'

  // ARIA attributes
  $: ariaAttributes = {
    'aria-label': label || (decorative ? undefined : tooltip),
    'aria-hidden': decorative || (!label && !tooltip),
    'aria-disabled': disabled,
    role: clickable && !disabled ? 'button' : role,
    tabindex: clickable && !disabled ? 0 : undefined
  }
</script>

<!-- Icon container -->
<div
  class={iconClasses}
  style={iconStyle}
  on:click={handleClick}
  on:mouseenter={handleMouseEnter}
  on:mouseleave={handleMouseLeave}
  on:focus={handleFocus}
  on:blur={handleBlur}
  {...ariaAttributes}
>
  <!-- Custom SVG path -->
  {#if isStringIcon && path}
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="w-full h-full"
    >
      <path d={path} />
    </svg>
  {:else if isStringIcon}
    <!-- Fallback for string icon without path -->
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="w-full h-full"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  {:else if isComponentIcon}
    <!-- Svelte component icon -->
    <svelte:component
      this={icon}
      {size}
      {color}
      class="w-full h-full"
    />
  {:else}
    <!-- Invalid icon fallback -->
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="w-full h-full"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </svg>
  {/if}

  <!-- Tooltip -->
  {#if tooltip && showTooltip && !disabled}
    <div
      class="absolute z-50 px-2 py-1 text-xs text-white bg-gray-900 rounded-md shadow-lg whitespace-nowrap"
      class:tooltip-top={tooltipPosition === 'top'}
      class:tooltip-bottom={tooltipPosition === 'bottom'}
      class:tooltip-left={tooltipPosition === 'left'}
      class:tooltip-right={tooltipPosition === 'right'}
      style={tooltipPositionClasses[tooltipPosition]}
    >
      {tooltip}
      <div class="absolute w-2 h-2 bg-gray-900 transform rotate-45">
        {#if tooltipPosition === 'top'}
          <div class="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-gray-900" />
        {:else if tooltipPosition === 'bottom'}
          <div class="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900" />
        {:else if tooltipPosition === 'left'}
          <div class="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900" />
        {:else if tooltipPosition === 'right'}
          <div class="absolute left-0 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900" />
        {/if}
      </div>
    </div>
  {/if}

  <!-- Slot for custom content -->
  <slot />
</div>

<style>
  @keyframes spin-slow {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-fast {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin-slow {
    animation: spin-slow 3s linear infinite;
  }

  .animate-spin-fast {
    animation: spin-fast 0.5s linear infinite;
  }

  .direction-reverse {
    animation-direction: reverse;
  }

  .tooltip-top::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -4px;
    border-width: 4px;
    border-style: solid;
    border-color: #111827 transparent transparent transparent;
  }

  .tooltip-bottom::after {
    content: '';
    position: absolute;
    bottom: 100%;
    left: 50%;
    margin-left: -4px;
    border-width: 4px;
    border-style: solid;
    border-color: transparent transparent #111827 transparent;
  }

  .tooltip-left::after {
    content: '';
    position: absolute;
    left: 100%;
    top: 50%;
    margin-top: -4px;
    border-width: 4px;
    border-style: solid;
    border-color: transparent transparent transparent #111827;
  }

  .tooltip-right::after {
    content: '';
    position: absolute;
    right: 100%;
    top: 50%;
    margin-top: -4px;
    border-width: 4px;
    border-style: solid;
    border-color: transparent #111827 transparent transparent;
  }
</style>