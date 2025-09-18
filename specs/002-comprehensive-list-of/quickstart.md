# Quickstart: Comprehensive Svelte Components Library

**Date**: 2025-09-18 | **Spec**: 002-comprehensive-list-of

## Installation

### 1. Install the Component Library

```bash
# Install via npm
npm install @webkit/components

# Install via yarn
yarn add @webkit/components

# Install via bun (recommended)
bun add @webkit/components
```

### 2. Configure Your SvelteKit Project

```bash
# Install required peer dependencies
bun add svelte tailwindcss daisyui lucide-svelte
```

Update your `tailwind.config.js`:

```javascript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{html,js,svelte,ts}',
    './node_modules/@webkit/components/**/*.{svelte,js,ts}'
  ],
  theme: {
    extend: {},
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["light", "dark", "cupcake", "bumblebee", "emerald", "corporate", "synthwave", "retro", "cyberpunk", "valentine", "halloween", "garden", "forest", "aqua", "lofi", "pastel", "fantasy", "wireframe", "black", "luxury", "dracula", "cmyk", "autumn", "business", "acid", "lemonade", "night", "coffee", "winter", "dim", "nord", "sunset"],
  },
}

export default config
```

## Basic Usage

### 1. Import Components

```svelte
<!-- src/routes/+page.svelte -->
<script>
  import { Button, Card, Header, Navigation, Hero } from '@webkit/components';
  import { navigationData } from '@webkit/data';
</script>

<Header>
  <Navigation items={navigationData.main} />
</Header>

<main>
  <Hero
    title="Welcome to Our Site"
    subtitle="Built with WebKit Components"
    primaryAction="Get Started"
    secondaryAction="Learn More"
  />

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
    <Card>
      <h3 slot="title">Feature One</h3>
      <p slot="content">Description of feature one with all its benefits and advantages.</p>
      <Button slot="action" variant="primary">Learn More</Button>
    </Card>

    <Card>
      <h3 slot="title">Feature Two</h3>
      <p slot="content">Description of feature two with all its benefits and advantages.</p>
      <Button slot="action" variant="secondary">Learn More</Button>
    </Card>

    <Card>
      <h3 slot="title">Feature Three</h3>
      <p slot="content">Description of feature three with all its benefits and advantages.</p>
      <Button slot="action" variant="outline">Learn More</Button>
    </Card>
  </div>
</main>
```

### 2. Use External Data

Create data files in `src/lib/data/`:

```typescript
// src/lib/data/navigation.ts
export const navigationData = {
  main: [
    { id: 'home', label: 'Home', href: '/', icon: 'home' },
    { id: 'features', label: 'Features', href: '/features', icon: 'star' },
    { id: 'pricing', label: 'Pricing', href: '/pricing', icon: 'dollar' },
    { id: 'contact', label: 'Contact', href: '/contact', icon: 'mail' }
  ],
  footer: [
    { id: 'about', label: 'About', href: '/about' },
    { id: 'privacy', label: 'Privacy', href: '/privacy' },
    { id: 'terms', label: 'Terms', href: '/terms' }
  ]
};
```

## Component Categories

### UI Elements

```svelte
<script>
  import { Button, Input, Badge, Card } from '@webkit/components';
</script>

<!-- Button with variants -->
<Button variant="primary">Primary Button</Button>
<Button variant="secondary">Secondary Button</Button>
<Button variant="outline">Outline Button</Button>
<Button variant="ghost">Ghost Button</Button>

<!-- Input with validation -->
Input type="email" label="Email Address" required={true} />

<!-- Badge variants -->
<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="error">Error</Badge>
<Badge variant="info">Info</Badge>
```

### Layout Components

```svelte
<script>
  import { Header, Footer, Navigation, Sidebar } from '@webkit/components';
  import { navigationData } from '$lib/data/navigation';
</script>

<Header>
  <Navigation items={navigationData.main} />
</Header>

<div class="flex">
  <Sidebar>
    <Navigation items={navigationData.mobile} vertical={true} />
  </Sidebar>

  <main class="flex-1">
    <!-- Main content -->
  </main>
</div>

<Footer>
  <Navigation items={navigationData.footer} />
</Footer>
```

### Content Sections

```svelte
<script>
  import { Hero, Features, Testimonials, Pricing } from '@webkit/components';
  import { featuresData, testimonialsData } from '$lib/data';
</script>

<Hero
  title="Transform Your Business"
  subtitle="Powerful solutions for modern companies"
  backgroundImage="/hero-bg.jpg"
  primaryAction="Start Free Trial"
  secondaryAction="Watch Demo"
/>

<Features
  title="Why Choose Us"
  subtitle="Discover the features that set us apart"
  features={featuresData.features}
/>

<Testimonials
  title="What Our Customers Say"
  testimonials={testimonialsData.testimonials}
/>

<Pricing
  title="Simple, Transparent Pricing"
  plans={pricingData.plans}
/>
```

### Form Components

