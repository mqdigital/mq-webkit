# ThemeProvider Component

A comprehensive theme management system that provides theming capabilities with support for multiple themes, dark mode, system synchronization, and persistence.

## Features

- **Multiple Themes**: Support for unlimited custom themes
- **Dark Mode**: Built-in dark mode with system synchronization
- **Theme Persistence**: Automatic saving and loading of theme preferences
- **CSS Variables**: Dynamic CSS variable injection
- **Theme Variants**: Support for light, dark, compact, and high-contrast variants
- **Transitions**: Smooth theme transitions
- **Customization**: Full control over colors, typography, spacing, and more
- **Accessibility**: Proper ARIA attributes and keyboard navigation
- **Developer Tools**: Theme export/import capabilities

## Usage

### Basic Usage

```svelte
<script>
  import { ThemeProvider } from '$components'
  import { themes } from './themes'

  let currentTheme = themes[0]
</script>

<ThemeProvider
  theme={currentTheme}
  themes={themes}
  persistTheme={true}
  on:themeChange={(event) => currentTheme = event.detail}
>
  <div class="min-h-screen bg-background text-text-primary">
    <h1>Hello World</h1>
    <p>This content will be themed!</p>
  </div>
</ThemeProvider>
```

### With Theme Switcher

```svelte
<script>
  import { ThemeProvider } from '$components'
  import { themes } from './themes'
  import { Button } from '$components'

  let currentTheme = themes[0]
  let isDarkMode = false

  function handleThemeChange(newTheme) {
    currentTheme = newTheme
  }

  function toggleDarkMode() {
    isDarkMode = !isDarkMode
  }
</script>

<ThemeProvider
  theme={currentTheme}
  themes={themes}
  persistTheme={true}
  syncWithSystem={true}
  on:themeChange={handleThemeChange}
>
  <div class="min-h-screen bg-background text-text-primary p-8">
    <header class="flex justify-between items-center mb-8">
      <h1 class="text-2xl font-bold">Themed Application</h1>
      <div class="flex gap-2">
        <Button onclick={toggleDarkMode}>
          {isDarkMode ? '☀️' : '🌙'} Toggle Dark Mode
        </Button>
        <select
          bind:value={currentTheme}
          onchange={(e) => handleThemeChange(themes.find(t => t.name === e.target.value))}
          class="bg-surface text-text-primary border rounded px-3 py-1"
        >
          {#each themes as theme}
            <option value={theme.name}>{theme.displayName}</option>
          {/each}
        </select>
      </div>
    </header>

    <main>
      <!-- Your content here -->
    </main>
  </div>
</ThemeProvider>
```

### Custom Theme Definition

```javascript
// themes.js
export const themes = [
  {
    name: 'light',
    displayName: 'Light Theme',
    isDark: false,
    colors: {
      primary: {
        main: '#3b82f6',
        light: '#60a5fa',
        dark: '#2563eb',
        contrast: '#ffffff'
      },
      secondary: {
        main: '#6b7280',
        light: '#9ca3af',
        dark: '#4b5563',
        contrast: '#ffffff'
      },
      background: {
        primary: '#ffffff',
        secondary: '#f3f4f6',
        card: '#ffffff',
        paper: '#ffffff'
      },
      text: {
        primary: '#111827',
        secondary: '#6b7280',
        tertiary: '#9ca3af'
      }
    },
    typography: {
      fontFamily: {
        primary: 'Inter, system-ui, sans-serif',
        secondary: 'Space Grotesk, sans-serif',
        monospace: 'JetBrains Mono, monospace'
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem'
      }
    },
    spacing: {
      scale: {
        '0': '0',
        '1': '0.25rem',
        '2': '0.5rem',
        '4': '1rem',
        '8': '2rem'
      }
    }
  },
  {
    name: 'dark',
    displayName: 'Dark Theme',
    isDark: true,
    colors: {
      primary: {
        main: '#60a5fa',
        light: '#93bbfc',
        dark: '#3b82f6',
        contrast: '#111827'
      },
      secondary: {
        main: '#9ca3af',
        light: '#d1d5db',
        dark: '#6b7280',
        contrast: '#111827'
      },
      background: {
        primary: '#111827',
        secondary: '#1f2937',
        card: '#1f2937',
        paper: '#111827'
      },
      text: {
        primary: '#f9fafb',
        secondary: '#d1d5db',
        tertiary: '#9ca3af'
      }
    },
    // ... other theme properties
  }
]
```

