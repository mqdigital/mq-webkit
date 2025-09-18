# Footer Component

A comprehensive footer component with multiple sections, newsletter signup, social links, and customizable layout options.

## Features

- **Multiple Variants**: default, minimal, extended
- **Size Options**: sm, md, lg
- **Flexible Layout**: Grid-based responsive layout
- **Multiple Sections**: Company info, links, resources, newsletter
- **Social Links**: Built-in social media icons
- **Newsletter Signup**: Email subscription form
- **Copyright**: Automatic copyright with custom text
- **Responsive Design**: Mobile-friendly layout
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Footer, Button } from '$components'
</script>

<!-- Basic footer -->
<Footer />

<!-- Minimal footer -->
<Footer variant="minimal" size="sm" />

<!-- Extended footer -->
<Footer variant="extended" size="lg" />

<!-- Custom content with slots -->
<Footer size="lg">
  <!-- Custom company section -->
  <div slot="company">
    <div class="space-y-2">
      <h3 class="font-bold text-lg">TechCorp</h3>
      <p class="text-sm text-base-content/70">
        Innovating for a better tomorrow.
      </p>
      <div class="flex space-x-2">
        <Badge variant="primary">Enterprise</Badge>
        <Badge variant="success">Secure</Badge>
      </div>
    </div>
  </div>

  <!-- Custom links section -->
  <div slot="links">
    <div class="space-y-2">
      <h4 class="font-semibold">Products</h4>
      <ul class="space-y-1 text-sm">
        <li><a href="#" class="hover:text-primary transition-colors">Platform</a></li>
        <li><a href="#" class="hover:text-primary transition-colors">API</a></li>
        <li><a href="#" class="hover:text-primary transition-colors">Pricing</a></li>
      </ul>
    </div>
  </div>

  <!-- Custom newsletter section -->
  <div slot="newsletter">
    <div class="space-y-2">
      <h4 class="font-semibold">Join Our Community</h4>
      <p class="text-sm text-base-content/70">
        Get the latest updates and exclusive content.
      </p>
      <Button variant="primary" size="sm">Join Now</Button>
    </div>
  </div>

  <!-- Custom copyright -->
  <div slot="copyright">
    <p class="text-sm">© 2024 TechCorp. Built with ❤️ using Svelte</p>
  </div>

  <!-- Custom social links -->
  <div slot="social">
    <div class="flex space-x-4">
      <a href="#" class="text-base-content/70 hover:text-primary transition-colors" aria-label="Discord">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.844-.2762-3.68-.2762-5.4868 0-.1636.391-.8741.6081-1.2493a.077.077 0 00-.0382-.0857c-.9728-.3643-2.0045-.5642-3.0626-.5642a.078.078 0 00-.0406.0142c-.054.0634-.1051.1292-.1543.1962-.9453 1.372-1.5991 2.8374-1.994 4.3183a.0737.0737 0 00.0242.0776c.8164.6112 1.5837 1.2965 2.2912 2.0608a.077.077 0 00-.0076.1277c-.0982.1482-.1932.2991-.2824.4482a.074.074 0 00.0554.1102c1.5284.6251 3.0063 1.0664 4.4446 1.3229a.076.076 0 00.0842-.063c.0993-.6776.1483-1.361.1483-2.0541a.077.077 0 00-.0382-.0657 16.23 16.23 0 01-1.0286-.4894.077.077 0 01-.0076-.1276c.065-.0494.1299-.1005.1935-.1522a.074.074 0 01.0776-.0105c2.9581 1.3635 6.1645 1.3635 9.1285 0a.0737.0737 0 01.0785.0095c.0633.0517.1279.1035.1935.1529a.077.077 0 01-.0066.1276 15.89 15.89 0 01-1.0289.4886.0766.0766 0 00-.0407.0662c.0046.693.0537 1.3765.1483 2.0538a.076.076 0 00.0842.064c1.4425-.2565 2.9227-.6976 4.45-1.3229a.076.076 0 00.055-.1108 25.18 25.18 0 00-.2814-.4479.077.077 0 01.007-.1277c.7056-.7643 1.4733-1.4496 2.2912-2.0608a.076.076 0 00.0237-.0776c-.3938-1.4808-1.0468-2.946-1.992-4.3183a.077.077 0 00-.0415-.014z"/>
        </svg>
      </a>
      <a href="#" class="text-base-content/70 hover:text-primary transition-colors" aria-label="YouTube">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
        </svg>
      </a>
    </div>
  </div>
</Footer>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `FooterVariant` | `'default'` | Footer visual variant |
| `size` | `FooterSize` | `'md'` | Footer size |
| `showCopyright` | `boolean` | `true` | Whether to show copyright text |
| `copyrightText` | `string` | `© {year} Your Company. All rights reserved.` | Custom copyright text |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `company`
Slot for company information, logo, and description.

### `links`
Slot for quick navigation links.

### `resources`
Slot for resource links and documentation.

### `newsletter`
Slot for newsletter signup form.

### `copyright`
Slot for custom copyright text.

### `social`
Slot for social media links and icons.

### `bottom`
Slot for additional bottom content.

## Variants

### `default`
Standard footer with medium background and sections.

### `minimal`
Minimal footer with light background and border.

### `extended`
Extended footer with darker background for emphasis.

## Sizes

### `sm`
Small footer with reduced padding.

### `md`
Medium footer (default size).

### `lg`
Large footer with increased padding and content spacing.

## Default Sections

The footer provides default content for all sections when slots are not used:

- **Company**: Basic company name and description
- **Links**: Common navigation links (About, Services, Products, Contact)
- **Resources**: Documentation and support links
- **Newsletter**: Email subscription form with call-to-action
- **Social**: Twitter, GitHub, and LinkedIn icons
- **Copyright**: Automatic copyright with current year

## Styling

The component uses Daisy UI classes for styling and supports all Daisy UI themes automatically. Custom styling can be added via the `className` prop.

## Accessibility

- Proper ARIA attributes (`role="contentinfo"`)
- Semantic HTML structure with `<footer>` element
- Keyboard navigation support
- Screen reader friendly with proper labeling
- High contrast for better visibility
- Proper link relationships and attributes

## Responsive Design

- **Mobile**: Single column layout with stacked sections
- **Tablet**: Two column layout for better space utilization
- **Desktop**: Four column grid layout for optimal organization
- **Flexible**: Content adapts to available screen space

## Best Practices

1. **Keep Content Relevant**: Include only essential footer content
2. **Organize Logically**: Group related information together
3. **Clear Typography**: Use appropriate font sizes and hierarchy
4. **Accessible Links**: Ensure all links have proper labels
5. **Mobile First**: Design for mobile screens first
6. **Performance**: Optimize images and icons
7. **Legal Compliance**: Include necessary legal links and information

## Customization

The footer is highly customizable through slots:
- Replace any section with custom content
- Add additional sections as needed
- Customize social media links
- Modify newsletter signup functionality
- Include custom branding elements

## Browser Support

- Modern browsers with full CSS Grid support
- Responsive design works across all devices
- Graceful degradation for older browsers
- Proper fallbacks for missing features

## Performance

- **Lightweight**: Minimal CSS and JavaScript
- **Optimized**: Efficient DOM structure
- **Fast**: Quick rendering and interaction
- **SEO-friendly**: Semantic HTML structure