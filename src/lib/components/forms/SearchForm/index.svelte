<script lang="ts">
  import { cn } from '$utils/class-names'
  import { createEventDispatcher } from 'svelte'
  import { onMount } from 'svelte'
  import Search from 'lucide-svelte/icons/search'
import X from 'lucide-svelte/icons/x'
import Clock from 'lucide-svelte/icons/clock'
import TrendingUp from 'lucide-svelte/icons/trending-up'
  import type { SearchSuggestion, SearchTerm } from './types'

  export let placeholder: string = 'Search...'
  export let showSuggestions: boolean = true
  export let maxSuggestions: number = 5
  export let debounceDelay: number = 300
  export let showRecentSearches: boolean = true
  export let submitText: string = 'Search'
  export let className: string = ''

  // Search state
  let searchQuery: string = ''
  let suggestions: SearchSuggestion[] = []
  let recentSearches: SearchTerm[] = []
  let isFocused: boolean = false
  let isLoading: boolean = false
  let selectedIndex: number = -1
  let showDropdown: boolean = false

  // Debounce timer
  let debounceTimer: NodeJS.Timeout

  // Dispatch events
  const dispatch = createEventDispatcher()

  // Load recent searches from localStorage
  onMount(() => {
    loadRecentSearches()
  })

  function loadRecentSearches() {
    try {
      const stored = localStorage.getItem('recentSearches')
      if (stored) {
        recentSearches = JSON.parse(stored).slice(0, 5)
      }
    } catch (error) {
      console.warn('Failed to load recent searches:', error)
    }
  }

  function saveRecentSearch(query: string) {
    const searchTerm: SearchTerm = {
      id: Date.now().toString(),
      query: query.trim(),
      timestamp: new Date().toISOString(),
      category: 'recent'
    }

    recentSearches = [searchTerm, ...recentSearches.filter(s => s.query !== query.trim())].slice(0, 5)

    try {
      localStorage.setItem('recentSearches', JSON.stringify(recentSearches))
    } catch (error) {
      console.warn('Failed to save recent search:', error)
    }
  }

  async function handleInput(event: Event) {
    const input = event.target as HTMLInputElement
    searchQuery = input.value

    // Clear previous timer
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }

    if (searchQuery.trim().length < 2) {
      suggestions = []
      showDropdown = showRecentSearches && recentSearches.length > 0
      return
    }

    // Set loading state
    isLoading = true
    showDropdown = true

    // Debounce search
    debounceTimer = setTimeout(async () => {
      await fetchSuggestions(searchQuery)
    }, debounceDelay)
  }

  async function fetchSuggestions(query: string) {
    try {
      // Dispatch search event to parent component
      const result = await dispatch('search', { query, limit: maxSuggestions })

      if (result && Array.isArray(result)) {
        suggestions = result.slice(0, maxSuggestions)
      } else {
        // Mock suggestions if no result from parent
        suggestions = generateMockSuggestions(query)
      }
    } catch (error) {
      console.warn('Failed to fetch suggestions:', error)
      suggestions = generateMockSuggestions(query)
    } finally {
      isLoading = false
    }
  }

  function generateMockSuggestions(query: string): SearchSuggestion[] {
    const mockCategories = ['products', 'articles', 'users', 'categories']
    return mockCategories
      .map((category, index) => ({
        id: `${category}-${index}`,
        text: `${query} in ${category}`,
        category: category as SearchCategory,
        highlight: query,
        url: `/${category}?q=${encodeURIComponent(query)}`,
        metadata: {
          results: Math.floor(Math.random() * 100) + 1
        }
      }))
      .slice(0, maxSuggestions)
  }

  function handleFocus() {
    isFocused = true
    showDropdown = showRecentSearches && recentSearches.length > 0 || suggestions.length > 0
    selectedIndex = -1
  }

  function handleBlur() {
    isFocused = false
    // Delay hiding dropdown to allow clicking on suggestions
    setTimeout(() => {
      if (!isFocused) {
        showDropdown = false
        selectedIndex = -1
      }
    }, 200)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!showDropdown) return

    const items = [...recentSearches, ...suggestions]

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        selectedIndex = Math.min(selectedIndex + 1, items.length - 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        selectedIndex = Math.max(selectedIndex - 1, -1)
        break
      case 'Enter':
        event.preventDefault()
        if (selectedIndex >= 0 && items[selectedIndex]) {
          selectSuggestion(items[selectedIndex])
        } else {
          handleSubmit()
        }
        break
      case 'Escape':
        event.preventDefault()
        showDropdown = false
        selectedIndex = -1
        break
    }
  }

  function selectSuggestion(item: SearchTerm | SearchSuggestion) {
    if ('text' in item) {
      searchQuery = item.text
    } else {
      searchQuery = item.query
    }

    showDropdown = false
    selectedIndex = -1

    if ('query' in item) {
      saveRecentSearch(item.query)
    }

    dispatch('select', item)
  }

  async function handleSubmit(event?: Event) {
    if (event) {
      event.preventDefault()
    }

    const query = searchQuery.trim()
    if (!query) return

    isLoading = true

    try {
      saveRecentSearch(query)
      const result = await dispatch('submit', { query })

      if (result !== false) {
        showDropdown = false
      }
    } catch (error) {
      console.warn('Search submission error:', error)
    } finally {
      isLoading = false
    }
  }

  function clearSearch() {
    searchQuery = ''
    suggestions = []
    showDropdown = showRecentSearches && recentSearches.length > 0
    selectedIndex = -1

    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
  }

  function removeRecentSearch(id: string) {
    recentSearches = recentSearches.filter(search => search.id !== id)
    try {
      localStorage.setItem('recentSearches', JSON.stringify(recentSearches))
    } catch (error) {
      console.warn('Failed to update recent searches:', error)
    }
  }

  function clearRecentSearches() {
    recentSearches = []
    try {
      localStorage.removeItem('recentSearches')
    } catch (error) {
      console.warn('Failed to clear recent searches:', error)
    }
  showDropdown = false
  }

  // Combined classes
  $: searchFormClasses = cn(
    'search-form',
    'relative w-full',
    className
  )

  $: inputClasses = cn(
    'search-input',
    'input input-bordered w-full',
    'pr-10', // Space for search icon
    isFocused && 'input-primary',
    isLoading && 'input-disabled'
  )