### Theme Variants

```svelte
<script>
  import { ThemeProvider } from '$components'
  import { themes } from './themes'

  let currentTheme = themes[0]
  let variant = 'light'
</script>

<ThemeProvider
  theme={currentTheme}
  themes={themes}
  enableVariants={true}
  variant={variant}
  on:variantChange={(e) => variant = e.detail}
>
  <div class="min-h-screen">
    <!-- Content with variant-specific styling -->
  </div>
</ThemeProvider>
```

### Context API Usage

```svelte
<script>
  import { getContext } from 'svelte'
  import { Button } from '$components'

  const { theme, setTheme, isDarkMode, toggleDarkMode } = getContext('theme')

  function handleThemeSelect(themeName) {
    setTheme(themeName)
  }
</script>

<div class="theme-controls">
  <Button onclick={toggleDarkMode}>
    {isDarkMode ? 'Switch to Light' : 'Switch to Dark'}
  </Button>

  <div class="theme-selector">
    {#each theme.themes as themeOption}
      <button
        class="theme-option"
        class:active={theme.name === themeOption.name}
        onclick={() => handleThemeSelect(themeOption.name)}
      >
        {themeOption.displayName}
      </button>
    {/each}
  </div>
</div>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `theme` | `Theme` | `required` | Current active theme |
| `themes` | `Theme[]` | `[]` | Available themes |
| `persistTheme` | `boolean` | `true` | Whether to persist theme preference |
| `storageKey` | `string` | `'app-theme'` | Storage key for persistence |
| `defaultTheme` | `Theme` | `undefined` | Default theme fallback |
| `syncWithSystem` | `boolean` | `true` | Whether to sync with system preference |
| `onThemeChange` | `(theme: Theme) => void` | `undefined` | Theme change callback |
| `className` | `string` | `''` | Additional CSS classes |
| `enableTransitions` | `boolean` | `true` | Whether to enable smooth transitions |
| `applyToRoot` | `boolean` | `true` | Whether to apply theme to document root |
| `themeResolver` | `ThemeResolver` | `undefined` | Custom theme resolver |
| `enableVariants` | `boolean` | `true` | Whether to enable theme variants |
| `variant` | `ThemeVariant` | `'light'` | Active theme variant |
| `enableDarkMode` | `boolean` | `true` | Whether to enable dark mode detection |
| `darkModeDetection` | `DarkModeDetection` | `undefined` | Custom dark mode detection |

## Theme Structure

```typescript
interface Theme {
  name: string
  displayName: string
  colors: ThemeColors
  typography: ThemeTypography
  spacing: ThemeSpacing
  breakpoints: ThemeBreakpoints
  borderRadius: ThemeBorderRadius
  shadows: ThemeShadows
  transitions: ThemeTransitions
  zIndex: ThemeZIndex
  customVariables?: Record<string, string>
  isDark?: boolean
  description?: string
  author?: string
  version?: string
  preview?: string
  tags?: string[]
}
```

## Context API

The ThemeProvider exposes a context with the following properties:

```typescript
interface ThemeContext {
  theme: Theme
  setTheme: (theme: Theme | string) => void
  themes: Theme[]
  isDarkMode: boolean
  toggleDarkMode: () => void
  setVariant: (variant: ThemeVariant) => void
  variant: ThemeVariant
  getVariable: (name: string) => string
  setVariable: (name: string, value: string) => void
  resetTheme: () => void
  exportTheme: () => string
  importTheme: (themeData: string) => void
}
```

## Events

- `themeChange`: Fired when the theme changes
- `variantChange`: Fired when the theme variant changes
- `darkModeChange`: Fired when dark mode toggles

## Methods

### setTheme(theme: Theme | string)
Sets the current theme.

### toggleDarkMode()
Toggles dark mode on/off.

### setVariant(variant: ThemeVariant)
Sets the theme variant.

### getVariable(name: string): string
Gets a CSS variable value.

### setVariable(name: string, value: string)
Sets a custom CSS variable.

### resetTheme()
Resets to the default theme.

### exportTheme(): string
Exports the current theme configuration.

### importTheme(themeData: string)
Imports a theme configuration.

## Examples

### Theme-aware Components

```svelte
<script>
  import { getContext } from 'svelte'

  const { theme } = getContext('theme')
