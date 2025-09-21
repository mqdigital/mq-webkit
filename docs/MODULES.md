# WebKit CLI Modules

## Available Modules

### Blog Module
Complete blog functionality with posts, categories, and tags.

**Installation:**
```bash
webkit module install blog
```

**Features:**
- Blog posts with markdown support
- Category organization and filtering
- Tag system for better content organization
- RSS feed generation for subscribers
- SEO-friendly URLs and meta tags
- Responsive blog layout
- Comment system (optional)
- Image upload support
- Post scheduling

**Configuration:**
```bash
# Basic blog configuration
webkit config blog.title "My Blog"
webkit config blog.description "Blog description"
webkit config blog.author "Your Name"
webkit config blog.postsPerPage 10

# Advanced configuration
webkit config blog.enableComments true
webkit config blog.enableRss true
webkit config blog.enableTags true
webkit config blog.dateFormat "MMMM DD, YYYY"
webkit config blog.readTime true
```

**After Installation:**
1. **Create Your First Post:**
   ```bash
   # Posts are created in src/content/blog/
   # Create a new markdown file: my-first-post.md
   ```

2. **Blog Post Structure:**
   ```markdown
   ---
   title: "My First Blog Post"
   date: "2025-09-21"
   author: "Your Name"
   category: "General"
   tags: ["welcome", "first-post"]
   description: "This is my first blog post"
   ---

   # My First Blog Post

   Welcome to my blog! This is my first post...
   ```

3. **Access Your Blog:**
   - Blog homepage: `/blog`
   - Individual posts: `/blog/my-first-post`
   - Category pages: `/blog/category/General`
   - Tag pages: `/blog/tag/welcome`
   - RSS feed: `/blog/rss.xml`

**Managing Blog Content:**
- **Posts**: Add/edit markdown files in `src/content/blog/`
- **Categories**: Create automatically from post frontmatter
- **Tags**: Added via post frontmatter, automatically organized
- **Images**: Place in `static/blog/images/` and reference in posts

**Customization:**
- Blog layout: `src/routes/blog/+layout.svelte`
- Post layout: `src/routes/blog/[slug]/+layout.svelte`
- Blog styles: `src/styles/blog.css`
- Blog components: `src/components/blog/`

### Portfolio Module
Showcase your work with portfolio features.

**Installation:**
```bash
webkit add module portfolio
```

**Features:**
- Project showcase
- Skill categorization
- Contact forms
- Image galleries

### Contact Module
Add contact forms and communication features.

**Installation:**
```bash
webkit add module contact
```

**Features:**
- Contact forms
- Email integration
- Spam protection
- Auto-responders

## Module Management

### List Available Modules
```bash
webkit module list
```

### Install a Module
```bash
webkit module add [module-name]
```

### Remove a Module
```bash
webkit module remove [module-name]
```

### Check Module Status
```bash
webkit module status [module-name]
```

## Configuration

Each module can be configured using the config command:

```bash
# Set module-specific configuration
webkit config [module].[key] [value]

# Example for blog module
webkit config blog.title "My Blog"
webkit config blog.postsPerPage 10
webkit config blog.enableComments true
```

## Module Dependencies

Some modules have dependencies:

- **Blog Module**: Requires basic site structure
- **Portfolio Module**: Works with contact module
- **Contact Module**: Requires email configuration

## Custom Modules

You can create custom modules by:

1. Creating a module directory structure
2. Adding module configuration
3. Implementing module functionality
4. Registering the module with WebKit

## Best Practices

- Install modules one at a time
- Configure each module after installation
- Test module functionality before adding more
- Keep modules updated with `webkit module update`

## Troubleshooting

If a module doesn't work:

1. Check installation with `webkit module status`
2. Verify configuration with `webkit config list`
3. Reinstall if necessary with `webkit module remove` then `webkit module add`
4. Check for dependency conflicts

For more help, see the [Troubleshooting](TROUBLESHOOTING.md) guide.

## Related Documentation

- [CLI Guide](CLI-GUIDE.md) - Basic CLI usage and commands
- [Configuration](CONFIGURATION.md) - Module configuration options
- [Quickstart](QUICKSTART.md) - Step-by-step module installation tutorial
- [Commands](COMMANDS.md) - Complete command reference
- [Project Structure](PROJECT-STRUCTURE.md) - Understanding module file structure