</script>

<form
  class={searchFormClasses}
  on:submit={handleSubmit}
  role="search"
  aria-label="Search form"
>
  <div class="relative">
    <!-- Search Input -->
    <input
      type="search"
      bind:value={searchQuery}
      on:input={handleInput}
      on:focus={handleFocus}
      on:blur={handleBlur}
      on:keydown={handleKeyDown}
      placeholder={placeholder}
      disabled={isLoading}
      class={inputClasses}
      autocomplete="off"
      aria-expanded={showDropdown}
      aria-controls="search-dropdown"
      aria-busy={isLoading}
    />

    <!-- Search Icon -->
    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
      {#if isLoading}
        <div class="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      {:else if searchQuery}
        <button
          type="button"
          on:click={clearSearch}
          class="text-base-content/50 hover:text-base-content/70 transition-colors"
          aria-label="Clear search"
        >
          <X class="w-4 h-4" />
        </button>
      {:else}
        <Search class="w-4 h-4 text-base-content/50" />
      {/if}
    </div>

    <!-- Dropdown -->
    {#if showDropdown}
      <div
        id="search-dropdown"
        class="absolute top-full left-0 right-0 mt-1 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
        role="listbox"
        aria-label="Search suggestions"
      >
        <!-- Recent Searches -->
        {#if showRecentSearches && recentSearches.length > 0}
          <div class="p-2 border-b border-base-300">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-sm font-semibold text-base-content/70 flex items-center gap-1">
                <Clock class="w-3 h-3" />
                Recent Searches
              </h3>
              <button
                type="button"
                on:click={clearRecentSearches}
                class="text-xs text-primary hover:text-primary/70"
              >
                Clear all
              </button>
            </div>
            {#each recentSearches as search, index (search.id)}
              <button
                type="button"
                on:click={() => selectSuggestion(search)}
                class="w-full text-left px-3 py-2 rounded hover:bg-base-200 transition-colors flex items-center justify-between group"
                role="option"
                aria-selected={selectedIndex === index}
              >
                <span class="text-sm">{search.query}</span>
                <button
                  type="button"
                  on:click|stopPropagation={() => removeRecentSearch(search.id)}
                  class="opacity-0 group-hover:opacity-100 text-base-content/50 hover:text-error transition-all"
                  aria-label="Remove recent search"
                >
                  <X class="w-3 h-3" />
                </button>
              </button>
            {/each}
          </div>
        {/if}

        <!-- Search Suggestions -->
        {#if suggestions.length > 0}
          <div class="p-2">
            {#if recentSearches.length > 0}
              <h3 class="text-sm font-semibold text-base-content/70 flex items-center gap-1 mb-2">
                <TrendingUp class="w-3 h-3" />
                Suggestions
              </h3>
            {/if}
            {#each suggestions as suggestion, index (suggestion.id)}
              <button
                type="button"
                on:click={() => selectSuggestion(suggestion)}
                class="w-full text-left px-3 py-2 rounded hover:bg-base-200 transition-colors"
                role="option"
                aria-selected={selectedIndex === recentSearches.length + index}
              >
                <div class="flex items-center justify-between">
                  <span class="text-sm">{suggestion.text}</span>
                  {#if suggestion.metadata?.results}
                    <span class="text-xs text-base-content/50">
                      {suggestion.metadata.results} results
                    </span>
                  {/if}
                </div>
                {#if suggestion.category}
                  <div class="text-xs text-base-content/50 mt-1">
                    in {suggestion.category}
                  </div>
                {/if}
              </button>
            {/each}
          </div>
        {:else if searchQuery.length >= 2 && !isLoading}
          <div class="p-4 text-center text-base-content/50 text-sm">
            No suggestions found for "{searchQuery}"
          </div>
        {/if}

        <!-- Empty State -->
        {#if recentSearches.length === 0 && suggestions.length === 0 && searchQuery.length < 2}
          <div class="p-4 text-center text-base-content/50 text-sm">
            Type to search...
          </div>
        {/if}
      </div>
    {/if}
  </div>

  <!-- Hidden Submit Button for accessibility -->
  <button type="submit" class="hidden" aria-label="Submit search">
    {submitText}
  </button>
</form>

<style>
  /* Search input focus states */
  .search-input:focus {
    box-shadow: 0 0 0 2px hsl(var(--p) / 0.5);
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  /* Dropdown scrollbar styling */
  #search-dropdown::-webkit-scrollbar {
    width: 6px;
  }

  #search-dropdown::-webkit-scrollbar-track {
    background: transparent;
  }

  #search-dropdown::-webkit-scrollbar-thumb {
    background: hsl(var(--bc) / 0.3);
    border-radius: 3px;
  }

  #search-dropdown::-webkit-scrollbar-thumb:hover {
    background: hsl(var(--bc) / 0.5);
  }

  /* Loading animation */
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }

  /* Accessibility improvements */
  .search-form:focus-within {
    outline: none;
  }

  /* High contrast mode support */
  @media (prefers-contrast: high) {
    .search-input {
      border-width: 2px;
    }

    .search-input:focus {
      border-color: hsl(var(--p));
    }
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    .animate-spin {
      animation: none;
    }
  }

  /* Print styles */
  @media print {
    .search-form {
      display: none;
    }
  }
</style>