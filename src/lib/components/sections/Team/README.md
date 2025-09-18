# Team Component

A comprehensive team showcase component with multiple layout options, member cards, and flexible styling for displaying team members and organizational structure.

## Features

- **Multiple Layouts**: grid, list, carousel, hierarchy
- **Flexible Sizes**: sm, md, lg, xl
- **Visual Variants**: default, card, minimal, featured
- **Member Cards**: Detailed profile cards with avatars and social links
- **Social Integration**: Support for multiple social media platforms
- **Carousel Features**: Auto-scroll and navigation controls
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: Proper ARIA attributes and semantic structure
- **Daisy UI Integration**: Seamless theme support

## Usage

```svelte
<script>
  import { Team, Card, Badge, Button } from '$components'
</script>

<!-- Basic team grid -->
<Team
  layout="grid"
  size="md"
  variant="default"
>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <!-- Team Member 1 -->
    <Card>
      <div class="text-center">
        <img
          src="https://example.com/sarah.jpg"
          alt="Sarah Johnson"
          class="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
        />
        <h3 class="text-xl font-bold mb-1">Sarah Johnson</h3>
        <p class="text-base-content/70 mb-3">CEO & Founder</p>
        <p class="text-sm text-base-content/70 mb-4">
          Leading the company vision with 15+ years of experience in tech innovation.
        </p>
        <div class="flex justify-center space-x-3 mb-4">
          <a href="#" class="text-primary hover:text-primary/70">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
            </svg>
          </a>
          <a href="#" class="text-primary hover:text-primary/70">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
          </a>
        </div>
        <Button variant="outline" size="sm">View Profile</Button>
      </div>
    </Card>

    <!-- Team Member 2 -->
    <Card>
      <div class="text-center">
        <img
          src="https://example.com/michael.jpg"
          alt="Michael Chen"
          class="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
        />
        <h3 class="text-xl font-bold mb-1">Michael Chen</h3>
        <p class="text-base-content/70 mb-3">CTO</p>
        <p class="text-sm text-base-content/70 mb-4">
          Technical architect with expertise in scalable systems and cloud infrastructure.
        </p>
        <div class="flex justify-center space-x-3 mb-4">
          <a href="#" class="text-primary hover:text-primary/70">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
          </a>
          <a href="#" class="text-primary hover:text-primary/70">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1112.324 0 6.162 6.162 0 01-12.324 0zM12 16a4 4 0 110-8 4 4 0 010 8zm4.965-10.405a1.44 1.44 0 112.881.001 1.44 1.44 0 01-2.881-.001z"/>
            </svg>
          </a>
        </div>
        <Button variant="outline" size="sm">View Profile</Button>
      </div>
    </Card>
  </div>
</Team>

<!-- List layout for detailed team info -->
<Team
  layout="list"
  size="lg"
  variant="card"
>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Leadership Team -->
    <div class="bg-base-100 p-6 rounded-lg shadow-sm">
      <div class="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-6">
        <img
          src="https://example.com/leadership.jpg"
          alt="Leadership Team"
          class="w-32 h-32 rounded-full object-cover flex-shrink-0"
        />
        <div class="flex-1">
          <div class="flex items-center mb-2">
            <h3 class="text-2xl font-bold">Leadership Team</h3>
            <Badge variant="primary" class="ml-3">Executive</Badge>
          </div>
          <p class="text-base-content/70 mb-4">
            Our experienced leadership team brings together expertise from technology, business, and innovation to drive the company forward.
          </p>
          <div class="flex flex-wrap gap-2">
            <span class="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">Strategic Vision</span>
            <span class="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm">Industry Expertise</span>
            <span class="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm">Innovation</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Team Members -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card class="p-6">
        <div class="flex items-start space-x-4">
          <img
            src="https://example.com/member1.jpg"
            alt="Jane Smith"
            class="w-16 h-16 rounded-full object-cover"
          />
          <div class="flex-1">
            <h4 class="text-lg font-semibold">Jane Smith</h4>
            <p class="text-base-content/70 mb-2">VP of Engineering</p>
            <p class="text-sm text-base-content/70 mb-3">
              Leading engineering teams with focus on scalable architecture and team development.
            </p>
            <div class="flex space-x-2">
              <a href="#" class="text-primary hover:text-primary/70">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </a>
              <a href="#" class="text-primary hover:text-primary/70">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  </div>
</Team>

<!-- Minimal layout -->
<Team
  layout="grid"
  size="sm"
  variant="minimal"
>
  <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 text-center">
    <div>
      <img
        src="https://example.com/avatar1.jpg"
        alt="Team Member"
        class="w-16 h-16 rounded-full mx-auto mb-2 object-cover"
      />
      <h4 class="font-semibold text-sm">Alex Kim</h4>
      <p class="text-xs text-base-content/70">Designer</p>
    </div>
    <div>
      <img
        src="https://example.com/avatar2.jpg"
        alt="Team Member"
        class="w-16 h-16 rounded-full mx-auto mb-2 object-cover"
      />
      <h4 class="font-semibold text-sm">Maria Garcia</h4>
      <p class="text-xs text-base-content/70">Developer</p>
    </div>
    <div>
      <img
        src="https://example.com/avatar3.jpg"
        alt="Team Member"
        class="w-16 h-16 rounded-full mx-auto mb-2 object-cover"
      />
      <h4 class="font-semibold text-sm">David Lee</h4>
      <p class="text-xs text-base-content/70">Marketing</p>
    </div>
  </div>
</Team>

<!-- Carousel layout -->
<Team
  layout="carousel"
  size="lg"
  variant="featured"
>
  <div class="relative">
    <div class="flex overflow-x-auto space-x-6 pb-4">
      <!-- Team members in horizontal scroll -->
      <Card class="flex-shrink-0 w-80">
        <div class="text-center">
          <img
            src="https://example.com/team1.jpg"
            alt="Featured Member"
            class="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
          />
          <Badge variant="accent" class="mb-2">Featured</Badge>
          <h3 class="text-xl font-bold mb-1">Emma Wilson</h3>
          <p class="text-base-content/70 mb-3">Head of Design</p>
          <p class="text-sm text-base-content/70 mb-4">
            Creative director with passion for user experience and brand innovation.
          </p>
          <div class="flex justify-center space-x-3">
            <a href="#" class="text-primary hover:text-primary/70">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
            </a>
          </div>
        </div>
      </Card>

      <Card class="flex-shrink-0 w-80">
        <div class="text-center">
          <img
            src="https://example.com/team2.jpg"
            alt="Team Member"
            class="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
          />
          <h3 class="text-xl font-bold mb-1">James Brown</h3>
          <p class="text-base-content/70 mb-3">Lead Developer</p>
          <p class="text-sm text-base-content/70 mb-4">
            Full-stack developer with expertise in modern web technologies.
          </p>
          <div class="flex justify-center space-x-3">
            <a href="#" class="text-primary hover:text-primary/70">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
          </div>
        </div>
      </Card>
    </div>
  </div>
</Team>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `layout` | `TeamLayout` | `'grid'` | Layout style for team members |
| `size` | `TeamSize` | `'md'` | Size of member cards |
| `variant` | `TeamVariant` | `'default'` | Visual variant style |
| `className` | `string` | `''` | Additional CSS classes |

## Slots

### `header`
Slot for header content above the team section.

### `footer`
Slot for footer content below the team section.

### `default`
Main content slot for team members.

## Layouts

### `grid`
Grid layout with responsive columns for multiple team members.

### `list`
List layout with detailed member information, ideal for larger teams.

### `carousel`
Horizontal scrolling carousel layout for team member showcase.

### `hierarchy`
Hierarchical layout showing organizational structure.

## Sizes

### `sm`
Small member cards with compact information.

### `md`
Medium member cards with balanced information (default).

### `lg`
Large member cards with detailed information.

### `xl`
Extra large member cards with maximum detail.

## Variants

### `default`
Standard layout with card-like styling.

### `card`
Enhanced card styling with shadows and borders.

### `minimal`
Clean, minimal styling with focus on avatars and names.

### `featured`
Prominent styling with emphasis on featured team members.

## Member Card Features

Each team member card includes:

- **Avatar Image**: Profile picture with fallback initials
- **Name & Role**: Clear identification and position
- **Bio/Description**: Optional description text
- **Social Links**: Links to social media profiles
- **Contact Info**: Email and phone (optional)
- **Skills/Tags**: Member expertise or skills
- **Department/Team**: Organizational grouping
- **CTA Button**: Profile view or contact action
- **Featured Badge**: Optional highlighting

## Responsive Design

- **Mobile**: Single column with simplified layout
- **Tablet**: Two or three columns depending on layout
- **Desktop**: Full grid or list functionality
- **Large Screens**: Optimized spacing and layout

## Accessibility

- **Semantic HTML**: Proper `<section>`, `<article>`, and heading structure
- **ARIA Labels**: Descriptive labels for team sections
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states for interactive elements
- **Image Alt Text**: Proper alt attributes for avatars
- **Screen Reader Support**: Compatible with assistive technologies

## Best Practices

1. **Consistent Avatars**: Use high-quality, professional headshots
2. **Clear Roles**: Use descriptive job titles and roles
3. **Contact Information**: Include relevant contact details
4. **Social Links**: Link to professional social profiles
5. **Mobile First**: Design for mobile screens first
6. **Performance**: Optimize avatar images
7. **Accessibility**: Ensure proper contrast and labels

## Advanced Usage

### Dynamic Team Data
```svelte
<script>
  import { Team, Card, Badge, Button } from '$components'

  const teamMembers = [
    {
      name: "Sarah Johnson",
      role: "CEO & Founder",
      bio: "Leading the company vision with 15+ years of experience",
      avatar: "/avatars/sarah.jpg",
      email: "sarah@company.com",
      social: {
        linkedin: "https://linkedin.com/in/sarah",
        twitter: "https://twitter.com/sarah"
      },
      skills: ["Leadership", "Strategy", "Innovation"],
      featured: true
    },
    {
      name: "Michael Chen",
      role: "CTO",
      bio: "Technical architect with expertise in scalable systems",
      avatar: "/avatars/michael.jpg",
      email: "michael@company.com",
      social: {
        github: "https://github.com/michael",
        linkedin: "https://linkedin.com/in/michael"
      },
      skills: ["Architecture", "Cloud", "Leadership"]
    }
  ]
