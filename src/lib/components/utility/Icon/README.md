# Icon Component

A comprehensive icon component that supports multiple icon libraries, custom SVG icons, animations, and accessibility features.

## Features

- **Multiple Icon Libraries**: Support for Lucide, custom SVGs, and icon sprites
- **Flexible Sizing**: Predefined sizes (xs-6xl) or custom pixel sizes
- **Variants**: Solid, outline, duotone, and ghost variants
- **Animations**: Pulse, bounce, spin, ping, fade animations
- **Styling**: Colors, rotation, flip, weight, and opacity
- **Accessibility**: ARIA labels, screen reader support
- **Interactive**: Clickable icons with hover states
- **Tooltips**: Built-in tooltip support
- **Badges**: Icon badges and indicators
- **Groups**: Icon grouping with layouts
- **Custom Icons**: Support for custom SVG paths

## Usage

### Basic Icons

```svelte
<script>
  import { Icon } from '$components'
  import { Home, User, Settings, Heart } from 'lucide-svelte'
</script>

<!-- Using Lucide icons -->
<Icon icon={Home} />
<Icon icon={User} size="lg" color="primary" />
<Icon icon={Settings} variant="outline" />

<!-- Custom SVG path -->
<Icon
  icon="M12 2L2 7L12 12L22 7L12 2Z"
  path="M12 2L2 7L12 12L22 7L12 2Z"
  size="md"
/>
```

### Sizing and Colors

```svelte
<!-- Size variants -->
<Icon icon={Home} size="xs" />
<Icon icon={Home} size="sm" />
<Icon icon={Home} size="md" />
<Icon icon={Home} size="lg" />
<Icon icon={Home} size="xl" />

<!-- Custom pixel size -->
<Icon icon={Home} size={32} />

<!-- Colors -->
<Icon icon={Heart} color="red-500" />
<Icon icon={Heart} color="primary" />
<Icon icon={Heart} color="#ff0000" />
```

### Variants and Weights

```svelte
<!-- Variants -->
<Icon icon={Home} variant="solid" />
<Icon icon={Home} variant="outline" />
<Icon icon={Home} variant="duotone" />
<Icon icon={Home} variant="ghost" />

<!-- Weights -->
<Icon icon={Home} weight="thin" />
<Icon icon={Home} weight="light" />
<Icon icon={Home} weight="regular" />
<Icon icon={Home} weight="bold" />
```

### Animations

```svelte
<!-- Spin animation -->
<Icon icon={Settings} spin={true} />
<Icon icon={Settings} spin={true} spinDirection="counterclockwise" />

<!-- Custom animations -->
<Icon icon={Heart} animation="pulse" />
<Icon icon={Heart} animation="bounce" />
<Icon icon={Heart} animation="ping" />
<Icon icon={Heart} animation="fade" />

<!-- Rotation and flip -->
<Icon icon={Refresh} rotation={180} />
<Icon icon={Arrow} flip="horizontal" />
```

### Interactive Icons

```svelte
<!-- Clickable icons -->
<Icon icon={Heart} clickable={true} on:click={handleLike} />

<!-- Disabled state -->
<Icon icon={Heart} disabled={true} />

<!-- With tooltip -->
<Icon icon={Info} tooltip="Help information" />

<!-- Hover effects -->
<Icon icon={Heart} color="gray-500" hoverColor="red-500" />
```

### Icon Badges

```svelte
<!-- Notification badge -->
<Icon icon={Bell} badge={3} />

<!-- Badge variants -->
<Icon icon={Mail} badge={12} badgeVariant="solid" />

<!-- Badge positions -->
<Icon icon={User} badge="!" badgePosition="top-right" />

<!-- Dot indicator -->
<Icon icon={Status} dot={true} badgeColor="success" />
```

### Icon Groups

```svelte
<script>
  const socialIcons = [
    { icon: Facebook, color: 'blue-600' },
    { icon: Twitter, color: 'blue-400' },
    { icon: Instagram, color: 'pink-600' }
  ]
</script>

<!-- Horizontal group -->
<Icon icons={socialIcons} layout="horizontal" spacing="md" />

<!-- Grid layout -->
<Icon icons={socialIcons} layout="grid" spacing="lg" />
```

## Props

### IconProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | `string \| any` | `required` | Icon name or component |
| `size` | `IconSize` | `'md'` | Icon size |
| `color` | `string` | `'currentColor'` | Icon color |
| `variant` | `IconVariant` | `'solid'` | Icon variant |
| `clickable` | `boolean` | `false` | Whether icon is clickable |
| `disabled` | `boolean` | `false` | Whether icon is disabled |
| `tooltip` | `string` | `undefined` | Tooltip text |
| `tooltipPosition` | `TooltipPosition` | `'top'` | Tooltip position |
| `className` | `string` | `''` | Additional CSS classes |
| `rotation` | `IconRotation` | `0` | Icon rotation degrees |
| `animated` | `boolean` | `false` | Whether to animate icon |
| `animation` | `IconAnimation` | `'none'` | Animation type |
| `weight` | `IconWeight` | `'regular'` | Icon weight |
| `flip` | `IconFlip` | `undefined` | Icon flip direction |
| `opacity` | `number` | `1` | Icon opacity |
| `path` | `string` | `undefined` | Custom SVG path |
| `viewBox` | `string` | `'0 0 24 24'` | SVG viewBox |
| `spin` | `boolean` | `false` | Whether icon is spinning |
| `spinDirection` | `SpinDirection` | `'clockwise'` | Spin direction |
| `spinSpeed` | `SpinSpeed` | `'normal'` | Spin speed |
| `label` | `string` | `undefined` | Accessibility label |
| `decorative` | `boolean` | `false` | Whether icon is decorative |
| `role` | `string` | `'img'` | Icon button role |
| `onClick` | `() => void` | `undefined` | Custom click handler |

### IconBadgeProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `badge` | `string \| number` | `required` | Badge content |
| `badgePosition` | `BadgePosition` | `'top-right'` | Badge position |
| `badgeColor` | `string` | `'red-500'` | Badge color |
| `badgeVariant` | `BadgeVariant` | `'solid'` | Badge variant |
| `dot` | `boolean` | `false` | Whether to show badge dot |
| `badgeMax` | `number` | `99` | Badge max value |

### IconGroupProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icons` | `array` | `required` | Icons to group |
| `layout` | `IconGroupLayout` | `'horizontal'` | Group layout |
| `spacing` | `IconGroupSpacing` | `'md'` | Group spacing |
| `clickable` | `boolean` | `false` | Whether group is clickable |
| `alignment` | `IconGroupAlignment` | `'center'` | Group alignment |

## Types

```typescript
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | number
export type IconVariant = 'solid' | 'outline' | 'duotone' | 'ghost'
export type IconAnimation = 'pulse' | 'bounce' | 'spin' | 'ping' | 'fade' | 'none'
export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right'
export type BadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
```

## Accessibility

- Full ARIA attribute support
- Screen reader compatibility
- Keyboard navigation
- Focus management
- Semantic HTML structure

## Examples

### Social Media Icons

```svelte
<script>
  import { Icon } from '$components'
  import { Facebook, Twitter, Instagram, Github } from 'lucide-svelte'

  const socialIcons = [
    { icon: Facebook, color: '#1877f2', size: 'lg' },
    { icon: Twitter, color: '#1da1f2', size: 'lg' },
    { icon: Instagram, color: '#e4405f', size: 'lg' },
    { icon: Github, color: '#333', size: 'lg' }
  ]

  function handleSocialClick(platform) {
    console.log(`Clicked ${platform}`)
  }
</script>

<div class="flex gap-4">
  {#each socialIcons as social}
    <Icon
      icon={social.icon}
      size={social.size}
      color={social.color}
      clickable={true}
      on:click={() => handleSocialClick(social.icon.name)}
      tooltip={social.icon.name}
    />
  {/each}
</div>
```

### Loading States

```svelte
<script>
  import { Icon } from '$components'
  import { Loader, Check, X } from 'lucide-svelte'

  let loadingState = 'loading' // loading, success, error
</script>

<div class="flex items-center gap-2">
  {#if loadingState === 'loading'}
    <Icon icon={Loader} spin={true} color="blue-500" />
    <span>Loading...</span>
  {:else if loadingState === 'success'}
    <Icon icon={Check} color="green-500" />
    <span>Success!</span>
  {:else if loadingState === 'error'}
    <Icon icon={X} color="red-500" />
    <span>Error occurred</span>
  {/if}
</div>
```

### Rating System

```svelte
<script>
  import { Icon } from '$components'
  import { Star } from 'lucide-svelte'

  let rating = 3
  const maxRating = 5

  function setRating(value) {
    rating = value
  }
</script>

<div class="flex gap-1">
  {#each Array(maxRating) as _, i}
    <Icon
      icon={Star}
      size="lg"
      color={i < rating ? 'yellow-500' : 'gray-300'}
      clickable={true}
      on:click={() => setRating(i + 1)}
      hoverColor="yellow-500"
      tooltip={`${i + 1} star${i === 0 ? '' : 's'}`}
    />
  {/each}
</div>
```

### Custom Brand Icons

```svelte
<script>
  import { Icon } from '$components'

  const brandIcons = {
    apple: "M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.12-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01z",
    windows: "M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"
  }
</script>

<div class="flex gap-4">
  <Icon
    icon="Apple"
    path={brandIcons.apple}
    size="xl"
    color="black"
  />
  <Icon
    icon="Windows"
    path={brandIcons.windows}
    size="xl"
    color="#0078d4"
  />
</div>
```