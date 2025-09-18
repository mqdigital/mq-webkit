<script lang="ts">
  import { onMount, setContext, createEventDispatcher } from 'svelte'
  import { writable, derived } from 'svelte/store'
  import { cubicInOut } from 'svelte/easing'
  import { tweened } from 'svelte/motion'
  import { cn } from '$utils/class-names'
  import type {
    ThemeProviderProps,
    Theme,
    ThemeProviderState,
    ThemeVariant,
    ThemeMode,
    ThemeContext,
    ThemeResolver,
    DarkModeDetection
  } from './types'

  // Props
  export let theme: Theme
  export let themes: Theme[] = []
  export let persistTheme: boolean = true
  export let storageKey: string = 'app-theme'
  export let defaultTheme: Theme | undefined = undefined
  export let syncWithSystem: boolean = true
  export let className: string = ''
  export let enableTransitions: boolean = true
  export let applyToRoot: boolean = true
  export let themeResolver: ThemeResolver | undefined = undefined
  export let enableVariants: boolean = true
  export let variant: ThemeVariant = 'light'
  export let enableDarkMode: boolean = true
  export let darkModeDetection: DarkModeDetection | undefined = undefined

  // Events
  const dispatch = createEventDispatcher<{
    themeChange: Theme
    variantChange: ThemeVariant
    darkModeChange: boolean
  }>()

  // State
  let state: ThemeProviderState = {
    currentTheme: theme,
    availableThemes: themes,
    systemPreference: 'light',
    isDarkMode: false,
    isTransitioning: false,
    variant: variant,
    customVariables: {}
  }

  // Stores
  const themeStore = writable<Theme>(theme)
  const variantStore = writable<ThemeVariant>(variant)
  const darkModeStore = writable<boolean>(false)

  // Derived stores
  const isDarkMode = derived(
    [themeStore, variantStore, darkModeStore],
    ([$theme, $variant, $darkMode]) => {
      if ($variant === 'dark') return true
      if ($variant === 'light') return false
      return $theme.isDark || $darkMode
    }
  )

  // Tweened transition
  const transitionProgress = tweened(0, {
    duration: enableTransitions ? 300 : 0,
    easing: cubicInOut
  })

  // Default theme resolver
  const defaultThemeResolver: ThemeResolver = {
    resolveTheme: (name: string) => {
      return themes.find(t => t.name === name) || themes[0] || theme
    },
    resolveVariables: (theme: Theme) => {
      return generateCSSVariables(theme)
    },
    validateTheme: (theme: Theme) => {
      return !!theme.name && !!theme.colors
    }
  }

  // Get active resolver
  const activeResolver = themeResolver || defaultThemeResolver

  // Generate CSS variables from theme
  function generateCSSVariables(theme: Theme): Record<string, string> {
    const variables: Record<string, string> = {}

    // Colors
    if (theme.colors) {
      // Primary colors
      if (theme.colors.primary) {
        variables['--color-primary-main'] = theme.colors.primary.main
        variables['--color-primary-light'] = theme.colors.primary.light
        variables['--color-primary-dark'] = theme.colors.primary.dark
        variables['--color-primary-contrast'] = theme.colors.primary.contrast
      }

      // Secondary colors
      if (theme.colors.secondary) {
        variables['--color-secondary-main'] = theme.colors.secondary.main
        variables['--color-secondary-light'] = theme.colors.secondary.light
        variables['--color-secondary-dark'] = theme.colors.secondary.dark
        variables['--color-secondary-contrast'] = theme.colors.secondary.contrast
      }

      // Background colors
      if (theme.colors.background) {
        Object.entries(theme.colors.background).forEach(([key, value]) => {
          variables[`--color-background-${key}`] = value
        })
      }

      // Text colors
      if (theme.colors.text) {
        Object.entries(theme.colors.text).forEach(([key, value]) => {
          variables[`--color-text-${key}`] = value
        })
      }

      // Border colors
      if (theme.colors.border) {
        Object.entries(theme.colors.border).forEach(([key, value]) => {
          variables[`--color-border-${key}`] = value
        })
      }

      // Semantic colors
      if (theme.colors.success) {
        variables['--color-success-main'] = theme.colors.success.main
        variables['--color-success-light'] = theme.colors.success.light
        variables['--color-success-dark'] = theme.colors.success.dark
      }

      if (theme.colors.warning) {
        variables['--color-warning-main'] = theme.colors.warning.main
        variables['--color-warning-light'] = theme.colors.warning.light
        variables['--color-warning-dark'] = theme.colors.warning.dark
      }

      if (theme.colors.error) {
        variables['--color-error-main'] = theme.colors.error.main
        variables['--color-error-light'] = theme.colors.error.light
        variables['--color-error-dark'] = theme.colors.error.dark
      }

      if (theme.colors.info) {
        variables['--color-info-main'] = theme.colors.info.main
        variables['--color-info-light'] = theme.colors.info.light
        variables['--color-info-dark'] = theme.colors.info.dark
      }
    }

    // Typography
    if (theme.typography) {
      if (theme.typography.fontFamily) {
        Object.entries(theme.typography.fontFamily).forEach(([key, value]) => {
          variables[`--font-family-${key}`] = value
        })
      }

      if (theme.typography.fontSize) {
        Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
          variables[`--font-size-${key}`] = value
        })
      }

      if (theme.typography.fontWeight) {
        Object.entries(theme.typography.fontWeight).forEach(([key, value]) => {
          variables[`--font-weight-${key}`] = value.toString()
        })
      }

      if (theme.typography.lineHeight) {
        Object.entries(theme.typography.lineHeight).forEach(([key, value]) => {
          variables[`--line-height-${key}`] = value.toString()
        })
      }

      if (theme.typography.letterSpacing) {
        Object.entries(theme.typography.letterSpacing).forEach(([key, value]) => {
          variables[`--letter-spacing-${key}`] = value
        })
      }
    }

    // Spacing
    if (theme.spacing) {
      if (theme.spacing.scale) {
        Object.entries(theme.spacing.scale).forEach(([key, value]) => {
          variables[`--spacing-${key}`] = value
        })
      }
    }

    // Border radius
    if (theme.borderRadius) {
      Object.entries(theme.borderRadius).forEach(([key, value]) => {
        variables[`--radius-${key}`] = value
      })
    }

    // Shadows
    if (theme.shadows) {
      Object.entries(theme.shadows).forEach(([key, value]) => {
        variables[`--shadow-${key}`] = value
      })
    }

    // Transitions
    if (theme.transitions) {
      if (theme.transitions.duration) {
        Object.entries(theme.transitions.duration).forEach(([key, value]) => {
          variables[`--duration-${key}`] = value
        })
      }

      if (theme.transitions.easing) {
        Object.entries(theme.transitions.easing).forEach(([key, value]) => {
          variables[`--easing-${key}`] = value
        })
      }
    }

    // Z-index
    if (theme.zIndex) {
      Object.entries(theme.zIndex).forEach(([key, value]) => {
        variables[`--z-${key}`] = value.toString()
      })
    }

    // Custom variables
    if (theme.customVariables) {
      Object.entries(theme.customVariables).forEach(([key, value]) => {
        variables[`--${key}`] = value
      })
    }

    return variables
  }

  // Apply theme to DOM
  function applyTheme(theme: Theme, force = false) {
    if (!force && theme === state.currentTheme) return

    state.isTransitioning = true
    transitionProgress.set(0).then(() => {
      // Generate CSS variables
      const variables = generateCSSVariables(theme)
      state.customVariables = { ...variables, ...state.customVariables }

      // Apply variables to root
      if (applyToRoot) {
        const root = document.documentElement
        Object.entries(state.customVariables).forEach(([key, value]) => {
          root.style.setProperty(key, value)
        })
      }

      // Apply theme classes
      if (applyToRoot) {
        const root = document.documentElement
        root.setAttribute('data-theme', theme.name)
        root.setAttribute('data-variant', state.variant)
        root.setAttribute('data-mode', isDarkMode ? 'dark' : 'light')
      }

      // Update state
      state.currentTheme = theme
      state.isDarkMode = isDarkMode

      // Dispatch events
      dispatch('themeChange', theme)
      dispatch('darkModeChange', isDarkMode)

      // Update stores
      themeStore.set(theme)
      darkModeStore.set(isDarkMode)

      // Animate transition
      transitionProgress.set(1).then(() => {
        state.isTransitioning = false
      })
    })
  }

  // Load saved theme
  function loadSavedTheme(): Theme | null {
    if (!persistTheme) return null

    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.themeName) {
          return activeResolver.resolveTheme(parsed.themeName)
        }
        return parsed
      }
    } catch (error) {
      console.warn('Failed to load saved theme:', error)
    }
    return null
  }

  // Save theme
  function saveTheme() {
    if (!persistTheme) return

    try {
      const themeData = {
        themeName: state.currentTheme.name,
        variant: state.variant,
        timestamp: Date.now()
      }
      localStorage.setItem(storageKey, JSON.stringify(themeData))
    } catch (error) {
      console.warn('Failed to save theme:', error)
    }
  }

  // Detect system preference
  function detectSystemPreference(): 'light' | 'dark' {
    if (typeof window === 'undefined') return 'light'

    const mediaQuery = darkModeDetection?.mediaQuery || '(prefers-color-scheme: dark)'
    const mediaQueryList = window.matchMedia(mediaQuery)

    if (darkModeDetection?.customDetection) {
      return darkModeDetection.customDetection() ? 'dark' : 'light'
    }

    return mediaQueryList.matches ? 'dark' : 'light'
  }

  // Handle system preference change
  function handleSystemPreferenceChange() {
    if (!syncWithSystem) return

    const systemPref = detectSystemPreference()
    state.systemPreference = systemPref

    // Apply system preference if no explicit theme is set
    if (variant === 'system') {
      applyTheme(systemPref === 'dark' ? themes.find(t => t.isDark) || themes[0] : themes[0])
    }
  }

  // Context API
  const context: ThemeContext = {
    get theme() { return state.currentTheme },
    get themes() { return state.availableThemes },
    get isDarkMode() { return state.isDarkMode },
    get variant() { return state.variant },

    setTheme: (newTheme: Theme | string) => {
      const resolvedTheme = typeof newTheme === 'string'
        ? activeResolver.resolveTheme(newTheme)
        : newTheme

      if (activeResolver.validateTheme(resolvedTheme)) {
        applyTheme(resolvedTheme)
        saveTheme()
      }
    },

    toggleDarkMode: () => {
      if (state.variant === 'dark') {
        context.setVariant('light')
      } else if (state.variant === 'light') {
        context.setVariant('dark')
      } else {
        context.setVariant(state.isDarkMode ? 'light' : 'dark')
      }
    },

    setVariant: (newVariant: ThemeVariant) => {
      variant = newVariant
      state.variant = newVariant
      variantStore.set(newVariant)

      // Apply variant-specific theme
      let targetTheme = state.currentTheme
      if (newVariant === 'dark' && !state.currentTheme.isDark) {
        targetTheme = themes.find(t => t.isDark) || state.currentTheme
      } else if (newVariant === 'light' && state.currentTheme.isDark) {
        targetTheme = themes.find(t => !t.isDark) || state.currentTheme
      }

      applyTheme(targetTheme)
      dispatch('variantChange', newVariant)
      saveTheme()
    },

    getVariable: (name: string) => {
      return state.customVariables[name] || ''
    },

    setVariable: (name: string, value: string) => {
      state.customVariables[name] = value
      if (applyToRoot) {
        document.documentElement.style.setProperty(name, value)
      }
    },

    resetTheme: () => {
      if (defaultTheme) {
        context.setTheme(defaultTheme)
      } else {
        context.setTheme(themes[0])
      }
      context.setVariant('light')
    },

    exportTheme: () => {
      return JSON.stringify({
        theme: state.currentTheme,
        variant: state.variant,
        customVariables: state.customVariables,
        timestamp: Date.now()
      }, null, 2)
    },

    importTheme: (themeData: string) => {
      try {
        const parsed = JSON.parse(themeData)
        if (parsed.theme) {
          context.setTheme(parsed.theme)
        }
        if (parsed.variant) {
          context.setVariant(parsed.variant)
        }
        if (parsed.customVariables) {
          Object.entries(parsed.customVariables).forEach(([key, value]) => {
            context.setVariable(key, value)
          })
        }
      } catch (error) {
        console.error('Failed to import theme:', error)
      }
    }
  }

  // Set context
  setContext('theme', context)

  // Lifecycle
  onMount(() => {
    // Load saved theme
    const savedTheme = loadSavedTheme()
    if (savedTheme) {
      applyTheme(savedTheme, true)
    } else {
      applyTheme(theme, true)
    }

    // Detect system preference
    if (syncWithSystem) {
      state.systemPreference = detectSystemPreference()
      const mediaQuery = darkModeDetection?.mediaQuery || '(prefers-color-scheme: dark)'
      const mediaQueryList = window.matchMedia(mediaQuery)

      mediaQueryList.addEventListener('change', handleSystemPreferenceChange)

      return () => {
        mediaQueryList.removeEventListener('change', handleSystemPreferenceChange)
      }
    }
  })

  // React to theme prop changes
  $: if (theme !== state.currentTheme) {
    applyTheme(theme)
  }

  // React to variant prop changes
  $: if (variant !== state.variant) {
    state.variant = variant
    variantStore.set(variant)
    dispatch('variantChange', variant)
  }

  // Combined classes
  $: providerClasses = cn(
    'theme-provider',
    enableTransitions && 'transition-colors duration-300',
    state.isTransitioning && 'theme-transitioning',
    className
  )
</script>

<div class={providerClasses}>
  <slot />
</div>