</script>

<Team layout="grid">
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {#each teamMembers as member}
      <Card class:transform={member.featured} class:scale-105={member.featured}>
        {#if member.featured}
          <Badge variant="accent" class="absolute -top-2 -right-2">Featured</Badge>
        {/if}
        <div class="text-center">
          <img
            src={member.avatar}
            alt={member.name}
            class="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
          />
          <h3 class="text-xl font-bold mb-1">{member.name}</h3>
          <p class="text-base-content/70 mb-3">{member.role}</p>
          <p class="text-sm text-base-content/70 mb-4">{member.bio}</p>
          <div class="flex justify-center space-x-3 mb-4">
            {#each Object.entries(member.social || {}) as [platform, url]}
              <a href={url} class="text-primary hover:text-primary/70">
                <!-- Platform icon -->
              </a>
            {/each}
          </div>
          <div class="flex flex-wrap justify-center gap-1 mb-4">
            {#each member.skills || [] as skill}
              <span class="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
                {skill}
              </span>
            {/each}
          </div>
          <Button variant="outline" size="sm">Contact</Button>
        </div>
      </Card>
    {/each}
  </div>
</Team>
```

### Social Media Icons
```svelte
<script>
  function getSocialIcon(platform) {
    const icons = {
      linkedin: (
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
        </svg>
      ),
      twitter: (
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
        </svg>
      ),
      github: (
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
        </svg>
      )
    }
    return icons[platform] || null
  }
</script>
```

## Performance

- **Lazy Loading**: Consider lazy loading for team member images
- **CSS Animations**: Hardware-accelerated transitions
- **Image Optimization**: Use properly sized avatar images
- **Minimal JavaScript**: Efficient Svelte reactivity
- **Carousel Optimization**: Debounce rapid navigation clicks

## Browser Support

- **Modern Browsers**: Full support for CSS Grid and Flexbox
- **Mobile**: Works on all modern mobile browsers
- **Tablet**: Optimized for tablet viewing experiences
- **Desktop**: Consistent behavior across desktop browsers
- **Accessibility**: Compatible with screen readers and assistive technologies

## Integration

The Team component works well with other components:

```svelte
<About />
<Team layout="grid" variant="card">
  <!-- Team content -->
</Team>
<Testimonials />
<ContactForm />
```

## Troubleshooting

**Common Issues:**

1. **Images not loading**: Check avatar URL paths and image optimization
2. **Layout not responsive**: Check screen size breakpoints and grid classes
3. **Social links not working**: Verify URL formats and link targets
4. **Mobile responsiveness**: Test on various screen sizes
5. **Performance issues**: Optimize images and reduce DOM complexity

**Debug Tips:**

1. Use browser dev tools to inspect layout and images
2. Test social links and navigation
3. Check layout on different devices and screen sizes
4. Verify accessibility with screen readers
5. Monitor performance with large team sets