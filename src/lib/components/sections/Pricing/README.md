# Pricing Component

A comprehensive pricing display component with multiple layout options, tier cards, and flexible styling for displaying product pricing plans and subscription tiers.

## Features

- **Multiple Layouts**: grid, list, comparison
- **Flexible Sizes**: sm, md, lg, xl
- **Visual Variants**: default, card, minimal, featured
- **Tier Cards**: Individual pricing cards with features and CTAs
- **Comparison Table**: Side-by-side feature comparison
- **Featured Plans**: Highlight popular or recommended plans
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Pricing, Card, Button, Badge } from '$components'
</script>

<!-- Basic pricing grid -->
<Pricing
  layout="grid"
  size="md"
  variant="default"
>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
    <!-- Basic Plan -->
    <Card>
      <div class="text-center">
        <h3 class="text-2xl font-bold mb-2">Basic</h3>
        <p class="text-base-content/70 mb-6">Perfect for individuals</p>
        <div class="mb-6">
          <span class="text-4xl font-bold">$9</span>
          <span class="text-base-content/70">/month</span>
        </div>
        <ul class="text-left mb-8 space-y-3">
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Up to 5 projects
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            10GB storage
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Email support
          </li>
        </ul>
        <Button variant="outline" class="w-full">Get Started</Button>
      </div>
    </Card>

    <!-- Pro Plan (Featured) -->
    <Card class="relative border-2 border-primary transform scale-105">
      <Badge variant="primary" class="absolute -top-3 left-1/2 transform -translate-x-1/2">Most Popular</Badge>
      <div class="text-center">
        <h3 class="text-2xl font-bold mb-2">Pro</h3>
        <p class="text-base-content/70 mb-6">Perfect for teams</p>
        <div class="mb-6">
          <span class="text-4xl font-bold">$29</span>
          <span class="text-base-content/70">/month</span>
        </div>
        <ul class="text-left mb-8 space-y-3">
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Unlimited projects
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            100GB storage
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Priority support
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Advanced analytics
          </li>
        </ul>
        <Button variant="primary" class="w-full">Get Started</Button>
      </div>
    </Card>

    <!-- Enterprise Plan -->
    <Card>
      <div class="text-center">
        <h3 class="text-2xl font-bold mb-2">Enterprise</h3>
        <p class="text-base-content/70 mb-6">For large organizations</p>
        <div class="mb-6">
          <span class="text-4xl font-bold">Custom</span>
        </div>
        <ul class="text-left mb-8 space-y-3">
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Unlimited everything
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Dedicated support
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            Custom integrations
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            SLA guarantee
          </li>
        </ul>
        <Button variant="outline" class="w-full">Contact Sales</Button>
      </div>
    </Card>
  </div>
</Pricing>

<!-- List layout for detailed plans -->
<Pricing
  layout="list"
  size="lg"
  variant="card"
>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Free Plan -->
    <Card class="p-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between">
        <div class="flex-1">
          <h3 class="text-xl font-bold mb-1">Free</h3>
          <p class="text-base-content/70 mb-3">Get started with basic features</p>
          <div class="flex items-center mb-3">
            <span class="text-3xl font-bold">$0</span>
            <span class="text-base-content/70 ml-2">/month</span>
          </div>
        </div>
        <div class="mt-4 md:mt-0">
          <Button variant="outline">Current Plan</Button>
        </div>
      </div>
      <div class="mt-4">
        <p class="text-sm text-base-content/70 mb-2">Includes:</p>
        <ul class="space-y-1 text-sm">
          <li>• 3 projects</li>
          <li>• 1GB storage</li>
          <li>• Community support</li>
        </ul>
      </div>
    </Card>

    <!-- Pro Plan -->
    <Card class="p-6 border-2 border-primary">
      <div class="flex flex-col md:flex-row md:items-center justify-between">
        <div class="flex-1">
          <div class="flex items-center mb-1">
            <h3 class="text-xl font-bold">Pro</h3>
            <Badge variant="primary" class="ml-2">Recommended</Badge>
          </div>
          <p class="text-base-content/70 mb-3">Everything you need to grow</p>
          <div class="flex items-center mb-3">
            <span class="text-3xl font-bold">$29</span>
            <span class="text-base-content/70 ml-2">/month</span>
          </div>
        </div>
        <div class="mt-4 md:mt-0">
          <Button variant="primary">Upgrade to Pro</Button>
        </div>
      </div>
      <div class="mt-4">
        <p class="text-sm text-base-content/70 mb-2">Everything in Free, plus:</p>
        <ul class="space-y-1 text-sm">
          <li>• Unlimited projects</li>
          <li>• 100GB storage</li>
          <li>• Priority support</li>
          <li>• Advanced analytics</li>
          <li>• Team collaboration</li>
        </ul>
      </div>
    </Card>
  </div>
