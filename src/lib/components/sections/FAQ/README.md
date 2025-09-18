# FAQ Component

A comprehensive FAQ component with multiple layout options, accordion functionality, and flexible styling for displaying frequently asked questions and answers.

## Features

- **Multiple Layouts**: accordion, list, grid, categories
- **Flexible Sizes**: sm, md, lg, xl
- **Visual Variants**: default, card, minimal, expanded
- **Accordion Features**: Single or multiple open items, smooth animations
- **Category Support**: Organize FAQs by categories with visual grouping
- **Search & Filter**: Built-in search functionality
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { FAQ, Card, Badge } from '$components'
</script>

<!-- Basic accordion FAQ -->
<FAQ
  layout="accordion"
  size="md"
  variant="default"
  allowMultiple={false}
>
  <div class="faq-item">
    <div class="faq-question">
      <h3 class="font-semibold">What is included in the Basic plan?</h3>
      <svg class="w-5 h-5 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    </div>
    <div class="faq-answer hidden">
      <p class="text-base-content/70">
        The Basic plan includes up to 5 projects, 10GB of storage, and email support. Perfect for individuals getting started with our platform.
      </p>
    </div>
  </div>

  <div class="faq-item">
    <div class="faq-question">
      <h3 class="font-semibold">How do I upgrade my plan?</h3>
      <svg class="w-5 h-5 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    </div>
    <div class="faq-answer hidden">
      <p class="text-base-content/70">
        You can upgrade your plan at any time from your account settings. The upgrade takes effect immediately, and you'll be charged a prorated amount.
      </p>
    </div>
  </div>

  <div class="faq-item">
    <div class="faq-question">
      <h3 class="font-semibold">Do you offer a free trial?</h3>
      <svg class="w-5 h-5 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    </div>
    <div class="faq-answer hidden">
      <p class="text-base-content/70">
        Yes! We offer a 14-day free trial for all paid plans. No credit card required to start your trial.
      </p>
    </div>
  </div>
</FAQ>

<!-- Grid layout with categories -->
<FAQ
  layout="grid"
  size="lg"
  variant="card"
>
  <div class="mb-8">
    <h2 class="text-3xl font-bold mb-6 text-center">Frequently Asked Questions</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div class="text-center p-4 bg-primary/10 rounded-lg">
        <h3 class="font-semibold mb-2">Getting Started</h3>
        <p class="text-sm text-base-content/70">Basic setup and onboarding questions</p>
      </div>
      <div class="text-center p-4 bg-secondary/10 rounded-lg">
        <h3 class="font-semibold mb-2">Billing & Plans</h3>
        <p class="text-sm text-base-content/70">Pricing and subscription information</p>
      </div>
      <div class="text-center p-4 bg-accent/10 rounded-lg">
        <h3 class="font-semibold mb-2">Technical Support</h3>
        <p class="text-sm text-base-content/70">Troubleshooting and technical help</p>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <Card>
      <div class="faq-item">
        <div class="faq-question cursor-pointer flex items-center justify-between py-3">
          <h4 class="font-semibold">How secure is my data?</h4>
          <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
        <div class="faq-answer hidden pt-0">
          <p class="text-sm text-base-content/70">
            We use industry-standard encryption and security measures to protect your data. All data is encrypted in transit and at rest.
          </p>
        </div>
      </div>
    </Card>

    <Card>
      <div class="faq-item">
        <div class="faq-question cursor-pointer flex items-center justify-between py-3">
          <h4 class="font-semibold">Can I cancel anytime?</h4>
          <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
        <div class="faq-answer hidden pt-0">
          <p class="text-sm text-base-content/70">
            Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period.
          </p>
        </div>
      </div>
    </Card>
  </div>
</FAQ>

<!-- List layout with featured questions -->
<FAQ
  layout="list"
  size="md"
  variant="minimal"