</script>

<div
  class="card"
  style="background-color: {theme.colors.background.card}; color: {theme.colors.text.primary};"
>
  <h2 style="color: {theme.colors.primary.main};">Card Title</h2>
  <p style="color: {theme.colors.text.secondary};">Card content</p>
</div>
```

### Dynamic Theme Loading

```svelte
<script>
  import { ThemeProvider } from '$components'
  import { onMount } from 'svelte'

  let themes = []
  let currentTheme = null

  onMount(async () => {
    // Load themes from API
    const response = await fetch('/api/themes')
    themes = await response.json()
    currentTheme = themes[0]
  })
</script>

{#if currentTheme}
  <ThemeProvider
    theme={currentTheme}
    themes={themes}
    persistTheme={true}
  >
    <App />
  </ThemeProvider>
{/if}
```

### Theme Editor

```svelte
<script>
  import { getContext } from 'svelte'
  import { Button } from '$components'

  const { theme, setVariable, exportTheme, importTheme } = getContext('theme')

  function handleColorChange(colorName, value) {
    setVariable(`color-${colorName}`, value)
  }

  function handleExport() {
    const themeData = exportTheme()
    navigator.clipboard.writeText(themeData)
  }

  function handleImport(event) {
    const file = event.target.files[0]
    const reader = new FileReader()
    reader.onload = (e) => importTheme(e.target.result)
    reader.readAsText(file)
  }
</script>

<div class="theme-editor">
  <div class="color-controls">
    <label>
      Primary Color:
      <input
        type="color"
        bind:value={theme.colors.primary.main}
        on:input={(e) => handleColorChange('primary', e.target.value)}
      />
    </label>

    <label>
      Secondary Color:
      <input
        type="color"
        bind:value={theme.colors.secondary.main}
        on:input={(e) => handleColorChange('secondary', e.target.value)}
      />
    </label>
  </div>

  <div class="theme-actions">
    <Button onclick={handleExport}>Export Theme</Button>
    <label class="button">
      Import Theme
      <input type="file" accept=".json" onchange={handleImport} hidden />
    </label>
  </div>
</div>
```

## Accessibility

- Full ARIA attribute support
- Keyboard navigation
- Screen reader compatibility
- Proper color contrast
- Focus management
- Reduced motion support

## CSS Variables

The ThemeProvider automatically generates CSS variables based on the theme configuration:

```css
:root {
  /* Colors */
  --color-primary-main: #3b82f6;
  --color-primary-light: #60a5fa;
  --color-primary-dark: #2563eb;
  --color-primary-contrast: #ffffff;

  --color-text-primary: #111827;
  --color-text-secondary: #6b7280;

  --color-background-primary: #ffffff;
  --color-background-secondary: #f3f4f6;

  /* Typography */
  --font-family-primary: Inter, system-ui, sans-serif;
  --font-size-base: 1rem;
  --font-weight-normal: 400;

  /* Spacing */
  --spacing-1: 0.25rem;
  --spacing-2: 0.5rem;
  --spacing-4: 1rem;

  /* Transitions */
  --transition-duration-normal: 200ms;
  --transition-easing-ease: cubic-bezier(0.4, 0, 0.2, 1);
}
```

These variables can be used in your CSS:

```css
.my-component {
  background-color: var(--color-background-primary);
  color: var(--color-text-primary);
  padding: var(--spacing-4);
  transition: all var(--transition-duration-normal) var(--transition-easing-ease);
}
```