</Pricing>

<!-- Comparison table layout -->
<Pricing
  layout="comparison"
  size="md"
  variant="minimal"
>
  <div class="overflow-x-auto">
    <table class="w-full">
      <thead>
        <tr class="border-b">
          <th class="text-left py-4 px-4">Features</th>
          <th class="text-center py-4 px-4">Free</th>
          <th class="text-center py-4 px-4">
            Pro
            <Badge variant="primary" class="ml-2">Popular</Badge>
          </th>
          <th class="text-center py-4 px-4">Enterprise</th>
        </tr>
      </thead>
      <tbody>
        <tr class="border-b">
          <td class="py-4 px-4">Projects</td>
          <td class="text-center py-4 px-4">3</td>
          <td class="text-center py-4 px-4">Unlimited</td>
          <td class="text-center py-4 px-4">Unlimited</td>
        </tr>
        <tr class="border-b">
          <td class="py-4 px-4">Storage</td>
          <td class="text-center py-4 px-4">1GB</td>
          <td class="text-center py-4 px-4">100GB</td>
          <td class="text-center py-4 px-4">Unlimited</td>
        </tr>
        <tr class="border-b">
          <td class="py-4 px-4">Support</td>
          <td class="text-center py-4 px-4">Community</td>
          <td class="text-center py-4 px-4">Priority</td>
          <td class="text-center py-4 px-4">24/7 Dedicated</td>
        </tr>
        <tr class="border-b">
          <td class="py-4 px-4">Analytics</td>
          <td class="text-center py-4 px-4">Basic</td>
          <td class="text-center py-4 px-4">Advanced</td>
          <td class="text-center py-4 px-4">Custom</td>
        </tr>
        <tr>
          <td class="py-4 px-4">Price</td>
          <td class="text-center py-4 px-4 font-bold">$0</td>
          <td class="text-center py-4 px-4 font-bold">$29/mo</td>
          <td class="text-center py-4 px-4 font-bold">Custom</td>
        </tr>
      </tbody>
    </table>
  </div>
</Pricing>

<!-- Minimal layout with focus on pricing -->
<Pricing
  layout="grid"
  size="sm"
  variant="minimal"
>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
    <div class="text-center p-6 border rounded-lg hover:border-primary transition-colors">
      <h3 class="font-semibold mb-2">Starter</h3>
      <div class="mb-4">
        <span class="text-2xl font-bold">$19</span>
        <span class="text-sm text-base-content/70">/mo</span>
      </div>
      <Button variant="ghost" size="sm">Choose Plan</Button>
    </div>

    <div class="text-center p-6 border-2 border-primary rounded-lg bg-primary/5">
      <h3 class="font-semibold mb-2">Professional</h3>
      <div class="mb-4">
        <span class="text-2xl font-bold">$49</span>
        <span class="text-sm text-base-content/70">/mo</span>
      </div>
      <Button variant="primary" size="sm">Choose Plan</Button>
    </div>

    <div class="text-center p-6 border rounded-lg hover:border-primary transition-colors">
      <h3 class="font-semibold mb-2">Business</h3>
      <div class="mb-4">
        <span class="text-2xl font-bold">$99</span>
        <span class="text-sm text-base-content/70">/mo</span>
      </div>
      <Button variant="ghost" size="sm">Choose Plan</Button>
    </div>
  </div>
