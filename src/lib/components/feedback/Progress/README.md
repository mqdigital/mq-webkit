# Progress Component

A versatile progress component with linear and circular variants, supporting multiple styles, animations, and accessibility features.

## Features

- **Multiple Types**: Linear and circular progress bars
- **Variants**: Default, outline, and ghost styles
- **Sizes**: xs, sm, md, lg, xl
- **Colors**: primary, secondary, accent, success, warning, error, info
- **Animations**: Smooth progress animations
- **Indeterminate**: Loading state support
- **Accessibility**: Full ARIA support
- **Customizable**: Labels, percentages, and styling
- **Stepped**: Multi-step progress support
- **Daisy UI Integration**: Seamless theme support

## Usage

### Basic Linear Progress

```svelte
<script>
  import { Progress } from '$components'
</script>

<!-- Basic progress -->
<Progress value={65} />

<!-- With label -->
<Progress value={65} label="Loading..." showLabel={true} />

<!-- With percentage -->
<Progress value={65} showPercentage={true} />

<!-- Animated -->
<Progress value={65} animated={true} />

<!-- Indeterminate -->
<Progress indeterminate={true} />
```

### Circular Progress

```svelte
<!-- Circular progress -->
<Progress value={65} circular={true} circleSize={120} />

<!-- Large circular progress -->
<Progress value={65} circular={true} circleSize={200} showPercentage={true} />

<!-- With custom stroke -->
<Progress value={65} circular={true} strokeWidth={8} />
```

### Styled Progress

```svelte
<!-- Different colors -->
<Progress value={65} color="success" />
<Progress value={65} color="warning" />
<Progress value={65} color="error" />

<!-- Different sizes -->
<Progress value={65} size="xs" />
<Progress value={65} size="lg" />

<!-- Different variants -->
<Progress value={65} variant="outline" />
<Progress value={65} variant="ghost" />

<!-- Striped -->
<Progress value={65} striped={true} />
```

### Stepped Progress

```svelte
<script>
  const steps = [
    { value: 25, label: 'Step 1', completed: true },
    { value: 50, label: 'Step 2', completed: true },
    { value: 75, label: 'Step 3', current: true },
    { value: 100, label: 'Step 4' }
  ]
</script>

<Progress value={75} steps={steps} />
```

## Props

### ProgressProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `number` | `0` | Current progress value (0-100) |
| `type` | `ProgressType` | `'linear'` | Progress bar type |
| `size` | `ProgressSize` | `'md'` | Progress bar size |
| `showPercentage` | `boolean` | `false` | Whether to show percentage |
| `animated` | `boolean` | `false` | Whether to animate the progress |
| `indeterminate` | `boolean` | `false` | Whether progress is indeterminate |
| `color` | `ProgressColor` | `'primary'` | Progress bar color |
| `variant` | `ProgressVariant` | `'default'` | Progress bar variant |
| `className` | `string` | `''` | Additional CSS classes |
| `label` | `string` | `''` | Custom label |
| `showLabel` | `boolean` | `false` | Whether to show label |
| `thickness` | `ProgressThickness` | `'normal'` | Progress bar thickness |
| `striped` | `boolean` | `false` | Whether to be striped |
| `min` | `number` | `0` | Custom minimum value |
| `max` | `number` | `100` | Custom maximum value |
| `circular` | `boolean` | `false` | Whether to be circular |
| `circleSize` | `number` | `120` | Circle size in pixels |
| `strokeWidth` | `number` | `8` | Stroke width in pixels |

### CircularProgressProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `number` | `120` | Circle size in pixels |
| `strokeWidth` | `number` | `8` | Stroke width in pixels |
| `showTrack` | `boolean` | `true` | Whether to show track |
| `trackColor` | `string` | `'#e5e7eb'` | Track color |
| `clockwise` | `boolean` | `true` | Whether to be clockwise |
| `startAngle` | `number` | `-90` | Starting angle in degrees |

### SteppedProgressProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `steps` | `ProgressStep[]` | `[]` | Progress steps |
| `connectSteps` | `boolean` | `true` | Whether to connect steps |
| `connectorColor` | `string` | `'#d1d5db'` | Step connector color |
| `showStepIcons` | `boolean` | `true` | Whether to show step icons |
| `showStepLabels` | `boolean` | `true` | Whether to show step labels |
| `clickableSteps` | `boolean` | `false` | Whether steps are clickable |

## Types

```typescript
export type ProgressType = 'linear' | 'circular'
export type ProgressSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type ProgressColor = 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'info'
export type ProgressVariant = 'default' | 'outline' | 'ghost'
export type ProgressThickness = 'thin' | 'normal' | 'thick'
```

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Full ARIA attribute support
- Keyboard navigation
- Screen reader compatibility
- Focus management
- Semantic HTML structure

## Examples

### File Upload Progress

```svelte
<script>
  let uploadProgress = 0

  function simulateUpload() {
    const interval = setInterval(() => {
      uploadProgress += 5
      if (uploadProgress >= 100) {
        clearInterval(interval)
      }
    }, 200)
  }
</script>

<button on:click={simulateUpload}>Start Upload</button>
<Progress
  value={uploadProgress}
  animated={true}
  showPercentage={true}
  label="Uploading file..."
/>
```

### Multi-step Form

```svelte
<script>
  let currentStep = 1
  const totalSteps = 4

  const steps = [
    { label: 'Personal Info', completed: currentStep > 1 },
    { label: 'Address', completed: currentStep > 2 },
    { label: 'Payment', completed: currentStep > 3 },
    { label: 'Review', completed: false }
  ]
</script>

<Progress
  value={(currentStep / totalSteps) * 100}
  steps={steps}
  clickableSteps={true}
/>
```

### Loading Indicator

```svelte
<Progress
  indeterminate={true}
  color="primary"
  size="sm"
  label="Loading..."
/>
```

### Success/Error States

```svelte
<!-- Success -->
<Progress
  value={100}
  color="success"
  showPercentage={true}
/>

<!-- Error -->
<Progress
  value={65}
  color="error"
  striped={true}
  label="Processing failed"
/>