```svelte
<script>
  import { ContactForm, Input, Button, Select, Textarea } from '@webkit/components';

  async function handleSubmit(formData) {
    // Handle form submission
    console.log('Form submitted:', formData);
  }
</script>

<ContactForm on:submit={handleSubmit}>
  <Input name="name" label="Full Name" required={true} />
  <Input name="email" type="email" label="Email Address" required={true} />
  <Select name="interest" label="Area of Interest" required={true}>
    <option value="">Select an option</option>
    <option value="sales">Sales</option>
    <option value="support">Support</option>
    <option value="partnership">Partnership</option>
  </Select>
  <Textarea name="message" label="Message" required={true} />
  <Button type="submit" variant="primary">Send Message</Button>
</ContactForm>
```

### Feedback Components

```svelte
<script>
  import { Toast, Modal, Alert } from '@webkit/components';
  import { toast } from '@webkit/components/stores';
</script>

<!-- Show toast notification -->
<button on:click={() => toast.success('Operation completed successfully!')}>
  Show Success Toast
</button>

<!-- Modal with content -->
<Modal title="Confirm Action" on:confirm={handleConfirm}>
  <p>Are you sure you want to perform this action?</p>
</Modal>

<!-- Alert messages -->
<Alert variant="success" title="Success">
  Your changes have been saved successfully.
</Alert>

<Alert variant="error" title="Error">
  Something went wrong. Please try again.
</Alert>
```

## Theming and Styling

### 1. Apply Themes

```svelte
<script>
  import { ThemeProvider } from '@webkit/components';
</script>

<ThemeProvider theme="dark">
  <!-- All components will use dark theme -->
  <YourApp />
</ThemeProvider>
```

### 2. Custom Themes

```javascript
// src/lib/themes/custom.js
export const customTheme = {
  name: 'custom',
  daisyTheme: 'custom',
  colors: {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    accent: '#ec4899',
    neutral: '#6b7280',
    base: '#ffffff',
    info: '#0ea5e9',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444'
  },
  spacing: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem'
  }
};
```

## Accessibility Features

All components include built-in accessibility features:

```svelte
<!-- Keyboard navigation and ARIA support included -->
<Button aria-label="Close dialog" on:click={closeDialog}>
  <Icon name="x" />
</Button>

<!-- Focus management and screen reader support -->
<Modal focusTrap={true}>
  <!-- Modal content -->
</Modal>
```

## Performance Optimization

### 1. Tree Shaking

```svelte
<!-- Import only what you need -->
import { Button } from '@webkit/components/ui/Button';
import { Card } from '@webkit/components/ui/Card';
```

### 2. Lazy Loading

```svelte
<script>
  import { onMount } from 'svelte';
  let HeavyComponent;

  onMount(async () => {
    HeavyComponent = (await import('@webkit/components/HeavyComponent')).default;
  });
</script>

{#if HeavyComponent}
  <HeavyComponent />
{/if}
```

## Testing Components

### 1. Unit Testing

```typescript
// Button.test.ts
import { render, screen, fireEvent } from '@testing-library/svelte';
import { Button } from '@webkit/components';

describe('Button', () => {
  it('renders with correct text', () => {
    render(Button, { props: { children: 'Click me' } });
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    render(Button, { props: { onclick: handleClick } });

    const button = screen.getByRole('button');
    await fireEvent.click(button);

    expect(handleClick).toHaveBeenCalled();
  });
});
```

### 2. Integration Testing

```typescript
// Form.test.ts
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import { ContactForm } from '@webkit/components';

describe('ContactForm', () => {
  it('submits form with valid data', async () => {
    const handleSubmit = vi.fn();
    render(ContactForm, { props: { onsubmit: handleSubmit } });

    await fireEvent.input(screen.getByLabelText('Name'), { target: { value: 'John Doe' } });
    await fireEvent.input(screen.getByLabelText('Email'), { target: { value: 'john@example.com' } });
    await fireEvent.click(screen.getByText('Send Message'));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(expect.objectContaining({
        name: 'John Doe',
        email: 'john@example.com'
      }));
    });
  });
});
```

## Troubleshooting

### Common Issues

1. **Styles not loading**: Ensure Tailwind CSS is properly configured and the component library CSS is imported.

2. **TypeScript errors**: Make sure all peer dependencies are installed and TypeScript configuration includes the component library types.

3. **Build errors**: Check that your SvelteKit configuration supports the component library's build requirements.

### Getting Help

- Check the [documentation](https://webkit-components.dev/docs)
- Review [examples](https://webkit-components.dev/examples)
- Join our [Discord community](https://discord.gg/webkit)
- Report issues on [GitHub](https://github.com/webkit/components/issues)

## Next Steps

1. Explore the [component gallery](https://webkit-components.dev/gallery)
2. Learn about [advanced theming](https://webkit-components.dev/docs/theming)
3. Discover [performance optimization techniques](https://webkit-components.dev/docs/performance)
4. Contribute to the [component library](https://github.com/webkit/components)

---

**Built with ❤️ using WebKit Components**