</Pricing>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `layout` | `PricingLayout` | `'grid'` | Layout style for pricing tiers |
| `size` | `PricingSize` | `'md'` | Size of pricing cards |
| `variant` | `PricingVariant` | `'default'` | Visual variant style |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `header`
Slot for header content above the pricing.

### `footer`
Slot for footer content below the pricing.

### `default`
Main content slot for pricing tiers.

## Layouts

### `grid`
Grid layout with responsive columns for multiple pricing tiers.

### `list`
List layout with items stacked vertically, ideal for detailed tier comparisons.

### `comparison`
Comparison table layout for side-by-side feature comparison.

## Sizes

### `sm`
Small pricing cards with compact spacing.

### `md`
Medium pricing cards with balanced spacing (default).

### `lg`
Large pricing cards with generous spacing.

### `xl`
Extra large pricing cards with maximum spacing.

## Variants

### `default`
Standard layout with card-like styling.

### `card`
Enhanced card styling with shadows and borders.

### `minimal`
Clean, minimal styling with focus on pricing.

### `featured`
Prominent styling with emphasis on featured plans.

## Tier Card Features

Each pricing tier card includes:

- **Plan Name**: Clear title for the pricing tier
- **Description**: Brief description of the tier
- **Price Display**: Prominent price with currency and period
- **Feature List**: Checkmarks for included features
- **CTA Button**: Clear call-to-action for plan selection
- **Featured Badge**: Optional badge for popular plans
- **Responsive Design**: Adapts to different screen sizes

## Responsive Design

- **Mobile**: Single column with simplified layout
- **Tablet**: Two or three columns depending on layout
- **Desktop**: Full grid or comparison functionality
- **Large Screens**: Optimized spacing and layout

## Accessibility

- **Semantic HTML**: Proper `<section>`, `<table>`, and heading structure
- **ARIA Labels**: Descriptive labels for screen readers
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for interactive elements
- **Color Contrast**: High contrast for text readability
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Clear Hierarchy**: Make pricing differences obvious
2. **Featured Plan**: Highlight the most popular option
3. **Simple Pricing**: Avoid complex pricing structures
4. **Clear CTAs**: Use action-oriented button text
5. **Mobile First**: Design for mobile screens first
6. **Feature Comparison**: Make it easy to compare tiers
7. **Transparency**: Be clear about what's included

## Advanced Usage

### Dynamic Pricing Data
```svelte
<script>
  import { Pricing, Card, Button, Badge } from '$components'

  const pricingTiers = [
    {
      name: "Basic",
      description: "Perfect for individuals",
      price: 9,
      period: "month",
      featured: false,
      features: [
        "Up to 5 projects",
        "10GB storage",
        "Email support"
      ],
      ctaText: "Get Started",
      ctaVariant: "outline"
    },
    {
      name: "Pro",
      description: "Perfect for teams",
      price: 29,
      period: "month",
      featured: true,
      features: [
        "Unlimited projects",
        "100GB storage",
        "Priority support",
        "Advanced analytics"
      ],
      ctaText: "Get Started",
      ctaVariant: "primary"
    }
  ]
</script>

<Pricing layout="grid">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
    {#each pricingTiers as tier}
      <Card class:transform={tier.featured} class:scale-105={tier.featured} class:border-2={tier.featured} class:border-primary={tier.featured}>
        {#if tier.featured}
          <Badge variant="primary" class="absolute -top-3 left-1/2 transform -translate-x-1/2">Most Popular</Badge>
        {/if}
        <div class="text-center">
          <h3 class="text-2xl font-bold mb-2">{tier.name}</h3>
          <p class="text-base-content/70 mb-6">{tier.description}</p>
          <div class="mb-6">
            <span class="text-4xl font-bold">${tier.price}</span>
            <span class="text-base-content/70">/{tier.period}</span>
          </div>
          <ul class="text-left mb-8 space-y-3">
            {#each tier.features as feature}
              <li class="flex items-center">
                <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                {feature}
              </li>
            {/each}
          </ul>
          <Button variant={tier.ctaVariant} class="w-full">{tier.ctaText}</Button>
        </div>
      </Card>
    {/each}
  </div>
</Pricing>
```