>
  <div class="max-w-3xl mx-auto space-y-4">
    <div class="faq-item border-l-4 border-primary pl-6 py-2">
      <div class="faq-question cursor-pointer flex items-center justify-between">
        <h3 class="font-semibold text-lg">What payment methods do you accept?</h3>
        <Badge variant="primary">Popular</Badge>
      </div>
      <div class="faq-answer hidden mt-3">
        <p class="text-base-content/70">
          We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers for annual plans.
        </p>
      </div>
    </div>

    <div class="faq-item border-l-4 border-secondary pl-6 py-2">
      <div class="faq-question cursor-pointer flex items-center justify-between">
        <h3 class="font-semibold text-lg">Is there a discount for annual billing?</h3>
        <Badge variant="secondary">Save 20%</Badge>
      </div>
      <div class="faq-answer hidden mt-3">
        <p class="text-base-content/70">
          Yes! Annual plans receive a 20% discount compared to monthly billing. This is our most popular billing option.
        </p>
      </div>
    </div>
  </div>
</FAQ>

<!-- Categories layout with search -->
<FAQ
  layout="categories"
  size="lg"
  variant="expanded"
>
  <div class="max-w-6xl mx-auto">
    <!-- Search Bar -->
    <div class="mb-8">
      <div class="max-w-md mx-auto">
        <input
          type="text"
          placeholder="Search FAQs..."
          class="w-full px-4 py-3 border border-base-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    </div>

    <!-- Categories Grid -->
    <div class="space-y-12">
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
          <Card>
            <div class="faq-item">
              <div class="faq-question cursor-pointer flex items-center justify-between py-3">
                <h4 class="font-semibold">How do I create my first project?</h4>
                <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </div>
              <div class="faq-answer hidden pt-0">
                <p class="text-sm text-base-content/70">
                  After signing up, click the "New Project" button in your dashboard. Follow the setup wizard to configure your project settings.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div class="faq-item">
              <div class="faq-question cursor-pointer flex items-center justify-between py-3">
                <h4 class="font-semibold">What templates are available?</h4>
                <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </div>
              <div class="faq-answer hidden pt-0">
                <p class="text-sm text-base-content/70">
                  We offer templates for various industries including marketing, development, design, and business management.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <!-- Billing Category -->
      <div>
        <div class="flex items-center mb-6">
          <div class="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mr-4">
            <svg class="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
            </svg>
          </div>
          <div>
            <h2 class="text-2xl font-bold">Billing & Plans</h2>
            <p class="text-base-content/70">Pricing and subscription information</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <div class="faq-item">
              <div class="faq-question cursor-pointer flex items-center justify-between py-3">
                <h4 class="font-semibold">How does billing work?</h4>
                <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </div>
              <div class="faq-answer hidden pt-0">
                <p class="text-sm text-base-content/70">
                  We bill monthly or annually based on your chosen plan. You'll receive an invoice via email with detailed billing information.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div class="faq-item">
              <div class="faq-question cursor-pointer flex items-center justify-between py-3">
                <h4 class="font-semibold">Can I change plans later?</h4>
                <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </div>
              <div class="faq-answer hidden pt-0">
                <p class="text-sm text-base-content/70">
                  Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately with prorated billing.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  </div>
</FAQ>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `layout` | `FAQLayout` | `'accordion'` | Layout style for FAQ items |
| `size` | `FAQSize` | `'md'` | Size of FAQ items |
| `variant` | `FAQVariant` | `'default'` | Visual variant style |
| `allowMultiple` | `boolean` | `false` | Whether to allow multiple items to be open |
| `defaultOpenAll` | `boolean` | `false` | Whether all items should be open by default |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `header`
Slot for header content above the FAQ.

### `footer`
Slot for footer content below the FAQ.

### `default`
Main content slot for FAQ items.

### `search`
Slot for custom search input.

## Layouts

### `accordion`
Accordion layout with collapsible items, single or multiple open items.

### `list`
List layout with items stacked vertically, ideal for simple FAQ display.

### `grid`
Grid layout with responsive columns for multiple FAQ items.

### `categories`
Category-based layout with organized sections and search functionality.

## Sizes

### `sm`
Small FAQ items with compact spacing.

### `md`
Medium FAQ items with balanced spacing (default).

### `lg`
Large FAQ items with generous spacing.

### `xl`
Extra large FAQ items with maximum spacing.

## Variants

### `default`
Standard layout with card-like styling.

### `card`
Enhanced card styling with shadows and borders.

### `minimal`
Clean, minimal styling with focus on content.

### `expanded`
Expanded layout with more emphasis on content and categories.

## Accordion Features

The accordion layout includes:

