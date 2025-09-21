# WebKit CLI Project Structure

## Root Directory

```
my-website/
├── src/
│   ├── components/     # UI components
│   ├── routes/        # Page routes
│   └── lib/          # Utilities
├── static/           # Static assets
├── tests/            # Test files
└── docs/             # Documentation
```

## Key Files

- `webkit.config.json` - Project configuration
- `package.json` - Dependencies and scripts
- `tailwind.config.js` - Styling configuration

## Source Structure

### Components (`src/components/`)
- UI components built with Svelte
- Styled with DaisyUI and Tailwind CSS
- Reusable across the application

### Routes (`src/routes/`)
- Page definitions using SvelteKit routing
- Dynamic route support
- Layout components

### Utilities (`src/lib/`)
- Helper functions and utilities
- Shared logic and services
- Configuration modules

## Configuration Files

### WebKit Configuration
```json
{
  "site": {
    "title": "My Website",
    "description": "Website description"
  },
  "modules": {
    "blog": {
      "enabled": true,
      "postsPerPage": 10
    }
  }
}
```

### Package Configuration
Standard npm package.json with WebKit-specific scripts and dependencies.

## Build Output

```
dist/
├── assets/          # Compiled assets
├── client/          # Client-side code
└── server/          # Server-side code
```

## Testing Structure

```
tests/
├── unit/           # Unit tests
├── integration/    # Integration tests
└── e2e/           # End-to-end tests
```

This standardized structure ensures consistency across WebKit projects and makes it easy to understand and maintain codebases.

## Related Documentation

- [CLI Guide](CLI-GUIDE.md) - How to use CLI to work with project structure
- [Quickstart](QUICKSTART.md) - Creating projects with standard structure
- [Templates](TEMPLATES.md) - Template-specific structure variations
- [Modules](MODULES.md) - Module structure and file organization
- [Configuration](CONFIGURATION.md) - Configuration file structure