### Annual Billing Toggle
```svelte
<script>
  let billingPeriod = 'monthly'

  function toggleBilling() {
    billingPeriod = billingPeriod === 'monthly' ? 'annual' : 'monthly'
  }
</script>

<div class="text-center mb-8">
  <div class="inline-flex items-center bg-base-200 rounded-full p-1">
    <button
      class="px-4 py-2 rounded-full transition-colors"
      class:bg-primary={billingPeriod === 'monthly'}
      class:text-primary-content={billingPeriod === 'monthly'}
      on:click={() => billingPeriod = 'monthly'}
    >
      Monthly
    </button>
    <button
      class="px-4 py-2 rounded-full transition-colors"
      class:bg-primary={billingPeriod === 'annual'}
      class:text-primary-content={billingPeriod === 'annual'}
      on:click={() => billingPeriod = 'annual'}
    >
      Annual
      <Badge variant="accent" class="ml-2">Save 20%</Badge>
    </button>
  </div>
</div>

<Pricing layout="grid">
  <!-- Pricing tiers with dynamic pricing -->
</Pricing>
```

### Feature Comparison Matrix
```svelte
<Pricing layout="comparison">
  <div class="overflow-x-auto">
    <table class="w-full">
      <thead>
        <tr class="border-b">
          <th class="text-left py-4 px-4 font-semibold">Feature</th>
          <th class="text-center py-4 px-4">Basic</th>
          <th class="text-center py-4 px-4">Pro</th>
          <th class="text-center py-4 px-4">Enterprise</th>
        </tr>
      </thead>
      <tbody>
        <tr class="border-b hover:bg-base-50">
          <td class="py-3 px-4">
            <div>
              <div class="font-medium">Unlimited Projects</div>
              <div class="text-sm text-base-content/70">Create as many projects as you need</div>
            </div>
          </td>
          <td class="text-center py-3 px-4">
            <svg class="w-5 h-5 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </td>
          <td class="text-center py-3 px-4">
            <svg class="w-5 h-5 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </td>
          <td class="text-center py-3 px-4">
            <svg class="w-5 h-5 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</Pricing>
```

## Performance

- **Lazy Loading**: Consider lazy loading for pricing images
- **CSS Animations**: Hardware-accelerated transitions
- **Image Optimization**: Use properly sized images
- **Minimal JavaScript**: Efficient Svelte reactivity
- **Table Optimization**: Use virtual scrolling for large comparison tables

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The Pricing component works well with other components:

```svelte
<Hero />
<Features />
<Pricing layout="grid" variant="card">
  <!-- Pricing content -->
</Pricing>
<Testimonials />
```

## Troubleshooting

**Common Issues:**

1. **Layout not responsive**: Check screen size breakpoints and grid classes
2. **CTA buttons not working**: Verify button click handlers
3. **Featured styling not applying**: Check featured prop and conditional classes
4. **Mobile responsiveness**: Test on various screen sizes
5. **Table overflow**: Handle horizontal scrolling for comparison tables

**Debug Tips:**

1. Use browser dev tools to inspect applied classes
2. Test pricing interactions and CTAs
3. Check layout on different devices and screen sizes
4. Verify accessibility with screen readers
5. Monitor performance with complex pricing grids