- **Smooth Animations**: CSS transitions for opening/closing
- **Multiple Modes**: Single open or multiple open items
- **Keyboard Navigation**: Arrow keys and Enter/Space support
- **ARIA Attributes**: Proper accessibility attributes
- **Visual Indicators**: Chevron icons that rotate with state
- **Click Outside**: Optional close on outside click

## Responsive Design

- **Mobile**: Single column with simplified layout
- **Tablet**: Two columns for grid layout
- **Desktop**: Full functionality with all features
- **Large Screens**: Optimized spacing and layout

## Accessibility

- **Semantic HTML**: Proper `<section>`, `<h3>`, and `<div>` structure
- **ARIA Attributes**: `aria-expanded`, `aria-controls`, `aria-labelledby`
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for interactive elements
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Clear Questions**: Use simple, straightforward question wording
2. **Concise Answers**: Keep answers brief but comprehensive
3. **Logical Grouping**: Organize related questions together
4. **Search Functionality**: Include search for large FAQ sets
5. **Mobile First**: Design for mobile screens first
6. **Progressive Disclosure**: Use accordion to hide long answers
7. **Regular Updates**: Keep FAQ content current and relevant

## Advanced Usage

### Dynamic FAQ Data
```svelte
<script>
  import { FAQ, Card, Badge } from '$components'

  const faqData = [
    {
      question: "What is included in the Basic plan?",
      answer: "The Basic plan includes up to 5 projects, 10GB of storage, and email support.",
      category: "Billing",
      featured: true,
      tags: ["pricing", "plans"]
    },
    {
      question: "How do I upgrade my plan?",
      answer: "You can upgrade from your account settings. Upgrades take effect immediately.",
      category: "Billing",
      tags: ["upgrade", "account"]
    }
  ]
</script>

<FAQ layout="accordion">
  <div class="space-y-4">
    {#each faqData as item}
      <Card>
        <div class="faq-item">
          <div class="faq-question cursor-pointer flex items-center justify-between py-3">
            <h4 class="font-semibold">{item.question}</h4>
            {#if item.featured}
              <Badge variant="primary" class="mr-2">Featured</Badge>
            {/if}
            <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
          <div class="faq-answer hidden pt-0">
            <p class="text-sm text-base-content/70">{item.answer}</p>
          </div>
        </div>
      </Card>
    {/each}
  </div>
</FAQ>
```

### Search Functionality
```svelte
<script>
  let searchTerm = ''
  let filteredFAQs = []

  function searchFAQs() {
    if (!searchTerm) {
      filteredFAQs = faqData
      return
    }

    filteredFAQs = faqData.filter(item =>
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  }

  $: searchFAQs()
</script>

<FAQ layout="categories">
  <div slot="search">
    <input
      type="text"
      bind:value={searchTerm}
      placeholder="Search FAQs..."
      class="w-full px-4 py-3 border border-base-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
    />
  </div>

  <div class="space-y-6">
    {#each filteredFAQs as item}
      <Card>
        <div class="faq-item">
          <div class="faq-question cursor-pointer flex items-center justify-between py-3">
            <h4 class="font-semibold">{item.question}</h4>
            <svg class="w-4 h-4 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
          <div class="faq-answer hidden pt-0">
            <p class="text-sm text-base-content/70">{item.answer}</p>
          </div>
        </div>
      </Card>
    {/each}
  </div>
</FAQ>
```

## Performance

- **Lazy Loading**: Consider lazy loading for large FAQ sets
- **CSS Animations**: Hardware-accelerated transitions
- **Search Optimization**: Debounce search input for large datasets
- **Minimal JavaScript**: Efficient Svelte reactivity
- **Virtual Scrolling**: For very large FAQ lists

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The FAQ component works well with other components:

```svelte
<Hero />
<Pricing />
<FAQ layout="accordion" variant="card">
  <!-- FAQ content -->
</FAQ>
<ContactForm />
```

## Troubleshooting

**Common Issues:**

1. **Accordion not opening**: Check JavaScript event handlers
2. **Multiple items not staying open**: Verify allowMultiple prop
3. **Search not working**: Check search function and data structure
4. **Mobile responsiveness**: Test on various screen sizes
5. **Keyboard navigation**: Verify keyboard event handlers

**Debug Tips:**

1. Use browser dev tools to inspect accordion state
2. Test keyboard navigation and screen reader compatibility
3. Check CSS transitions and animations
4. Verify search functionality with different terms
5. Test with large FAQ datasets for performance